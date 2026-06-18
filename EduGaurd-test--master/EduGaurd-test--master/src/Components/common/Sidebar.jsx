import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard,
  AlertTriangle,
  BarChart3,
  Bell,
  MessageSquare,
  Users,
  FileText,
  Database,
  LogOut,
  Menu,
  X,
  GraduationCap,
  User
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentLinks = [
    { path: '/dashboard/student', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/student/risk-profile', icon: AlertTriangle, label: 'Risk Profile' },
    { path: '/student/performance', icon: BarChart3, label: 'Performance Charts' },
    { path: '/student/announcements', icon: Bell, label: 'Announcements', badge: true },
    { path: '/student/StudentInterventions', icon: FileText, label: 'Interventions' },
    { path: '/student/ai-counseling', icon: MessageSquare, label: 'AI Counseling' }
  ];

  const mentorLinks = [
    { path: '/dashboard/mentor', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/mentor/risk-analysis', icon: AlertTriangle, label: 'Risk Analysis' },
    { path: '/mentor/students', icon: Users, label: 'Students' },
    { path: '/mentor/reports', icon: FileText, label: 'Reports' },
    { path: '/mentor/class-data', icon: Database, label: 'Class Data' },
    { path: '/mentor/announcements', icon: Bell, label: 'Announcements' }
  ];

  const links = user?.role === 'student' ? studentLinks : mentorLinks;

  return (
    <>
      <button 
        className="mobile-menu-toggle"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <div className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <GraduationCap size={32} className="app-icon" />
          <div className="app-info">
            <h2>EduGuard</h2>
            <span className="portal-type">
              {user?.role === 'student' ? 'Student Portal' : 'Risk Management'}
            </span>
          </div>
        </div>

        {user && (
          <div className="user-profile">
            <div className="user-avatar">
              <User size={24} />
            </div>
            <div className="user-info">
              <h3>{user.email?.split('@')[0] || 'User'}</h3>
              <p>
                {user.role === 'student' 
                  ? `Student • ID: ${user.student_id || 'N/A'}`
                  : `Mentor • ${user.email}`
                }
              </p>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Icon size={20} />
                <span>{link.label}</span>
                {link.badge && <span className="notification-badge">•</span>}
              </NavLink>
            );
          })}
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </>
  );
};

export default Sidebar;