import { useConfirm } from "../../components/ConfirmDialog.jsx";
import { useEffect, useState } from "react";
import {
  getAllProductsAdmin,
  addProductAdmin,
  updateProductAdmin,
  setProductStatusAdmin,
  uploadProductImage,
} from "../../utils/api.js";
import AdminNavbar from "../../components/AdminNavbar.jsx";
import "./AdminShared.css";
import "../Wardrobe.css"; // reuses the modal + form-field styles

const EMPTY_FORM = {
  name: "",
  description: "",
  gender: "Unisex",
  category: "Top",
  color: "",
  price: "",
  stock: "",
  sizes: "",
  image: "",
};

export default function AdminProducts() {
  const { confirm, dialog } = useConfirm();
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function refresh(term = search) {
    try {
      setError("");
      setProducts(await getAllProductsAdmin(term));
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

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || "",
      gender: product.gender || "Unisex",
      category: product.category,
      color: product.color || "",
      price: product.price,
      stock: product.stock,
      sizes: (product.sizes || []).join(", "),
      image: product.image || "",
    });
    setModalOpen(true);
  }

  async function toggleStatus(product) {
    const next = product.status === 1 ? 0 : 1;

    const ok = await confirm({
      title: next === 0 ? "Unlist this product?" : "Restore this product?",
      message:
        next === 0
          ? `"${product.name}" will disappear from the shop. Existing orders are not affected.`
          : `"${product.name}" will be visible in the shop again.`,
      confirmLabel: next === 0 ? "Unlist" : "Restore",
      danger: next === 0,
    });
    if (!ok) return;

    try {
      await setProductStatusAdmin(product.id, next);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const url = await uploadProductImage(file);
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      // allow re-selecting the same file later (e.g. after removing it)
      e.target.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.price || saving) return;

    setSaving(true);

    try {
      if (editingId) {
        await updateProductAdmin(editingId, form);
      } else {
        await addProductAdmin(form);
      }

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
                Manage <span className="rose">Products.</span>
              </h1>
              <p>Add, edit, and manage the items shoppers can buy.</p>
            </div>

            <div className="admin-header-buttons">
              <button className="admin-add-btn" onClick={openAddModal}>
                + Add Product
              </button>
            </div>
          </div>

          <div className="admin-search-card">
            <form className="admin-search-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search by name, category, color, gender..."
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
                    <th>Name</th>
                    <th>Gender</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={9} className="admin-empty">
                        Loading products...
                      </td>
                    </tr>
                  ) : products.length > 0 ? (
                    products.map((product) => (
                      <tr key={product.id}>
                        <td>#{product.id}</td>
                        <td>
                          {product.image ? (
                            <img
                              src={product.image}
                              className="admin-cloth-thumb"
                              alt={product.name}
                            />
                          ) : (
                            <div className="admin-no-image">🛍️</div>
                          )}
                        </td>
                        <td>
                          <span className="admin-cloth-name">{product.name}</span>
                        </td>
                        <td>
                          <span className="admin-tag">{product.gender}</span>
                        </td>
                        <td>{product.category}</td>
                        <td>₹{product.price.toLocaleString("en-IN")}</td>
                        <td>{product.stock}</td>
                        <td>
                          <span
                            className={
                              product.status === 1
                                ? "admin-status active"
                                : "admin-status inactive"
                            }
                          >
                            {product.status === 1 ? "Listed" : "Unlisted"}
                          </span>
                        </td>
                        <td>
                          <div className="admin-action-group">
                            <button
                              className="admin-action-btn edit"
                              onClick={() => openEditModal(product)}
                            >
                              Edit
                            </button>
                            <button
                              className={
                                product.status === 1
                                  ? "admin-action-btn delete"
                                  : "admin-action-btn restore"
                              }
                              onClick={() => toggleStatus(product)}
                            >
                              {product.status === 1 ? "Unlist" : "Restore"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="admin-empty">
                        <div className="admin-empty-icon">🛍️</div>
                        No products found.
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
              <h3>{editingId ? "Edit Product" : "Add Product"}</h3>
              <button className="modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="adminproducts-product-name">Product Name</label>
                <input id="adminproducts-product-name"
                  className="control"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. White Cotton Shirt"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="adminproducts-description-optional">
                  Description <span className="hint">(optional)</span>
                </label>
                <textarea id="adminproducts-description-optional"
                  className="control"
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="What makes this item worth buying..."
                />
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="adminproducts-gender">Gender</label>
                  <select id="adminproducts-gender"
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
                  <label htmlFor="adminproducts-category">Category</label>
                  <select id="adminproducts-category"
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
                  <label htmlFor="adminproducts-price">Price (₹)</label>
                  <input id="adminproducts-price"
                    className="control"
                    type="number"
                    min="0"
                    step="1"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="adminproducts-stock">Stock</label>
                  <input id="adminproducts-stock"
                    className="control"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="adminproducts-color">Color</label>
                  <input id="adminproducts-color"
                    className="control"
                    value={form.color}
                    onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="adminproducts-sizes-comma-separated">
                    Sizes <span className="hint">(comma separated)</span>
                  </label>
                  <input id="adminproducts-sizes-comma-separated"
                    className="control"
                    value={form.sizes}
                    onChange={(e) => setForm((f) => ({ ...f, sizes: e.target.value }))}
                    placeholder="S, M, L, XL"
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="adminproducts-product-photo-optional">
                  Product Photo <span className="hint">(optional)</span>
                </label>
                <input id="adminproducts-product-photo-optional"
                  type="file"
                  accept="image/png, image/jpeg, image/gif, image/webp"
                  className="control"
                  onChange={handleImageFile}
                  disabled={uploading}
                />
                {uploading && <p className="hint">Uploading...</p>}
                {form.image && (
                  <div style={{ marginTop: 8 }}>
                    <img
                      src={form.image}
                      alt="Preview of the product image"
                      style={{
                        width: 90,
                        height: 90,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid var(--border)",
                      }}
                    />
                  </div>
                )}
                <input
                  className="control"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="Or paste an image URL instead"
                  style={{ marginTop: 8 }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={saving || uploading}
              >
                {saving ? "Saving..." : editingId ? "Save Changes" : "Add Product"}
              </button>
            </form>
          </div>
        </div>
      )}
      {dialog}
    </div>
  );
}
