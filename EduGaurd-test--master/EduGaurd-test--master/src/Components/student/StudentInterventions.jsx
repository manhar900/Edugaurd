import React, { useEffect, useState } from "react";
import "./StudentInterventions.css";
import { X, Send, MessageCircle, Check } from "lucide-react";
import { getInterventions, addIntervention, updateIntervention, deleteIntervention } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

/**
 * StudentInterventions.jsx
 * - Loads interventions from localStorage (key: 'interventions')
 * - If none exist, it seeds sample interventions
 * - Allows update progress, mark complete, add note/message (simulated)
 */

const SAMPLE_INTERVENTIONS = [
  {
    id: "iv-1",
    studentId: "2024001",
    studentName: "Aditi Patel",
    grade: "Mech",
    riskLevelPercent: 65,
    riskLevel: "high",
    riskFactors: ["Poor Attendance", "Low Academic Performance", "Fee Payment Issues"],
    type: "Academic Counseling",
    actionPlan: "Weekly counseling sessions and assign a mentor to track attendance.",
    responsible: "Prof. Sharma",
    targetDate: "2025-09-30",
    followUp: "Weekly",
    expectedOutcome: "Increase attendance above 80% and improve test scores.",
    progress: 0,
    status: "in-progress", // in-progress | completed
    notes: []
  },
  {
    id: "iv-2",
    studentId: "2024025",
    studentName: "Arjun Singh",
    grade: "ECE",
    riskLevelPercent: 10,
    riskLevel: "low",
    riskFactors: ["General Academic Monitoring"],
    type: "Peer Mentorship",
    actionPlan: "Pair with senior mentor for study advice.",
    responsible: "Ms. Kapoor",
    targetDate: "2025-11-15",
    followUp: "Monthly",
    expectedOutcome: "Sustain performance and engagement.",
    progress: 20,
    status: "in-progress",
    notes: []
  }
];



const StudentInterventions = ({ currentStudentId = null }) => {
  const { user, token } = useAuth();
  const [items, setItems] = useState([]);
  const [activeModal, setActiveModal] = useState(null); // id of intervention for note modal
  const [noteText, setNoteText] = useState("");
  const [messageText, setMessageText] = useState("");
  const [filter, setFilter] = useState("all"); // all | in-progress | completed

  // Load interventions from backend
  // Notification state
  const [showNotif, setShowNotif] = useState(false);

  useEffect(() => {
    async function fetchData() {
      // Use the current student's ID from auth context if no currentStudentId is provided
      const studentId = currentStudentId || user?.student_id;
      
      let data = await getInterventions(token, studentId);
      
      // If backend is empty and we're not filtering by student, seed with sample
      if (!data.interventions || data.interventions.length === 0 && !studentId) {
        try {
          for (const iv of SAMPLE_INTERVENTIONS) {
            await addIntervention(token, iv);
          }
          data = await getInterventions(token);
        } catch (error) {
          console.error('Error seeding sample interventions:', error);
        }
      }
      // Map backend fields to frontend expected fields
      const interventions = data.interventions || [];
      const mapped = interventions.map(iv => ({
        id: iv.id || iv._id,
        studentId: iv.studentId,
        studentName: iv.studentName,
        grade: iv.grade,
        riskLevelPercent: iv.riskLevelPercent || 0,
        riskLevel: iv.riskLevel || 'low',
        riskFactors: iv.riskFactors || [],
        type: iv.type,
        actionPlan: iv.actionPlan,
        responsible: iv.responsible,
        targetDate: iv.targetDate,
        followUp: iv.followUp,
        expectedOutcome: iv.expectedOutcome,
        progress: iv.progress || 0,
        status: iv.status || 'in-progress',
        notes: iv.notes || [],
        notified: iv.notified || false
      }));
      setItems(mapped);
      // Show notification if any new intervention is marked as notified
      if (mapped.some(iv => iv.notified)) {
        setShowNotif(true);
        setTimeout(() => setShowNotif(false), 4000);
      }
    }
    fetchData();
    // eslint-disable-next-line
  }, [currentStudentId, user]);


  const updateItem = async (id, patch) => {
    await updateIntervention(id, patch, token);
    setItems(prev => prev.map(it => (it.id === id ? { ...it, ...patch } : it)));
  };


  const incrementProgress = async (id, delta = 10) => {
    setItems(prev => prev.map(it => {
      if (it.id !== id) return it;
      const next = Math.min(100, (it.progress || 0) + delta);
      const status = next >= 100 ? "completed" : "in-progress";
      updateIntervention(id, { progress: next, status }, token);
      return { ...it, progress: next, status };
    }));
  };


  const setComplete = async (id) => {
    await updateIntervention(id, { progress: 100, status: "completed" }, token);
    setItems(prev => prev.map(it => (it.id === id ? { ...it, progress: 100, status: "completed" } : it)));
  };

  const openNoteModal = (id) => {
    setNoteText("");
    setMessageText("");
    setActiveModal(id);
  };

  const closeModal = () => {
    setActiveModal(null);
  };


  const addNote = async (id, text) => {
    if (!text || text.trim() === "") return;
    const note = { text, date: new Date().toISOString(), from_: "student" };
    const item = items.find(it => it.id === id);
    const newNotes = [...(item.notes || []), note];
    await updateIntervention(id, { notes: newNotes }, token);
    setItems(prev => prev.map(it => (it.id === id ? { ...it, notes: newNotes } : it)));
    setNoteText("");
    setActiveModal(null);
  };


  const sendMessageToMentor = async (id, text) => {
    if (!text || text.trim() === "") return;
    const note = { text, date: new Date().toISOString(), from_: "student", type: "message" };
    const item = items.find(it => it.id === id);
    const newNotes = [...(item.notes || []), note];
    await updateIntervention(id, { notes: newNotes }, token);
    setItems(prev => prev.map(it => (it.id === id ? { ...it, notes: newNotes } : it)));
    setMessageText("");
    setActiveModal(null);
    alert("Message sent to mentor (simulated).");
  };

  const filtered = items.filter(it => {
    // Convert both IDs to strings for comparison to handle type mismatches
    const studentId = currentStudentId || user?.student_id;
    if (studentId && it.studentId && it.studentId.toString() !== studentId.toString()) return false;
    if (filter === "all") return true;
    return it.status === filter;
  });

  return (
    <div className="interventions-page">
      {showNotif && (
        <div className="notif-popup">You have a new intervention assigned by your mentor!</div>
      )}
      <div className="interventions-header">
        <h2>My Interventions</h2>
        <div className="header-actions">
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="interventions-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No interventions found. If you think there’s an issue, contact your mentor.</p>
          </div>
        ) : (
          filtered.map(item => (
            <div key={item.id} className="intervention-card">
              <div className="card-left">
                <div className="student-row">
                  <div>
                    <h3 className="student-name">{item.studentName}</h3>
                    <div className="meta">
                      <span className="chip">{item.grade}</span>
                      <span className="chip subtle">ID: {item.studentId}</span>
                    </div>
                  </div>
                  <div className="risk-pill">
                    <div className={`risk-circle ${item.riskLevel}`}>{item.riskLevelPercent}%</div>
                    <div className={`risk-label ${item.riskLevel}`}>{item.riskLevel === "high" ? "HIGH" : item.riskLevel === "medium" ? "MEDIUM" : "LOW"}</div>
                  </div>
                </div>

                <div className="section">
                  <strong>Risk Factors:</strong>
                  <div className="tags">
                    {item.riskFactors.map((r, idx) => (
                      <span key={idx} className="tag">{r}</span>
                    ))}
                  </div>
                </div>

                <div className="section">
                  <strong>Intervention:</strong>
                  <div className="iv-type">{item.type}</div>
                  <p className="action-plan">{item.actionPlan}</p>
                </div>

                <div className="section metadata-row">
                  <div><strong>Responsible:</strong> {item.responsible}</div>
                  <div><strong>Target:</strong> {item.targetDate}</div>
                  <div><strong>Follow-up:</strong> {item.followUp}</div>
                </div>

                <div className="section">
                  <strong>Expected Outcome:</strong>
                  <p className="expected">{item.expectedOutcome}</p>
                </div>
              </div>

              <div className="card-right">
                <div className="progress-block">
                  <div className="progress-label">Progress</div>
                  <div className="progress-number">{item.progress || 0}%</div>
                  <div className="progress-bar-outer">
                    <div className="progress-bar-inner" style={{ width: `${item.progress || 0}%` }}></div>
                  </div>

                  <div className="progress-actions">
                    <button className="btn small" onClick={() => incrementProgress(item.id, 10)}>+10%</button>
                    <button className="btn small" onClick={() => setComplete(item.id)}><Check size={14}/> Complete</button>
                  </div>
                </div>

                <div className="notes-block">
                  <div className="notes-header">
                    <div>Notes</div>
                    <div className="notes-count">{(item.notes || []).length}</div>
                  </div>

                  <div className="notes-list">
                    {(item.notes || []).slice(-3).map((n, i) => (
                      <div key={i} className="note">
                        <div className="note-meta">{new Date(n.date).toLocaleString()} • {n.from}</div>
                        <div className="note-text">{n.text}</div>
                      </div>
                    ))}
                    {(item.notes || []).length === 0 && <div className="note-empty">No notes yet.</div>}
                  </div>

                  <div className="notes-actions">
                    <button className="btn outline" onClick={() => openNoteModal(item.id)}><MessageCircle size={14}/> Add Note / Message</button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {activeModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}><X size={18} /></button>
            <h3>Create Note / Message</h3>
            <p className="modal-sub">This will be visible to your mentor (simulated)</p>

            <textarea
              placeholder="Write a quick note or question for your mentor..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />

            <div className="modal-actions">
              <button className="btn" onClick={() => addNote(activeModal, noteText)}>Save Note</button>
              <button className="btn primary" onClick={() => sendMessageToMentor(activeModal, noteText || messageText)}>
                <Send size={14} /> Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentInterventions;
