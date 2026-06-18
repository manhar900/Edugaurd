import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Users, BookOpen, Clock, Award, GraduationCap, Calendar, Target, Bell, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getStudentDashboard, getInterventions } from '../../utils/api';
import { LineChart, Line, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './Dashboard.css';

const Dashboard = () => {
  const { token, user } = useAuth();
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [interventionNotification, setInterventionNotification] = useState(null);

  useEffect(() => {
    if (user && user.student_id) {
      fetchStudent();
      checkForNewInterventions();
    }
  }, [user]);

  const checkForNewInterventions = async () => {
    try {
      const data = await getInterventions(token, user.student_id);
      const interventions = data.interventions || [];
      const newInterventions = interventions.filter(iv => iv.notified && iv.status === 'in-progress');
      if (newInterventions.length > 0) {
        setInterventionNotification({
          count: newInterventions.length,
          latest: newInterventions[0]
        });
      }
    } catch (error) {
      console.error('Error checking interventions:', error);
    }
  };

  const dismissNotification = () => {
    setInterventionNotification(null);
  };

  const fetchStudent = async () => {
    setIsLoading(true);
    try {
      const res = await getStudentDashboard(user.student_id, token);
      if (res.student) setStudent(res.student);
    } catch (error) {
      setStudent(null);
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskColor = (status) => {
    if (!status) return '#888';
    if (status.toLowerCase().includes('safe')) return '#4ade80';
    if (status.toLowerCase().includes('high risk')) return '#ef4444';
    if (status.toLowerCase().includes('at risk')) return '#fbbf24';
    return '#888';
  };

  const getAttendanceColor = (attendance) => {
    if (attendance >= 90) return '#4ade80';
    if (attendance >= 75) return '#fbbf24';
    return '#ef4444';
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#4ade80';
    if (score >= 60) return '#fbbf24';
    return '#ef4444';
  };

  // Generate performance trend data
  const generateTrendData = (currentScore) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => ({
      month,
      score: Math.max(0, Math.min(100, currentScore + (Math.random() * 20 - 10)))
    }));
  };

  // Generate subject breakdown
  const generateSubjectData = (student) => {
    const subjects = getSubjectsForDepartment(student?.department);
    return subjects.slice(0, 4).map(subject => ({
      name: subject,
      value: Math.max(0, Math.min(100, (student?.Score_100 || 75) + (Math.random() * 20 - 10)))
    }));
  };

  const getSubjectsForDepartment = (dept) => {
    const subjectMap = {
      'cse': ['Data Structures', 'Algorithms', 'Database Systems', 'Software Engineering'],
      'ece': ['Digital Electronics', 'Signal Processing', 'Communication Systems', 'Microprocessors'],
      'mech': ['Thermodynamics', 'Fluid Mechanics', 'Machine Design', 'Manufacturing'],
      'civil': ['Structural Engineering', 'Geotechnical Engineering', 'Transportation', 'Environmental']
    };
    return subjectMap[dept?.toLowerCase()] || ['Mathematics', 'Physics', 'Chemistry', 'English'];
  };

  if (isLoading) {
    return <div className="dashboard"><div className="loading">Loading...</div></div>;
  }
  if (!student) {
    return <div className="dashboard"><div className="error">Student data not found.</div></div>;
  }

  const trendData = generateTrendData(student.Score_100 || 75);
  const subjectData = generateSubjectData(student);
  const COLORS = ['#667eea', '#4ade80', '#fbbf24', '#ef4444'];

  return (
    <div className="dashboard">
      {/* Intervention Notification */}
      {interventionNotification && (
        <div className="intervention-notification">
          <div className="notification-content">
            <Bell size={20} />
            <div className="notification-text">
              <strong>New Intervention Assigned!</strong>
              <p>You have {interventionNotification.count} new intervention(s) from your mentor. Check the Interventions tab for details.</p>
            </div>
            <button className="notification-close" onClick={dismissNotification}>
              <X size={16} />
            </button>
          </div>
        </div>
      )}
      
      <div className="dashboard-header">
        <div className="header-content">
          <div className="student-info">
            <div className="student-avatar">
              {student.name ? student.name.split(' ').map(n => n[0]).join('') : 'S'}
            </div>
            <div>
              <h1>Welcome back, {student.name || 'Student'}!</h1>
              <p>Track your academic progress and performance</p>
              <div className="student-details">
                <span className="detail-item">
                  <GraduationCap size={16} />
                  {student.department?.toUpperCase() || 'N/A'} Department
                </span>
                <span className="detail-item">
                  <Calendar size={16} />
                  Semester {student.semester || 'N/A'}
                </span>
                <span className="detail-item">
                  <Target size={16} />
                  CGPA: {student.cgpa || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: getRiskColor(student.Status) }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <h3>Risk Status</h3>
            <p className="stat-value" style={{ color: getRiskColor(student.Status) }}>
              {student.Status || 'N/A'}
            </p>
            <span className="stat-badge">
              Risk: {student.Dropout_Probability ? `${(student.Dropout_Probability * 100).toFixed(1)}%` : 'N/A'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: getAttendanceColor(student.Attendance) }}>
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>Attendance</h3>
            <p className="stat-value">{student.Attendance || 'N/A'}%</p>
            <span className="stat-badge">
              {student.Attendance >= 90 ? 'Excellent' : student.Attendance >= 75 ? 'Good' : 'Needs Improvement'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: getScoreColor(student.Score_100) }}>
            <BookOpen size={24} />
          </div>
          <div className="stat-content">
            <h3>Academic Score</h3>
            <p className="stat-value">{student.Score_100 || 'N/A'}%</p>
            <span className="stat-badge">
              {student.Score_100 >= 80 ? 'Excellent' : student.Score_100 >= 60 ? 'Good' : 'Needs Improvement'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon activities">
            <Award size={24} />
          </div>
          <div className="stat-content">
            <h3>Activities</h3>
            <p className="stat-value">{student.Extra_Activity || 'N/A'}</p>
            <span className="stat-badge">
              {student.Extra_Activity === 'Yes' ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="chart-section">
          <div className="chart-card">
            <h3>Performance Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData}>
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#667eea" 
                  strokeWidth={3}
                  dot={{ fill: '#667eea', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Subject Performance</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={subjectData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {subjectData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="chart-legend">
              {subjectData.map((subject, index) => (
                <div key={index} className="legend-item">
                  <div 
                    className="legend-color" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <span>{subject.name}: {subject.value.toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="info-section">
          <div className="info-card">
            <h3>Personal Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Student ID:</span>
                <span className="info-value">{student.student_id || student.ID}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Department:</span>
                <span className="info-value">{student.department?.toUpperCase() || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Semester:</span>
                <span className="info-value">{student.semester || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">CGPA:</span>
                <span className="info-value">{student.cgpa || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Fee Status:</span>
                <span className={`info-value ${student.Fee_Status?.toLowerCase() === 'paid' ? 'paid' : 'unpaid'}`}>
                  {student.Fee_Status || 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Behavior:</span>
                <span className="info-value">{student.behavior || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="recommendation-card">
            <h3>AI Recommendations</h3>
            <div className="recommendation-content">
              <p>{student.Recommendation || 'No specific recommendations at this time. Keep up the good work!'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;