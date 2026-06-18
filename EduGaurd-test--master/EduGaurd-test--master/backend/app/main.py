
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import teacher, student, auth, interventions, ai_counseling

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"] ,
    allow_headers=["*"]
)

app.include_router(auth.router)
app.include_router(teacher.router)
app.include_router(student.router)
app.include_router(interventions.router)
app.include_router(ai_counseling.router)

@app.get('/')
def root():
    return {"message": "EduGuard Backend Running"}
