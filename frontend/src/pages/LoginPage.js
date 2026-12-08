import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import './LoginPage.css';

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('john@example.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Login failed');
        return;
      }

      onLogin(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <h1>Welcome Back</h1>
          <p className="subtitle">Login to your account to start bidding</p>

          {error && <div className="alert error-alert">{error}</div>}
          {success && <div className="alert success-alert">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="login-btn"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="demo-info">
            Demo credentials: john@example.com / password123
          </p>

          <p className="resend-link" style={{ textAlign: 'center', marginTop: '10px', fontSize: '0.9em' }}>
            Didn't receive OTP? <button type="button" className="link-btn" onClick={async () => {
              if (!email) { setError('Enter your email first'); return; }
              setLoading(true);
              setError('');
              setSuccess('');
              try {
                const res = await fetch('http://localhost:5000/api/auth/send-otp', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email })
                });
                const data = await res.json();
                if (res.ok) setSuccess('OTP resent to your email!');
                else setError(data.message || 'Failed to resend');
              } catch (err) {
                setError(err.message);
              } finally {
                setLoading(false);
              }
            }}>Resend OTP</button>
          </p>

          <div className="divider">or</div>

          <p className="signup-link">
            Don't have an account? <Link to="/register">Sign up here</Link>
          </p>
        </div>

        <div className="login-side">
          <h2>🚗 Vehicle Auction System</h2>
          <p>Bid on your favorite vehicles at the best prices</p>
          <div className="features">
            <div className="feature">✓ Real-time bidding</div>
            <div className="feature">✓ Secure transactions</div>
            <div className="feature">✓ Quality vehicles</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
