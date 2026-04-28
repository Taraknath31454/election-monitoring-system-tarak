import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTranslation } from "react-i18next";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import { Shield } from "lucide-react";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuth();
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState(false);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(false);

    const success = await login(email, password);

    if (!success) {
      setLoginError(true);
      setTimeout(() => setLoginError(false), 500);
    }
    // Navigation on success is handled by useAuth hook
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-left-content">
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-orange-500 rounded-full flex items-center justify-center mb-8">
              <Shield className="w-16 h-16 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">
              Secure Login
            </h3>
            <p className="text-gray-300 max-w-sm">
              Access your election monitoring dashboard with confidence.
            </p>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <form className="login-form" onSubmit={handleLogin}>
            <h2>{t("login.welcomeBack")}</h2>
            <p className="subtitle">{t("login.enterCredentials")}</p>

            {(error || loginError) && (
              <div className="error-message">
                {error || t("login.invalidCredentials")}
              </div>
            )}

            <div className="text-xs text-gray-400 mb-4 p-3 bg-blue-900/20 rounded border border-blue-500/30">
              ℹ️ <strong>Admin/Observer/Analyst accounts</strong> require administrator approval after registration. 
              <strong>Citizens</strong> can login immediately after registration.
            </div>

            <input
              type="text"
              placeholder={t("login.email")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoComplete="email"
              required
            />

            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={t("login.password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                autoComplete="current-password"
                required
              />
              <span
                className="password-field-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? t("login.hidePassword")
                  : t("login.showPassword")}
              </span>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? (
                <LoadingSpinner size="sm" color="black" />
              ) : (
                t("login.signIn")
              )}
            </button>

            <p className="signup-text">
              Don&apos;t have an account?{" "}
              <span
                className="signup-link"
                onClick={() => navigate("/register")}
              >
                Create Account
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;

