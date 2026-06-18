import joblib
import pandas as pd
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'student_risk_model.joblib')
SCALER_PATH = os.path.join(os.path.dirname(__file__), 'scaler.joblib')
COLUMNS_PATH = os.path.join(os.path.dirname(__file__), 'model_columns.joblib')

final_model = joblib.load(MODEL_PATH)
final_scaler = joblib.load(SCALER_PATH)
model_columns = joblib.load(COLUMNS_PATH)

def get_recommendation(prob):
    if prob >= 0.6:
        return "Proactive support and monitoring needed. Offer academic support programs and connect with school counselors."
    elif prob >= 0.5:
        return "Monitor closely and provide early support. Suggest participation in extracurricular activities or peer mentoring."
    else:
        return "Continue to monitor academic progress and well-being."

def predict_dropout(student_dict):
    student_df = pd.DataFrame([student_dict])
    student_processed = pd.get_dummies(student_df)
    student_processed = student_processed.reindex(columns=model_columns, fill_value=0)
    student_scaled = final_scaler.transform(student_processed)
    prob = final_model.predict_proba(student_scaled)[:, 1][0]
    status = "At Risk of Dropping Out" if prob >= 0.5 else "Not Currently At Risk"
    recommendation = get_recommendation(prob)
    return {"Dropout_Probability": round(prob, 4), "Status": status, "Recommendation": recommendation}
