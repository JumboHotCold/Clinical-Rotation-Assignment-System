from typing import List, Optional
from pydantic import BaseModel
from datetime import date

class UserBase(BaseModel):
    username: str
    role: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

class StudentBase(BaseModel):
    student_id_number: str
    first_name: str
    last_name: str
    contact_email: str
    contact_phone: str
    program: str
    year_level: str

class StudentCreate(StudentBase):
    password: str  # Creating a student also creates a user account

class Student(StudentBase):
    id: int
    user_id: int
    class Config:
        from_attributes = True

class ClinicalAreaBase(BaseModel):
    name: str
    max_capacity: int

class ClinicalAreaCreate(ClinicalAreaBase):
    pass

class ClinicalArea(ClinicalAreaBase):
    id: int
    class Config:
        from_attributes = True

class AssignmentBase(BaseModel):
    student_id: int
    area_id: int
    start_date: date
    end_date: date
    shift_type: str
    status: str = "Active"

class AssignmentCreate(AssignmentBase):
    pass

class Assignment(AssignmentBase):
    id: int
    student: Student
    area: ClinicalArea
    class Config:
        from_attributes = True

# Also returning a response for auth
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int
