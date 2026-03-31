from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from typing import List

from . import crud, models, schemas
from .database import SessionLocal, engine

# Create the database tables automatically
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Clinical Rotation Assignment API")

# Allow requests from the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Auto-seed admin on startup if not exists
@app.on_event("startup")
def create_initial_data():
    db = SessionLocal()
    # Check if admin exists
    admin_user = crud.get_user_by_username(db, "admin")
    if not admin_user:
        hashed_password = crud.get_password_hash("admin123") # Default password
        new_admin = models.User(username="admin", hashed_password=hashed_password, role="admin")
        db.add(new_admin)
        db.commit()
    
    # Check if a student exists
    student1 = crud.get_user_by_username(db, "2023-001")
    if not student1:
        s1 = schemas.StudentCreate(
            student_id_number="2023-001",
            first_name="Jane",
            last_name="Doe",
            contact_email="jane.doe@example.com",
            contact_phone="555-0100",
            program="BS Nursing",
            year_level="3rd Year",
            password="password123"
        )
        crud.create_student(db, s1)
        
    db.close()

# --- Auth Endpoints ---
@app.post("/token")
def login_for_access_token(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    user = crud.get_user_by_username(db, username=user_data.username)
    if not user or not crud.verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
        )
    # Simple token scheme for this prototype
    return {"access_token": user.username, "token_type": "bearer", "role": user.role, "user_id": user.id}

# --- Student Endpoints ---
@app.post("/students/", response_model=schemas.Student)
def create_student(student: schemas.StudentCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_username(db, username=student.student_id_number)
    if db_user:
        raise HTTPException(status_code=400, detail="Student ID already registered")
    return crud.create_student(db=db, student=student)

@app.get("/students/", response_model=List[schemas.Student])
def read_students(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    students = crud.get_students(db, skip=skip, limit=limit)
    return students

# --- Area Endpoints ---
@app.post("/areas/", response_model=schemas.ClinicalArea)
def create_clinical_area(area: schemas.ClinicalAreaCreate, db: Session = Depends(get_db)):
    return crud.create_clinical_area(db=db, area=area)

@app.get("/areas/", response_model=List[schemas.ClinicalArea])
def read_areas(db: Session = Depends(get_db)):
    return crud.get_clinical_areas(db)

# --- Assignment Endpoints ---
@app.post("/assignments/", response_model=schemas.Assignment)
def create_assignment(assignment: schemas.AssignmentCreate, db: Session = Depends(get_db)):
    # 1. Run Conflict Checker Engine
    conflict_check = crud.check_assignment_conflicts(db, assignment)
    if conflict_check["conflict"]:
        raise HTTPException(status_code=400, detail=conflict_check["message"])
    
    # 2. If valid, save it.
    return crud.create_assignment(db, assignment)

@app.get("/assignments/", response_model=List[schemas.Assignment])
def read_assignments(db: Session = Depends(get_db)):
    return crud.get_assignments(db)
