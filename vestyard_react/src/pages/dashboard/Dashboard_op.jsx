import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '../components/ThemeContext';
import './Dashboard_op.css';
import ThemeSwitch from '../components/ThemeSwitch';

const DashboardOp = () => {
  const navigate = useNavigate();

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
              <h3>Operator Profile</h3>
              <div className="toggle-button">Save Changes</div>
            </div>
            <div className="avatar-placeholder">
              <span>OP</span>
            </div>
            <div className="form-fields">
              <div className="form-row">
                <label>Full Name:</label>
                <input type="text" placeholder="Enter full name" />
              </div>
              <div className="form-row">
                <label>Username:</label>
                <input type="text" placeholder="Enter username" />
              </div>
              <div className="form-row">
                <label>Email:</label>
                <input type="email" placeholder="Enter email" />
              </div>
              <div className="form-row">
                <label>Phone:</label>
                <input type="tel" placeholder="Enter phone number" />
              </div>
              <div className="form-row">
                <label>Address:</label>
                <textarea placeholder="Enter address" rows="3"></textarea>
              </div>
            </div>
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
              <div className="status-item unverified">
                <span>Digilocker Verification</span>
                <div className="status-bar red">
                  <span className="status-text">Not Verified ✗</span>
                </div>
              </div>
              <div className="status-item">
                <span>Documents Status</span>
                <div className="status-bar orange">
                  <span className="status-text">Pending Review</span>
                </div>
              </div>
            </div>

            {/* Bottom Right Panel */}
            <div className="panel analytics-panel">
              <div className="panel-header">
                <h4>Operator Analytics</h4>
                <div className="toggle-button">View Report</div>
              </div>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-number">0</div>
                  <div className="stat-label">SSBs Applied</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">0</div>
                  <div className="stat-label">SSBs Completed</div>
                </div>
                <div className="stat-card">
                  <div className="stat-number">N/A</div>
                  <div className="stat-label">Previous Jobs</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="button-container">
          <button className="sign-out-btn" onClick={() => navigate('/login')}>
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

export default DashboardOp;