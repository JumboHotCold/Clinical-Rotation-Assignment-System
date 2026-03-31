from sqlalchemy.orm import Session
from . import models, schemas
from passlib.context import CryptContext
import datetime

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_students(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Student).offset(skip).limit(limit).all()

def create_student(db: Session, student: schemas.StudentCreate):
    # Create the user account first
    hashed_password = get_password_hash(student.password)
    username = student.student_id_number
    db_user = models.User(username=username, hashed_password=hashed_password, role="student")
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    # Then create student profile
    db_student = models.Student(
        user_id=db_user.id,
        student_id_number=student.student_id_number,
        first_name=student.first_name,
        last_name=student.last_name,
        contact_email=student.contact_email,
        contact_phone=student.contact_phone,
        program=student.program,
        year_level=student.year_level
    )
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student

def get_clinical_areas(db: Session):
    return db.query(models.ClinicalArea).all()

def create_clinical_area(db: Session, area: schemas.ClinicalAreaCreate):
    db_area = models.ClinicalArea(**area.model_dump())
    db.add(db_area)
    db.commit()
    db.refresh(db_area)
    return db_area

def get_assignments(db: Session):
    return db.query(models.Assignment).all()

def check_assignment_conflicts(db: Session, assignment: schemas.AssignmentCreate):
    # Rule 1: Is the student already assigned somewhere else during this period?
    # They shouldn't have overlapping shifts.
    # An overlap occurs if (StartA <= EndB) and (EndA >= StartB)
    existing_student_assignments = db.query(models.Assignment).filter(
        models.Assignment.student_id == assignment.student_id,
        models.Assignment.start_date <= assignment.end_date,
        models.Assignment.end_date >= assignment.start_date
    ).all()

    if existing_student_assignments:
        return {"conflict": True, "message": f"Student is already assigned to a rotation between {assignment.start_date} and {assignment.end_date}."}

    # Rule 2: Is the clinical area over capacity during this period?
    # We must check if AT ANY POINT during the requested duration, the area meets its max_capacity.
    # To be extremely precise, we check every day in the rotation range to see the active count.
    area = db.query(models.ClinicalArea).filter(models.ClinicalArea.id == assignment.area_id).first()
    if not area:
        return {"conflict": True, "message": "Clinical area not found."}

    # List of days in the requested assignment
    delta = assignment.end_date - assignment.start_date
    for i in range(delta.days + 1):
        day = assignment.start_date + datetime.timedelta(days=i)
        
        # How many students are in this area on this specific day?
        count_on_day = db.query(models.Assignment).filter(
            models.Assignment.area_id == assignment.area_id,
            models.Assignment.start_date <= day,
            models.Assignment.end_date >= day
        ).count()
        
        if count_on_day >= area.max_capacity:
            return {"conflict": True, "message": f"Clinical area '{area.name}' is at full capacity ({area.max_capacity}) on {day}."}

    return {"conflict": False, "message": "Valid"}

def create_assignment(db: Session, assignment: schemas.AssignmentCreate):
    # We assume validation has been passed before calling this.
    db_assignment = models.Assignment(**assignment.model_dump())
    db.add(db_assignment)
    db.commit()
    db.refresh(db_assignment)
    return db_assignment
