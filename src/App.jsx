import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { AdminAuthProvider } from "./context/AdminAuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import RequireAdminAuth from "./components/RequireAdminAuth.jsx";
import TitleManager from "./components/TitleManager.jsx";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Wardrobe from "./pages/Wardrobe.jsx";
import OutfitGenerator from "./pages/OutfitGenerator.jsx";
import MyOutfits from "./pages/MyOutfits.jsx";
import Favourites from "./pages/Favourites.jsx";
import Profile from "./pages/Profile.jsx";
import Shop from "./pages/Shop.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Orders from "./pages/Orders.jsx";
import NotFound from "./pages/NotFound.jsx";

import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminClothes from "./pages/admin/AdminClothes.jsx";
import AdminGallery from "./pages/admin/AdminGallery.jsx";
import AdminOutfits from "./pages/admin/AdminOutfits.jsx";
import AdminProducts from "./pages/admin/AdminProducts.jsx";
import AdminOrders from "./pages/admin/AdminOrders.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <TitleManager />
      <AuthProvider>
      <AdminAuthProvider>
      <CartProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ===== Admin panel ===== */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <RequireAdminAuth>
                <AdminDashboard />
              </RequireAdminAuth>
            }
          />
          <Route
            path="/admin/users"
            element={
              <RequireAdminAuth>
                <AdminUsers />
              </RequireAdminAuth>
            }
          />
          <Route
            path="/admin/clothes"
            element={
              <RequireAdminAuth>
                <AdminClothes />
              </RequireAdminAuth>
            }
          />
          <Route
            path="/admin/gallery"
            element={
              <RequireAdminAuth>
                <AdminGallery />
              </RequireAdminAuth>
            }
          />
          <Route
            path="/admin/outfits"
            element={
              <RequireAdminAuth>
                <AdminOutfits />
              </RequireAdminAuth>
            }
          />
          <Route
            path="/admin/products"
            element={
              <RequireAdminAuth>
                <AdminProducts />
              </RequireAdminAuth>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <RequireAdminAuth>
                <AdminOrders />
              </RequireAdminAuth>
            }
          />

          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/wardrobe"
            element={
              <RequireAuth>
                <Wardrobe />
              </RequireAuth>
            }
          />
          <Route
            path="/outfit-generator"
            element={
              <RequireAuth>
                <OutfitGenerator />
              </RequireAuth>
            }
          />
          <Route
            path="/my-outfits"
            element={
              <RequireAuth>
                <MyOutfits />
              </RequireAuth>
            }
          />
          <Route
            path="/favourites"
            element={
              <RequireAuth>
                <Favourites />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
          <Route
            path="/shop"
            element={
              <RequireAuth>
                <Shop />
              </RequireAuth>
            }
          />
          <Route
            path="/shop/:id"
            element={
              <RequireAuth>
                <ProductDetail />
              </RequireAuth>
            }
          />
          <Route
            path="/cart"
            element={
              <RequireAuth>
                <Cart />
              </RequireAuth>
            }
          />
          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <Checkout />
              </RequireAuth>
            }
          />
          <Route
            path="/orders"
            element={
              <RequireAuth>
                <Orders />
              </RequireAuth>
            }
          />

          {/* anything that matched no route above */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </CartProvider>
      </AdminAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
