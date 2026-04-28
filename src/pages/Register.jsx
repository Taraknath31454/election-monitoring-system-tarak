import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useTranslation } from "react-i18next";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import { ShieldCheck } from "lucide-react";
import "./Login.css";

function Register() {
  const navigate = useNavigate();
  const { register, loading, error, clearError } = useAuthStore();
  const { t } = useTranslation();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (formError) setFormError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setFormError("");

    // Validation
    if (!form.fullName.trim()) {
      setFormError("Full name is required");
      return;
    }
    if (!form.email.trim()) {
      setFormError("Email is required");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setFormError("Please enter a valid email address");
      return;
    }
    if (!form.password) {
      setFormError("Password is required");
      return;
    }
    if (form.password.length < 6) {
      setFormError("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFormError("Passwords do not match");
      return;
    }

    // authService.register forces role to CITIZEN — self-registration can never create admin/observer/analyst accounts
    const success = await register({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password
    });

    if (success) {
      navigate("/login");
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-left-content">
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-orange-500 rounded-full flex items-center justify-center mb-8">
              <ShieldCheck className="w-16 h-16 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">
              Join the Movement
            </h3>
            <p className="text-gray-300 max-w-sm">
              Register as a citizen to report and monitor election activities in your area.
            </p>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <form className="login-form" onSubmit={handleRegister}>
            <h2>Create Account</h2>
            <p className="subtitle">Register as a Citizen</p>

            <div className="text-xs text-gray-400 mb-4 p-3 bg-amber-900/20 rounded border border-amber-500/30">
              ℹ️ <strong>Self-registration creates CITIZEN accounts only.</strong>
              To become an Admin, Observer, or Analyst, an administrator must manually assign your role after you register.
            </div>

            {(error || formError) && (
              <div className="error-message">
                {formError || error}
              </div>
            )}

            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={form.fullName}
              onChange={handleChange}
              disabled={loading}
              autoComplete="name"
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              disabled={loading}
              autoComplete="email"
              required
            />

            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                disabled={loading}
                autoComplete="new-password"
                required
              />
              <span
                className="password-field-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </span>
            </div>

            <div className="password-field">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={form.confirmPassword}
                onChange={handleChange}
                disabled={loading}
                autoComplete="new-password"
                required
              />
              <span
                className="password-field-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </span>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? (
                <LoadingSpinner size="sm" color="black" />
              ) : (
                "Create Account"
              )}
            </button>

            <p className="signup-text">
              Already have an account?{" "}
              <span
                className="signup-link"
                onClick={() => navigate("/login")}
              >
                Sign In
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;

