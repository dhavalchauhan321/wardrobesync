import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import "./AuthPages.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const { username, email, password, confirmPassword } = form;

    if (!username.trim() || !email.trim() || !password) {
      setError("All fields are required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const result = await register({
      username: username.trim(),
      email: email.trim(),
      password,
    });

    if (result.error) {
      setError(result.error);
      return;
    }

    navigate("/login?registered=1");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-left">
          <div className="auth-logo">
            Wardrobe<span>Sync</span>
          </div>
          <h1>
            Your Style.
            <br />
            Your <span className="rose">Wardrobe.</span>
          </h1>
          <p>
            Create your digital wardrobe and discover stylish outfit
            combinations made for you.
          </p>
        </div>

        <div className="auth-right">
          <h2>Create Account</h2>
          <p className="auth-subtitle">Join WardrobeSync and organize your style.</p>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="register-username">Username</label>
              <input id="register-username"
                className="control"
                type="text"
                placeholder="Enter username"
                value={form.username}
                onChange={(e) => update("username", e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="register-email">Email</label>
              <input id="register-email"
                className="control"
                type="email"
                placeholder="Enter email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="register-password">Password</label>
              <div className="password-box">
                <input id="register-password"
                  className="control"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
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

            <div className="field">
              <label htmlFor="register-confirm-password">Confirm Password</label>
              <input id="register-confirm-password"
                className="control"
                type="password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={(e) => update("confirmPassword", e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              <UserPlus size={16} />
              Create Account
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
