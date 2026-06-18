import React, { useState, useEffect } from 'react';
import { Upload, Download, Plus, RefreshCw } from 'lucide-react';
import './Dashboard.css';
import { useAuth } from '../../contexts/AuthContext';
import { getMentorDashboard, uploadCSV, getStudentCredentials } from '../../utils/api';

const Dashboard = () => {
  const [students, setStudents] = useState([]);
  const [credentials, setCredentials] = useState([]);
  const [showCredentials, setShowCredentials] = useState(false);
  const [stats, setStats] = useState([
    { title: 'Total Students', value: '0', change: '+0%', color: '#4CAF50' },
    { title: 'At Risk Students', value: '0', change: '+0%', color: '#FF5722' },
    { title: 'Average Performance', value: '0%', change: '+0%', color: '#2196F3' },
    { title: 'Active Classes', value: '0', change: '0%', color: '#FF9800' }
  ]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchDashboard();
    }
  }, [token]);

  const fetchDashboard = async () => {
    setIsLoading(true);
    try {
      const res = await getMentorDashboard(token);
      if (res.students) {
        setStudents(res.students);
        calculateStats(res.students);
        generateRecentActivities(res.students);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (studentData) => {
    const total = studentData.length;
    const atRisk = studentData.filter(s => s.Status && s.Status.toLowerCase().includes('risk')).length;
    const avgScore = studentData.reduce((sum, s) => sum + (s.Score_100 || 0), 0) / total;
    
    setStats([
      { title: 'Total Students', value: total.toString(), change: '+0%', color: '#4CAF50' },
      { title: 'At Risk Students', value: atRisk.toString(), change: '+0%', color: '#FF5722' },
      { title: 'Average Performance', value: `${Math.round(avgScore)}%`, change: '+0%', color: '#2196F3' },
      { title: 'Active Classes', value: '1', change: '0%', color: '#FF9800' }
    ]);
  };
  const generateRecentActivities = (studentData) => {
    const activities = studentData.slice(0, 4).map(student => ({
      student: student.student_id || student.name || 'Student',
      action: `Risk: ${student.Status || 'N/A'}`,
      time: 'Recently',
      type: student.Status && student.Status.toLowerCase().includes('risk') ? 'danger' : 'success'
    }));
    setRecentActivities(activities);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.name.endsWith('.csv')) {
        alert('Please select a CSV file.');
        return;
      }
      
      setIsLoading(true);
      try {
        const result = await uploadCSV(file, token);
        await fetchDashboard();
        alert(`CSV uploaded and analyzed successfully! Processed ${result.count || 0} students.`);
      } catch (error) {
        alert('Error uploading CSV. Please check the file format and try again.');
        console.error('Upload error:', error);
      } finally {
        setIsLoading(false);
      }
    }
    // Reset the input so the same file can be uploaded again
    event.target.value = '';
  };

  const exportToCSV = () => {
    if (students.length === 0) {
      alert('No data to export!');
      return;
    }
    const headers = Object.keys(students[0]).join(',');
    const csvContent = [
      headers,
      ...students.map(student => Object.values(student).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'students_data.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const fetchCredentials = async () => {
    try {
      const res = await getStudentCredentials(token);
      if (res.credentials) {
        setCredentials(res.credentials);
        setShowCredentials(true);
      }
    } catch (error) {
      console.error('Error fetching credentials:', error);
      alert('Error fetching student credentials');
    }
  };

  const exportCredentialsToCSV = () => {
    if (credentials.length === 0) {
      alert('No credentials to export!');
      return;
    }
    const headers = Object.keys(credentials[0]).join(',');
    const csvContent = [
      headers,
      ...credentials.map(cred => Object.values(cred).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'student_credentials.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  // Helper functions for styling
  const getScoreClass = (score) => {
    if (!score) return 'unknown';
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'average';
    return 'poor';
  };

  const getAttendanceClass = (attendance) => {
    if (!attendance) return 'unknown';
    if (attendance >= 90) return 'excellent';
    if (attendance >= 75) return 'good';
    if (attendance >= 60) return 'average';
    return 'poor';
  };

  const getRiskClass = (status) => {
    if (!status) return 'unknown';
    if (status.toLowerCase().includes('risk')) return 'high-risk';
    if (status.toLowerCase().includes('safe')) return 'safe';
    return 'unknown';
  };

  if (isLoading) {
    return (
      <div className="mentor-dashboard">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="mentor-dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Mentor Dashboard</h1>
            <p>No student data found. Please import a CSV file to get started.</p>
          </div>
          <div className="dashboard-actions">
            <label className="action-btn primary">
              <Upload size={16} />
              Import CSV
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mentor-dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Mentor Dashboard</h1>
          <p>Welcome back! Here's what's happening with your students today.</p>
        </div>
        <div className="dashboard-actions">
          <label className="action-btn primary">
            <Upload size={16} />
            Import CSV
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </label>
          <button className="action-btn secondary" onClick={exportToCSV}>
            <Download size={16} />
            Export CSV
          </button>
          {/* AddSampleData and ClearData buttons can be added here if implemented */}
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-header">
              <h3>{stat.title}</h3>
              <span className="stat-change" style={{ color: stat.color }}>
                {stat.change}
              </span>
            </div>
            <div className="stat-value" style={{ color: stat.color }}>
              {stat.value}
            </div>
            
          </div>
        ))}
      </div>

      {/* Recent Activities */}
      {recentActivities.length > 0 && (
        <div className="recent-activities">
          <h2>Recent Activities</h2>
          <div className="activities-list">
            {recentActivities.map((activity, index) => (
              <div key={index} className={`activity-item ${activity.type}`}>
                <div className="activity-info">
                  <strong>{activity.student}</strong>
                  <span>{activity.action}</span>
                </div>
                <span className="activity-time">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student Data Table */}
      <div className="students-data-section">
        <div className="section-header">
          <h2>Student Data Analysis</h2>
          <div className="section-actions">
            <button className="action-btn" onClick={() => fetchDashboard()}>
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        <div className="data-table">
          <div className="table-header">
            <div className="header-cell">Student Name</div>
            <div className="header-cell">ID</div>
            <div className="header-cell">Department</div>
            <div className="header-cell">Semester</div>
            <div className="header-cell">CGPA</div>
            <div className="header-cell">Score (%)</div>
            <div className="header-cell">Attendance (%)</div>
            <div className="header-cell">Fee Status</div>
            <div className="header-cell">Extra Activity</div>
            <div className="header-cell">Behavior</div>
            <div className="header-cell">Risk Status</div>
            <div className="header-cell">Risk Probability</div>
          </div>
          
          <div className="table-body">
            {students.map((student, index) => (
              <div key={index} className="table-row">
                <div className="data-cell">
                  <strong>{student.name || `Student ${index + 1}`}</strong>
                </div>
                <div className="data-cell">
                  <span className="student-id">{student.student_id || student.StudentID || student.ID || `STU${index + 1}`}</span>
                </div>
                <div className="data-cell">
                  <span className="department">{student.department || 'N/A'}</span>
                </div>
                <div className="data-cell">
                  <span className="semester">{student.semester || 'N/A'}</span>
                </div>
                <div className="data-cell">
                  <span className="cgpa">{student.cgpa || 'N/A'}</span>
                </div>
                <div className="data-cell">
                  <span className={`score ${getScoreClass(student.Score_100)}`}>
                    {student.Score_100 || 'N/A'}%
                  </span>
                </div>
                <div className="data-cell">
                  <span className={`attendance ${getAttendanceClass(student.Attendance)}`}>
                    {student.Attendance || 'N/A'}%
                  </span>
                </div>
                <div className="data-cell">
                  <span className={`fee-status ${student.Fee_Status?.toLowerCase() === 'paid' ? 'paid' : 'unpaid'}`}>
                    {student.Fee_Status || 'N/A'}
                  </span>
                </div>
                <div className="data-cell">
                  <span className={`activity ${student.Extra_Activity?.toLowerCase() === 'yes' ? 'active' : 'inactive'}`}>
                    {student.Extra_Activity || 'N/A'}
                  </span>
                </div>
                <div className="data-cell">
                  <span className="behavior">{student.behavior || 'N/A'}</span>
                </div>
                <div className="data-cell">
                  <span className={`risk-status ${getRiskClass(student.Status)}`}>
                    {student.Status || 'N/A'}
                  </span>
                </div>
                <div className="data-cell">
                  <span className="probability">
                    {student.Dropout_Probability ? `${(student.Dropout_Probability * 100).toFixed(1)}%` : 'N/A'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Student Credentials Section */}
      <div className="credentials-section">
        <div className="section-header">
          <h2>Student Login Credentials</h2>
          <div className="section-actions">
            <button className="action-btn" onClick={fetchCredentials}>
              <RefreshCw size={16} />
              View Credentials
            </button>
            {credentials.length > 0 && (
              <button className="action-btn secondary" onClick={exportCredentialsToCSV}>
                <Download size={16} />
                Export Credentials
              </button>
            )}
          </div>
        </div>

        {showCredentials && credentials.length > 0 && (
          <div className="credentials-table">
            <div className="table-header">
              <div className="header-cell">Student Name</div>
              <div className="header-cell">Student ID</div>
              <div className="header-cell">Username</div>
              <div className="header-cell">Password</div>
              <div className="header-cell">Email</div>
            </div>
            
            <div className="table-body">
              {credentials.map((cred, index) => (
                <div key={index} className="table-row">
                  <div className="data-cell">
                    <strong>{cred.name}</strong>
                  </div>
                  <div className="data-cell">
                    <span className="student-id">{cred.student_id}</span>
                  </div>
                  <div className="data-cell">
                    <span className="username">{cred.username}</span>
                  </div>
                  <div className="data-cell">
                    <span className="password">{cred.password}</span>
                  </div>
                  <div className="data-cell">
                    <span className="email">{cred.email}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {showCredentials && credentials.length === 0 && (
          <div className="no-credentials">
            <p>No student credentials found. Please upload a CSV file to generate login credentials.</p>
          </div>
        )}
      </div>

      {/* Recommendations Section */}
      <div className="recommendations-section">
        <h2>AI Recommendations</h2>
        <div className="recommendations-grid">
          {students.filter(s => s.Recommendation).slice(0, 3).map((student, index) => (
            <div key={index} className="recommendation-card">
              <h4>For {student.name || student.student_id || `Student ${index + 1}`}</h4>
              <p>{student.Recommendation}</p>
            </div>
          ))}
          {students.filter(s => s.Recommendation).length === 0 && (
            <div className="no-recommendations">
              <p>No specific recommendations available. Upload CSV with recommendation data for personalized insights.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export default Dashboard;
