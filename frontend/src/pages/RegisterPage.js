import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import './RegisterPage.css';

function RegisterPage({ onLogin }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    username: '',
    password: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stage, setStage] = useState('register'); // 'register' or 'verify-otp'
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Registration failed');
        return;
      }

      // Registration successful, move to OTP verification stage
      setStage('verify-otp');
      setError('');
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          code: otpCode
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setOtpError(data.message || 'OTP verification failed');
        return;
      }

      // OTP verified successfully
      alert('Email verified! Your account is now pending admin approval. You will be able to login once approved.');
      navigate('/login');
    } catch (err) {
      setOtpError(err.message || 'An error occurred');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setOtpError('');
    setOtpLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      });

      const data = await response.json();

      if (!response.ok) {
        setOtpError(data.message || 'Failed to resend OTP');
        return;
      }

      setOtpError('OTP resent to your email');
    } catch (err) {
      setOtpError(err.message || 'An error occurred');
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-card">
          <h1>{stage === 'register' ? 'Create Account' : 'Verify Email'}</h1>
          <p className="subtitle">{stage === 'register' ? 'Join our auction platform today' : 'Enter the verification code sent to your email'}</p>

          {error && <div className="alert error-alert">{error}</div>}
          {otpError && stage === 'verify-otp' && <div className="alert error-alert">{otpError}</div>}

          {stage === 'register' ? (
            <>
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name</label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="johndoe"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1-555-0101"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <div className="password-input">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter a strong password"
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

                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="123 Main St"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="city">City</label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="New York"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="state">State</label>
                    <input
                      type="text"
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="NY"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="zipCode">Zip Code</label>
                    <input
                      type="text"
                      id="zipCode"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleChange}
                      placeholder="10001"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="register-btn"
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>

              <p className="login-link">
                Already have an account? <Link to="/login">Login here</Link>
              </p>
            </>
          ) : (
            <>
              <form onSubmit={handleVerifyOTP}>
                <div className="form-group">
                  <label htmlFor="otpCode">Verification Code</label>
                  <input
                    type="text"
                    id="otpCode"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    maxLength="6"
                    required
                  />
                  <small>Check your email for the code</small>
                </div>

                <button 
                  type="submit" 
                  className="register-btn"
                  disabled={otpLoading}
                >
                  {otpLoading ? 'Verifying...' : 'Verify Email'}
                </button>

                <button 
                  type="button" 
                  className="register-btn secondary"
                  onClick={handleResendOTP}
                  disabled={otpLoading}
                >
                  Resend Code
                </button>
              </form>

              <p className="login-link">
                <Link to="/login">Back to Login</Link>
              </p>
            </>
          )}
        </div>

        <div className="register-side">
          <h2>🚗 Join Us Today</h2>
          <p>Start bidding and selling vehicles on our platform</p>
          <div className="benefits">
            <div className="benefit">
              <span className="benefit-icon">💎</span>
              <span>Access to premium vehicles</span>
            </div>
            <div className="benefit">
              <span className="benefit-icon">⏱️</span>
              <span>Real-time bidding experience</span>
            </div>
            <div className="benefit">
              <span className="benefit-icon">🔒</span>
              <span>Secure and safe transactions</span>
            </div>
            <div className="benefit">
              <span className="benefit-icon">📱</span>
              <span>Mobile-friendly platform</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
