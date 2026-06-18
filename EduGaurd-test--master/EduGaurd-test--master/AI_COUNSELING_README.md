# EduGuard AI Counseling System

## Overview
The AI Counseling system provides intelligent academic guidance and risk analysis for students using machine learning models. It integrates with the existing EduGuard platform to offer personalized recommendations and real-time chat support.

## Features

### 🤖 AI Counselor Chat
- Real-time conversational interface
- Personalized responses based on student data
- Risk analysis and academic guidance
- Study strategies and resource recommendations

### 📊 Risk Analysis
- ML-powered dropout risk prediction
- Real-time risk assessment based on:
  - Academic scores (Score_100)
  - Attendance percentage
  - Fee payment status
  - Extracurricular activity participation

### 💡 Personalized Recommendations
- Tailored suggestions based on student profile
- Academic improvement strategies
- Resource recommendations
- Intervention suggestions

## Backend Implementation

### New API Endpoints

#### AI Counseling Routes (`/ai-counseling`)
- `POST /ai-counseling/chat` - Send messages to AI counselor
- `GET /ai-counseling/student-analysis/{student_id}` - Get risk analysis
- `GET /ai-counseling/recommendations/{student_id}` - Get personalized recommendations

### ML Model Integration
- **Risk Predictor**: `backend/app/ml/risk_predictor.py`
- **Model Files**: Stored in `backend/app/models/`
  - `student_risk_model.joblib` - Trained RandomForest model
  - `scaler.joblib` - Feature scaler
  - `model_columns.joblib` - Model feature columns
  - `College_Student_Risk_Datasetwithsolution.csv` - Solution lookup data

### Chat Response System
The AI counselor can handle various types of queries:

1. **Risk Analysis**: "risk", "dropout", "analysis", "performance"
2. **Study Help**: "study", "help", "struggling", "difficult"
3. **Attendance**: "attendance", "absent", "miss class"
4. **Mental Health**: "stress", "anxiety", "overwhelmed"
5. **Career Guidance**: "career", "future", "job", "profession"
6. **Resources**: "resources", "faq"

## Frontend Implementation

### Updated Components
- **AICounseling.jsx**: Main chat interface with real-time messaging
- **AICounseling.css**: Enhanced styling with dark theme
- **API Integration**: New functions in `src/utils/api.js`

### Key Features
- Real-time chat with typing indicators
- Risk analysis sidebar with visual indicators
- Personalized recommendations display
- Quick action buttons for common queries
- Responsive design for mobile devices

## Installation & Setup

### Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the server:
   ```bash
   python start_server.py
   ```
   Or using uvicorn directly:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup
1. Navigate to frontend directory:
   ```bash
   cd src
   ```

2. Install dependencies (if not already done):
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Usage

### For Students
1. **Access AI Counseling**: Navigate to the AI Counseling section in the student dashboard
2. **Chat Interface**: Type messages or use quick action buttons
3. **Risk Analysis**: Ask about "risk analysis" to get personalized risk assessment
4. **Get Recommendations**: View personalized recommendations in the sidebar
5. **Study Help**: Ask for study strategies, attendance tips, or career guidance

### Sample Queries
- "What's my risk analysis?"
- "I need help with studying"
- "How can I improve my attendance?"
- "I'm feeling stressed about exams"
- "What career options do I have?"
- "Show me available resources"

## API Examples

### Chat with AI Counselor
```javascript
const response = await fetch('/ai-counseling/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    message: "I need help with my studies",
    student_id: "12345"
  })
});
```

### Get Risk Analysis
```javascript
const analysis = await fetch(`/ai-counseling/student-analysis/${studentId}`, {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## Model Training

The system includes a default model trainer that creates a basic RandomForest model if no pre-trained model exists. For production use, train the model with actual student data:

```python
from app.ml.risk_predictor import RiskPredictor

# Initialize and train with your data
predictor = RiskPredictor()
# Model will auto-train if no existing model found
```

## Security Features
- JWT token authentication required for all endpoints
- Student data access restricted to authenticated users
- Role-based access control (students can only access their own data)

## Troubleshooting

### Common Issues
1. **Model Loading Errors**: Ensure model files exist in `backend/app/models/`
2. **Authentication Errors**: Verify JWT token is valid and included in requests
3. **CORS Issues**: Check CORS settings in `main.py` for frontend URL

### Debug Mode
Enable debug logging by setting log level to "debug" in the startup script.

## Future Enhancements
- Integration with external educational APIs
- Advanced NLP for better conversation understanding
- Predictive analytics for early intervention
- Multi-language support
- Voice interaction capabilities

## Contributing
When adding new features to the AI counseling system:
1. Update the chatbot response logic in `ai_counseling.py`
2. Add corresponding frontend handling in `AICounseling.jsx`
3. Update API documentation
4. Test with various student scenarios

## Support
For technical support or questions about the AI counseling system, refer to the main EduGuard documentation or contact the development team.