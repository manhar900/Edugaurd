import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getMentorDashboard } from '../../utils/api';
import './ClassData.css';

const ClassData = () => {
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedView, setSelectedView] = useState('overview');
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchStudents();
    }
  }, [token]);

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const res = await getMentorDashboard(token);
      if (res.students) {
        setStudents(res.students);
        // Set first department as default if available
        const departments = [...new Set(res.students.map(s => s.department).filter(Boolean))];
        if (departments.length > 0 && selectedClass === 'all') {
          setSelectedClass(departments[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Group students by department
  const departmentGroups = students.reduce((acc, student) => {
    const dept = student.department || 'Unknown';
    if (!acc[dept]) {
      acc[dept] = [];
    }
    acc[dept].push(student);
    return acc;
  }, {});

  // Create classes array from departments
  const classes = Object.entries(departmentGroups).map(([dept, deptStudents]) => {
    const avgPerformance = deptStudents.reduce((sum, s) => sum + (s.Score_100 || 0), 0) / deptStudents.length;
    const avgAttendance = deptStudents.reduce((sum, s) => sum + (s.Attendance || 0), 0) / deptStudents.length;
    
    return {
      id: dept,
      name: `${dept.toUpperCase()} Department`,
      students: deptStudents.length,
      subjects: getSubjectsForDepartment(dept),
      performance: Math.round(avgPerformance),
      attendance: Math.round(avgAttendance),
      studentsData: deptStudents
    };
  });

  const getSubjectsForDepartment = (dept) => {
    const subjectMap = {
      'cse': ['Data Structures', 'Algorithms', 'Database Systems', 'Software Engineering', 'Computer Networks'],
      'ece': ['Digital Electronics', 'Signal Processing', 'Communication Systems', 'Microprocessors', 'Control Systems'],
      'mech': ['Thermodynamics', 'Fluid Mechanics', 'Machine Design', 'Manufacturing Processes', 'Heat Transfer'],
      'civil': ['Structural Engineering', 'Geotechnical Engineering', 'Transportation Engineering', 'Environmental Engineering', 'Construction Management']
    };
    return subjectMap[dept?.toLowerCase()] || ['General Studies', 'Mathematics', 'Physics', 'Chemistry', 'English'];
  };

  // Generate subject performance data for current class
  const generateSubjectPerformance = (classData) => {
    if (!classData || !classData.subjects) return [];
    
    return classData.subjects.map(subject => ({
      subject: subject,
      average: Math.round(classData.performance + (Math.random() * 20 - 10)), // Vary around class average
      trend: ['up', 'down', 'stable'][Math.floor(Math.random() * 3)],
      assignments: Math.floor(Math.random() * 15) + 5,
      tests: Math.floor(Math.random() * 5) + 1
    }));
  };

  // Generate attendance data for current class
  const generateAttendanceData = (classData) => {
    if (!classData) return [];
    
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    return weeks.map(week => {
      const baseAttendance = classData.attendance;
      const variation = Math.random() * 10 - 5; // ±5% variation
      const percentage = Math.max(0, Math.min(100, Math.round(baseAttendance + variation)));
      const present = Math.round((percentage / 100) * classData.students);
      const absent = classData.students - present;
      
      return {
        week,
        present,
        absent,
        percentage
      };
    });
  };

  const currentClass = classes.find(c => c.id === selectedClass);
  
  const subjectPerformance = currentClass ? generateSubjectPerformance(currentClass) : [];
  const attendanceData = currentClass ? generateAttendanceData(currentClass) : [];

  const getTrendIcon = (trend) => {
    switch(trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      case 'stable': return '➡️';
      default: return '➡️';
    }
  };

  const getTrendColor = (trend) => {
    switch(trend) {
      case 'up': return '#10b981';
      case 'down': return '#ef4444';
      case 'stable': return '#6b7280';
      default: return '#6b7280';
    }
  };

  return (
    <div className="class-data-page">
      <div className="class-data-header">
        <h1>Class Data Management</h1>
        <p>Analyze and manage detailed class performance and statistics</p>
      </div>

      <div className="class-selection">
        <div className="class-tabs">
          {classes.map((cls) => (
            <div
              key={cls.id}
              className={`class-tab ${selectedClass === cls.id ? 'active' : ''}`}
              onClick={() => setSelectedClass(cls.id)}
            >
              <span className="class-name">{cls.name}</span>
              <span className="class-students">{cls.students} students</span>
            </div>
          ))}
        </div>
      </div>

      <div className="class-overview">
        <div className="overview-stats">
          <div className="stat-item">
            <span className="stat-icon">👥</span>
            <div className="stat-content">
              <span className="stat-number">{currentClass.students}</span>
              <span className="stat-label">Total Students</span>
            </div>
          </div>
          
          <div className="stat-item">
            <span className="stat-icon">📚</span>
            <div className="stat-content">
              <span className="stat-number">{currentClass.subjects.length}</span>
              <span className="stat-label">Subjects</span>
            </div>
          </div>
          
          <div className="stat-item">
            <span className="stat-icon">📊</span>
            <div className="stat-content">
              <span className="stat-number">{currentClass.performance}%</span>
              <span className="stat-label">Avg Performance</span>
            </div>
          </div>
          
          <div className="stat-item">
            <span className="stat-icon">📅</span>
            <div className="stat-content">
              <span className="stat-number">{currentClass.attendance}%</span>
              <span className="stat-label">Attendance Rate</span>
            </div>
          </div>
        </div>
      </div>

      <div className="view-tabs">
        <button 
          className={`view-tab ${selectedView === 'overview' ? 'active' : ''}`}
          onClick={() => setSelectedView('overview')}
        >
          Overview
        </button>
        <button 
          className={`view-tab ${selectedView === 'subjects' ? 'active' : ''}`}
          onClick={() => setSelectedView('subjects')}
        >
          Subject Performance
        </button>
        <button 
          className={`view-tab ${selectedView === 'attendance' ? 'active' : ''}`}
          onClick={() => setSelectedView('attendance')}
        >
          Attendance Tracking
        </button>
      </div>

      <div className="class-content">
        {selectedView === 'overview' && (
          <div className="overview-content">
            <div className="subjects-list">
              <h3>Subjects Taught</h3>
              <div className="subjects-grid">
                {currentClass.subjects.map((subject, index) => (
                  <div key={index} className="subject-card">
                    <span className="subject-name">{subject}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="recent-activities">
              <h3>Recent Class Activities</h3>
              <div className="activity-list">
                <div className="activity-item">
                  <span className="activity-icon">📝</span>
                  <div className="activity-details">
                    <span className="activity-title">Mathematics Test Scheduled</span>
                    <span className="activity-time">Tomorrow, 10:00 AM</span>
                  </div>
                </div>
                <div className="activity-item">
                  <span className="activity-icon">📋</span>
                  <div className="activity-details">
                    <span className="activity-title">Chemistry Assignment Due</span>
                    <span className="activity-time">Friday, 5:00 PM</span>
                  </div>
                </div>
                <div className="activity-item">
                  <span className="activity-icon">👨‍🏫</span>
                  <div className="activity-details">
                    <span className="activity-title">Parent-Teacher Meeting</span>
                    <span className="activity-time">Next Monday, 2:00 PM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedView === 'subjects' && (
          <div className="subjects-performance">
            <h3>Subject-wise Performance Analysis</h3>
            <div className="performance-table">
              <div className="table-header">
                <span>Subject</span>
                <span>Average Score</span>
                <span>Trend</span>
                <span>Assignments</span>
                <span>Tests</span>
                <span>Action</span>
              </div>
              {subjectPerformance.map((subject, index) => (
                <div key={index} className="table-row">
                  <span className="subject-name">{subject.subject}</span>
                  <span className="average-score">{subject.average}%</span>
                  <span 
                    className="trend-indicator"
                    style={{ color: getTrendColor(subject.trend) }}
                  >
                    {getTrendIcon(subject.trend)} {subject.trend}
                  </span>
                  <span className="assignments-count">{subject.assignments}</span>
                  <span className="tests-count">{subject.tests}</span>
                  <button className="view-details-btn">View Details</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedView === 'attendance' && (
          <div className="attendance-tracking">
            <h3>Weekly Attendance Overview</h3>
            <div className="attendance-chart">
              {attendanceData.map((week, index) => (
                <div key={index} className="attendance-week">
                  <div className="week-header">
                    <span className="week-name">{week.week}</span>
                    <span className="week-percentage">{week.percentage}%</span>
                  </div>
                  <div className="attendance-bar">
                    <div 
                      className="present-bar"
                      style={{ width: `${week.percentage}%` }}
                    ></div>
                  </div>
                  <div className="attendance-details">
                    <span className="present">Present: {week.present}</span>
                    <span className="absent">Absent: {week.absent}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="attendance-actions">
              <button className="btn-primary">Generate Attendance Report</button>
              <button className="btn-secondary">Mark Today's Attendance</button>
              <button className="btn-secondary">Send Absent Notifications</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassData;