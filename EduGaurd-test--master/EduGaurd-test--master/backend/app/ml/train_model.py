import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib

df=pd.read_csv('finally_done.csv')
df_processed=pd.get_dummies(df,columns=['Fee_Status','Extra_Activity'],drop_first=True)
X=df_processed.drop('Dropout_Risk',axis=1)
y=df_processed['Dropout_Risk']
model_columns=list(X.columns)
X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=0.2,random_state=42,stratify=y)
scaler=StandardScaler()
X_train_scaled=scaler.fit_transform(X_train)
X_test_scaled=scaler.transform(X_test)
model=RandomForestClassifier(n_estimators=100,max_depth=10,min_samples_leaf=1,random_state=42,class_weight='balanced')
model.fit(X_train_scaled,y_train)
y_pred=model.predict(X_test_scaled)
accuracy=accuracy_score(y_test,y_pred)
print(f"Model Accuracy on Test Data: {accuracy:.4f} ---")
final_scaler=StandardScaler()
X_scaled_final=final_scaler.fit_transform(X)
final_model=RandomForestClassifier(n_estimators=100,max_depth=10,min_samples_leaf=1,random_state=42,class_weight='balanced')
final_model.fit(X_scaled_final,y)
joblib.dump(final_model,'student_risk_model.joblib')
joblib.dump(final_scaler,'scaler.joblib')
joblib.dump(model_columns,'model_columns.joblib')

def get_recommendation(prob):
    if prob>=0.6:
        return "Proactive support and monitoring needed. Offer academic support programs and connect with school counselors."
    elif prob>=0.5:
        return "Monitor closely and provide early support. Suggest participation in extracurricular activities or peer mentoring."
    else:
        return "Continue to monitor academic progress and well-being."

def predict_dropout(student_dict):
    student_df=pd.DataFrame([student_dict])
    student_processed=pd.get_dummies(student_df)
    student_processed=student_processed.reindex(columns=model_columns,fill_value=0)
    student_scaled=final_scaler.transform(student_processed)
    prob=final_model.predict_proba(student_scaled)[:,1][0]
    status="At Risk of Dropping Out" if prob>=0.5 else "Not Currently At Risk"
    recommendation=get_recommendation(prob)
    return {"Dropout_Probability":round(prob,4),"Status":status,"Recommendation":recommendation}