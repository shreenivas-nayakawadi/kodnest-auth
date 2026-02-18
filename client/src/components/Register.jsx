import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Register({ onSwitch }) {
  const [form, setForm] = useState({ username: "", email: "", password: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validate = () => {
    const errs = {};
    // Username
    if (!form.username.trim()) errs.username = "Username is required";
    else if (form.username.trim().length < 3) errs.username = "At least 3 characters";
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username.trim()))
      errs.username = "Letters, numbers, and underscores only";

    // Email
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Invalid email format";

    // Password
    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 6) errs.password = "At least 6 characters";
    else if (!/[A-Z]/.test(form.password)) errs.password = "Must include an uppercase letter";
    else if (!/[0-9]/.test(form.password)) errs.password = "Must include a number";

    // Phone
    if (!form.phone.trim()) errs.phone = "Phone number is required";
    else {
      const cleaned = form.phone.trim().replace(/[\s\-()]/g, "");
      if (!/^\+?\d{10,15}$/.test(cleaned)) errs.phone = "Invalid phone (10-15 digits)";
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    setErrors({});
    try {
      const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setTimeout(() => onSwitch(), 2000);
      } else {
        setErrors(data.errors || { general: "Registration failed" });
      }
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  // Password strength
  const getStrength = () => {
    const p = form.password;
    if (!p) return { level: 0, text: "", color: "" };
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^a-zA-Z0-9]/.test(p)) score++;
    if (score <= 2) return { level: score, text: "Weak", color: "#e50914" };
    if (score <= 3) return { level: score, text: "Fair", color: "#e87c03" };
    if (score <= 4) return { level: score, text: "Good", color: "#46d369" };
    return { level: score, text: "Strong", color: "#2eb67d" };
  };

  const strength = getStrength();

  return (
    <div className="auth-page">
      {/* Left — Netflix Preview with iframe */}
      <div className="auth-page__preview auth-page__preview--register">
        <iframe
          src="https://movie-app-chi-three-73.vercel.app/"
          className="auth-page__preview-iframe"
          title="Netflix Preview"
        />
        <div className="auth-page__preview-iframe-overlay">
          <div className="auth-page__preview-iframe-text">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"
              alt="Netflix"
              className="auth-page__logo auth-page__logo--small"
            />
            <h2>Join and start watching</h2>
            <p>Create your account to access unlimited entertainment</p>
          </div>
        </div>
      </div>

      {/* Right — Register Form */}
      <div className="auth-page__form-side">
        <div className="auth-page__form-container">
          {success ? (
            <div className="auth-page__success">
              <div className="auth-page__success-icon">
                <svg viewBox="0 0 24 24" width="60" height="60" fill="none" stroke="#46d369" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 12l3 3 5-6" />
                </svg>
              </div>
              <h2>Registration Successful!</h2>
              <p>Redirecting you to login...</p>
            </div>
          ) : (
            <>
              <h2 className="auth-page__form-title">Create Account</h2>
              <p className="auth-page__form-subtitle">Sign up to start your Netflix journey.</p>

              {errors.general && <div className="auth-page__error-banner">{errors.general}</div>}

              <form onSubmit={handleSubmit} className="auth-page__form" noValidate>
                <div className={`auth-page__field ${errors.username ? "auth-page__field--error" : ""} ${form.username ? "auth-page__field--filled" : ""}`}>
                  <input
                    type="text"
                    name="username"
                    id="reg-username"
                    value={form.username}
                    onChange={handleChange}
                    required
                    autoComplete="username"
                  />
                  <label htmlFor="reg-username">Username</label>
                  {errors.username && <span className="auth-page__field-error">{errors.username}</span>}
                </div>

                <div className={`auth-page__field ${errors.email ? "auth-page__field--error" : ""} ${form.email ? "auth-page__field--filled" : ""}`}>
                  <input
                    type="email"
                    name="email"
                    id="reg-email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                  />
                  <label htmlFor="reg-email">Email address</label>
                  {errors.email && <span className="auth-page__field-error">{errors.email}</span>}
                </div>

                <div className={`auth-page__field ${errors.password ? "auth-page__field--error" : ""} ${form.password ? "auth-page__field--filled" : ""}`}>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    id="reg-password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="new-password"
                  />
                  <label htmlFor="reg-password">Password</label>
                  <button
                    type="button"
                    className="auth-page__toggle-pw"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                  {errors.password && <span className="auth-page__field-error">{errors.password}</span>}
                  {form.password && (
                    <div className="auth-page__strength">
                      <div className="auth-page__strength-bar">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className="auth-page__strength-seg"
                            style={{
                              background: i <= strength.level ? strength.color : "#333",
                            }}
                          />
                        ))}
                      </div>
                      <span style={{ color: strength.color, fontSize: "0.7rem", fontWeight: 600 }}>
                        {strength.text}
                      </span>
                    </div>
                  )}
                </div>

                <div className={`auth-page__field ${errors.phone ? "auth-page__field--error" : ""} ${form.phone ? "auth-page__field--filled" : ""}`}>
                  <input
                    type="tel"
                    name="phone"
                    id="reg-phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    autoComplete="tel"
                  />
                  <label htmlFor="reg-phone">Phone number</label>
                  {errors.phone && <span className="auth-page__field-error">{errors.phone}</span>}
                </div>

                <button type="submit" className="auth-page__submit" disabled={loading}>
                  {loading ? <span className="auth-page__spinner" /> : "Sign Up"}
                </button>
              </form>

              <p className="auth-page__switch">
                Already have an account?{" "}
                <button onClick={onSwitch} className="auth-page__switch-btn">
                  Sign in now
                </button>
              </p>

              <p className="auth-page__disclaimer">
                By clicking Sign Up, you agree to our Terms of Use and Privacy Statement.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
