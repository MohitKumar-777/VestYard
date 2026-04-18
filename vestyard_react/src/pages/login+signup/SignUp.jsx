import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./SignUp.css";

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [role, setRole] = useState("Operator"); // Default role
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Add signup-page class to body on mount, remove on unmount
  useEffect(() => {
    document.body.classList.add("signup-page");
    return () => {
      document.body.classList.remove("signup-page");
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    console.log("Selected Role:", selectedRole); // For debugging
  };

  const validate = () => {
    if (!formData.name.trim()) return "Name is required.";
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(formData.email)) return "Enter a valid email.";
    if (formData.password.length < 8)
      return "Password must be at least 8 characters.";
    if (formData.password !== formData.confirmPassword)
      return "Passwords do not match.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:3001/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, context: "signup", role }),
        credentials: 'include'
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || `Server error (${res.status})`);
        setLoading(false);
        return;
      }

      sessionStorage.setItem(
        "signupData",
        JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role,
        })
      );

      navigate("/otp", {
        state: {
          email: formData.email.trim().toLowerCase(),
          signupToken: data.signupToken,
        },
      });
    } catch (err) {
      setError("Network error. Check server and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      {/* Left Side - Text Content */}
      <div className="left-side">
        <div className="logo">Vestyard®</div>
        <h1>Create your New Account</h1>
        <p className="login-link">
          Already have an account? <a href="/login">Log in</a>
        </p>
      </div>

      {/* Right Side - Sign Up Form */}
      <div className="right-side">
        <div className="signup-form">
          <h2>Sign Up</h2>

          {/* Role Selection Buttons */}
          <div className="role-selection">
            <button
              className={`role-button ${role === "Operator" ? "active" : ""}`}
              onClick={() => handleRoleChange("Operator")}
            >
              Operator
            </button>
            <button
              className={`role-button ${role === "Investor" ? "active" : ""}`}
              onClick={() => handleRoleChange("Investor")}
            >
              Investor
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group name-field">
              <input
                type="text"
                name="name"
                placeholder="Enter your Name"
                value={formData.name}
                onChange={handleChange}
                required
                className="compact-input"
              />
            </div>

            <div className="form-group">
              <input
                type="email"
                name="email"
                placeholder="Enter your E-mail"
                value={formData.email}
                onChange={handleChange}
                required
                className="compact-input"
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
                className="compact-input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="compact-input"
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" disabled={loading} className="signup-button">
              {loading ? "Sending OTP…" : "Get OTP"}
            </button>
          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="social-buttons">
            <button className="social-button google">
              <span className="icon">G</span>
              Continue with Google
            </button>

            <button className="social-button meta">
              <span className="icon">∞</span>
              Continue with Meta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;