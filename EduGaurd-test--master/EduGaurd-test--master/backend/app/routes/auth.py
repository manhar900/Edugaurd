from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from app.config import SECRET_KEY, ALGORITHM
from app.utils.security import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

# In-memory user store for demo
users_db = {}
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    role: str
    student_id: str = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

def create_access_token(data: dict, expires_delta: int = 60*24):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=expires_delta)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

@router.post('/signup')
def signup(req: SignupRequest):
    if req.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_pw = pwd_context.hash(req.password)
    user = {
        "email": req.email,
        "password": hashed_pw,
        "role": req.role,
        "student_id": req.student_id
    }
    users_db[req.email] = user
    token = create_access_token({"sub": req.email, "role": req.role, "student_id": req.student_id})
    return {"access_token": token, "user": {"email": req.email, "role": req.role, "student_id": req.student_id}}

@router.post('/login')
def login(req: LoginRequest):
    user = users_db.get(req.email)
    if not user or not pwd_context.verify(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": user["email"], "role": user["role"], "student_id": user["student_id"]})
    return {"access_token": token, "user": {"email": user["email"], "role": user["role"], "student_id": user["student_id"]}}
