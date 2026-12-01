import { NavLink, useNavigate } from "react-router-dom";
import { User, ShoppingBag } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import "./AppNavbar.css";

const LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/shop", label: "Shop" },
  { to: "/wardrobe", label: "My Wardrobe" },
  { to: "/outfit-generator", label: "Outfit Generator" },
  { to: "/my-outfits", label: "My Outfits" },
  { to: "/favourites", label: "Favourites" },
  { to: "/orders", label: "Orders" },
  { to: "/profile", label: "Profile" },
];

export default function AppNavbar() {
  const { session, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="app-nav">
      <div className="app-nav-inner">
        <NavLink to="/dashboard" className="app-logo">
          Wardrobe<span>Sync</span>
        </NavLink>

        <div className="app-nav-links">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? "app-nav-link active" : "app-nav-link"
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="app-user-area">
          <NavLink to="/cart" className="app-cart-link" title="Cart">
            <ShoppingBag size={18} />
            {cart.count > 0 && <span className="app-cart-badge">{cart.count}</span>}
          </NavLink>
          <div className="app-user-icon">
            <User size={17} />
          </div>
          <span className="app-user-name">Hi, {session?.username}</span>
          <button className="app-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
