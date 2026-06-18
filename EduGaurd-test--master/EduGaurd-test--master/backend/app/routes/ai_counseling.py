from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from app.utils.security import get_current_user
from app.routes.teacher import mentor_students_db
from app.ml.risk_predictor import risk_predictor

router = APIRouter(prefix="/ai-counseling", tags=["ai-counseling"])

class ChatMessage(BaseModel):
    message: str
    student_id: str

class ChatResponse(BaseModel):
    response: str
    recommendations: Optional[List[str]] = None
    risk_analysis: Optional[dict] = None

def analyze_student_risk(student_data):
    """Analyze student risk using ML model"""
    return risk_predictor.predict_risk(student_data)

def get_detailed_student_insights(student_data):
    """Generate detailed insights about student performance"""
    if not student_data:
        return {}
    
    insights = {
        'academic_status': 'Unknown',
        'attendance_status': 'Unknown',
        'risk_factors': [],
        'strengths': [],
        'improvement_areas': [],
        'specific_recommendations': []
    }
    
    # Academic performance analysis
    score = student_data.get('Score_100', 0)
    if score >= 85:
        insights['academic_status'] = 'Excellent'
        insights['strengths'].append('Outstanding academic performance')
    elif score >= 75:
        insights['academic_status'] = 'Good'
        insights['strengths'].append('Good academic performance')
    elif score >= 60:
        insights['academic_status'] = 'Average'
        insights['improvement_areas'].append('Academic performance needs improvement')
    else:
        insights['academic_status'] = 'Poor'
        insights['risk_factors'].append('Poor academic performance')
        insights['improvement_areas'].append('Urgent academic intervention needed')
    
    # Attendance analysis
    attendance = student_data.get('Attendance', 0)
    if attendance >= 90:
        insights['attendance_status'] = 'Excellent'
        insights['strengths'].append('Excellent attendance record')
    elif attendance >= 80:
        insights['attendance_status'] = 'Good'
        insights['strengths'].append('Good attendance')
    elif attendance >= 70:
        insights['attendance_status'] = 'Average'
        insights['improvement_areas'].append('Attendance could be better')
    else:
        insights['attendance_status'] = 'Poor'
        insights['risk_factors'].append('Poor attendance')
        insights['improvement_areas'].append('Critical attendance issues')
    
    # Fee status analysis
    fee_status = student_data.get('Fee_Status', 'Unknown')
    if fee_status == 'Unpaid':
        insights['risk_factors'].append('Outstanding fee payments')
        insights['improvement_areas'].append('Resolve fee payment issues')
    
    # Extra activity analysis
    extra_activity = student_data.get('Extra_Activity', 'No')
    if extra_activity == 'Yes':
        insights['strengths'].append('Active in extracurricular activities')
    else:
        insights['improvement_areas'].append('Consider joining extracurricular activities')
    
    # Generate specific recommendations based on data
    if score < 60:
        insights['specific_recommendations'].extend([
            f"Your current score is {score}/100. Focus on core subjects that need improvement",
            "Schedule regular study sessions with specific goals",
            "Seek help from teachers or tutors for difficult topics"
        ])
    
    if attendance < 80:
        insights['specific_recommendations'].extend([
            f"Your attendance is {attendance}%. Aim for at least 85% attendance",
            "Set daily reminders for classes",
            "Identify and address barriers to regular attendance"
        ])
    
    if fee_status == 'Unpaid':
        insights['specific_recommendations'].append("Contact the finance office to discuss payment options or financial aid")
    
    if extra_activity == 'No':
        insights['specific_recommendations'].append("Join at least one club or activity to enhance your overall development")
    
    return insights

def get_chatbot_response(user_input, student_data=None):
    """Generate AI counselor response based on user input and student data"""
    user_input_lower = user_input.lower()
    
    # Get detailed student insights if data is available
    student_insights = get_detailed_student_insights(student_data) if student_data else {}
    
    # Risk analysis queries
    if any(keyword in user_input_lower for keyword in ['risk', 'dropout', 'analysis', 'performance']):
        if student_data:
            risk_analysis = analyze_student_risk(student_data)
            if risk_analysis:
                response = f"📊 **Your Academic Risk Analysis**\n\n"
                response += f"🎯 **Current Status**: {risk_analysis['status']}\n"
                response += f"📈 **Risk Probability**: {risk_analysis['probability']*100:.1f}%\n\n"
                
                # Add detailed breakdown
                if student_insights:
                    response += f"📚 **Academic Performance**: {student_insights['academic_status']} ({student_data.get('Score_100', 0)}/100)\n"
                    response += f"📅 **Attendance**: {student_insights['attendance_status']} ({student_data.get('Attendance', 0)}%)\n"
                    response += f"💳 **Fee Status**: {student_data.get('Fee_Status', 'Unknown')}\n"
                    response += f"🎭 **Extra Activities**: {student_data.get('Extra_Activity', 'Unknown')}\n\n"
                
                if student_insights.get('risk_factors'):
                    response += f"⚠️ **Risk Factors**:\n"
                    for factor in student_insights['risk_factors']:
                        response += f"• {factor}\n"
                    response += "\n"
                
                if student_insights.get('strengths'):
                    response += f"✅ **Your Strengths**:\n"
                    for strength in student_insights['strengths']:
                        response += f"• {strength}\n"
                    response += "\n"
                
                response += f"💡 **Recommendation**: {risk_analysis['recommendation']}\n\n"
                response += f"🎯 **Action Plan**: {risk_analysis['detailed_solution']}"
                
                return response, student_insights.get('specific_recommendations', []), risk_analysis
        return "I'd be happy to analyze your risk profile, but I need access to your academic data first. Please make sure you're logged in as a student.", [], None
    
    # Study help queries
    elif any(keyword in user_input_lower for keyword in ['study', 'help', 'struggling', 'difficult', 'homework', 'assignment']):
        if student_data:
            score = student_data.get('Score_100', 0)
            recommendations = []
            
            if score < 60:
                recommendations.extend([
                    f"Your current score is {score}/100. Let's create a focused improvement plan",
                    "Identify your weakest subjects and prioritize them",
                    "Schedule daily 2-hour focused study sessions",
                    "Use active recall and spaced repetition techniques"
                ])
            elif score < 75:
                recommendations.extend([
                    f"You're doing okay with {score}/100, but there's room for improvement",
                    "Focus on understanding concepts rather than memorization",
                    "Practice past papers and mock tests regularly"
                ])
            else:
                recommendations.extend([
                    f"Great job with {score}/100! Let's maintain this excellence",
                    "Help other students - teaching reinforces your own learning",
                    "Challenge yourself with advanced topics"
                ])
            
            recommendations.extend([
                "Create a distraction-free study environment",
                "Take regular breaks using the Pomodoro technique",
                "Form study groups with motivated classmates",
                "Seek help from teachers during office hours"
            ])
            
            response = f"📚 **Personalized Study Guidance**\n\nBased on your current performance ({student_data.get('Score_100', 0)}/100), here's my advice:"
        else:
            recommendations = [
                "Create a structured study schedule",
                "Use active learning techniques",
                "Form study groups with classmates",
                "Seek help from teachers during office hours",
                "Use online resources and tutorials"
            ]
            response = "📚 **Study Help**\n\nHere are some proven study strategies:"
        
        return response, recommendations, None
    
    # Attendance queries
    elif any(keyword in user_input_lower for keyword in ['attendance', 'absent', 'miss class', 'skip']):
        if student_data:
            attendance = student_data.get('Attendance', 0)
            recommendations = []
            
            if attendance < 70:
                recommendations.extend([
                    f"Your attendance is {attendance}% - this is critically low!",
                    "Immediate action needed: attend ALL remaining classes",
                    "Meet with your academic advisor this week",
                    "Identify specific barriers preventing attendance"
                ])
            elif attendance < 80:
                recommendations.extend([
                    f"Your attendance is {attendance}% - needs improvement",
                    "Aim for at least 85% attendance this semester",
                    "Set multiple alarms and reminders"
                ])
            else:
                recommendations.extend([
                    f"Good job with {attendance}% attendance!",
                    "Maintain this consistency"
                ])
            
            recommendations.extend([
                "Create a morning routine to ensure punctuality",
                "Find an accountability partner in your class",
                "Understand that each class builds on the previous one",
                "Communicate with professors about any unavoidable absences"
            ])
            
            response = f"📅 **Attendance Analysis**\n\nYour current attendance is {attendance}%. Here's what you need to know:"
        else:
            recommendations = [
                "Set multiple alarms and reminders",
                "Find an accountability partner",
                "Understand the importance of each class",
                "Communicate with professors about absences",
                "Create a morning routine"
            ]
            response = "📅 **Attendance Improvement**\n\nAttendance is crucial for academic success. Here are strategies:"
        
        return response, recommendations, None
    
    # Stress and mental health
    elif any(keyword in user_input_lower for keyword in ['stress', 'anxiety', 'overwhelmed', 'mental health', 'pressure', 'worried']):
        recommendations = [
            "Practice deep breathing exercises (4-7-8 technique)",
            "Break large tasks into smaller, manageable chunks",
            "Maintain a regular sleep schedule (7-8 hours)",
            "Exercise regularly - even 20 minutes daily helps",
            "Talk to friends, family, or counselors about your feelings"
        ]
        
        if student_data:
            score = student_data.get('Score_100', 0)
            attendance = student_data.get('Attendance', 0)
            
            if score < 60 or attendance < 70:
                recommendations.insert(0, "Your academic stress might be related to performance - let's address the root causes")
                recommendations.append("Consider academic support services to reduce performance anxiety")
        
        response = "🧠 **Mental Health & Stress Management**\n\nI understand you're feeling stressed. Your mental health is just as important as your academics:"
        return response, recommendations, None
    
    # Career guidance
    elif any(keyword in user_input_lower for keyword in ['career', 'future', 'job', 'profession', 'internship']):
        recommendations = []
        
        if student_data:
            score = student_data.get('Score_100', 0)
            extra_activity = student_data.get('Extra_Activity', 'No')
            department = student_data.get('department', 'Unknown')
            
            if score >= 75:
                recommendations.append("Your strong academic performance opens many career doors")
            
            if extra_activity == 'Yes':
                recommendations.append("Your extracurricular involvement shows leadership potential")
            else:
                recommendations.append("Consider joining clubs or activities to build leadership skills")
            
            if department != 'Unknown':
                recommendations.append(f"Explore career paths specific to {department}")
        
        recommendations.extend([
            "Research internship opportunities in your field",
            "Network with professionals through LinkedIn and events",
            "Develop both technical and soft skills",
            "Attend career fairs and industry workshops",
            "Consider informational interviews with professionals",
            "Build a strong portfolio or resume",
            "Stay updated with industry trends"
        ])
        
        response = "🚀 **Career Guidance**\n\nLet's plan your future career path:"
        return response, recommendations, None
    
    # Fee and financial queries
    elif any(keyword in user_input_lower for keyword in ['fee', 'payment', 'financial', 'money', 'scholarship']):
        if student_data and student_data.get('Fee_Status') == 'Unpaid':
            recommendations = [
                "Contact the finance office immediately to discuss your situation",
                "Explore scholarship and financial aid opportunities",
                "Consider payment plan options",
                "Look into part-time work opportunities",
                "Speak with the financial aid counselor"
            ]
            response = "💰 **Financial Assistance**\n\nI see you have outstanding fees. Here's how to address this:"
        else:
            recommendations = [
                "Explore scholarship opportunities for future semesters",
                "Learn about financial planning and budgeting",
                "Consider part-time work for extra income",
                "Look into merit-based awards"
            ]
            response = "💰 **Financial Planning**\n\nHere are some financial tips for students:"
        
        return response, recommendations, None
    
    # FAQ
    elif 'faq' in user_input_lower:
        response = """❓ **Frequently Asked Questions**

**Q: What factors influence dropout risk?**
A: Key factors include attendance (30%), academic performance (40%), fee status (20%), and extracurricular participation (10%).

**Q: How can I improve my academic performance?**
A: Focus on regular attendance, active participation, consistent study habits, and seeking help when needed.

**Q: What support services are available?**
A: We offer tutoring, counseling services, financial aid guidance, academic advising, and career counseling.

**Q: How is my risk level calculated?**
A: We use machine learning to analyze your attendance, grades, fee status, and activity participation to predict academic success."""
        return response, [], None
    
    # Resources
    elif 'resources' in user_input_lower:
        response = """📚 **Available Resources**

🎓 **Academic Support:**
- Tutoring Center (free peer tutoring)
- Study Groups (organized by subject)
- Online Learning Platforms (Khan Academy, Coursera)
- Library Resources & Study Spaces

🧠 **Mental Health & Wellness:**
- Counseling Services (confidential support)
- Stress Management Workshops
- Peer Support Groups
- Meditation & Mindfulness Sessions

💰 **Financial Support:**
- Scholarship Information & Applications
- Financial Aid Office (payment plans)
- Emergency Fund Programs
- Part-time Job Opportunities

📈 **Career Services:**
- Career Counseling (one-on-one sessions)
- Resume Building Workshops
- Job Placement Assistance
- Industry Networking Events"""
        return response, [], None
    
    # Personal greeting or general conversation
    elif any(keyword in user_input_lower for keyword in ['hello', 'hi', 'hey', 'good morning', 'good afternoon']):
        if student_data:
            name = student_data.get('name', 'Student')
            score = student_data.get('Score_100', 0)
            attendance = student_data.get('Attendance', 0)
            
            response = f"Hello {name}! 👋\n\n"
            response += f"I'm your AI counselor, and I'm here to help you succeed. "
            response += f"I can see you currently have a {score}/100 score and {attendance}% attendance. "
            response += f"How can I assist you today?"
        else:
            response = "Hello! 👋 I'm your AI counselor. I'm here to help with your academic journey, provide study advice, analyze your performance, and support your overall well-being. What would you like to discuss?"
        
        return response, [], None
    
    # Default response with personalized touch
    else:
        if student_data:
            name = student_data.get('name', 'Student')
            response = f"Hi {name}! I'm here to help with your academic success. "
        else:
            response = "I'm here to help with your academic journey! "
        
        response += """You can ask me about:

🎯 **Academic Support:**
• "Analyze my risk" - Get detailed performance analysis
• "Help me study" - Personalized study strategies
• "Improve my attendance" - Attendance improvement tips

🧠 **Personal Development:**
• "I'm feeling stressed" - Mental health support
• "Career guidance" - Future planning advice
• "Show me resources" - Available support services

💬 **Just talk to me naturally!** I understand context and can provide personalized advice based on your academic data.

What would you like to discuss?"""
        
        return response, [], None

@router.post("/chat", response_model=ChatResponse)
async def chat_with_ai(chat_message: ChatMessage, current_user: dict = Depends(get_current_user)):
    """Handle chat messages with AI counselor"""
    if current_user["role"] != "student":
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Get student data
    student_data = None
    for students in mentor_students_db.values():
        for student in students:
            if str(student.get('student_id') or student.get('StudentID') or student.get('ID')) == str(chat_message.student_id):
                student_data = student
                break
        if student_data:
            break
    
    # Generate response
    response, recommendations, risk_analysis = get_chatbot_response(chat_message.message, student_data)
    
    return ChatResponse(
        response=response,
        recommendations=recommendations,
        risk_analysis=risk_analysis
    )

@router.get("/student-analysis/{student_id}")
async def get_student_analysis(student_id: str, current_user: dict = Depends(get_current_user)):
    """Get comprehensive student risk analysis"""
    if current_user["role"] != "student":
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Get student data
    student_data = None
    for students in mentor_students_db.values():
        for student in students:
            if str(student.get('student_id') or student.get('StudentID') or student.get('ID')) == str(student_id):
                student_data = student
                break
        if student_data:
            break
    
    if not student_data:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Perform risk analysis
    risk_analysis = analyze_student_risk(student_data)
    
    if not risk_analysis:
        raise HTTPException(status_code=500, detail="Unable to perform risk analysis")
    
    return {
        "student_id": student_id,
        "analysis": risk_analysis,
        "student_data": {
            "score": student_data.get('Score_100', 0),
            "attendance": student_data.get('Attendance', 0),
            "fee_status": student_data.get('Fee_Status', 'Unknown'),
            "extra_activity": student_data.get('Extra_Activity', 'Unknown')
        }
    }

@router.get("/recommendations/{student_id}")
async def get_personalized_recommendations(student_id: str, current_user: dict = Depends(get_current_user)):
    """Get personalized recommendations based on student profile"""
    if current_user["role"] != "student":
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Get student data
    student_data = None
    for students in mentor_students_db.values():
        for student in students:
            if str(student.get('student_id') or student.get('StudentID') or student.get('ID')) == str(student_id):
                student_data = student
                break
        if student_data:
            break
    
    if not student_data:
        raise HTTPException(status_code=404, detail="Student not found")
    
    recommendations = []
    
    # Attendance-based recommendations
    attendance = student_data.get('Attendance', 0)
    if attendance < 75:
        recommendations.extend([
            "Improve attendance - aim for at least 75% attendance",
            "Set daily reminders for classes",
            "Communicate with professors about any issues"
        ])
    
    # Score-based recommendations
    score = student_data.get('Score_100', 0)
    if score < 60:
        recommendations.extend([
            "Focus on improving academic performance",
            "Seek tutoring or additional help",
            "Review study methods and techniques"
        ])
    
    # Fee status recommendations
    fee_status = student_data.get('Fee_Status', '')
    if fee_status == 'Unpaid':
        recommendations.extend([
            "Address fee payment issues promptly",
            "Explore financial aid options",
            "Contact the financial aid office for assistance"
        ])
    
    # Extra activity recommendations
    extra_activity = student_data.get('Extra_Activity', '')
    if extra_activity == 'No':
        recommendations.extend([
            "Consider joining extracurricular activities",
            "Participate in clubs or organizations",
            "Engage in community service or volunteer work"
        ])
    
    # General recommendations
    recommendations.extend([
        "Maintain regular communication with advisors",
        "Utilize campus resources and support services",
        "Develop good time management skills",
        "Build relationships with peers and faculty"
    ])
    
    return {
        "student_id": student_id,
        "recommendations": recommendations[:10]  # Limit to top 10
    }

@router.get("/student-insights/{student_id}")
async def get_student_insights(student_id: str, current_user: dict = Depends(get_current_user)):
    """Get detailed student insights and performance breakdown"""
    if current_user["role"] != "student":
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Get student data
    student_data = None
    for students in mentor_students_db.values():
        for student in students:
            if str(student.get('student_id') or student.get('StudentID') or student.get('ID')) == str(student_id):
                student_data = student
                break
        if student_data:
            break
    
    if not student_data:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Get detailed insights
    insights = get_detailed_student_insights(student_data)
    
    # Add additional context
    insights['student_profile'] = {
        'name': student_data.get('name', 'Unknown'),
        'student_id': student_data.get('student_id', student_id),
        'department': student_data.get('department', 'Unknown'),
        'semester': student_data.get('semester', 'Unknown'),
        'cgpa': student_data.get('cgpa', 'Unknown')
    }
    
    # Performance metrics
    insights['performance_metrics'] = {
        'score': student_data.get('Score_100', 0),
        'attendance': student_data.get('Attendance', 0),
        'fee_status': student_data.get('Fee_Status', 'Unknown'),
        'extra_activity': student_data.get('Extra_Activity', 'No'),
        'behavior': student_data.get('behavior', 'Unknown')
    }
    
    # Calculate overall performance score
    score = student_data.get('Score_100', 0)
    attendance = student_data.get('Attendance', 0)
    fee_bonus = 5 if student_data.get('Fee_Status') == 'Paid' else 0
    activity_bonus = 5 if student_data.get('Extra_Activity') == 'Yes' else 0
    
    overall_score = (score * 0.4 + attendance * 0.3 + fee_bonus + activity_bonus)
    insights['overall_performance'] = {
        'score': round(overall_score, 1),
        'grade': 'A' if overall_score >= 85 else 'B' if overall_score >= 75 else 'C' if overall_score >= 60 else 'D'
    }
    
    return {
        "student_id": student_id,
        "insights": insights
    }