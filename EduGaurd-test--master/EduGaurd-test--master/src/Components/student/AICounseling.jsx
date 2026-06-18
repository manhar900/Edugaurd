import React, { useState, useEffect } from 'react';
import { Send, Bot, User, Paperclip, Mic, MoreVertical, AlertCircle, TrendingUp, BookOpen, Calendar, Award } from 'lucide-react';
import { sendChatMessage, getStudentAnalysis, getPersonalizedRecommendations, getStudentInsights } from '../../utils/api';
import './AICounseling.css';

const AICounseling = () => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [studentAnalysis, setStudentAnalysis] = useState(null);
  const [studentInsights, setStudentInsights] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState(null);

  // Get user data from localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');
  const studentId = user.student_id || user.id;

  useEffect(() => {
    // Load initial data and set welcome message
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    if (!studentId || !token) return;
    
    try {
      // Load all student data
      const [analysis, insights, recs] = await Promise.all([
        getStudentAnalysis(studentId, token).catch(() => null),
        getStudentInsights(studentId, token).catch(() => null),
        getPersonalizedRecommendations(studentId, token).catch(() => null)
      ]);
      
      setStudentAnalysis(analysis);
      setStudentInsights(insights);
      setRecommendations(recs?.recommendations || []);
      
      // Set personalized welcome message
      const studentName = insights?.insights?.student_profile?.name || 'Student';
      const welcomeMessage = {
        id: 1,
        type: 'bot',
        message: `Hello ${studentName}! 👋\n\nI'm your AI counselor and I'm here to help you succeed academically. I have access to your academic data and can provide personalized guidance.\n\nYou can ask me about:\n• Your risk analysis and performance\n• Study strategies and tips\n• Attendance improvement\n• Career guidance\n• Stress management\n• Available resources\n\nHow can I assist you today?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages([welcomeMessage]);
      
    } catch (error) {
      console.error('Error loading initial data:', error);
      // Set default welcome message
      const defaultMessage = {
        id: 1,
        type: 'bot',
        message: 'Hello! I\'m your AI counselor. I can help you with academic guidance, risk analysis, study strategies, and more. How can I assist you today?',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([defaultMessage]);
    }
  };

  const loadStudentAnalysis = async () => {
    if (!studentId || !token) return;
    
    try {
      const analysis = await getStudentAnalysis(studentId, token);
      setStudentAnalysis(analysis);
    } catch (error) {
      console.error('Error loading student analysis:', error);
    }
  };

  const loadRecommendations = async () => {
    if (!studentId || !token) return;
    
    try {
      const recs = await getPersonalizedRecommendations(studentId, token);
      setRecommendations(recs.recommendations || []);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    }
  };

  const quickActions = [
    'Study Tips',
    'Schedule Tutoring',
    'Career Guidance',
    'Stress Management',
    'Exam Preparation'
  ];

  const handleSend = async () => {
    if (!message.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      message: message.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMessage]);
    const currentMessage = message.trim();
    setMessage('');
    setIsLoading(true);
    setError(null);

    try {
      if (!studentId || !token) {
        throw new Error('Authentication required');
      }

      const response = await sendChatMessage(currentMessage, studentId, token);
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: response.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        recommendations: response.recommendations,
        riskAnalysis: response.risk_analysis
      };
      
      setMessages(prev => [...prev, botMessage]);

      // If risk analysis was provided, update the analysis state
      if (response.risk_analysis) {
        setStudentAnalysis({ analysis: response.risk_analysis });
      }

    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message. Please try again.');
      
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        message: 'I apologize, but I\'m having trouble connecting right now. Please try again in a moment.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = async (action) => {
    setMessage(action);
    // Auto-send the quick action
    setTimeout(() => {
      handleSend();
    }, 100);
  };

  return (
    <div className="ai-counseling">
      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-info">
            <div className="bot-avatar">
              <Bot size={24} />
            </div>
            <div>
              <h2>AI Counselor</h2>
              <span className="status">Online • Ready to help</span>
            </div>
          </div>
          <button className="options-btn">
            <MoreVertical size={20} />
          </button>
        </div>

        <div className="messages-container">
          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.type}`}>
              <div className="message-avatar">
                {msg.type === 'bot' ? <Bot size={20} /> : <User size={20} />}
              </div>
              <div className="message-content">
                <p>{msg.message}</p>
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="message-recommendations">
                    <strong>Recommendations:</strong>
                    <ul>
                      {msg.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <span className="message-time">{msg.time}</span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message bot">
              <div className="message-avatar">
                <Bot size={20} />
              </div>
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}
        </div>

        <div className="quick-actions">
          {quickActions.map((action, index) => (
            <button 
              key={index} 
              className="quick-action-btn"
              onClick={() => setMessage(action)}
            >
              {action}
            </button>
          ))}
        </div>

        <div className="chat-input">
          <button className="attach-btn">
            <Paperclip size={20} />
          </button>
          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="voice-btn">
            <Mic size={20} />
          </button>
          <button className="send-btn" onClick={handleSend}>
            <Send size={20} />
          </button>
        </div>
      </div>

      <div className="counseling-sidebar">
        {/* Student Profile Section */}
        {studentInsights?.insights?.student_profile && (
          <div className="sidebar-section">
            <h3><User size={16} /> Student Profile</h3>
            <div className="student-profile">
              <div className="profile-info">
                <div className="profile-item">
                  <span>Name:</span>
                  <span>{studentInsights.insights.student_profile.name}</span>
                </div>
                <div className="profile-item">
                  <span>ID:</span>
                  <span>{studentInsights.insights.student_profile.student_id}</span>
                </div>
                <div className="profile-item">
                  <span>Department:</span>
                  <span>{studentInsights.insights.student_profile.department}</span>
                </div>
                {studentInsights.insights.student_profile.semester !== 'Unknown' && (
                  <div className="profile-item">
                    <span>Semester:</span>
                    <span>{studentInsights.insights.student_profile.semester}</span>
                  </div>
                )}
              </div>
              {studentInsights.insights.overall_performance && (
                <div className="overall-grade">
                  <div className="grade-display">
                    <span className="grade-letter">{studentInsights.insights.overall_performance.grade}</span>
                    <span className="grade-score">{studentInsights.insights.overall_performance.score}/100</span>
                  </div>
                  <span className="grade-label">Overall Performance</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Performance Metrics */}
        {studentInsights?.insights?.performance_metrics && (
          <div className="sidebar-section">
            <h3><BookOpen size={16} /> Performance Metrics</h3>
            <div className="performance-metrics">
              <div className="metric-card">
                <div className="metric-value">{studentInsights.insights.performance_metrics.score}/100</div>
                <div className="metric-label">Academic Score</div>
                <div className={`metric-status ${studentInsights.insights.academic_status?.toLowerCase()}`}>
                  {studentInsights.insights.academic_status}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-value">{studentInsights.insights.performance_metrics.attendance}%</div>
                <div className="metric-label">Attendance</div>
                <div className={`metric-status ${studentInsights.insights.attendance_status?.toLowerCase()}`}>
                  {studentInsights.insights.attendance_status}
                </div>
              </div>
              <div className="metric-card">
                <div className="metric-value">{studentInsights.insights.performance_metrics.fee_status}</div>
                <div className="metric-label">Fee Status</div>
              </div>
              <div className="metric-card">
                <div className="metric-value">{studentInsights.insights.performance_metrics.extra_activity}</div>
                <div className="metric-label">Extra Activities</div>
              </div>
            </div>
          </div>
        )}

        {/* Risk Analysis Section */}
        {studentAnalysis && (
          <div className="sidebar-section">
            <h3><TrendingUp size={16} /> Risk Analysis</h3>
            <div className="risk-analysis">
              <div className={`risk-status ${studentAnalysis.analysis?.status === 'At Risk' ? 'high-risk' : 'low-risk'}`}>
                <AlertCircle size={16} />
                <span>{studentAnalysis.analysis?.status || 'Unknown'}</span>
              </div>
              <div className="risk-probability">
                Risk Level: {((studentAnalysis.analysis?.probability || 0) * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        )}

        {/* Strengths and Areas for Improvement */}
        {studentInsights?.insights && (
          <div className="sidebar-section">
            <h3><Award size={16} /> Insights</h3>
            <div className="insights-container">
              {studentInsights.insights.strengths?.length > 0 && (
                <div className="insights-group">
                  <h4 className="insights-title strengths">✅ Strengths</h4>
                  <ul className="insights-list">
                    {studentInsights.insights.strengths.map((strength, index) => (
                      <li key={index}>{strength}</li>
                    ))}
                  </ul>
                </div>
              )}
              {studentInsights.insights.improvement_areas?.length > 0 && (
                <div className="insights-group">
                  <h4 className="insights-title improvements">🎯 Areas for Improvement</h4>
                  <ul className="insights-list">
                    {studentInsights.insights.improvement_areas.map((area, index) => (
                      <li key={index}>{area}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Personalized Recommendations */}
        {recommendations.length > 0 && (
          <div className="sidebar-section">
            <h3>Personalized Recommendations</h3>
            <div className="recommendations-list">
              {recommendations.slice(0, 5).map((rec, index) => (
                <div key={index} className="recommendation-item">
                  {rec}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="sidebar-section">
          <h3>Quick Actions</h3>
          <div className="quick-actions-sidebar">
            <button onClick={() => handleQuickAction('risk analysis')}>
              Get Risk Analysis
            </button>
            <button onClick={() => handleQuickAction('study help')}>
              Study Strategies
            </button>
            <button onClick={() => handleQuickAction('resources')}>
              View Resources
            </button>
            <button onClick={() => handleQuickAction('faq')}>
              FAQ
            </button>
          </div>
        </div>

        <div className="sidebar-section">
          <h3>Resources</h3>
          <div className="resources-list">
            <a href="#" className="resource-link">Study Techniques Guide</a>
            <a href="#" className="resource-link">Time Management Tips</a>
            <a href="#" className="resource-link">Mental Health Support</a>
            <a href="#" className="resource-link">Academic Calendar</a>
          </div>
        </div>

        {error && (
          <div className="sidebar-section">
            <div className="error-message">
              <AlertCircle size={16} />
              {error}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AICounseling;