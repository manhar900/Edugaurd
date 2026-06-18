import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
import joblib
import os

class RiskPredictor:
    def __init__(self, model_dir="backend/app/models"):
        self.model_dir = model_dir
        self.model = None
        self.scaler = None
        self.model_columns = None
        self.solution_df = None
        
        # File paths
        self.model_file = os.path.join(model_dir, 'student_risk_model.joblib')
        self.scaler_file = os.path.join(model_dir, 'scaler.joblib')
        self.columns_file = os.path.join(model_dir, 'model_columns.joblib')
        self.solution_file = os.path.join(model_dir, 'College_Student_Risk_Datasetwithsolution.csv')
        
        self.load_models()
    
    def load_models(self):
        """Load pre-trained models and data"""
        try:
            if os.path.exists(self.model_file):
                self.model = joblib.load(self.model_file)
            if os.path.exists(self.scaler_file):
                self.scaler = joblib.load(self.scaler_file)
            if os.path.exists(self.columns_file):
                self.model_columns = joblib.load(self.columns_file)
            if os.path.exists(self.solution_file):
                self.solution_df = pd.read_csv(self.solution_file)
                
            print("✅ ML models loaded successfully")
        except Exception as e:
            print(f"⚠️ Error loading models: {e}")
            self.train_default_model()
    
    def train_default_model(self):
        """Train a basic model if no pre-trained model exists"""
        print("🔄 Training default model...")
        
        # Create sample training data
        sample_data = {
            'Score_100': [45, 85, 60, 92, 30, 75, 88, 55, 95, 40],
            'Attendance': [60, 95, 70, 88, 45, 80, 92, 65, 98, 50],
            'Fee_Status': ['Unpaid', 'Paid', 'Paid', 'Paid', 'Unpaid', 'Paid', 'Paid', 'Unpaid', 'Paid', 'Unpaid'],
            'Extra_Activity': ['No', 'Yes', 'No', 'Yes', 'No', 'Yes', 'Yes', 'No', 'Yes', 'No'],
            'Dropout_Risk': [1, 0, 0, 0, 1, 0, 0, 1, 0, 1]
        }
        
        df = pd.DataFrame(sample_data)
        df_processed = pd.get_dummies(df, columns=['Fee_Status', 'Extra_Activity'], drop_first=True)
        
        X = df_processed.drop('Dropout_Risk', axis=1)
        y = df_processed['Dropout_Risk']
        
        self.model_columns = list(X.columns)
        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X)
        
        self.model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42, class_weight='balanced')
        self.model.fit(X_scaled, y)
        
        # Save models
        os.makedirs(self.model_dir, exist_ok=True)
        joblib.dump(self.model, self.model_file)
        joblib.dump(self.scaler, self.scaler_file)
        joblib.dump(self.model_columns, self.columns_file)
        
        # Create sample solution data
        solution_data = {
            'Dropout_Risk': [0, 1, 2],
            'Detailed_Solution': [
                "Continue current academic path with regular monitoring and support.",
                "Implement targeted interventions: improve study habits, increase attendance, seek tutoring support.",
                "Immediate intensive support required: academic counseling, financial aid assistance, mentorship program enrollment."
            ]
        }
        self.solution_df = pd.DataFrame(solution_data)
        self.solution_df.to_csv(self.solution_file, index=False)
        
        print("✅ Default model trained and saved")
    
    def predict_risk(self, student_data):
        """Predict dropout risk for a student"""
        if not all([self.model, self.scaler, self.model_columns]):
            return None
        
        try:
            # Prepare student data
            student_df = pd.DataFrame([{
                'Score_100': student_data.get('Score_100', 0),
                'Attendance': student_data.get('Attendance', 0),
                'Fee_Status': student_data.get('Fee_Status', 'Paid'),
                'Extra_Activity': student_data.get('Extra_Activity', 'No')
            }])
            
            # Process data
            student_processed = pd.get_dummies(student_df)
            student_reindexed = student_processed.reindex(columns=self.model_columns, fill_value=0)
            student_scaled = self.scaler.transform(student_reindexed)
            
            # Predict
            prob = self.model.predict_proba(student_scaled)[:, 1][0]
            recommendation, risk_level = self.get_recommendation_and_level(prob)
            detailed_solution = self.get_detailed_solution(risk_level)
            
            return {
                'probability': round(prob, 4),
                'risk_level': risk_level,
                'status': "At Risk" if prob >= 0.5 else "Not At Risk",
                'recommendation': recommendation,
                'detailed_solution': detailed_solution
            }
        except Exception as e:
            print(f"Error in prediction: {e}")
            return None
    
    def get_recommendation_and_level(self, prob):
        """Generate recommendation and risk level from probability"""
        if prob >= 0.6:
            level = 2  # High Risk
            recommendation = "High Risk: Proactive support and monitoring needed."
        elif prob >= 0.5:
            level = 1  # Moderate Risk
            recommendation = "Moderate Risk: Monitor closely and provide early support."
        else:
            level = 0  # Low Risk
            recommendation = "Low Risk: Continue to monitor academic progress."
        return recommendation, level
    
    def get_detailed_solution(self, risk_level):
        """Get detailed solution based on risk level"""
        if self.solution_df is None or self.solution_df.empty:
            return "Solution data not available."
        
        matching_solutions = self.solution_df[self.solution_df['Dropout_Risk'] == risk_level]
        if not matching_solutions.empty:
            return matching_solutions['Detailed_Solution'].iloc[0]
        else:
            return "No comparable solution found in the dataset."

# Global instance
risk_predictor = RiskPredictor()