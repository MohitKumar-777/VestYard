import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../AuthContext';
import './LogIn.css';

const LogIn = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useContext(AuthContext); // Get the whole context

  // Destructure after checking
  const login = auth?.login;

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [role, setRole] = useState('Operator');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Show success message from other pages (e.g., after email verification)
  const successMessage = location.state?.message;

  // Add signup-page class to body on mount, remove on unmount
  useEffect(() => {
    document.body.classList.add('signup-page');
    return () => {
      document.body.classList.remove('signup-page');
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(''); // Clear error when user types
  };

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setError(''); // Clear error when role changes
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!login) {
      setError('Authentication service not available');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      // ✅ Use the login function from context (which calls your api.js)
      const result = await login(formData.email, formData.password);

      // The AuthContext will store user automatically if you coded it that way.
      // Now redirect based on the user's role:
      if (result?.user?.role?.toLowerCase() === 'operator') {
        navigate('/dashboard-op');
      } else if (result?.user?.role?.toLowerCase() === 'investor') {
        navigate('/dashboard-in');
      } else {
        navigate('/home');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Invalid credentials or server error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-container">
      {/* Left Side - Text Content */}
      <div className="left-side">
        <div className="logo">VestYard®</div>
        <h1>Get Started With Your Journey</h1>
        <p className="login-link">
          Don't have an account? <a href="/signup">Sign Up!</a>
        </p>
      </div>

      {/* Right Side - Log In Form */}
      <div className="right-side">
        <div className="signup-form">
          <h2>Log In</h2>

          {successMessage && (
            <div className="success-message">{successMessage}</div>
          )}

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Role Selection Buttons */}
            <div className="role-selection">
              <button
                type="button"
                className={`role-button ${role === 'Operator' ? 'active' : ''}`}
                onClick={() => handleRoleChange('Operator')}
              >
                Operator
              </button>
              <button
                type="button"
                className={`role-button ${role === 'Investor' ? 'active' : ''}`}
                onClick={() => handleRoleChange('Investor')}
              >
                Investor
              </button>
            </div>

            <div className="form-group">
              <input
                type="email"
                name="email"
                placeholder="Enter your E-mail"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="forgot-password">
              <a href="/forgot-password">Forgot Password?</a>
            </div>

            <button
              type="submit"
              className="signup-button"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="social-buttons">
            <button className="social-button google" disabled={isLoading}>
              <span className="icon">G</span>
              Continue with Google
            </button>

            <button className="social-button meta" disabled={isLoading}>
              <span className="icon">∞</span>
              Continue with Meta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogIn;
