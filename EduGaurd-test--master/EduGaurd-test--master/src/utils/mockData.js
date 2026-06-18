export const mockStudentData = {
  riskLevel: 'Medium',
  riskScore: 65,
  attendance: 85,
  grades: {
    current: 78,
    previous: 82,
    trend: 'down'
  },
  subjects: [
    { name: 'Mathematics', score: 85, risk: 'Low' },
    { name: 'Science', score: 72, risk: 'Medium' },
    { name: 'English', score: 78, risk: 'Low' },
    { name: 'History', score: 68, risk: 'High' },
    { name: 'Physics', score: 75, risk: 'Medium' }
  ],
  performanceData: [
    { month: 'Jan', score: 82 },
    { month: 'Feb', score: 85 },
    { month: 'Mar', score: 80 },
    { month: 'Apr', score: 78 },
    { month: 'May', score: 75 },
    { month: 'Jun', score: 78 }
  ],
  announcements: [
    {
      id: 1,
      title: 'Parent-Teacher Meeting',
      message: 'Scheduled for next Friday at 3 PM',
      date: '2024-01-15',
      priority: 'high'
    },
    {
      id: 2,
      title: 'Exam Schedule Released',
      message: 'Mid-term exams will begin from next month',
      date: '2024-01-14',
      priority: 'medium'
    },
    {
      id: 3,
      title: 'Sports Day Registration',
      message: 'Register for events by end of this week',
      date: '2024-01-13',
      priority: 'low'
    }
  ]
};

export const mockMentorData = {
  totalStudents: 156,
  atRiskStudents: 23,
  averageGrade: 76.5,
  classPerformance: [
    { class: '10A', average: 78, students: 32 },
    { class: '10B', average: 75, students: 30 },
    { class: '10C', average: 82, students: 31 },
    { class: '11A', average: 73, students: 33 },
    { class: '11B', average: 77, students: 30 }
  ],
  riskDistribution: [
    { level: 'Low', count: 98, percentage: 63 },
    { level: 'Medium', count: 35, percentage: 22 },
    { level: 'High', count: 23, percentage: 15 }
  ],
  students: [
    { id: '2024001', name: 'Alex Johnson', grade: '10A', risk: 'Medium', attendance: 85, average: 78 },
    { id: '2024002', name: 'Sarah Williams', grade: '10A', risk: 'Low', attendance: 92, average: 85 },
    { id: '2024003', name: 'Michael Brown', grade: '10B', risk: 'High', attendance: 68, average: 62 },
    { id: '2024004', name: 'Emma Davis', grade: '10B', risk: 'Low', attendance: 95, average: 88 },
    { id: '2024005', name: 'James Wilson', grade: '11A', risk: 'Medium', attendance: 78, average: 72 }
  ],
  recentActivity: [
    { student: 'Michael Brown', action: 'Failed Math Test', risk: 'High', time: '2 hours ago' },
    { student: 'Alex Johnson', action: 'Absent 3 days', risk: 'Medium', time: '5 hours ago' },
    { student: 'Emma Davis', action: 'Improved Science Score', risk: 'Low', time: '1 day ago' }
  ]
};

// utils/mockData.js
// ... existing code ...

export const getMentorAnnouncements = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: 1,
          title: "Important: Upcoming Parent-Teacher Meeting",
          content: "We will be having a parent-teacher meeting this Friday from 2-4 PM. Please ensure your parents are informed. This meeting is crucial for discussing your academic progress.",
          date: "2024-01-15T10:30:00",
          target: "Class 10A",
          priority: "high",
          views: 45,
          acknowledgements: 38
        },
        {
          id: 2,
          title: "Science Fair Project Submission",
          content: "The deadline for science fair project submissions has been extended to next Monday. Please make sure to submit your projects through the online portal.",
          date: "2024-01-12T14:15:00",
          target: "All Students",
          priority: "normal",
          views: 89,
          acknowledgements: 72
        },
        {
          id: 3,
          title: "Urgent: Library Books Due",
          content: "This is a reminder that all library books are due this week. Please return them to avoid late fees. Students with overdue books will not be allowed to borrow new materials.",
          date: "2024-01-10T09:00:00",
          target: "High Risk Students",
          priority: "urgent",
          views: 67,
          acknowledgements: 45
        }
      ]);
    }, 500);
  });
};

export const createAnnouncement = (announcementData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('Announcement created:', announcementData);
      resolve({ success: true, message: 'Announcement created successfully' });
    }, 800);
  });
};