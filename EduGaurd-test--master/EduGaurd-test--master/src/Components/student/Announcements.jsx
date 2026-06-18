import React, { useState } from 'react';
import { Bell, Calendar, Clock, ChevronRight, AlertCircle, Info, CheckCircle } from 'lucide-react';
import './Announcements.css';

const Announcements = () => {
  const [filter, setFilter] = useState('all');

  const announcements = [
    {
      id: 1,
      title: 'Parent-Teacher Meeting',
      message: 'Annual parent-teacher meeting scheduled for next Friday at 3 PM. Please ensure your parents are informed.',
      date: '2024-01-15',
      time: '2 hours ago',
      priority: 'high',
      category: 'meeting',
      read: false
    },
    {
      id: 2,
      title: 'Mid-Term Exam Schedule',
      message: 'Mid-term examinations will begin from February 1st. Detailed timetable has been uploaded to the portal.',
      date: '2024-01-14',
      time: '1 day ago',
      priority: 'high',
      category: 'exam',
      read: false
    },
    {
      id: 3,
      title: 'Sports Day Registration',
      message: 'Registration for annual sports day events is now open. Last date to register is January 20th.',
      date: '2024-01-13',
      time: '2 days ago',
      priority: 'medium',
      category: 'event',
      read: true
    },
    {
      id: 4,
      title: 'Library Book Return',
      message: 'Please return all library books by end of this week to avoid late fees.',
      date: '2024-01-12',
      time: '3 days ago',
      priority: 'low',
      category: 'notice',
      read: true
    },
    {
      id: 5,
      title: 'Science Fair Participation',
      message: 'Interested students can submit their project ideas for the upcoming science fair.',
      date: '2024-01-11',
      time: '4 days ago',
      priority: 'medium',
      category: 'event',
      read: true
    }
  ];

  const filteredAnnouncements = filter === 'all' 
    ? announcements 
    : filter === 'unread' 
      ? announcements.filter(a => !a.read)
      : announcements.filter(a => a.priority === filter);

  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'high': return <AlertCircle size={16} />;
      case 'medium': return <Info size={16} />;
      case 'low': return <CheckCircle size={16} />;
      default: return <Bell size={16} />;
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#fbbf24';
      case 'low': return '#4ade80';
      default: return '#888';
    }
  };

  return (
    <div className="announcements">
      <div className="page-header">
        <h1>Announcements</h1>
        <p>Stay updated with important notices and events</p>
      </div>

      <div className="announcements-toolbar">
        <div className="filter-tabs">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={filter === 'unread' ? 'active' : ''}
            onClick={() => setFilter('unread')}
          >
            Unread (2)
          </button>
          <button 
            className={filter === 'high' ? 'active' : ''}
            onClick={() => setFilter('high')}
          >
            High Priority
          </button>
          <button 
            className={filter === 'medium' ? 'active' : ''}
            onClick={() => setFilter('medium')}
          >
            Medium Priority
          </button>
        </div>

        <button className="mark-read-btn">
          Mark all as read
        </button>
      </div>

      <div className="announcements-list">
        {filteredAnnouncements.map((announcement) => (
          <div 
            key={announcement.id} 
            className={`announcement-item ${!announcement.read ? 'unread' : ''}`}
          >
            <div 
              className="announcement-priority"
              style={{ background: getPriorityColor(announcement.priority) }}
            >
              {getPriorityIcon(announcement.priority)}
            </div>

            <div className="announcement-content">
              <div className="announcement-header">
                <h3>{announcement.title}</h3>
                <span className={`category-badge ${announcement.category}`}>
                  {announcement.category}
                </span>
              </div>
              <p>{announcement.message}</p>
              <div className="announcement-meta">
                <span>
                  <Calendar size={14} />
                  {announcement.date}
                </span>
                <span>
                  <Clock size={14} />
                  {announcement.time}
                </span>
              </div>
            </div>

            <button className="announcement-action">
              <ChevronRight size={20} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Announcements;