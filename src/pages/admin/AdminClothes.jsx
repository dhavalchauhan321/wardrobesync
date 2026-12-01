import { useConfirm } from "../../components/ConfirmDialog.jsx";
import { useEffect, useState } from "react";
import {
  getAllClothesAdmin,
  setClothingStatusAdmin,
  addClothingItemAdmin,
} from "../../utils/api.js";
import AdminNavbar from "../../components/AdminNavbar.jsx";
import "./AdminShared.css";
import "../Wardrobe.css"; // reuses the modal + form-field styles

const EMPTY_FORM = {
  userId: 1,
  clothingName: "",
  gender: "Unisex",
  category: "Top",
  color: "",
  size: "M",
  season: "All Season",
  occasion: "Casual",
  image: "",
};

export default function AdminClothes() {
  const { confirm, dialog } = useConfirm();
  const [search, setSearch] = useState("");
  const [clothes, setClothes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh(term = search) {
    try {
      setError("");
      setClothes(await getAllClothesAdmin(term));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    refresh(search);
  }

  function handleClear() {
    setSearch("");
    refresh("");
  }

  async function toggleStatus(item) {
    const next = item.status === 1 ? 0 : 1;

    const ok = await confirm({
      title: next === 0 ? "Remove this item?" : "Restore this item?",
      message:
        next === 0
          ? "It will be hidden from the user's wardrobe."
          : "It will appear in the user's wardrobe again.",
      confirmLabel: next === 0 ? "Remove" : "Restore",
      danger: next === 0,
    });
    if (!ok) return;

    try {
      await setClothingStatusAdmin(item.id, next);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSubmit(e) {
    e.preventDefault();
    if (!form.clothingName.trim() || saving) return;

    setSaving(true);

    try {
      await addClothingItemAdmin({ ...form, userId: Number(form.userId) || 1 });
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
        <div className="admin-content wide">
          <div className="admin-page-header">
            <div>
              <h1>
                Manage <span className="rose">Clothes.</span>
              </h1>
              <p>View, edit and manage clothing items added by users.</p>
            </div>

            <div className="admin-header-buttons">
              <button className="admin-add-btn" onClick={() => setModalOpen(true)}>
                + Add Clothes
              </button>
            </div>
          </div>

          <div className="admin-search-card">
            <form className="admin-search-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search by clothing name, category, color, gender..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="admin-search-btn">
                Search
              </button>
              {search && (
                <button
                  type="button"
                  className="admin-clear-btn"
                  onClick={handleClear}
                >
                  Clear
                </button>
              )}
            </form>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="admin-table-card">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Image</th>
                    <th>Clothing</th>
                    <th>Gender</th>
                    <th>Category</th>
                    <th>Color</th>
                    <th>Size</th>
                    <th>Season</th>
                    <th>Occasion</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={11} className="admin-empty">
                        Loading clothes...
                      </td>
                    </tr>
                  ) : clothes.length > 0 ? (
                    clothes.map((cloth) => (
                      <tr key={cloth.id}>
                        <td>#{cloth.id}</td>
                        <td>
                          {cloth.image ? (
                            <img
                              src={cloth.image}
                              className="admin-cloth-thumb"
                              alt={cloth.clothingName}
                            />
                          ) : (
                            <div className="admin-no-image">👕</div>
                          )}
                        </td>
                        <td>
                          <span className="admin-cloth-name">
                            {cloth.clothingName}
                          </span>
                        </td>
                        <td>
                          <span className="admin-tag">{cloth.gender}</span>
                        </td>
                        <td>{cloth.category}</td>
                        <td>{cloth.color}</td>
                        <td>{cloth.size}</td>
                        <td>{cloth.season}</td>
                        <td>{cloth.occasion}</td>
                        <td>
                          <span
                            className={
                              cloth.status === 1
                                ? "admin-status active"
                                : "admin-status inactive"
                            }
                          >
                            {cloth.status === 1 ? "Active" : "Deleted"}
                          </span>
                        </td>
                        <td>
                          <div className="admin-action-group">
                            <button
                              className={
                                cloth.status === 1
                                  ? "admin-action-btn delete"
                                  : "admin-action-btn restore"
                              }
                              onClick={() => toggleStatus(cloth)}
                            >
                              {cloth.status === 1 ? "Delete" : "Restore"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={11} className="admin-empty">
                        <div className="admin-empty-icon">👗</div>
                        No clothing items found.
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

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Clothing</h3>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit}>
              <div className="field">
                <label htmlFor="adminclothes-user-id-whose-wardrobe">
                  User ID <span className="hint">(whose wardrobe)</span>
                </label>
                <input id="adminclothes-user-id-whose-wardrobe"
                  className="control"
                  type="number"
                  min="1"
                  value={form.userId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, userId: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="adminclothes-clothing-name">Clothing Name</label>
                <input id="adminclothes-clothing-name"
                  className="control"
                  value={form.clothingName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, clothingName: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="adminclothes-gender">Gender</label>
                  <select id="adminclothes-gender"
                    className="control"
                    value={form.gender}
                    onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                  >
                    <option>Unisex</option>
                    <option>Women</option>
                    <option>Men</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="adminclothes-category">Category</label>
                  <select id="adminclothes-category"
                    className="control"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    <option>Top</option>
                    <option>Bottom</option>
                    <option>Dress</option>
                    <option>Shoes</option>
                    <option>Accessory</option>
                  </select>
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="adminclothes-color">Color</label>
                  <input id="adminclothes-color"
                    className="control"
                    value={form.color}
                    onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="adminclothes-size">Size</label>
                  <input id="adminclothes-size"
                    className="control"
                    value={form.size}
                    onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="adminclothes-season">Season</label>
                  <select id="adminclothes-season"
                    className="control"
                    value={form.season}
                    onChange={(e) => setForm((f) => ({ ...f, season: e.target.value }))}
                  >
                    <option>All Season</option>
                    <option>Summer</option>
                    <option>Winter</option>
                    <option>Monsoon</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="adminclothes-occasion">Occasion</label>
                  <select id="adminclothes-occasion"
                    className="control"
                    value={form.occasion}
                    onChange={(e) => setForm((f) => ({ ...f, occasion: e.target.value }))}
                  >
                    <option>Casual</option>
                    <option>College</option>
                    <option>Office</option>
                    <option>Party</option>
                    <option>Wedding</option>
                    <option>Formal</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="adminclothes-image-url-optional">
                  Image URL <span className="hint">(optional)</span>
                </label>
                <input id="adminclothes-image-url-optional"
                  className="control"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="https://..."
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={saving}
              >
                {saving ? "Adding..." : "Add Clothing"}
              </button>
            </form>
          </div>
        </div>
      )}
      {dialog}
    </div>
  );
}
