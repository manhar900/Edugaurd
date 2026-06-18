import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getMentorDashboard, addIntervention, getInterventions } from '../../utils/api';
import './RiskAnalysis.css';

const RiskAnalysis = () => {
  const [selectedRiskLevel, setSelectedRiskLevel] = useState('all');
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showInterventionModal, setShowInterventionModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [interventionForm, setInterventionForm] = useState({
    intervention_type: '',
    action_plan: '',
    responsible_person: '',
    target_date: '',
    follow_up: '',
    expected_outcome: ''
  });
  const [notification, setNotification] = useState('');
  const [studentInterventions, setStudentInterventions] = useState([]);
  const { token, user } = useAuth();

  useEffect(() => {
    if (token) {
      fetchStudents();
    }
  }, [token]);

  // Fetch interventions for selected student
  useEffect(() => {
    if (selectedStudent && token) {
      fetchStudentInterventions(selectedStudent.id);
    }
  }, [selectedStudent, token]);
  const fetchStudentInterventions = async (studentId) => {
    try {
      const res = await getInterventions(token, studentId);
      if (res && Array.isArray(res.interventions)) {
        setStudentInterventions(res.interventions);
      }
    } catch (e) {
      console.error('Error fetching interventions:', e);
      setStudentInterventions([]);
    }
  };
  const handleCreateIntervention = (student) => {
    setSelectedStudent(student);
    setInterventionForm({
      intervention_type: 'Academic Counseling',
      action_plan: '',
      responsible_person: user?.name || '',
      target_date: '',
      follow_up: 'Weekly',
      expected_outcome: ''
    });
    setShowInterventionModal(true);
  };

  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setShowDetailsModal(true);
  };

  const handleInterventionFormChange = (e) => {
    const { name, value } = e.target;
    setInterventionForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitIntervention = async (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      // Validate required fields
      if (!selectedStudent.id || !interventionForm.intervention_type || !interventionForm.action_plan) {
        setNotification('Please fill in all required fields');
        return;
      }
      
      const interventionData = {
        id: `intervention_${Date.now()}_${selectedStudent.id}`,
        studentId: selectedStudent.id.toString(),
        studentName: selectedStudent.name,
        grade: selectedStudent.grade,
        riskLevel: selectedStudent.riskLevel,
        riskLevelPercent: selectedStudent.riskScore,
        riskFactors: selectedStudent.factors,
        type: interventionForm.intervention_type,
        actionPlan: interventionForm.action_plan,
        responsible: interventionForm.responsible_person,
        targetDate: interventionForm.target_date,
        followUp: interventionForm.follow_up,
        expectedOutcome: interventionForm.expected_outcome,
        progress: 0,
        status: 'in-progress',
        notes: [],
        notified: true,
        read: false
      };
      
      await addIntervention(token, interventionData);
      setNotification('Intervention created and student notified!');
      setShowInterventionModal(false);
      
      // Refresh interventions for the selected student
      if (selectedStudent) {
        fetchStudentInterventions(selectedStudent.id);
      }
    } catch (err) {
      console.error('Error creating intervention:', err);
      setNotification('Failed to create intervention.');
    }
    setTimeout(() => setNotification(''), 3000);
  };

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

  const mapRiskLevel = (status) => {
    if (!status) return 'unknown';
    const statusLower = status.toLowerCase();
    if (statusLower.includes('high risk')) return 'high';
    if (statusLower.includes('at risk')) return 'medium';
    if (statusLower.includes('safe')) return 'low';
    return 'unknown';
  };

  const generateRiskFactors = (student) => {
    const factors = [];
    if (student.Attendance < 75) factors.push('Poor Attendance');
    if (student.Score_100 < 60) factors.push('Academic Performance');
    if (student.Fee_Status === 'Unpaid') factors.push('Fee Payment Issues');
    if (student.Extra_Activity === 'No') factors.push('No Extracurricular Activities');
    if (student.behavior && student.behavior.includes('aggressive')) factors.push('Behavioral Issues');
    if (student.behavior && student.behavior.includes('withdrawn')) factors.push('Social Integration');
    
    return factors.length > 0 ? factors : ['General Academic Monitoring'];
  };

  const riskStudents = students.map(student => {
    const studentId = student.student_id || student.ID;
    const riskLevel = mapRiskLevel(student.Status);
    const riskScore = student.Dropout_Probability ? Math.round(student.Dropout_Probability * 100) : 0;
    
    return {
      id: studentId,
      name: student.name || `Student ${studentId}`,
      grade: student.department || 'N/A',
      riskLevel: riskLevel,
      riskScore: riskScore,
      factors: generateRiskFactors(student),
      lastUpdate: 'Recently',
      student: student
    };
  });

  const riskCategories = {
    high: { color: '#ef4444', label: 'High Risk', count: riskStudents.filter(s => s.riskLevel === 'high').length },
    medium: { color: '#f59e0b', label: 'Medium Risk', count: riskStudents.filter(s => s.riskLevel === 'medium').length },
    low: { color: '#10b981', label: 'Low Risk', count: riskStudents.filter(s => s.riskLevel === 'low').length }
  };

  const filteredStudents = selectedRiskLevel === 'all' 
    ? riskStudents 
    : riskStudents.filter(student => student.riskLevel === selectedRiskLevel);

  const getRiskColor = (level) => {
    return riskCategories[level].color;
  };

  return (
    <div className="risk-analysis">
      <div className="risk-header">
        <h1>Risk Analysis</h1>
        <p>Monitor and analyze student risk factors to provide timely interventions.</p>
      </div>

      {notification && <div className="notification-popup">{notification}</div>}

      {/* Intervention Modal */}
      {showInterventionModal && selectedStudent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Create Intervention for: {selectedStudent.name}</h2>
            <div className="modal-student-info">
              <div><b>Student ID:</b> {selectedStudent.id}</div>
              <div><b>Grade:</b> {selectedStudent.grade}</div>
              <div><b>Risk Level:</b> <span style={{color: getRiskColor(selectedStudent.riskLevel)}}>{selectedStudent.riskScore}% {riskCategories[selectedStudent.riskLevel].label}</span></div>
              <div><b>Risk Factors:</b> {selectedStudent.factors.join(', ')}</div>
            </div>
            <form className="intervention-form" onSubmit={handleSubmitIntervention}>
              <label>Intervention Type
                <select name="intervention_type" value={interventionForm.intervention_type} onChange={handleInterventionFormChange} required>
                  <option value="Academic Counseling">Academic Counseling</option>
                  <option value="Parental Meeting">Parental Meeting</option>
                  <option value="Fee Reminder">Fee Reminder</option>
                  <option value="Behavioral Counseling">Behavioral Counseling</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label>Action Plan
                <textarea name="action_plan" value={interventionForm.action_plan} onChange={handleInterventionFormChange} required placeholder="Describe the action plan..." />
              </label>
              <label>Responsible Person
                <input name="responsible_person" value={interventionForm.responsible_person} onChange={handleInterventionFormChange} required />
              </label>
              <label>Target Date
                <input type="date" name="target_date" value={interventionForm.target_date} onChange={handleInterventionFormChange} required />
              </label>
              <label>Follow-up Frequency
                <select name="follow_up" value={interventionForm.follow_up} onChange={handleInterventionFormChange} required>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="One-time">One-time</option>
                </select>
              </label>
              <label>Expected Outcome
                <textarea name="expected_outcome" value={interventionForm.expected_outcome} onChange={handleInterventionFormChange} required placeholder="Describe the expected outcome..." />
              </label>
              <div className="modal-actions">
                <button type="submit" className="btn-save">Save Intervention</button>
                <button type="button" className="btn-cancel" onClick={() => setShowInterventionModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedStudent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Student Details: {selectedStudent.name}</h2>
            <div><b>Student ID:</b> {selectedStudent.id}</div>
            <div><b>Grade:</b> {selectedStudent.grade}</div>
            <div><b>Risk Level:</b> <span style={{color: getRiskColor(selectedStudent.riskLevel)}}>{selectedStudent.riskScore}% {riskCategories[selectedStudent.riskLevel].label}</span></div>
            <div><b>Risk Factors:</b> {selectedStudent.factors.join(', ')}</div>
            <div style={{marginTop: '1em'}}><b>Interventions:</b>
              <ul>
                {studentInterventions.length === 0 && <li>No interventions yet.</li>}
                {studentInterventions.map((i, idx) => (
                  <li key={idx}>
                    <b>{i.type}</b> - {i.actionPlan} (By: {i.responsible}, Target: {i.targetDate})
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowDetailsModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <div className="risk-overview">
        {Object.entries(riskCategories).map(([level, data]) => (
          <div 
            key={level} 
            className={`risk-card ${selectedRiskLevel === level ? 'active' : ''}`}
            onClick={() => setSelectedRiskLevel(level)}
          >
            <div className="risk-indicator" style={{ backgroundColor: data.color }}></div>
            <div className="risk-info">
              <h3>{data.label}</h3>
              <span className="risk-count">{data.count} Students</span>
            </div>
          </div>
        ))}
        <div 
          className={`risk-card ${selectedRiskLevel === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedRiskLevel('all')}
        >
          <div className="risk-indicator" style={{ backgroundColor: '#64748b' }}></div>
          <div className="risk-info">
            <h3>All Students</h3>
            <span className="risk-count">{riskStudents.length} Total</span>
          </div>
        </div>
      </div>

      <div className="risk-content">
        <div className="risk-filters">
          <h2>Student Risk Profiles</h2>
          <div className="filter-actions">
            <button className="btn-export">Export Report</button>
            <button className="btn-refresh" onClick={fetchStudents}>Refresh Data</button>
          </div>
        </div>

        <div className="risk-table">
          {filteredStudents.map((student) => (
            <div key={student.id} className="risk-student-card">
              <div className="student-header">
                <div className="student-info">
                  <h3>{student.name}</h3>
                  <span className="grade">Grade {student.grade}</span>
                </div>
                <div className="risk-score">
                  <div 
                    className="score-circle"
                    style={{ borderColor: getRiskColor(student.riskLevel) }}
                  >
                    <span style={{ color: getRiskColor(student.riskLevel) }}>
                      {student.riskScore}%
                    </span>
                  </div>
                  <span className={`risk-badge ${student.riskLevel}`}>
                    {riskCategories[student.riskLevel].label}
                  </span>
                </div>
              </div>

              <div className="risk-factors">
                <h4>Risk Factors:</h4>
                <div className="factors-list">
                  {student.factors.map((factor, index) => (
                    <span key={index} className="factor-tag">
                      {factor}
                    </span>
                  ))}
                </div>
              </div>

              <div className="student-actions">
                <span className="last-update">Last updated: {student.lastUpdate}</span>
                <div className="action-buttons">
                  <button className="btn-view" onClick={() => handleViewDetails(student)}>View Details</button>
                  <button className="btn-intervene" onClick={() => handleCreateIntervention(student)}>Create Intervention</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RiskAnalysis;