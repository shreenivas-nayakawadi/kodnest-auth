import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Login({ onSwitch }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Invalid email format";
    if (!form.password) errs.password = "Password is required";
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
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        window.location.href = data.redirectUrl;
      } else {
        setErrors(data.errors || { general: "Login failed" });
      }
    } catch {
      setErrors({ general: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left — Netflix Preview */}
      <div className="auth-page__preview">
        <div className="auth-page__preview-overlay" />
        <div className="auth-page__preview-content">
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"
            alt="Netflix"
            className="auth-page__logo"
          />
          <h1 className="auth-page__headline">Unlimited movies, TV shows, and more</h1>
          <p className="auth-page__subline">Starts at ₹149. Cancel anytime.</p>
          <div className="auth-page__features">
            <div className="auth-page__feature">
              <div className="auth-page__feature-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M8 21h8M12 17v4" />
                </svg>
              </div>
              <div>
                <h3>Watch everywhere</h3>
                <p>Stream on your phone, tablet, laptop, and TV.</p>
              </div>
            </div>
            <div className="auth-page__feature">
              <div className="auth-page__feature-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </div>
              <div>
                <h3>Download & watch offline</h3>
                <p>Save your favourites easily and always have something to watch.</p>
              </div>
            </div>
            <div className="auth-page__feature">
              <div className="auth-page__feature-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div>
                <h3>No commitments</h3>
                <p>Cancel online anytime, no questions asked.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right — Login Form */}
      <div className="auth-page__form-side">
        <div className="auth-page__form-container">
          <h2 className="auth-page__form-title">Sign In</h2>
          <p className="auth-page__form-subtitle">Welcome back! Sign in to continue watching.</p>

          {errors.general && <div className="auth-page__error-banner">{errors.general}</div>}

          <form onSubmit={handleSubmit} className="auth-page__form" noValidate>
            <div className={`auth-page__field ${errors.email ? "auth-page__field--error" : ""} ${form.email ? "auth-page__field--filled" : ""}`}>
              <input
                type="email"
                name="email"
                id="login-email"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
              <label htmlFor="login-email">Email address</label>
              {errors.email && <span className="auth-page__field-error">{errors.email}</span>}
            </div>

            <div className={`auth-page__field ${errors.password ? "auth-page__field--error" : ""} ${form.password ? "auth-page__field--filled" : ""}`}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                id="login-password"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
              />
              <label htmlFor="login-password">Password</label>
              <button
                type="button"
                className="auth-page__toggle-pw"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>
              {errors.password && <span className="auth-page__field-error">{errors.password}</span>}
            </div>

            <button type="submit" className="auth-page__submit" disabled={loading}>
              {loading ? (
                <span className="auth-page__spinner" />
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="auth-page__divider">
            <span>OR</span>
          </div>

          <p className="auth-page__switch">
            New to Netflix?{" "}
            <button onClick={onSwitch} className="auth-page__switch-btn">
              Sign up now
            </button>
          </p>

          <p className="auth-page__disclaimer">
            This page is protected by Google reCAPTCHA to ensure you&apos;re not a bot.
          </p>
        </div>
      </div>
    </div>
  );
}
