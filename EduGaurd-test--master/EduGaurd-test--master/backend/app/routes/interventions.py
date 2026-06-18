from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/interventions", tags=["interventions"])

# In-memory interventions store
interventions_db = []

class Note(BaseModel):
    text: str
    date: str
    from_: str
    type: Optional[str] = None

class Intervention(BaseModel):
    id: str
    studentId: str
    studentName: str
    grade: str
    riskLevelPercent: int
    riskLevel: str
    riskFactors: List[str]
    type: str
    actionPlan: str
    responsible: str
    targetDate: str
    followUp: str
    expectedOutcome: str
    progress: int
    status: str
    notes: List[Note] = []
    notified: Optional[bool] = False
    read: Optional[bool] = False

@router.get("/")
@router.get("/{studentId}")
def get_interventions(studentId: Optional[str] = None):
    try:
        if studentId:
            # Validate student ID
            if not studentId.isdigit():
                raise HTTPException(status_code=400, detail="Invalid student ID format")
                
            filtered = [iv for iv in interventions_db if str(iv.get('studentId')) == studentId]
            print(f"Fetching interventions for studentId: {studentId}, found: {len(filtered)}")
            return {"interventions": filtered}
            
        print(f"Fetching all interventions, total: {len(interventions_db)}")
        return {"interventions": interventions_db}
    except Exception as e:
        print(f"Error in get_interventions: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/")
def add_intervention(iv: Intervention):
    interventions_db.append(iv.dict())
    return {"message": "Intervention added"}

@router.patch("/{iv_id}")
def update_intervention(iv_id: str, patch: dict):
    for iv in interventions_db:
        if iv['id'] == iv_id:
            iv.update(patch)
            return {"message": "Intervention updated"}
    raise HTTPException(status_code=404, detail="Not found")

@router.delete("/{iv_id}")
def delete_intervention(iv_id: str):
    global interventions_db
    interventions_db = [iv for iv in interventions_db if iv['id'] != iv_id]
    return {"message": "Intervention deleted"}
