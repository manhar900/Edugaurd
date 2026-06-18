const API_URL = "http://localhost:8000";

export async function login(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export async function signup(email, password, role, student_id) {
  const res = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, role, student_id }),
  });
  return res.json();
}

export async function uploadCSV(file, token) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/mentor/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return res.json();
}

export async function getMentorDashboard(token) {
  const res = await fetch(`${API_URL}/mentor/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export async function getStudentDashboard(student_id, token) {
  const res = await fetch(`${API_URL}/student/dashboard/${student_id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export async function getStudentCredentials(token) {
  const res = await fetch(`${API_URL}/mentor/credentials`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

// Interventions API
export async function getInterventions(token, studentId = null) {
  try {
    const url = studentId ? `${API_URL}/interventions/${studentId}` : `${API_URL}/interventions`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    if (!res.ok) throw new Error('Failed to fetch interventions');
    return await res.json();
  } catch (error) {
    console.error('Error fetching interventions:', error);
    return { interventions: [] };
  }
}

export async function addIntervention(token, data) {
  const res = await fetch(`${API_URL}/interventions`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  
  if (!res.ok) {
    const errorData = await res.json();
    console.error('Intervention creation failed:', errorData);
    throw new Error(errorData.detail || 'Failed to create intervention');
  }
  
  return res.json();
}

export async function updateIntervention(id, patch, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const res = await fetch(`${API_URL}/interventions/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(patch)
  });
  return res.json();
}

export async function deleteIntervention(id) {
  const res = await fetch(`${API_URL}/interventions/${id}`, {
    method: 'DELETE'
  });
  return res.json();
}

// AI Counseling API functions
export async function sendChatMessage(message, studentId, token) {
  const res = await fetch(`${API_URL}/ai-counseling/chat`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ 
      message, 
      student_id: studentId 
    })
  });
  return res.json();
}

export async function getStudentAnalysis(studentId, token) {
  const res = await fetch(`${API_URL}/ai-counseling/student-analysis/${studentId}`, {
    headers: { 
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

export async function getPersonalizedRecommendations(studentId, token) {
  const res = await fetch(`${API_URL}/ai-counseling/recommendations/${studentId}`, {
    headers: { 
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}

export async function getStudentInsights(studentId, token) {
  const res = await fetch(`${API_URL}/ai-counseling/student-insights/${studentId}`, {
    headers: { 
      'Authorization': `Bearer ${token}`
    }
  });
  return res.json();
}
