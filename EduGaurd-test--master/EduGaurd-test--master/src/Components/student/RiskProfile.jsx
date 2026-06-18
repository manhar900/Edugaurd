import React from 'react';
import { AlertTriangle, TrendingUp, Target, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import './RiskProfile.css';

const RiskProfile = () => {
  const riskFactors = [
    { name: 'Attendance', value: 30, status: 'good' },
    { name: 'Grades', value: 25, status: 'warning' },
    { name: 'Assignments', value: 20, status: 'good' },
    { name: 'Behavior', value: 15, status: 'critical' },
    { name: 'Participation', value: 10, status: 'warning' }
  ];

  const recommendations = [
    { icon: Target, title: 'Improve Math Score', description: 'Focus on algebra and geometry topics' },
    { icon: Activity, title: 'Increase Class Participation', description: 'Engage more in group discussions' },
    { icon: TrendingUp, title: 'Submit Assignments on Time', description: '3 pending assignments need attention' }
  ];

  const COLORS = ['#4ade80', '#fbbf24', '#4ade80', '#ef4444', '#fbbf24'];

  return (
    <div className="risk-profile">
      <div className="page-header">
        <h1>Risk Profile Analysis</h1>
        <p>Comprehensive overview of your academic risk factors</p>
      </div>

      <div className="risk-overview">
        <div className="risk-chart">
          <h2>Risk Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={riskFactors}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {riskFactors.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="risk-factors">
          <h2>Risk Factors</h2>
          {riskFactors.map((factor, index) => (
            <div key={index} className="factor-item">
              <div className="factor-info">
                <span className="factor-name">{factor.name}</span>
                <span className={`factor-status ${factor.status}`}>
                  {factor.status === 'good' ? '✓' : factor.status === 'warning' ? '!' : '✗'}
                </span>
              </div>
              <div className="factor-bar">
                <div 
                  className={`factor-fill ${factor.status}`}
                  style={{ width: `${factor.value * 2}%` }}
                />
              </div>
              <span className="factor-value">{factor.value}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="recommendations-section">
        <h2>Recommendations</h2>
        <div className="recommendations-grid">
          {recommendations.map((rec, index) => {
            const Icon = rec.icon;
            return (
              <div key={index} className="recommendation-card">
                <div className="rec-icon">
                  <Icon size={24} />
                </div>
                <h3>{rec.title}</h3>
                <p>{rec.description}</p>
                <button className="action-btn">Take Action</button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="risk-timeline">
        <h2>Risk Level Timeline</h2>
        <div className="timeline">
          <div className="timeline-item">
            <div className="timeline-dot low"></div>
            <div className="timeline-content">
              <h4>January 2024</h4>
              <p>Risk Level: Low (25%)</p>
            </div>
          </div>
          <div className="timeline-item">
            <div className="timeline-dot medium"></div>
            <div className="timeline-content">
              <h4>March 2024</h4>
              <p>Risk Level: Medium (45%)</p>
            </div>
          </div>
          <div className="timeline-item current">
            <div className="timeline-dot medium"></div>
            <div className="timeline-content">
              <h4>Current</h4>
              <p>Risk Level: Medium (65%)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskProfile;