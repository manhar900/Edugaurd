from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
import pandas as pd
from typing import List
from io import StringIO
from app.utils.security import get_current_user
from app.utils.csv_handler import parse_csv, save_credentials_to_csv
import os
import tempfile

router = APIRouter(prefix="/mentor", tags=["mentor"])

# In-memory storage for students per mentor (keyed by mentor email)
mentor_students_db = {}
student_credentials_db = {}

@router.post('/upload')
def upload_csv(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "mentor":
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.csv') as temp_file:
            contents = file.file.read()
            temp_file.write(contents)
            temp_file_path = temp_file.name
        
        # Parse CSV and generate credentials
        student_records, credentials = parse_csv(temp_file_path)
        
        print(f"CSV loaded with {len(student_records)} students")
        
        # Convert to DataFrame for risk analysis
        df = pd.DataFrame(student_records)
        
        # Perform risk analysis
        df = analyze_student_risk(df)
        
        students = df.to_dict(orient='records')
        mentor_students_db[current_user["email"]] = students
        
        # Store credentials
        student_credentials_db[current_user["email"]] = credentials
        
        # Save credentials to file
        credentials_file = f"student_credentials_{current_user['email'].replace('@', '_').replace('.', '_')}.csv"
        save_credentials_to_csv(credentials, credentials_file)
        
        # Clean up temp file
        os.unlink(temp_file_path)
        
        print(f"Processed {len(students)} students for user {current_user['email']}")
        
        return {
            "message": "CSV uploaded and analyzed successfully", 
            "count": len(students),
            "credentials_generated": len(credentials),
            "credentials_file": credentials_file
        }
    except Exception as e:
        print(f"CSV processing error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"CSV processing error: {str(e)}")

def analyze_student_risk(df):
    """Analyze student data and add risk predictions"""
    
    # Map column names to standard format
    column_mapping = {
        'ID': 'student_id',
        'name': 'name',
        'Attendance': 'Attendance',
        'department': 'department',
        'fee': 'Fee_Status',
        'cgpa': 'cgpa',
        'semester': 'semester',
        'extra_activity': 'Extra_Activity',
        'behavior': 'behavior',
        'Risk': 'Risk'
    }
    
    # Rename columns
    df = df.rename(columns=column_mapping)
    
    # Convert CGPA to Score_100 (assuming CGPA is out of 10)
    if 'cgpa' in df.columns:
        df['Score_100'] = (df['cgpa'] * 10).round().astype(int)
    elif 'Score_100' not in df.columns:
        df['Score_100'] = 75  # Default
    
    # Convert fee status
    if 'Fee_Status' in df.columns:
        df['Fee_Status'] = df['Fee_Status'].apply(lambda x: 'Paid' if str(x).lower() == 'yes' else 'Unpaid')
    
    # Convert extra activity
    if 'Extra_Activity' in df.columns:
        df['Extra_Activity'] = df['Extra_Activity'].apply(lambda x: 'Yes' if str(x).lower() == 'yes' else 'No')
    
    # Ensure required columns exist
    required_columns = ['student_id', 'Score_100', 'Attendance', 'Fee_Status', 'Extra_Activity']
    for col in required_columns:
        if col not in df.columns:
            # Set default values
            if col == 'student_id':
                df[col] = [f'STU{str(i+1).zfill(3)}' for i in range(len(df))]
            elif col in ['Score_100', 'Attendance']:
                df[col] = 75  # Default average
            elif col == 'Fee_Status':
                df[col] = 'Paid'
            elif col == 'Extra_Activity':
                df[col] = 'No'
    
    # Calculate risk factors
    def calculate_risk(row):
        risk_score = 0
        factors = []
        
        # Score factor (40% weight)
        score = row.get('Score_100', 75)
        if score < 40:
            risk_score += 40
            factors.append('Poor Academic Performance')
        elif score < 60:
            risk_score += 20
            factors.append('Below Average Performance')
        
        # Attendance factor (30% weight)
        attendance = row.get('Attendance', 75)
        if attendance < 60:
            risk_score += 30
            factors.append('Poor Attendance')
        elif attendance < 75:
            risk_score += 15
            factors.append('Low Attendance')
        
        # Fee status factor (20% weight)
        fee_status = str(row.get('Fee_Status', 'Paid')).lower()
        if fee_status in ['unpaid', 'pending', 'overdue']:
            risk_score += 20
            factors.append('Fee Payment Issues')
        
        # Extra activity factor (10% weight)
        extra_activity = str(row.get('Extra_Activity', 'No')).lower()
        if extra_activity in ['no', 'none', 'false']:
            risk_score += 10
            factors.append('No Extracurricular Engagement')
        
        # Determine status and probability
        if risk_score >= 60:
            status = 'High Risk'
            probability = min(0.9, risk_score / 100)
        elif risk_score >= 30:
            status = 'At Risk'
            probability = min(0.6, risk_score / 100)
        else:
            status = 'Safe'
            probability = max(0.1, risk_score / 100)
        
        return status, probability, factors
    
    # Apply risk analysis
    risk_data = df.apply(calculate_risk, axis=1)
    df['Status'] = [r[0] for r in risk_data]
    df['Dropout_Probability'] = [r[1] for r in risk_data]
    df['Risk_Factors'] = [r[2] for r in risk_data]
    
    # Generate recommendations
    def generate_recommendation(row):
        recommendations = []
        
        if row['Score_100'] < 60:
            recommendations.append('Provide additional tutoring and academic support')
        if row['Attendance'] < 75:
            recommendations.append('Monitor attendance closely and engage with parents')
        if str(row['Fee_Status']).lower() in ['unpaid', 'pending']:
            recommendations.append('Follow up on fee payment and provide financial counseling if needed')
        if str(row['Extra_Activity']).lower() in ['no', 'none']:
            recommendations.append('Encourage participation in extracurricular activities')
        
        if not recommendations:
            recommendations.append('Continue current performance and maintain engagement')
        
        return '; '.join(recommendations)
    
    df['Recommendation'] = df.apply(generate_recommendation, axis=1)
    
    return df

@router.get('/dashboard')
def mentor_dashboard(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "mentor":
        raise HTTPException(status_code=403, detail="Access denied")
    
    students = mentor_students_db.get(current_user["email"])
    if students is None or len(students) == 0:
        return {"students": [], "message": "Please import a CSV file first."}
    return {"students": students}

@router.get('/credentials')
def get_student_credentials(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "mentor":
        raise HTTPException(status_code=403, detail="Access denied")
    
    credentials = student_credentials_db.get(current_user["email"])
    if credentials is None or len(credentials) == 0:
        return {"credentials": [], "message": "No credentials generated. Please upload a CSV file first."}
    return {"credentials": credentials}
