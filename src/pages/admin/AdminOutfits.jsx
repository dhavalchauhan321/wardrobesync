import { useConfirm } from "../../components/ConfirmDialog.jsx";
import { useEffect, useState } from "react";
import { getAllOutfitsAdmin, setOutfitStatusAdmin } from "../../utils/api.js";
import AdminNavbar from "../../components/AdminNavbar.jsx";
import "./AdminShared.css";

export default function AdminOutfits() {
  const { confirm, dialog } = useConfirm();
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      setError("");
      setOutfits(await getAllOutfitsAdmin());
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

  async function handleSoftDelete(id) {
    const ok = await confirm({
      title: "Remove this outfit?",
      message: "The outfit will be hidden from the user. You can't undo this from here.",
      confirmLabel: "Remove",
      danger: true,
    });
    if (!ok) return;

    try {
      await setOutfitStatusAdmin(id, 0);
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
                Saved <span className="rose">Outfits.</span>
              </h1>
              <p>View outfits generated and saved by WardrobeSync users.</p>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="admin-table-card">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Items</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="admin-empty">
                        Loading outfits...
                      </td>
                    </tr>
                  ) : outfits.length > 0 ? (
                    outfits.map((outfit) => (
                      <tr key={outfit.id}>
                        <td>#{outfit.id}</td>
                        <td>
                          <span className="admin-username">{outfit.username}</span>
                        </td>
                        <td>
                          {outfit.title}
                          {outfit.itemNames && (
                            <div className="outfit-date">{outfit.itemNames}</div>
                          )}
                        </td>
                        <td>
                          <span
                            className={
                              outfit.status === 1
                                ? "admin-status active"
                                : "admin-status inactive"
                            }
                          >
                            {outfit.status === 1 ? "Active" : "Deleted"}
                          </span>
                        </td>
                        <td>
                          {outfit.createdAt || "-"}
                        </td>
                        <td>
                          {outfit.status === 1 && (
                            <button
                              className="admin-action-btn delete"
                              onClick={() => handleSoftDelete(outfit.id)}
                            >
                              Soft Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="admin-empty">
                        No saved outfits found.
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
