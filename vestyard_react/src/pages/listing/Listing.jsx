import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '../components/ThemeContext';
import './Listing.css';
import ThemeSwitch from '../components/ThemeSwitch';

const Listing = () => {
  const navigate = useNavigate();

  return (
    <ThemeProvider>
      <div className="listing-container">
        {/* Header */}
        <header className="listing-header">
          <span className="logo">Vestyard</span>
          <nav>
            <a href="#about">About</a>
            <a href="#contact">Contact Us</a>
          </nav>
          <div className="theme-switch-container">
            <ThemeSwitch />
          </div>
        </header>

        <div className="main-content">
          {/* Left Sidebar - User Profile */}
          <div className="listing-sidebar">
            <div className="profile-avatar"></div>
            <h2>Arnav Kher</h2>
            <p className="handle">@Arnav123</p>

            <div className="stats">
              <div className="stat">
                <span className="number">2300</span>
                <span className="label">Followers</span>
              </div>
              <div className="stat">
                <span className="number">2300</span>
                <span className="label">Following</span>
              </div>
              <div className="stat">
                <span className="number">2300</span>
                <span className="label">Posts</span>
              </div>
            </div>

            <button className="edit-profile-btn">Edit Profile</button>
          </div>

          {/* Main Content - Listings */}
          <div className="listings">
            {/* Action Box */}
            <div className="action-box">
              <button className="new-listing-btn">+ New listing</button>
              <button className="manage-listing-btn">Manage listing</button>
            </div>

            {/* Job Listing */}
            <div className="job-listing">
              <div className="job-header">
                <h3>Job Position:</h3>
                <button className="read-more-btn">Read More</button>
              </div>

              <div className="job-details">
                <p><strong>Investment Terms:</strong> $100K - $500K equity</p>
                <p><strong>Location:</strong> San Francisco, CA</p>
              </div>

              <div className="team-members">
                <div className="team-member">
                  <div className="avatar-placeholder"></div>
                  <span>Arnav Kher</span>
                </div>
                <div className="team-member">
                  <div className="avatar-placeholder"></div>
                  <span>John Doe</span>
                </div>
              </div>

              <div className="job-actions">
                <button className="apply-btn">Apply</button>
                <button className="share-btn">Share</button>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Latest News */}
          <div className="right-sidebar">
            <h3>Latest News</h3>
          </div>

          {/* Sticky Dock - Fixed position at bottom */}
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
      </div>
    </ThemeProvider>
  );
};

export default Listing;