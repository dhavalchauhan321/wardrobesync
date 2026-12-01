import { NavLink, useNavigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";
import "./AdminNavbar.css";

const LINKS = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/clothes", label: "Clothes" },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/gallery", label: "Gallery" },
  { to: "/admin/outfits", label: "Outfits" },
];

export default function AdminNavbar() {
  const { logout } = useAdminAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <nav className="admin-nav">
      <div className="admin-nav-inner">
        <NavLink to="/admin/dashboard" className="admin-brand">
          Wardrobe<span>Sync</span>
        </NavLink>

        <div className="admin-nav-links">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? "admin-nav-link active" : "admin-nav-link"
              }
            >
              {link.label}
            </NavLink>
          ))}

          <span className="admin-badge">ADMIN</span>

          <button className="admin-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
