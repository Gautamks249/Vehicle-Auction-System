import React, { useState } from 'react';
import { Edit2, Save, X } from 'lucide-react';
import './MyAccountPage.css';

function MyAccountPage({ user }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user.fullName || '',
    phone: user.phone || '',
    address: user.address || '',
    city: user.city || '',
    state: user.state || '',
    zipCode: user.zipCode || ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setMessage('Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Failed to update profile');
      }
    } catch (error) {
      setMessage('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="my-account-page">
      <div className="page-container">
        <h1>My Account</h1>

        <div className="account-content">
          {/* Profile Card */}
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                {user.fullName.charAt(0)}
              </div>
              <div className="profile-main-info">
                <h2>{user.fullName}</h2>
                <p className="username">@{user.username}</p>
                <p className="email">{user.email}</p>
              </div>
              <button 
                className="edit-btn"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? <X size={20} /> : <Edit2 size={20} />}
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {message && <div className="alert success-alert">{message}</div>}

            {isEditing ? (
              <div className="edit-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Zip Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button 
                  className="save-btn"
                  onClick={handleSave}
                  disabled={loading}
                >
                  <Save size={18} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            ) : (
              <div className="profile-details">
                <div className="detail-row">
                  <span className="label">📞 Phone</span>
                  <span className="value">{user.phone || 'Not provided'}</span>
                </div>
                <div className="detail-row">
                  <span className="label">📍 Address</span>
                  <span className="value">{user.address || 'Not provided'}</span>
                </div>
                <div className="detail-row">
                  <span className="label">🏙️ City</span>
                  <span className="value">{user.city || 'Not provided'}</span>
                </div>
                <div className="detail-row">
                  <span className="label">🗺️ State</span>
                  <span className="value">{user.state || 'Not provided'}</span>
                </div>
                <div className="detail-row">
                  <span className="label">📮 Zip Code</span>
                  <span className="value">{user.zipCode || 'Not provided'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Account Settings */}
          <div className="settings-section">
            <h3>Account Settings</h3>
            <div className="settings-group">
              <div className="setting-item">
                <div>
                  <h4>Email Address</h4>
                  <p>{user.email}</p>
                </div>
                <span className="verified-badge">✓ Verified</span>
              </div>

              <div className="setting-item">
                <div>
                  <h4>Member Since</h4>
                  <p>{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="stats-section">
            <h3>Your Activity</h3>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">0</div>
                <div className="stat-label">Vehicles Listed</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">0</div>
                <div className="stat-label">Active Auctions</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">0</div>
                <div className="stat-label">Bids Placed</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">0</div>
                <div className="stat-label">Purchases</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyAccountPage;
