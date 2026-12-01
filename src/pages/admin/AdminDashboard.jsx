import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar.jsx";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { getAdminStats } from "../../utils/api.js";
import "./AdminShared.css";

export default function AdminDashboard() {
  const { adminSession } = useAdminAuth();
  const [stats, setStats] = useState({
    activeUsers: 0,
    activeClothes: 0,
    savedOutfits: 0,
    galleryItems: 0,
    activeProducts: 0,
    totalOrders: 0,
    revenue: 0,
  });

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    getAdminStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <AdminNavbar />

      <section className="admin-page">
        <div className="admin-content">
          <div className="admin-page-header">
            <div>
              <h1>
                Welcome, <span className="rose">{adminSession?.adminUsername}</span>
              </h1>
              <p>
                Manage users, the shop catalog, orders, clothes, outfits and
                gallery from your WardrobeSync admin panel.
              </p>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <div className="admin-stat-icon">👤</div>
              <div className="admin-stat-title">Active Users</div>
              <div className="admin-stat-number">{stats.activeUsers}</div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">👗</div>
              <div className="admin-stat-title">Active Clothes</div>
              <div className="admin-stat-number">{stats.activeClothes}</div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">✨</div>
              <div className="admin-stat-title">Saved Outfits</div>
              <div className="admin-stat-number">{stats.savedOutfits}</div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">🖼️</div>
              <div className="admin-stat-title">Gallery Items</div>
              <div className="admin-stat-number">{stats.galleryItems}</div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">🛍️</div>
              <div className="admin-stat-title">Active Products</div>
              <div className="admin-stat-number">{stats.activeProducts}</div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">📦</div>
              <div className="admin-stat-title">Total Orders</div>
              <div className="admin-stat-number">{stats.totalOrders}</div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">💰</div>
              <div className="admin-stat-title">Revenue</div>
              <div className="admin-stat-number">
                ₹{stats.revenue.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <h2 className="admin-section-title">Manage WardrobeSync</h2>

          <div className="admin-manage-grid">
            <div className="admin-manage-card">
              <h3>👤 Users</h3>
              <p>View registered users and manage their active or inactive status.</p>
              <Link to="/admin/users" className="admin-manage-btn">
                Manage Users →
              </Link>
            </div>

            <div className="admin-manage-card">
              <h3>👗 Clothes</h3>
              <p>Manage clothing items used by the WardrobeSync outfit generator.</p>
              <Link to="/admin/clothes" className="admin-manage-btn">
                Manage Clothes →
              </Link>
            </div>

            <div className="admin-manage-card">
              <h3>🛍️ Products</h3>
              <p>Add, edit, price and stock the items shoppers can buy.</p>
              <Link to="/admin/products" className="admin-manage-btn">
                Manage Products →
              </Link>
            </div>

            <div className="admin-manage-card">
              <h3>📦 Orders</h3>
              <p>Track placed orders and update their shipping status.</p>
              <Link to="/admin/orders" className="admin-manage-btn">
                Manage Orders →
              </Link>
            </div>

            <div className="admin-manage-card">
              <h3>🖼️ Gallery</h3>
              <p>Add, edit and soft-delete fashion inspiration images.</p>
              <Link to="/admin/gallery" className="admin-manage-btn">
                Manage Gallery →
              </Link>
            </div>

            <div className="admin-manage-card">
              <h3>✨ Saved Outfits</h3>
              <p>View outfits generated and saved by WardrobeSync users.</p>
              <Link to="/admin/outfits" className="admin-manage-btn">
                View Outfits →
              </Link>
            </div>
          </div>
        </div>

        <footer className="admin-footer">© 2026 WardrobeSync · Admin Panel</footer>
      </section>
    </div>
  );
}
