import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Layout from './components/common/Layout'
import ProtectedRoute from './components/common/ProtectedRoute'
import ErrorBoundary from './components/common/ErrorBoundary'

// Mentor Components
import MentorDashboard from './components/mentor/Dashboard'
import RiskAnalysis from './components/mentor/RiskAnalysis';
import Students from './components/mentor/Students'
import Reports from './components/mentor/Reports'
import ClassData from './components/mentor/ClassData'
import Announcements from './components/mentor/Announcements'

// Student Components
import StudentDashboard from './components/student/Dashboard'
import RiskProfile from './components/student/RiskProfile'
import PerformanceCharts from './components/student/PerformanceCharts'
import StudentAnnouncements from './components/student/Announcements'
import AICounseling from './components/student/AICounseling'
import StudentInterventions from './components/student/StudentInterventions'


import './App.css'

function AppRoutes() {
  const { user, loading } = useAuth()

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="loading-fullscreen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={
        user ? <Navigate to={user.role === 'mentor' ? '/dashboard/mentor' : '/dashboard/student'} replace /> : <Login />
      } />
      
      <Route path="/" element={<Navigate to="/login" replace />} />
      
      {/* Mentor Routes */}
      <Route path="/dashboard/mentor" element={
        <ProtectedRoute allowedRoles={['mentor']}>
          <Layout>
            <MentorDashboard />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/mentor/risk-analysis" element={
        <ProtectedRoute allowedRoles={['mentor']}>
          <Layout>
            <RiskAnalysis />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/mentor/students" element={
        <ProtectedRoute allowedRoles={['mentor']}>
          <Layout>
            <Students />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/mentor/reports" element={
        <ProtectedRoute allowedRoles={['mentor']}>
          <Layout>
            <Reports />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/mentor/class-data" element={
        <ProtectedRoute allowedRoles={['mentor']}>
          <Layout>
            <ClassData />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/mentor/announcements" element={
        <ProtectedRoute allowedRoles={['mentor']}>
          <Layout>
            <Announcements />
          </Layout>
        </ProtectedRoute>
      } />
      
      {/* Student Routes */}
      <Route path="/dashboard/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Layout>
            <StudentDashboard />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student/risk-profile" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Layout>
            <RiskProfile />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student/performance" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Layout>
            <PerformanceCharts />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student/announcements" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Layout>
            <StudentAnnouncements />
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="/student/StudentInterventions" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Layout>
            <StudentInterventions />
          </Layout>
        </ProtectedRoute>
      } />
      
      <Route path="/student/ai-counseling" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Layout>
            <AICounseling />
          </Layout>
        </ProtectedRoute>
      } />
      
      {/* Catch all route - redirect to login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div className="App">
            <AppRoutes />
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App