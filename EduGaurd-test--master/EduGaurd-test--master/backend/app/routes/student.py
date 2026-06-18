
from fastapi import APIRouter, Depends, HTTPException
from app.routes.teacher import mentor_students_db
from app.utils.security import get_current_user

router = APIRouter(prefix="/student", tags=["student"])

@router.get('/dashboard/{student_id}')
def student_dashboard(student_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "student":
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Search all mentors' students for this student_id
    for students in mentor_students_db.values():
        for student in students:
            if str(student.get('student_id') or student.get('StudentID') or student.get('ID')) == str(student_id):
                return {"student": student}
    return {"student": {}}
