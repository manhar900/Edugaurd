import { useState, useEffect } from 'react'
import { getMentorAnnouncements, createAnnouncement } from '../../utils/mockData'
import './Announcements.css'

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    target: 'all',
    priority: 'normal'
  })

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      const data = await getMentorAnnouncements()
      setAnnouncements(data)
    } catch (error) {
      console.error('Error fetching announcements:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await createAnnouncement(formData)
      setShowCreateForm(false)
      setFormData({ title: '', content: '', target: 'all', priority: 'normal' })
      fetchAnnouncements() // Refresh the list
    } catch (error) {
      console.error('Error creating announcement:', error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return <div className="loading">Loading announcements...</div>
  }

  return (
    <div className="announcements">
      <div className="page-header">
        <h1>Announcements</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateForm(true)}
        >
          Create Announcement
        </button>
      </div>

      {showCreateForm && (
        <div className="create-announcement-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Create New Announcement</h2>
              <button 
                className="close-btn"
                onClick={() => setShowCreateForm(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Enter announcement title"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="content">Content</label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  required
                  rows="5"
                  placeholder="Enter announcement content"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="target">Target Audience</label>
                  <select
                    id="target"
                    name="target"
                    value={formData.target}
                    onChange={handleChange}
                  >
                    <option value="all">All Students</option>
                    <option value="class-10a">Class 10A</option>
                    <option value="class-10b">Class 10B</option>
                    <option value="class-11a">Class 11A</option>
                    <option value="class-11b">Class 11B</option>
                    <option value="high-risk">High Risk Students</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="priority">Priority</label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="announcements-list">
        {announcements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📢</div>
            <h3>No announcements yet</h3>
            <p>Create your first announcement to share important information with students.</p>
            <button 
              className="btn btn-primary"
              onClick={() => setShowCreateForm(true)}
            >
              Create Announcement
            </button>
          </div>
        ) : (
          announcements.map(announcement => (
            <div key={announcement.id} className="announcement-card">
              <div className="announcement-header">
                <div className="announcement-info">
                  <h3 className="announcement-title">{announcement.title}</h3>
                  <span className={`priority-badge priority-${announcement.priority}`}>
                    {announcement.priority}
                  </span>
                </div>
                <div className="announcement-meta">
                  <span className="announcement-date">{formatDate(announcement.date)}</span>
                  <span className="announcement-target">{announcement.target}</span>
                </div>
              </div>
              
              <div className="announcement-content">
                <p>{announcement.content}</p>
              </div>
              
              <div className="announcement-footer">
                <div className="announcement-stats">
                  <span className="stat">
                    <strong>{announcement.views}</strong> views
                  </span>
                  <span className="stat">
                    <strong>{announcement.acknowledgements}</strong> acknowledgements
                  </span>
                </div>
                
                <div className="announcement-actions">
                  <button className="btn btn-primary btn-sm">Edit</button>
                  <button className="btn btn-secondary btn-sm">View Responses</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Announcements