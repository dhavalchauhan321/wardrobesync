import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./AuthPages.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const justRegistered = new URLSearchParams(location.search).has(
    "registered"
  );

  async function handleSubmit(e) {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setError("Please enter username and password.");
      return;
    }

    setError("");
    const result = await login(username.trim(), password);

    if (result.error) {
      setError(result.error);
      return;
    }

    navigate("/dashboard");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-left">
          <div className="auth-logo">
            Wardrobe<span>Sync</span>
          </div>
          <h1>
            Welcome <span className="rose">Back.</span>
          </h1>
          <p>
            Sign in to access your digital wardrobe, manage your
            clothes and generate your next outfit.
          </p>
        </div>

        <div className="auth-right">
          <h2>Login</h2>
          <p className="auth-subtitle">Welcome back to WardrobeSync.</p>

          {justRegistered && (
            <div className="alert alert-success">
              Registration successful. Please login.
            </div>
          )}

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="login-username">Username</label>
              <input id="login-username"
                className="control"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="password-box">
                <input id="login-password"
                  className="control"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              <LogIn size={16} />
              Login
            </button>
          </form>

          <div className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create Account</Link>
          </div>

          <p className="auth-demo-hint">
            Demo login — username <code>demo</code>, password{" "}
            <code>demo123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
