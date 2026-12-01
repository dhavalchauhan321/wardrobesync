import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Grid3x3, Plus, Pencil, Trash2, Shirt, X } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import {
  getClothes,
  addClothingItem,
  updateClothingItem,
  deleteClothingItem,
  uploadClothingImage,
} from "../utils/api.js";
import "./Wardrobe.css";

const EMPTY_FORM = {
  clothingName: "",
  gender: "Unisex",
  category: "Top",
  color: "",
  size: "M",
  season: "All Season",
  occasion: "Casual",
  image: "",
};

export default function Wardrobe() {
  const [clothes, setClothes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function refresh() {
    try {
      setError("");
      setClothes(await getClothes());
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

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingId(item.id);
    setForm({
      clothingName: item.clothingName,
      gender: item.gender || "Unisex",
      category: item.category,
      color: item.color,
      size: item.size || "M",
      season: item.season,
      occasion: item.occasion,
      image: item.image,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.clothingName.trim() || saving || uploading) return;

    setSaving(true);

    try {
      if (editingId) {
        await updateClothingItem(editingId, form);
      } else {
        await addClothingItem(form);
      }

      setModalOpen(false);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Upload a photo from the device; the returned URL fills the image field.
  async function handleImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const url = await uploadClothingImage(file);
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      // allow choosing the same file again later
      e.target.value = "";
    }
  }

  async function handleDelete(id) {
    setConfirmDeleteId(null);

    try {
      await deleteClothingItem(id);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <AppNavbar />

      <section className="wardrobe-page">
        <div className="wardrobe-content">
          <div className="page-heading">
            <div className="small-heading">YOUR DIGITAL CLOSET</div>
            <h1>
              My <span className="rose">Wardrobe.</span>
            </h1>
            <p>
              Everything you own, beautifully organized in one place.
              Add your clothes and let WardrobeSync use them to create
              your perfect outfits.
            </p>
          </div>

          <div className="wardrobe-top">
            <div className="total-items">
              <div className="total-icon">
                <Grid3x3 size={18} />
              </div>
              <div>
                <strong>{clothes.length}</strong>
                <span>Active wardrobe items</span>
              </div>
            </div>

            <button className="add-btn" onClick={openAddModal}>
              <Plus size={16} />
              Add Clothes
            </button>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <Loading label="Loading your wardrobe..." />
          ) : clothes.length > 0 ? (
            <div className="clothes-grid">
              {clothes.map((item) => (
                <div className="clothing-card" key={item.id}>
                  <div className="clothing-image">
                    {item.image ? (
                      <img src={item.image} alt={item.clothingName} />
                    ) : (
                      <div className="clothing-image-placeholder">
                        <Shirt size={32} />
                      </div>
                    )}
                  </div>

                  <div className="clothing-details">
                    <h3>{item.clothingName}</h3>

                    <div className="clothing-info">
                      {item.color && (
                        <span className="info-tag">{item.color}</span>
                      )}
                      {item.season && (
                        <span className="info-tag">{item.season}</span>
                      )}
                      {item.occasion && (
                        <span className="info-tag">{item.occasion}</span>
                      )}
                    </div>

                    <div className="card-actions">
                      <button
                        className="edit-btn"
                        onClick={() => openEditModal(item)}
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      {confirmDeleteId === item.id ? (
                        <button
                          className="delete-btn confirm"
                          onClick={() => handleDelete(item.id)}
                          onBlur={() => setConfirmDeleteId(null)}
                          autoFocus
                        >
                          Confirm?
                        </button>
                      ) : (
                        <button
                          className="delete-btn"
                          onClick={() => setConfirmDeleteId(item.id)}
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-box">
              <div className="empty-icon">
                <Shirt size={30} />
              </div>
              <h2>Your wardrobe is empty</h2>
              <p>
                Add your first clothing item and start creating
                personalized outfits.
              </p>
              <button className="add-btn" onClick={openAddModal}>
                <Plus size={16} />
                Add Your First Item
              </button>
            </div>
          )}

          <Link to="/dashboard" className="back-button">
            ← Back to Dashboard
          </Link>
        </div>
      </section>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Clothing" : "Add Clothing"}</h3>
              <button
                className="modal-close"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="wardrobe-clothing-name">Clothing Name</label>
                <input id="wardrobe-clothing-name"
                  className="control"
                  value={form.clothingName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, clothingName: e.target.value }))
                  }
                  placeholder="e.g. White Cotton Shirt"
                  required
                />
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="wardrobe-gender">Gender</label>
                  <select id="wardrobe-gender"
                    className="control"
                    value={form.gender}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, gender: e.target.value }))
                    }
                  >
                    <option>Unisex</option>
                    <option>Women</option>
                    <option>Men</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="wardrobe-category">Category</label>
                  <select id="wardrobe-category"
                    className="control"
                    value={form.category}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category: e.target.value }))
                    }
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
                  <label htmlFor="wardrobe-color">Color</label>
                  <input id="wardrobe-color"
                    className="control"
                    value={form.color}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, color: e.target.value }))
                    }
                    placeholder="e.g. White"
                  />
                </div>

                <div className="field">
                  <label htmlFor="wardrobe-size">Size</label>
                  <input id="wardrobe-size"
                    className="control"
                    value={form.size}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, size: e.target.value }))
                    }
                    placeholder="e.g. M"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="wardrobe-season">Season</label>
                  <select id="wardrobe-season"
                    className="control"
                    value={form.season}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, season: e.target.value }))
                    }
                  >
                    <option>All Season</option>
                    <option>Summer</option>
                    <option>Winter</option>
                    <option>Monsoon</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="wardrobe-occasion">Occasion</label>
                  <select id="wardrobe-occasion"
                    className="control"
                    value={form.occasion}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, occasion: e.target.value }))
                    }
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
                <label htmlFor="wardrobe-photo">
                  Photo <span className="hint">(optional)</span>
                </label>
                <input
                  id="wardrobe-photo"
                  type="file"
                  accept="image/png, image/jpeg, image/gif, image/webp"
                  className="control"
                  onChange={handleImageFile}
                  disabled={uploading}
                />
                {uploading && <p className="hint">Uploading photo...</p>}
                {form.image && (
                  <img
                    src={form.image}
                    alt="Preview of your clothing item"
                    className="wardrobe-photo-preview"
                  />
                )}
              </div>

              <div className="field">
                <label htmlFor="wardrobe-image-url-optional">
                  or paste an Image URL <span className="hint">(optional)</span>
                </label>
                <input id="wardrobe-image-url-optional"
                  className="control"
                  value={form.image}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, image: e.target.value }))
                  }
                  placeholder="https://..."
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={saving || uploading}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "Add to Wardrobe"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
