import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, signup as apiSignup } from '../utils/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      console.error('Error loading user from localStorage:', error);
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);  // Start with loading true

  useEffect(() => {
    // Simulate checking auth state
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [user, token]);

  const login = async (email, password) => {
    const res = await apiLogin(email, password);
    if (res.access_token) {
      setToken(res.access_token);
      setUser(res.user);
      return { success: true };
    }
    return { success: false, message: res.detail || 'Login failed' };
  };

  const signup = async (email, password, role, student_id) => {
    const res = await apiSignup(email, password, role, student_id);
    if (res.access_token) {
      setToken(res.access_token);
      setUser(res.user);
      return { success: true };
    }
    return { success: false, message: res.detail || 'Signup failed' };
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}