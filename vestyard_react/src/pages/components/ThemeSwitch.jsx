import React from 'react';
import { useTheme } from './ThemeContext';
import './ThemeSwitch.css';

const ThemeSwitch = () => {
  const { toggleTheme, isDark } = useTheme();

  return (
    <div className="theme-switch">
      <input
        type="checkbox"
        id="theme-toggle"
        checked={isDark}
        onChange={toggleTheme}
        className="theme-toggle-input"
      />
      <label htmlFor="theme-toggle" className="theme-toggle-label">
        <span className="sun-icon">☀️</span>
        <div className="toggle-track">
          <span className="toggle-circle"></span>
        </div>
        <span className="moon-icon">🌙</span>
      </label>
    </div>
  );
};

export default ThemeSwitch;