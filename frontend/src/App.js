import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login';
import UserDashboard from './components/UserDashboard';
import BossDashboard from './components/BossDashboard';
import { getToken, getUserInfo, logout as performLogout } from './utils/auth';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = getToken();
    if (token) {
      try {
        const userInfo = await getUserInfo();
        setUser(userInfo);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Auth check failed:', error);
        performLogout();
      }
    }
    setLoading(false);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    performLogout();
    setUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="App">
      {!isAuthenticated ? (
        <Login onLoginSuccess={handleLoginSuccess} />
      ) : user?.role === 'boss' ? (
        <BossDashboard user={user} onLogout={handleLogout} />
      ) : (
        <UserDashboard user={user} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
