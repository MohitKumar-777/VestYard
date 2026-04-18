import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from './ThemeContext';
import ThemeSwitch from './ThemeSwitch';
import './Unauthorized.css';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <ThemeProvider>
      <div className="unauthorized-container">
        <header className="unauthorized-header">
          <div className="logo">Vestyard</div>
          <div className="theme-switch-container">
            <ThemeSwitch />
          </div>
        </header>
        <main className="unauthorized-content">
          <h1 className="unauthorized-heading">403 - Unauthorized</h1>
          <p className="unauthorized-message">
            Sorry, you don't have permission to access this page.
          </p>
          <button
            className="unauthorized-button"
            onClick={() => navigate('/login')}
          >
            Back to Login
          </button>
        </main>
      </div>
    </ThemeProvider>
  );
};

export default Unauthorized;