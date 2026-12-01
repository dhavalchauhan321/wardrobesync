import { Link } from "react-router-dom";
import "./PublicNavbar.css";

export default function PublicNavbar() {
  return (
    <nav className="pub-nav">
      <div className="pub-nav-inner">
        <Link to="/" className="pub-brand">
          Wardrobe<span>Sync</span>
        </Link>

        <div className="pub-nav-links">
          <a href="#home">Home</a>
          <Link to="/shop">Shop</Link>
          <a href="#features">Features</a>
          <a href="#inspiration">Inspiration</a>
          <a href="#faq">FAQ</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="pub-nav-actions">
          <Link to="/login" className="pub-login-btn">
            Login
          </Link>
          <Link to="/register" className="pub-register-btn">
            Register
          </Link>
        </div>
      </div>
    </nav>
  );
}
