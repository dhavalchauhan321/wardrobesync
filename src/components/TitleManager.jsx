import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// One place that sets the browser-tab title for every route,
// instead of repeating a useEffect in each page component.
const TITLES = [
  ["/admin/login", "Admin Login"],
  ["/admin/dashboard", "Admin Dashboard"],
  ["/admin/users", "Manage Users"],
  ["/admin/clothes", "Manage Clothes"],
  ["/admin/gallery", "Manage Gallery"],
  ["/admin/outfits", "Manage Outfits"],
  ["/admin/products", "Manage Products"],
  ["/admin/orders", "Manage Orders"],
  ["/login", "Login"],
  ["/register", "Create Account"],
  ["/dashboard", "Dashboard"],
  ["/wardrobe", "My Wardrobe"],
  ["/outfit-generator", "Outfit Generator"],
  ["/my-outfits", "My Outfits"],
  ["/favourites", "Favourites"],
  ["/profile", "Profile"],
  ["/shop/", "Product"],
  ["/shop", "Shop"],
  ["/cart", "Cart"],
  ["/checkout", "Checkout"],
  ["/orders", "My Orders"],
];

const BASE_TITLE = "WardrobeSync";

export default function TitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname === "/") {
      document.title = `${BASE_TITLE} | Smart Outfit Planner`;
      return;
    }

    const match = TITLES.find(([prefix]) =>
      prefix.endsWith("/")
        ? pathname.startsWith(prefix)
        : pathname === prefix
    );

    document.title = match
      ? `${match[1]} | ${BASE_TITLE}`
      : `Page not found | ${BASE_TITLE}`;
  }, [pathname]);

  return null;
}
