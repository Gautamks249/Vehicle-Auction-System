import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle } from 'lucide-react';
import './AdminLoginPage.css';

function AdminLoginPage() {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid credentials');
        return;
      }

      // Store admin token
      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('adminUser', JSON.stringify(data.admin));

      // Redirect to dashboard
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="login-container">
        <div className="login-box">
          <div className="login-header">
            <div className="logo-icon">
              <LogIn size={40} />
            </div>
            <h1>Admin Panel</h1>
            <p>Vehicle Auction System Administration</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="alert error-alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                placeholder="Enter username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />
            </div>

            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login to Admin Panel'}
            </button>
          </form>

          <div className="demo-credentials">
            <div className="demo-header">
              <h3>Demo Credentials</h3>
            </div>
            <div className="demo-content">
              <div className="demo-item">
                <span className="label">Username:</span>
                <span className="value">admin</span>
              </div>
              <div className="demo-item">
                <span className="label">Password:</span>
                <span className="value">admin123</span>
              </div>
            </div>
            <p className="demo-note">Use these credentials to access the admin panel</p>
          </div>

          <div className="login-footer">
            <p>
              Not admin? <a href="/">Go back to home</a>
            </p>
          </div>
        </div>

        <div className="login-info">
          <div className="info-card">
            <h2>🔒 Secure Access</h2>
            <p>Admin panel is protected with authentication and authorization checks</p>
          </div>
          <div className="info-card">
            <h2>📊 Full Control</h2>
            <p>Manage users, vehicles, bids, purchases, and all platform statistics</p>
          </div>
          <div className="info-card">
            <h2>📈 Analytics</h2>
            <p>View comprehensive reports and system performance metrics</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLoginPage;
