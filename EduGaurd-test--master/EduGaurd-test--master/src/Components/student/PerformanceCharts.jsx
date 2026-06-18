import React, { useState } from 'react';
import { 
  LineChart, Line, BarChart, Bar, RadarChart, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { TrendingUp, Download, Filter } from 'lucide-react';
import './PerformanceCharts.css';

const PerformanceCharts = () => {
  const [timeRange, setTimeRange] = useState('6months');

  const performanceData = [
    { month: 'Jan', math: 82, science: 78, english: 85 },
    { month: 'Feb', math: 85, science: 80, english: 82 },
    { month: 'Mar', math: 80, science: 85, english: 88 },
    { month: 'Apr', math: 78, science: 82, english: 85 },
    { month: 'May', math: 75, science: 78, english: 82 },
    { month: 'Jun', math: 78, science: 80, english: 85 }
  ];

  const subjectComparison = [
    { subject: 'Math', score: 78, classAvg: 75 },
    { subject: 'Science', score: 80, classAvg: 78 },
    { subject: 'English', score: 85, classAvg: 82 },
    { subject: 'History', score: 72, classAvg: 76 },
    { subject: 'Physics', score: 75, classAvg: 73 }
  ];

  const skillsData = [
    { skill: 'Problem Solving', value: 85, fullMark: 100 },
    { skill: 'Critical Thinking', value: 78, fullMark: 100 },
    { skill: 'Communication', value: 92, fullMark: 100 },
    { skill: 'Teamwork', value: 88, fullMark: 100 },
    { skill: 'Creativity', value: 75, fullMark: 100 },
    { skill: 'Leadership', value: 70, fullMark: 100 }
  ];

  return (
    <div className="performance-charts">
      <div className="page-header">
        <div>
          <h1>Performance Analytics</h1>
          <p>Detailed analysis of your academic performance</p>
        </div>
        <div className="header-actions">
          <select 
            className="time-filter"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="6months">Last 6 Months</option>
            <option value="1year">Last Year</option>
            <option value="all">All Time</option>
          </select>
          <button className="export-btn">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Subject Trends</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
              <XAxis dataKey="month" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a3e' }}
                labelStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="math" stroke="#667eea" strokeWidth={2} />
              <Line type="monotone" dataKey="science" stroke="#4ade80" strokeWidth={2} />
              <Line type="monotone" dataKey="english" stroke="#fbbf24" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Subject vs Class Average</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
              <XAxis dataKey="subject" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a3e' }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="score" fill="#667eea" />
              <Bar dataKey="classAvg" fill="#4ade80" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Skills Assessment</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={skillsData}>
              <PolarGrid stroke="#2a2a3e" />
              <PolarAngleAxis dataKey="skill" stroke="#888" />
              <PolarRadiusAxis stroke="#888" />
              <Radar name="Skills" dataKey="value" stroke="#667eea" fill="#667eea" fillOpacity={0.6} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="stats-card">
          <h2>Quick Stats</h2>
          <div className="quick-stats">
            <div className="stat">
              <span className="stat-label">Overall Average</span>
              <span className="stat-value">78.5%</span>
              <span className="stat-trend positive">+2.3%</span>
            </div>
            <div className="stat">
              <span className="stat-label">Best Subject</span>
              <span className="stat-value">English</span>
              <span className="stat-score">85%</span>
            </div>
            <div className="stat">
              <span className="stat-label">Improvement Area</span>
              <span className="stat-value">History</span>
              <span className="stat-score">72%</span>
            </div>
            <div className="stat">
              <span className="stat-label">Class Rank</span>
              <span className="stat-value">12/35</span>
              <span className="stat-trend positive">↑ 3</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceCharts;