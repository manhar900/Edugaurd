import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getInterventions, updateIntervention } from '../../utils/api';
import { Search, Bell, Settings, X } from 'lucide-react';
import './Header.css';

const Header = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationRef = useRef(null);

  useEffect(() => {
    if (user && user.role === 'student' && user.student_id) {
      checkForNotifications();
      // Check for new notifications every 30 seconds
      const interval = setInterval(checkForNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const checkForNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const studentId = user.student_id || user.id;
      
      console.log('Checking notifications for student:', studentId);
      console.log('Using token:', token ? 'Present' : 'Missing');
      
      const data = await getInterventions(token, studentId);
      console.log('Fetched interventions data for notifications:', data);
      
      const interventions = data.interventions || [];
      const newInterventions = interventions.filter(iv => 
        iv.notified && iv.status === 'in-progress' && !iv.read
      );
      
      console.log('New interventions for notifications:', newInterventions);
      
      setNotifications(newInterventions);
      setUnreadCount(newInterventions.length);
    } catch (error) {
      console.error('Error checking notifications:', error);
    }
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const markAsRead = async (interventionId) => {
    try {
      const token = localStorage.getItem('token');
      // Mark the intervention as read in the backend
      await updateIntervention(interventionId, { read: true }, token);
      
      // Update local state
      setNotifications(prev => 
        prev.filter(notif => notif.id !== interventionId)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking intervention as read:', error);
      // Still update local state even if backend update fails
      setNotifications(prev => 
        prev.filter(notif => notif.id !== interventionId)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const clearAllNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Mark all notifications as read in the backend
      const markAllPromises = notifications.map(intervention => 
        updateIntervention(intervention.id, { read: true }, token)
      );
      
      await Promise.all(markAllPromises);
      
      // Update local state
      setNotifications([]);
      setUnreadCount(0);
      setShowNotifications(false);
    } catch (error) {
      console.error('Error clearing all notifications:', error);
      // Still update local state even if backend update fails
      setNotifications([]);
      setUnreadCount(0);
      setShowNotifications(false);
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1>Welcome back, {user?.email?.split('@')[0] || 'User'}!</h1>
        <p>{new Date().toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</p>
      </div>

      <div className="header-right">
        <div className="search-bar">
          <Search size={20} />
          <input type="text" placeholder="Search..." />
        </div>

        <div className="notification-container" ref={notificationRef}>
          <button className="header-icon-btn" onClick={toggleNotifications}>
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="header-badge">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown">
              <div className="notifications-header">
                <h3>Notifications</h3>
                {notifications.length > 0 && (
                  <button className="clear-all-btn" onClick={clearAllNotifications}>
                    Clear All
                  </button>
                )}
              </div>
              
              <div className="notifications-list">
                {notifications.length === 0 ? (
                  <div className="no-notifications">
                    <Bell size={24} />
                    <p>No new notifications</p>
                  </div>
                ) : (
                  notifications.map((intervention) => (
                    <div key={intervention.id} className="notification-item">
                      <div className="notification-content">
                        <div className="notification-title">
                          New Intervention Assigned
                        </div>
                        <div className="notification-message">
                          {intervention.type}: {intervention.actionPlan?.substring(0, 60)}...
                        </div>
                        <div className="notification-meta">
                          By {intervention.responsible} • Just now
                        </div>
                      </div>
                      <button 
                        className="notification-close"
                        onClick={() => markAsRead(intervention.id)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button className="header-icon-btn">
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};

export default Header;