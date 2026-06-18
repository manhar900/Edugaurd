import React, { useState } from 'react';
import './Reports.css';

const Reports = () => {
  const [selectedReportType, setSelectedReportType] = useState('academic');
  const [dateRange, setDateRange] = useState('month');
  const [selectedClass, setSelectedClass] = useState('all');

  const reportTypes = [
    { id: 'academic', name: 'Academic Performance', icon: '📊' },
    { id: 'attendance', name: 'Attendance Report', icon: '📅' },
    { id: 'behavioral', name: 'Behavioral Analysis', icon: '👤' },
    { id: 'risk', name: 'Risk Assessment', icon: '⚠️' },
    { id: 'comprehensive', name: 'Comprehensive Report', icon: '📋' }
  ];

  const recentReports = [
    {
      id: 1,
      name: 'Monthly Academic Performance - Grade 10A',
      type: 'academic',
      date: '2024-03-15',
      status: 'completed',
      size: '2.4 MB'
    },
    {
      id: 2,
      name: 'Weekly Attendance Summary',
      type: 'attendance',
      date: '2024-03-14',
      status: 'completed',
      size: '1.8 MB'
    },
    {
      id: 3,
      name: 'Risk Assessment Report - March',
      type: 'risk',
      date: '2024-03-13',
      status: 'processing',
      size: 'Processing...'
    },
    {
      id: 4,
      name: 'Behavioral Analysis - Grade 9B',
      type: 'behavioral',
      date: '2024-03-12',
      status: 'completed',
      size: '3.1 MB'
    }
  ];

  const classes = ['all', '9A', '9B', '10A', '10B', '11A'];

  const getReportIcon = (type) => {
    const report = reportTypes.find(r => r.id === type);
    return report ? report.icon : '📄';
  };

  const generateReport = () => {
    const reportType = reportTypes.find(r => r.id === selectedReportType);
    alert(`Generating ${reportType.name} for ${selectedClass === 'all' ? 'all classes' : 'Grade ' + selectedClass} - ${dateRange}`);
  };

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h1>Reports & Analytics</h1>
        <p>Generate comprehensive reports and analyze student data</p>
      </div>

      <div className="report-generator">
        <h2>Generate New Report</h2>
        
        <div className="generator-form">
          <div className="form-section">
            <label>Report Type</label>
            <div className="report-type-grid">
              {reportTypes.map((type) => (
                <div
                  key={type.id}
                  className={`report-type-card ${selectedReportType === type.id ? 'selected' : ''}`}
                  onClick={() => setSelectedReportType(type.id)}
                >
                  <span className="report-icon">{type.icon}</span>
                  <span className="report-name">{type.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dateRange">Time Period</label>
              <select
                id="dateRange"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="form-select"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
                <option value="semester">Last Semester</option>
                <option value="year">Last Year</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="selectedClass">Class/Grade</label>
              <select
                id="selectedClass"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="form-select"
              >
                <option value="all">All Classes</option>
                {classes.slice(1).map(cls => (
                  <option key={cls} value={cls}>Grade {cls}</option>
                ))}
              </select>
            </div>
          </div>

          <button className="generate-btn" onClick={generateReport}>
            Generate Report
          </button>
        </div>
      </div>

      <div className="reports-content">
        <div className="recent-reports">
          <div className="section-header">
            <h2>Recent Reports</h2>
            <div className="header-actions">
              <button className="btn-secondary">View All</button>
              <button className="btn-primary">Schedule Report</button>
            </div>
          </div>

          <div className="reports-list">
            {recentReports.map((report) => (
              <div key={report.id} className="report-item">
                <div className="report-info">
                  <div className="report-icon-wrapper">
                    {getReportIcon(report.type)}
                  </div>
                  <div className="report-details">
                    <h3>{report.name}</h3>
                    <div className="report-meta">
                      <span className="report-date">Generated: {report.date}</span>
                      <span className="report-size">Size: {report.size}</span>
                    </div>
                  </div>
                </div>
                
                <div className="report-actions">
                  <span className={`status-badge ${report.status}`}>
                    {report.status === 'completed' ? '✓ Completed' : '⏳ Processing'}
                  </span>
                  {report.status === 'completed' && (
                    <div className="action-buttons">
                      <button className="btn-view">View</button>
                      <button className="btn-download">Download</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="report-insights">
          <h2>Quick Insights</h2>
          
          <div className="insights-grid">
            <div className="insight-card">
              <div className="insight-header">
                <span className="insight-icon">📈</span>
                <h3>Performance Trends</h3>
              </div>
              <div className="insight-content">
                <p>Overall class performance has improved by 8% this month</p>
                <span className="insight-detail">Based on latest assessments</span>
              </div>
            </div>

            <div className="insight-card">
              <div className="insight-header">
                <span className="insight-icon">🎯</span>
                <h3>Attendance Rate</h3>
              </div>
              <div className="insight-content">
                <p>92% average attendance across all classes</p>
                <span className="insight-detail">3% increase from last month</span>
              </div>
            </div>

            <div className="insight-card">
              <div className="insight-header">
                <span className="insight-icon">⚠️</span>
                <h3>Students at Risk</h3>
              </div>
              <div className="insight-content">
                <p>15 students need immediate attention</p>
                <span className="insight-detail">Down from 23 last week</span>
              </div>
            </div>

            <div className="insight-card">
              <div className="insight-header">
                <span className="insight-icon">🏆</span>
                <h3>Top Performers</h3>
              </div>
              <div className="insight-content">
                <p>35 students achieved excellence this month</p>
                <span className="insight-detail">12% of total students</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;