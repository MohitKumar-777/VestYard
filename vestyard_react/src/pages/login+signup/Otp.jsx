import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Otp.css';

function Otp() {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [signupToken, setSignupToken] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  // Check for valid session data on component mount
  useEffect(() => {
    const sessionEmail = location.state?.email;
    const sessionToken = location.state?.signupToken;

    // if (!sessionEmail || !sessionToken) {
    //   setError('Session expired. Please sign up again.');
    //   // Redirect to signup after 2 seconds
    //   const timer = setTimeout(() => {
    //     navigate('/signup');
    //   }, 2000);
    //   return () => clearTimeout(timer);
    // }

    setEmail(sessionEmail);
    setSignupToken(sessionToken);
  }, [location.state, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !signupToken) {
      setError('Session expired. Please sign up again.');
      setTimeout(() => navigate('/signup'), 2000);
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          otp,
          signupToken
        }),
        credentials: 'include' // Important for handling cookies
      });

      const data = await response.json();

      if (response.ok) {
        const signupData = JSON.parse(sessionStorage.getItem('signupData'));
        if (!signupData) {
          setError('Could not retrieve signup data. Please try signing up again.');
          return;
        }

        const signupResponse = await fetch('http://localhost:3001/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...signupData,
            token: data.token,
          }),
        });

        const signupResult = await signupResponse.json();

        if (signupResponse.ok) {
          sessionStorage.removeItem('signupData');
          navigate('/login', {
            state: { message: 'Signup successful! Please login.' },
          });
        } else {
          setError(signupResult.message || 'Signup failed. Please try again.');
        }
      } else {
        setError(data.message || 'Invalid OTP. Please try again.');
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="otp-container">
      <div className="otp-box">
        <h2>Verify Your Email</h2>
        {email && <p>Please enter the OTP sent to {email}</p>}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Enter OTP"
            maxLength="6"
            pattern="[0-9]*"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
          // disabled={!email || !signupToken}
          />
          <button
            type="submit"
            disabled={!email || !signupToken || otp.length !== 6}
          >
            Verify OTP
          </button>
        </form>

        {email && signupToken && (
          <button
            className="resend-button"
            onClick={() => {/* Add resend OTP logic */ }}
          >
            Resend OTP
          </button>
        )}
      </div>
    </div>
  );
}

export default Otp;