from pydantic import BaseModel, EmailStr
from typing import Optional

class User(BaseModel):
    id: Optional[str]
    email: EmailStr
    password: str
    role: str  # 'teacher' or 'student'
    student_id: Optional[str] = None

class StudentData(BaseModel):
    id: Optional[str]
    teacher_id: str
    student_id: str
    name: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[int] = None
    cgpa: Optional[float] = None
    behavior: Optional[str] = None
    Score_100: int
    Attendance: int
    Fee_Status: str
    Extra_Activity: str
    Dropout_Risk: int
    Dropout_Probability: Optional[float]
    Status: Optional[str]
    Recommendation: Optional[str]

class StudentCredentials(BaseModel):
    student_id: str
    name: str
    username: str
    password: str
    email: str
