import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '../components/ThemeContext';
import './Dashboard_in.css';
import ThemeSwitch from '../components/ThemeSwitch';
import { useAuth } from '../../AuthContext';
import { profileAPI, addressAPI } from '../../services/api';

const DashboardIn = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState({
    name: '',
    username: '',
    email: '',
    phone_number: '',
    address: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Load user profile data on component mount
  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const [profileResponse, addressResponse] = await Promise.all([
        profileAPI.getProfile(),
        addressAPI.getAddresses()
      ]);

      if (profileResponse.success) {
        const profile = profileResponse.data;
        setProfileData({
          name: profile.name || '',
          username: profile.username || '',
          email: profile.email || '',
          phone_number: profile.phone_number || '',
          address: ''
        });

        // Set address if available
        if (addressResponse.success && addressResponse.data.home) {
          setProfileData(prev => ({
            ...prev,
            address: addressResponse.data.home.formatted || ''
          }));
        }
      }
    } catch (error) {
      console.error('Failed to load profile data:', error);
      setMessage('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage('');

      // Update profile fields
      const updatePromises = [];

      if (profileData.name) {
        updatePromises.push(profileAPI.updateName(profileData.name));
      }

      if (profileData.username) {
        updatePromises.push(profileAPI.updateUsername(profileData.username));
      }

      if (profileData.phone_number) {
        updatePromises.push(profileAPI.updatePhone(profileData.phone_number));
      }

      // Update address if provided
      if (profileData.address) {
        // For now, we'll save as 'home' address type
        // You might want to add a UI to select address type
        updatePromises.push(addressAPI.saveAddress({
          type: 'home',
          formatted: profileData.address,
          lat: 0, // You might want to get this from a geocoding service
          lng: 0
        }));
      }

      await Promise.all(updatePromises);
      setMessage('Profile updated successfully!');

      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Failed to save profile:', error);
      setMessage('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Loading profile data...
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="dashboard-container">
        {/* Header - Theme Switch in Top Right */}
        <header className="dashboard-header">
          <div className="logo">Vestyard</div>
          <div className="theme-switch-container">
            <ThemeSwitch />
          </div>
        </header>

        {/* Wrap the two main panels together */}
        <div className="panels-container">
          {/* Left Panel: General Information */}
          <div className="panel general-info-panel">
            <div className="panel-header">
              <h3>General Information</h3>
              <div className="toggle-button" onClick={handleSave} style={{ cursor: 'pointer' }}>
                {saving ? 'Saving...' : 'Save'}
              </div>
            </div>
            <div className="avatar-placeholder">
              <span>{profileData.name ? profileData.name.charAt(0).toUpperCase() : 'U'}</span>
            </div>
            <div className="form-fields">
              <div className="form-row">
                <label>Full Name:</label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={profileData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
              </div>
              <div className="form-row">
                <label>Username:</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={profileData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                />
              </div>
              <div className="form-row">
                <label>Email:</label>
                <input
                  type="email"
                  placeholder="Enter email"
                  value={profileData.email}
                  readOnly
                  style={{ backgroundColor: '#f5f5f5' }}
                />
              </div>
              <div className="form-row">
                <label>Phone:</label>
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={profileData.phone_number}
                  onChange={(e) => handleInputChange('phone_number', e.target.value)}
                />
              </div>
              <div className="form-row">
                <label>Address:</label>
                <textarea
                  placeholder="Enter address"
                  rows="3"
                  value={profileData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                ></textarea>
              </div>
            </div>
            {message && (
              <div style={{
                marginTop: '10px',
                padding: '10px',
                backgroundColor: message.includes('success') ? '#d4edda' : '#f8d7da',
                color: message.includes('success') ? '#155724' : '#721c24',
                borderRadius: '4px',
                fontSize: '14px'
              }}>
                {message}
              </div>
            )}
          </div>

          {/* Right Panels */}
          <div className="right-panels">
            {/* Top Right Panel */}
            <div className="panel status-panel">
              <div className="panel-header">
                <h4>Verification Status</h4>
                <div className="toggle-button">View Details</div>
              </div>
              <div className="form-row">
                <label>Aadhar Card Number:</label>
                <input type="text" placeholder="Enter Aadhar number" />
              </div>
              <div className="status-item verified">
                <span>Digilocker</span>
                <div className="status-bar green">
                  <span className="status-text">Verified ✓</span>
                </div>
              </div>
              <div className="status-item">
                <span>Email Verification</span>
                <div className="status-bar orange">
                  <span className="status-text">Pending</span>
                </div>
              </div>
            </div>

            {/* Bottom Right Panel */}
            <div className="panel analytics-panel">
              <div className="panel-header">
                <h4>Analytics</h4>
                <div className="toggle-button">View Report</div>
              </div>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-number">12</div>
                  <div className="stat-label">SSBs</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">$150K</div>
                  <div className="stat-label">Investments</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">$25K</div>
                  <div className="stat-label">Returns</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="button-container">
          <button className="sign-out-btn" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>

        {/* Sticky Dock */}
        <div className="dock-container">
          <div className="dock">
            {[
              { label: 'Home', path: '/home' },
              { label: 'Listing', path: '/listing' },
              { label: 'Consultation', path: '/consultation' },
              { label: 'Chat', path: '/chat' }
            ].map((item) => (
              <button
                key={item.label}
                className="dock-button"
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </button>
            ))}
            <div className="dock-divider"></div>
            <button className="dock-grid-button">
              <div className="grid-container">
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
                <div className="grid-dot"></div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default DashboardIn;