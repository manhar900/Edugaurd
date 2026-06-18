import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getMentorDashboard, getStudentCredentials } from '../../utils/api';
import './Students.css';

const Students = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGrade, setFilterGrade] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [students, setStudents] = useState([]);
  const [credentials, setCredentials] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchStudents();
      fetchCredentials();
    }
  }, [token]);

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const res = await getMentorDashboard(token);
      if (res.students) {
        setStudents(res.students);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCredentials = async () => {
    try {
      const res = await getStudentCredentials(token);
      if (res.credentials) {
        setCredentials(res.credentials);
      }
    } catch (error) {
      console.error('Error fetching credentials:', error);
    }
  };

  const getStudentCredentials = (studentId) => {
    return credentials.find(cred => cred.student_id === studentId);
  };

  const mapRiskLevel = (status) => {
    if (!status) return 'unknown';
    const statusLower = status.toLowerCase();
    if (statusLower.includes('high risk')) return 'high';
    if (statusLower.includes('at risk')) return 'medium';
    if (statusLower.includes('safe')) return 'low';
    return 'unknown';
  };

  const getStudentStatus = (student) => {
    // Consider student active if they have recent data
    return 'active'; // For now, all students are considered active
  };

  // Get unique departments from students data
  const departments = ['all', ...new Set(students.map(s => s.department).filter(Boolean))];
  const statuses = ['all', 'active', 'inactive'];

  const filteredStudents = students.filter(student => {
    const studentId = student.student_id || student.ID;
    const studentName = student.name || `Student ${studentId}`;
    
    const matchesSearch = studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         studentId.toString().includes(searchTerm);
    const matchesDept = filterGrade === 'all' || student.department === filterGrade;
    const studentStatus = getStudentStatus(student);
    const matchesStatus = filterStatus === 'all' || studentStatus === filterStatus;
    
    return matchesSearch && matchesDept && matchesStatus;
  });

  // Process students data for display
  const processedStudents = filteredStudents.map(student => {
    const studentId = student.student_id || student.ID;
    const creds = getStudentCredentials(studentId);
    const riskLevel = mapRiskLevel(student.Status);
    
    return {
      ...student,
      id: studentId,
      name: student.name || `Student ${studentId}`,
      grade: student.department || 'N/A',
      rollNumber: studentId,
      email: creds?.email || 'N/A',
      phone: 'N/A', // Not available in current data
      status: getStudentStatus(student),
      attendance: student.Attendance || 0,
      avgGrade: student.Score_100 || 0,
      lastActive: 'Recently',
      riskLevel: riskLevel
    };
  });

  const getStatusColor = (status) => {
    return status === 'active' ? '#10b981' : '#6b7280';
  };

  const getRiskColor = (level) => {
    switch(level) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div className="students-page">
      <div className="students-header">
        <h1>Students Management</h1>
        <p>View and manage all students in your classes</p>
      </div>

      <div className="students-controls">
        <div className="search-filters">
          <input
            type="text"
            placeholder="Search by name or roll number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Departments</option>
            {departments.slice(1).map(dept => (
              <option key={dept} value={dept}>{dept.toUpperCase()}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            {statuses.slice(1).map(status => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <button className="add-student-btn">Add New Student</button>
      </div>

      <div className="students-stats">
        <div className="stat-card">
          <span className="stat-number">{students.length}</span>
          <span className="stat-label">Total Students</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{processedStudents.filter(s => s.status === 'active').length}</span>
          <span className="stat-label">Active Students</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{students.length > 0 ? Math.round(students.reduce((acc, s) => acc + (s.Attendance || 0), 0) / students.length) : 0}%</span>
          <span className="stat-label">Avg Attendance</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{students.length > 0 ? Math.round(students.reduce((acc, s) => acc + (s.Score_100 || 0), 0) / students.length) : 0}%</span>
          <span className="stat-label">Avg Grade</span>
        </div>
      </div>

      <div className="students-table">
        <div className="table-header">
          <div className="header-cell">Student</div>
          <div className="header-cell">Grade</div>
          <div className="header-cell">Contact</div>
          <div className="header-cell">Performance</div>
          <div className="header-cell">Status</div>
          <div className="header-cell">Actions</div>
        </div>

        <div className="table-body">
          {processedStudents.map((student) => (
            <div key={student.id} className="table-row">
              <div className="student-cell">
                <div className="student-avatar">
                  {student.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="student-info">
                  <div className="student-name">{student.name}</div>
                  <div className="student-roll">Roll: {student.rollNumber}</div>
                </div>
              </div>
              
              <div className="grade-cell">
                <span className="grade-badge">{student.grade}</span>
              </div>
              
              <div className="contact-cell">
                <div className="contact-email">{student.email}</div>
                <div className="contact-phone">{student.phone}</div>
              </div>
              
              <div className="performance-cell">
                <div className="performance-item">
                  <span className="perf-label">Attendance:</span>
                  <span className="perf-value">{student.attendance}%</span>
                </div>
                <div className="performance-item">
                  <span className="perf-label">Average:</span>
                  <span className="perf-value">{student.avgGrade}%</span>
                </div>
              </div>
              
              <div className="status-cell">
                <div className="status-indicators">
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(student.status) }}
                  >
                    {student.status}
                  </span>
                  <span 
                    className="risk-indicator"
                    style={{ backgroundColor: getRiskColor(student.riskLevel) }}
                    title={`${student.riskLevel} risk`}
                  >
                    {student.riskLevel[0].toUpperCase()}
                  </span>
                </div>
                <div className="last-active">
                  Last: {student.lastActive}
                </div>
              </div>
              
              <div className="actions-cell">
                <button className="action-btn view-btn">View</button>
                <button className="action-btn edit-btn">Edit</button>
                <button className="action-btn more-btn">⋯</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {filteredStudents.length === 0 && (
        <div className="no-results">
          <p>No students found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default Students;