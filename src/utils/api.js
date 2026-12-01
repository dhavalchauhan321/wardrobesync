/*
  Replaces the old localStorage-based storage.js.

  Every function here talks to the Express API. The shapes
  returned match what the pages already expected, so the
  page components only had to change from synchronous calls
  to `await`.

  `credentials: "include"` on every request is what sends the
  session cookie. Without it the server sees each request as
  a stranger and every protected route returns 401.
*/

const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, { method = "GET", body } = {}) {
  let res;

  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // network-level failure: server down, wrong port, CORS refused
    throw new Error(
      "Could not reach the server. Is the API running on port 4000?"
    );
  }

  let data = null;

  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    notifyIfSessionEnded(res.status, data, path);

    const err = new Error(data?.error || `Request failed (${res.status}).`);
    err.status = res.status;
    throw err;
  }

  return data;
}

/*
  When the server says the login has ended (expired session, account
  deactivated, logged out in another tab), tell the auth contexts so
  they clear their state and RequireAuth sends the person to the login
  page. Only the server's explicit UNAUTHENTICATED code counts — other
  401s, like "old password is incorrect", must not log anyone out.
*/
function notifyIfSessionEnded(status, data, path) {
  if (status !== 401 || data?.code !== "UNAUTHENTICATED") return;

  window.dispatchEvent(
    new CustomEvent("ws:session-expired", {
      detail: { scope: path.startsWith("/admin") ? "admin" : "user" },
    })
  );
}

/* =====================================================
   AUTH
===================================================== */

export function fetchSession() {
  return request("/auth/me");
}

export function login(username, password) {
  return request("/auth/login", {
    method: "POST",
    body: { username, password },
  });
}

export function register(fields) {
  return request("/auth/register", { method: "POST", body: fields });
}

export function logout() {
  return request("/auth/logout", { method: "POST" });
}

export function fetchProfile() {
  return request("/auth/profile");
}

export function updateProfile({ username, email }) {
  return request("/auth/profile", {
    method: "PUT",
    body: { username, email },
  });
}

export function changePassword(oldPassword, newPassword) {
  return request("/auth/password", {
    method: "PUT",
    body: { oldPassword, newPassword },
  });
}

/* =====================================================
   CLOTHES
===================================================== */

export function getClothes() {
  return request("/clothes");
}

export function addClothingItem(item) {
  return request("/clothes", { method: "POST", body: item });
}

export function updateClothingItem(id, changes) {
  return request(`/clothes/${id}`, { method: "PUT", body: changes });
}

export function deleteClothingItem(id) {
  return request(`/clothes/${id}`, { method: "DELETE" });
}

/* =====================================================
   OUTFITS
===================================================== */

export function getOutfits() {
  return request("/outfits");
}

export function getFavouriteOutfits() {
  return request("/outfits/favourites");
}

export function saveOutfit({ title, items }) {
  return request("/outfits", { method: "POST", body: { title, items } });
}

export function deleteOutfit(id) {
  return request(`/outfits/${id}`, { method: "DELETE" });
}

export function toggleFavourite(id) {
  return request(`/outfits/${id}/favourite`, { method: "PUT" });
}

export function removeFromFavourites(id) {
  return request(`/outfits/${id}/favourite`, { method: "DELETE" });
}

/* =====================================================
   SHOP — PRODUCTS
===================================================== */

export function getProducts(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request(`/products${query ? `?${query}` : ""}`);
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

/* =====================================================
   SHOP — CART
===================================================== */

export function getCart() {
  return request("/cart");
}

export function addToCart(productId, quantity = 1, size = "") {
  return request("/cart/items", {
    method: "POST",
    body: { productId, quantity, size },
  });
}

export function updateCartItem(productId, quantity, size = "") {
  return request(`/cart/items/${productId}`, {
    method: "PUT",
    body: { quantity, size },
  });
}

export function removeCartItem(productId, size = "") {
  const query = size ? `?size=${encodeURIComponent(size)}` : "";
  return request(`/cart/items/${productId}${query}`, { method: "DELETE" });
}

export function clearCart() {
  return request("/cart", { method: "DELETE" });
}

/* =====================================================
   SHOP — ORDERS
===================================================== */

export function getOrders() {
  return request("/orders");
}

export function getOrder(id) {
  return request(`/orders/${id}`);
}

export function placeOrder({ shippingAddress, paymentMethod }) {
  return request("/orders", {
    method: "POST",
    body: { shippingAddress, paymentMethod },
  });
}

/* =====================================================
   ADMIN
===================================================== */

export function fetchAdminSession() {
  return request("/admin/me");
}

export function adminLogin(username, password) {
  return request("/admin/login", {
    method: "POST",
    body: { username, password },
  });
}

export function adminLogout() {
  return request("/admin/logout", { method: "POST" });
}

export function getAdminStats() {
  return request("/admin/stats");
}

export function getAllUsersAdmin() {
  return request("/admin/users");
}

export function setUserStatus(id, status) {
  return request(`/admin/users/${id}/status`, {
    method: "PUT",
    body: { status },
  });
}

export function getAllClothesAdmin(search = "") {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return request(`/admin/clothes${query}`);
}

export function setClothingStatusAdmin(id, status) {
  return request(`/admin/clothes/${id}/status`, {
    method: "PUT",
    body: { status },
  });
}

export function addClothingItemAdmin(item) {
  return request("/admin/clothes", { method: "POST", body: item });
}

export function getAllGalleryAdmin() {
  return request("/admin/gallery");
}

export function addGalleryItemAdmin(item) {
  return request("/admin/gallery", { method: "POST", body: item });
}

export function updateGalleryItemAdmin(id, changes) {
  return request(`/admin/gallery/${id}`, { method: "PUT", body: changes });
}

export function setGalleryStatusAdmin(id, status) {
  return request(`/admin/gallery/${id}/status`, {
    method: "PUT",
    body: { status },
  });
}

export function getAllOutfitsAdmin() {
  return request("/admin/outfits");
}

export function setOutfitStatusAdmin(id, status) {
  return request(`/admin/outfits/${id}/status`, {
    method: "PUT",
    body: { status },
  });
}

/* =====================================================
   ADMIN — PRODUCTS
===================================================== */

export function getAllProductsAdmin(search = "") {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return request(`/admin/products${query}`);
}

// Separate from `request()` because this sends multipart/form-data
// (a real file), not JSON — the browser sets the correct
// Content-Type/boundary itself, so we must NOT set headers manually.
async function uploadImage(path, file) {
  const formData = new FormData();
  formData.append("image", file);

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
  } catch {
    throw new Error(
      "Could not reach the server. Is the API running on port 4000?"
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    notifyIfSessionEnded(res.status, data, path);
    throw new Error(data?.error || `Upload failed (${res.status}).`);
  }

  // Full URL so <img src> works regardless of which host serves the API.
  return new URL(data.url, BASE).toString();
}

export function uploadProductImage(file) {
  return uploadImage("/admin/products/upload-image", file);
}

// A shopper uploading a photo of an item in their own wardrobe.
export function uploadClothingImage(file) {
  return uploadImage("/clothes/upload-image", file);
}

export function addProductAdmin(product) {
  return request("/admin/products", { method: "POST", body: product });
}

export function updateProductAdmin(id, changes) {
  return request(`/admin/products/${id}`, { method: "PUT", body: changes });
}

export function setProductStatusAdmin(id, status) {
  return request(`/admin/products/${id}/status`, {
    method: "PUT",
    body: { status },
  });
}

/* =====================================================
   ADMIN — ORDERS
===================================================== */

export function getAllOrdersAdmin() {
  return request("/admin/orders");
}

export function setOrderStatusAdmin(id, status) {
  return request(`/admin/orders/${id}/status`, {
    method: "PUT",
    body: { status },
  });
}
