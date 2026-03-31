from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Date
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String)  # "admin" or "student"

    student_profile = relationship("Student", back_populates="user", uselist=False)

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    student_id_number = Column(String, unique=True, index=True)
    first_name = Column(String)
    last_name = Column(String)
    contact_email = Column(String)
    contact_phone = Column(String)
    program = Column(String)
    year_level = Column(String)

    user = relationship("User", back_populates="student_profile")
    assignments = relationship("Assignment", back_populates="student")

class ClinicalArea(Base):
    __tablename__ = "clinical_areas"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    max_capacity = Column(Integer)

    assignments = relationship("Assignment", back_populates="area")

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    area_id = Column(Integer, ForeignKey("clinical_areas.id"))
    start_date = Column(Date)
    end_date = Column(Date)
    shift_type = Column(String) # Morning, Afternoon, Night
    status = Column(String, default="Active")

    student = relationship("Student", back_populates="assignments")
    area = relationship("ClinicalArea", back_populates="assignments")
