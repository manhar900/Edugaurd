# EduGuard Backend

## Structure
- FastAPI backend for authentication, CSV upload, and ML prediction
- ML model and scaler loaded from `app/ml/`
- Routes for teacher and student dashboards

## Setup
1. Install requirements: `pip install -r requirements.txt`
2. Place your trained model files (`student_risk_model.joblib`, `scaler.joblib`, `model_columns.joblib`) in `app/ml/`
3. Run server: `uvicorn app.main:app --reload`
