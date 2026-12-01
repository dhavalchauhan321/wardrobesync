import { useEffect, useState } from "react";
import { User, Mail, Calendar, CheckCircle2, ShieldCheck } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchProfile, updateProfile, changePassword } from "../utils/api.js";
import "./Profile.css";

export default function Profile() {
  const { refreshUsername } = useAuth();
  const [user, setUser] = useState(null);

  const [profileForm, setProfileForm] = useState({ username: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetchProfile()
      .then((u) => {
        if (cancelled) return;
        setUser(u);
        setProfileForm({ username: u.username, email: u.email });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!profileForm.username.trim() || !profileForm.email.trim()) {
      setError("Please fill all fields.");
      return;
    }

    if (profileForm.username.trim().length < 3) {
      setError("Username must contain at least 3 characters.");
      return;
    }

    try {
      const updated = await updateProfile({
        username: profileForm.username.trim(),
        email: profileForm.email.trim(),
      });

      setUser((u) => ({ ...u, ...updated }));
      refreshUsername(updated.username);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    const { oldPassword, newPassword, confirmPassword } = passwordForm;

    if (!oldPassword || !newPassword || !confirmPassword) {
      setError("Please fill all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      await changePassword(oldPassword, newPassword);
      setMessage("Password changed successfully.");
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return (
      <div>
        <AppNavbar />
        {error ? (
          <div className="container" style={{ padding: "40px 24px" }}>
            <div className="alert alert-danger">{error}</div>
          </div>
        ) : (
          <Loading label="Loading your profile..." />
        )}
      </div>
    );
  }

  return (
    <div>
      <AppNavbar />

      <section className="profile-header">
        <div className="container">
          <h1>
            My <span className="rose">Profile</span>
          </h1>
          <p>Manage your WardrobeSync account.</p>
        </div>
      </section>

      <section className="profile-content">
        <div className="container">
          {message && (
            <div className="alert alert-success">
              <CheckCircle2 size={16} />
              {message}
            </div>
          )}
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="profile-grid">
            <div className="profile-card profile-summary">
              <div className="profile-icon">
                <User size={34} />
              </div>
              <h2 className="profile-name">{user.username}</h2>
              <p className="member-tag">WardrobeSync Member</p>
              <hr />

              <div className="info-box">
                <User size={15} />
                <div>
                  <strong>Username</strong>
                  <div>{user.username}</div>
                </div>
              </div>

              <div className="info-box">
                <Mail size={15} />
                <div>
                  <strong>Email</strong>
                  <div>{user.email}</div>
                </div>
              </div>

              <div className="info-box">
                <Calendar size={15} />
                <div>
                  <strong>Joined</strong>
                  <div>{user.createdAt}</div>
                </div>
              </div>
            </div>

            <div className="profile-card profile-forms">
              <h3>Edit Profile</h3>
              <p className="muted">Update your personal information.</p>

              <form onSubmit={handleProfileSubmit}>
                <div className="field">
                  <label htmlFor="profile-username">Username</label>
                  <input id="profile-username"
                    className="control"
                    value={profileForm.username}
                    onChange={(e) =>
                      setProfileForm((f) => ({ ...f, username: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="profile-email">Email</label>
                  <input id="profile-email"
                    className="control"
                    type="email"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm((f) => ({ ...f, email: e.target.value }))
                    }
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  <CheckCircle2 size={16} />
                  Update Profile
                </button>
              </form>

              <hr className="section-divider" />

              <h3>Change Password</h3>
              <p className="muted">
                Keep your account secure by using a strong password.
              </p>

              <form onSubmit={handlePasswordSubmit}>
                <div className="field">
                  <label htmlFor="profile-current-password">Current Password</label>
                  <input id="profile-current-password"
                    className="control"
                    type="password"
                    value={passwordForm.oldPassword}
                    onChange={(e) =>
                      setPasswordForm((f) => ({
                        ...f,
                        oldPassword: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="profile-new-password">New Password</label>
                  <input id="profile-new-password"
                    className="control"
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((f) => ({
                        ...f,
                        newPassword: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="profile-confirm-new-password">Confirm New Password</label>
                  <input id="profile-confirm-new-password"
                    className="control"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((f) => ({
                        ...f,
                        confirmPassword: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  <ShieldCheck size={16} />
                  Change Password
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="app-footer">
        <div className="container">
          <p>© 2026 WardrobeSync. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
