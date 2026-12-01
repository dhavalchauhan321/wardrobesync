import { useConfirm } from "../../components/ConfirmDialog.jsx";
import { useEffect, useState } from "react";
import {
  getAllGalleryAdmin,
  setGalleryStatusAdmin,
  addGalleryItemAdmin,
} from "../../utils/api.js";
import AdminNavbar from "../../components/AdminNavbar.jsx";
import Loading from "../../components/Loading.jsx";
import "./AdminShared.css";
import "../Wardrobe.css";

const EMPTY_FORM = { imageUrl: "", description: "" };

export default function AdminGallery() {
  const { confirm, dialog } = useConfirm();
  const [gallery, setGallery] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    try {
      setError("");
      setGallery(await getAllGalleryAdmin());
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

  async function toggleStatus(item) {
    const next = item.status === 1 ? 0 : 1;

    const ok = await confirm({
      title: next === 0 ? "Remove this image?" : "Restore this image?",
      message:
        next === 0
          ? "It will be hidden from the gallery. You can restore it later."
          : "It will appear in the gallery again.",
      confirmLabel: next === 0 ? "Remove" : "Restore",
      danger: next === 0,
    });
    if (!ok) return;

    try {
      await setGalleryStatusAdmin(item.id, next);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.imageUrl.trim() || saving) return;

    setSaving(true);

    try {
      await addGalleryItemAdmin(form);
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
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
                Manage <span className="rose">Gallery.</span>
              </h1>
              <p>Add, edit and soft-delete fashion inspiration images.</p>
            </div>

            <div className="admin-header-buttons">
              <button className="admin-add-btn" onClick={() => setModalOpen(true)}>
                + Add Image
              </button>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <Loading label="Loading gallery..." />
          ) : gallery.length > 0 ? (
            <div className="admin-gallery-grid">
              {gallery.map((item) => (
                <div className="admin-gallery-card" key={item.id}>
                  <img src={item.imageUrl} alt={item.description} />
                  <div className="admin-gallery-info">
                    <span
                      className={
                        item.status === 1
                          ? "admin-status active"
                          : "admin-status inactive"
                      }
                    >
                      {item.status === 1 ? "Active" : "Inactive"}
                    </span>
                    <p>{item.description}</p>
                    <button
                      className={
                        item.status === 1
                          ? "admin-action-btn delete"
                          : "admin-action-btn restore"
                      }
                      onClick={() => toggleStatus(item)}
                    >
                      {item.status === 1 ? "Soft Delete" : "Restore"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-table-card">
              <div className="admin-empty">
                <div className="admin-empty-icon">🖼️</div>
                No gallery images found.
              </div>
            </div>
          )}
        </div>

        <footer className="admin-footer">© 2026 WardrobeSync · Admin Panel</footer>
      </section>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Gallery Image</h3>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="admingallery-image-url">Image URL</label>
                <input id="admingallery-image-url"
                  className="control"
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://..."
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="admingallery-description">Description</label>
                <input id="admingallery-description"
                  className="control"
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="e.g. Office formal inspiration"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={saving}
              >
                {saving ? "Adding..." : "Add to Gallery"}
              </button>
            </form>
          </div>
        </div>
      )}
      {dialog}
    </div>
  );
}
