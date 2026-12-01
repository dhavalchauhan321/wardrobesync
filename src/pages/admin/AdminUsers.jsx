import { useConfirm } from "../../components/ConfirmDialog.jsx";
import { useEffect, useState } from "react";
import AdminNavbar from "../../components/AdminNavbar.jsx";
import { getAllUsersAdmin, setUserStatus } from "../../utils/api.js";
import "./AdminShared.css";

export default function AdminUsers() {
  const { confirm, dialog } = useConfirm();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      setError("");
      setUsers(await getAllUsersAdmin());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggleStatus(user) {
    const next = user.status === 1 ? 0 : 1;

    const ok = await confirm({
      title: next === 0 ? "Deactivate this user?" : "Activate this user?",
      message:
        next === 0
          ? `${user.username} will be signed out and won't be able to log in again until reactivated.`
          : `${user.username} will be able to log in again.`,
      confirmLabel: next === 0 ? "Deactivate" : "Activate",
      danger: next === 0,
    });
    if (!ok) return;

    try {
      await setUserStatus(user.id, next);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <AdminNavbar />

      <section className="admin-page">
        <div className="admin-content">
          <div className="admin-page-header">
            <div>
              <h1>
                Manage <span className="rose">Users.</span>
              </h1>
              <p>View registered users and manage their account status.</p>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="admin-table-card">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Created</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="admin-empty">
                        Loading users...
                      </td>
                    </tr>
                  ) : users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user.id}>
                        <td>#{user.id}</td>
                        <td>
                          <span className="admin-username">{user.username}</span>
                        </td>
                        <td>{user.email}</td>
                        <td>{user.createdAt || "-"}</td>
                        <td>
                          <span
                            className={
                              user.status === 1
                                ? "admin-status active"
                                : "admin-status inactive"
                            }
                          >
                            {user.status === 1 ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <button
                            className={
                              user.status === 1
                                ? "admin-action-btn deactivate"
                                : "admin-action-btn activate"
                            }
                            onClick={() => toggleStatus(user)}
                          >
                            {user.status === 1 ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="admin-empty">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <footer className="admin-footer">© 2026 WardrobeSync · Admin Panel</footer>
      </section>
      {dialog}
    </div>
  );
}
