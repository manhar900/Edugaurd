from pydantic import BaseModel, EmailStr
from typing import Optional

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: str
    student_id: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class StudentUpload(BaseModel):
    Score_100: int
    Attendance: int
    Fee_Status: str
    Extra_Activity: str
    student_id: str
