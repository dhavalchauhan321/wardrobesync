import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shirt, Sparkles, Heart, BookImage, ShoppingBag, Package } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getClothes, getOutfits, getFavouriteOutfits, getOrders } from "../utils/api.js";
import "./Dashboard.css";

// Note: the uploaded PHP files reference dashboard.php from every page's
// navbar, but dashboard.php itself wasn't part of the upload. This page
// is recreated to keep navigation coherent, styled to match the rest
// of the app.
export default function Dashboard() {
  const { session } = useAuth();
  const { cart } = useCart();
  const [stats, setStats] = useState({
    clothes: 0,
    outfits: 0,
    favourites: 0,
    orders: 0,
  });

  useEffect(() => {
    let cancelled = false;

    // independent reads, so fire them together
    Promise.all([getClothes(), getOutfits(), getFavouriteOutfits(), getOrders()])
      .then(([clothes, outfits, favourites, orders]) => {
        if (cancelled) return;
        setStats({
          clothes: clothes.length,
          outfits: outfits.length,
          favourites: favourites.length,
          orders: orders.length,
        });
      })
      .catch(() => {
        // leave the zeroed stats in place; nav still works
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    {
      to: "/shop",
      icon: <ShoppingBag size={22} />,
      title: "Shop",
      value: cart.count || null,
      label: cart.count ? "items in cart" : "browse the catalog",
    },
    {
      to: "/wardrobe",
      icon: <Shirt size={22} />,
      title: "My Wardrobe",
      value: stats.clothes,
      label: "items catalogued",
    },
    {
      to: "/outfit-generator",
      icon: <Sparkles size={22} />,
      title: "Outfit Generator",
      value: null,
      label: "create a new look",
    },
    {
      to: "/my-outfits",
      icon: <BookImage size={22} />,
      title: "My Outfits",
      value: stats.outfits,
      label: "outfits saved",
    },
    {
      to: "/favourites",
      icon: <Heart size={22} />,
      title: "Favourites",
      value: stats.favourites,
      label: "favourite looks",
    },
    {
      to: "/orders",
      icon: <Package size={22} />,
      title: "My Orders",
      value: stats.orders,
      label: "orders placed",
    },
  ];

  return (
    <div>
      <AppNavbar />

      <section className="dash-page">
        <div className="dash-content">
          <div className="small-heading">YOUR OVERVIEW</div>
          <h1>
            Hi {session?.username}, welcome <span className="rose">back.</span>
          </h1>
          <p className="dash-intro">
            Here&apos;s a snapshot of your digital wardrobe. Jump back into
            any of these to keep building your style.
          </p>

          <div className="dash-grid">
            {cards.map((card) => (
              <Link to={card.to} key={card.to} className="dash-card">
                <div className="dash-card-icon">{card.icon}</div>
                {card.value !== null && (
                  <div className="dash-card-value">{card.value}</div>
                )}
                <div className="dash-card-title">{card.title}</div>
                <div className="dash-card-label">{card.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
