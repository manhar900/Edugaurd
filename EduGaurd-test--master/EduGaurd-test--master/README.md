# 🌐 **EduGuard – AI Counseling & Risk Analysis System**

> **Empowering students through intelligent academic guidance and data-driven insights.**

EduGuard is a modern AI-powered platform that provides **academic counseling, risk prediction, and personalized recommendations** to students.  
Built with **React + FastAPI**, it integrates machine learning models to analyze student performance and offer real-time guidance through a conversational AI counselor.

---

## 🚀 **Tech Stack Overview**

### 🖥️ Frontend
- **Framework:** [React](https://react.dev/) (with Vite)
- **Routing:** `react-router-dom`
- **State Management:** React Context API  
- **UI Libraries:**
  - `lucide-react` (for icons)
  - Custom CSS for clean, responsive UI
- **HTTP Requests:** Fetch API (in `src/utils/api.js`)

### ⚙️ Backend
- **Framework:** [FastAPI](https://fastapi.tiangolo.com/)
- **Authentication:**
  - JWT (via `python-jose`)
  - Password hashing with `passlib`
- **Data Handling:**
  - `pandas` for CSV parsing and data manipulation  
  - In-memory storage for demo mode
- **CORS:** Configured using `fastapi.middleware.cors.CORSMiddleware`

### 🧠 Machine Learning
- **Algorithm:** RandomForest Classifier  
- **Tools:** `scikit-learn`, `joblib`, `pandas`
- **Files:**
  - `student_risk_model.joblib`
  - `scaler.joblib`
  - `model_columns.joblib`
  - `College_Student_Risk_Datasetwithsolution.csv`

---

## 🧩 **System Architecture**

```
Frontend (React + Vite)
        │
        ▼
Backend API (FastAPI)
        │
        ▼
ML Engine (Risk Predictor + NLP Chat)
```

---

## 💬 **Core Features**

### 🤖 AI Counselor Chat
- Real-time interactive chatbot  
- Personalized responses based on student data  
- Guidance for academics, mental health, and career planning  

### 📊 Risk Analysis
- ML-powered dropout risk prediction  
- Considers:
  - Academic Scores  
  - Attendance  
  - Fee Status  
  - Extracurricular Activities  

### 💡 Personalized Recommendations
- Smart study improvement tips  
- Resource recommendations  
- Early intervention suggestions  

---

## 🧱 **Project Structure**

```
EduGuard/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── utils/api.js
│       └── AICounseling.jsx
│
└── backend/
    └── app/
        ├── main.py
        ├── routes/
        ├── ml/
        │   └── risk_predictor.py
        ├── models/
        └── data/
```

---

## ⚡ **Setup & Installation**

### 🧩 Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 💻 Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`  
Backend runs on: `http://localhost:8000`

---

## 🧠 **API Endpoints**

### 🎯 AI Counseling
| Method | Endpoint | Description |
|--------|-----------|-------------|
| `POST` | `/ai-counseling/chat` | Send message to AI counselor |
| `GET` | `/ai-counseling/student-analysis/{student_id}` | Get ML-based risk analysis |
| `GET` | `/ai-counseling/recommendations/{student_id}` | Fetch personalized suggestions |

#### Example:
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

---

## 🧮 **Machine Learning Integration**

The `RiskPredictor` automatically trains or loads a RandomForest model from disk.  
You can retrain using your dataset:

```python
from app.ml.risk_predictor import RiskPredictor

predictor = RiskPredictor()
predictor.train_model("your_dataset.csv")
```

---

## 🔒 **Security**
- JWT-based authentication for all routes  
- Role-based access (Students, Teachers)  
- CORS restricted to frontend origin  
- Password hashing for safe credential storage  

---

## 🧭 **Usage Guide**

### 🎓 For Students
- Log in to dashboard  
- Open **AI Counseling** tab  
- Chat with the AI Counselor or click quick-action buttons  
- View **risk analysis** and **recommendations**

### 🧑‍🏫 For Teachers
- Upload CSV of student data  
- Access analytics dashboard  
- Monitor student performance and risk levels  

---

## 🔧 **Troubleshooting**

| Issue | Solution |
|--------|-----------|
| **Model not loading** | Ensure model files exist in `backend/app/models/` |
| **CORS error** | Check `origins` in `main.py` |
| **Invalid token** | Re-login and verify JWT validity |

Enable debug logs by setting:
```python
logging.basicConfig(level="DEBUG")
```

---

## 🧠 **Future Enhancements**
- Integration with external educational APIs  
- Advanced NLP for improved chat understanding  
- Voice-based interaction  
- Multi-language support  
- Predictive insights for early academic intervention  

---

## 🧑‍💻 **Contributing**
Want to improve EduGuard? Follow these steps:
1. Fork the repository  
2. Create a new feature branch  
3. Commit your changes  
4. Submit a pull request  

When adding AI-related features:
- Update `ai_counseling.py`
- Reflect frontend changes in `AICounseling.jsx`
- Document new API routes  

---

## 🤝 **Support & Contact**
For support, feature requests, or collaboration:  
📧 **mayannk27kr@gmail.com**

> *“EduGuard — Because every student deserves intelligent guidance.”*

---

### 🌟 **Show your support**
If you like this project, don’t forget to **⭐ star** the repo and share it with others!
