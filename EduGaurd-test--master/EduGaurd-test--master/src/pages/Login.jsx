import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, Shield, BookOpen, User, Building } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentId, setStudentId] = useState('');
  const [role, setRole] = useState('mentor');
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    let result;
    if (isSignup) {
      result = await signup(email, password, role, role === 'student' ? studentId : undefined);
    } else {
      result = await login(email, password);
    }
    setIsLoading(false);
    if (result.success) {
      // Use 'mentor' for role, to match ProtectedRoute and App.jsx
      const userRole = (result.user && result.user.role) || role;
      if (userRole === 'mentor') {
        navigate('/dashboard/mentor');
      } else if (userRole === 'student') {
        navigate('/dashboard/student');
      } else {
        navigate('/login');
      }
    } else {
      setError(result.message);
    }
  };



  return (
    <div className="login-container">
      <div className="login-card">
        {/* Left Side */}
        <div className="left-side">
          <div className="logo-box">
            <BookOpen className="logo-icon" />
          </div>
          <h1 className="left-title">Join <span>EduGuard</span></h1>
          <h1 className="left-subtitle">and Transform Education</h1>
        </div>

        {/* Right Side */}
        <div className="right-side">
          <div className="project-header">
            <div className="project-icon">
              <Shield />
            </div>
            <h2 className="project-name">EduGuard</h2>
            <p className="project-tagline">Securing Educational Excellence</p>
          </div>

          <div className="role-tabs">
            <button
              className={role === "mentor" ? "active" : ""}
              onClick={() => setRole("mentor")}
              type="button"
            >
              Mentor
            </button>
            <button
              className={role === "student" ? "active" : ""}
              onClick={() => setRole("student")}
              type="button"
            >
              Student
            </button>
          </div>

          <h2 className="login-title">
            {isSignup ? 'Sign Up' : `${role.charAt(0).toUpperCase() + role.slice(1)} Login`}
          </h2>

          <p className="login-subtitle">
            {isSignup
              ? 'Create your account to join EduGuard'
              : 'Enter your credentials to access your account'
            }
          </p>

          <form onSubmit={handleSubmit} className="form">
            {/* Email */}
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isLoading}
                />
                <Mail className="input-icon" />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="eye-btn"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {/* Student ID for student signup */}
            {role === 'student' && isSignup && (
              <div className="form-group">
                <label htmlFor="studentId">Student ID</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    id="studentId"
                    name="studentId"
                    value={studentId}
                    onChange={e => setStudentId(e.target.value)}
                    required={isSignup}
                  />
                </div>
              </div>
            )}

            {error && <div className="error">{error}</div>}

            <button type="submit" disabled={isLoading} className="login-btn">
              {isLoading ? (isSignup ? 'Registering...' : 'Logging in...') : (isSignup ? 'Sign Up' : 'Login')}
            </button>
          </form>

          {/* Toggle between login and register */}
          <div className="auth-toggle">
            {isSignup ? (
              <p>
                Already have an account?{' '}
                <button type="button" onClick={() => setIsSignup(false)} className="toggle-link">
                  Login here
                </button>
              </p>
            ) : (
              <p>
                New user?{' '}
                <button type="button" onClick={() => setIsSignup(true)} className="toggle-link">
                  Register here
                </button>
              </p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
