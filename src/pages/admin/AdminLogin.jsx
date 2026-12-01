import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import "./AdminLogin.css";

export default function AdminLogin() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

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

    navigate("/admin/dashboard");
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-box">
        <div className="admin-login-logo">
          Wardrobe<span>Sync</span>
        </div>
        <div className="admin-login-subtitle">Admin Panel · Secure Login</div>

        {error && <div className="admin-login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="admin-login-field">
            <label htmlFor="adminlogin-username">Username</label>
            <input id="adminlogin-username"
              type="text"
              placeholder="Enter admin username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="adminlogin-password">Password</label>
            <input id="adminlogin-password"
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="admin-login-btn">
            Login to Admin Panel
          </button>
        </form>

        <Link to="/" className="admin-login-back">
          ← Back to WardrobeSync
        </Link>

        <div className="admin-login-note">Authorized administrators only</div>
        <div className="admin-login-hint">
          Demo admin — username <code>admin</code>, password{" "}
          <code>admin123</code>
        </div>
      </div>
    </div>
  );
}
