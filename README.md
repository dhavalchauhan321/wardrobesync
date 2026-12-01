# WardrobeSync

**A digital wardrobe, outfit generator and fashion shop.**
Add the clothes you own, describe the look you want, and WardrobeSync builds an
outfit from your own wardrobe. Save favourites, browse the shop, and check out,
all backed by a secure Express + MongoDB API with a separate admin panel.

> Project by: **YOUR NAME** · Course / Institution: **YOUR COURSE** · Date: **MONTH YEAR**
> *(replace these placeholders before submitting)*

---

## Features

### For shoppers
- **Accounts**: register, log in, edit profile, change password (bcrypt-hashed, server-side sessions).
- **My Wardrobe**: add, edit and remove clothes with category, color, size, season, occasion and a **photo upload** (or image URL).
- **Outfit Generator**: describe a look, pick occasion / style / gender, and get a complete outfit (top + bottom or dress, plus shoes and an accessory) chosen from *your* wardrobe.
  Items are scored on occasion, style, season and color; colors are checked for harmony; **Try Another** always gives a different outfit when your wardrobe allows.
- **My Outfits & Favourites**: save generated outfits, mark favourites, remove them.
- **Shop**: search, filter by category/gender, sort by price, product detail with size and quantity.
- **Cart & Checkout**: server-side cart, live stock limits, shipping calculated by the server, order history.
  *Checkout is a mock: no real payment is taken.*

### For admins (`/admin/login`)
- Dashboard with live counts (users, clothes, outfits, gallery, products, orders, revenue).
- Manage users (activate / deactivate), clothes, outfits, gallery images.
- Manage products (add / edit / photo upload / unlist / restore, stock) and orders (status: Placed → Shipped → Delivered / Cancelled; cancelling returns stock).

---

## Tech stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 18, React Router 6, Vite 5, lucide-react, plain CSS |
| Backend   | Node.js, Express 4, Mongoose 8 |
| Database  | MongoDB |
| Security  | bcryptjs, express-session + connect-mongo, helmet, express-rate-limit, multer (validated image uploads) |

---

## Quick start

Requirements: **Node.js 18+** and **MongoDB** running locally (or a MongoDB Atlas URI).
Full instructions and troubleshooting are in [SETUP.md](SETUP.md).

```bash
# 1. install both the frontend and the backend
npm run setup

# 2. create the server config (then edit SESSION_SECRET)
cp server/.env.example server/.env

# 3. load demo accounts and data (safe to re-run)
npm run seed

# 4. start frontend (5173) and backend (4000) together
npm run dev:all
```

Open <http://localhost:5173>.

### Demo accounts (created by `npm run seed`)

| Role    | Where           | Username | Password   |
|---------|-----------------|----------|------------|
| Shopper | `/login`        | `demo`   | `demo123`  |
| Admin   | `/admin/login`  | `admin`  | `admin123` |

Shopper and admin logins are independent: you can be signed in to both in the same
browser, and logging out of one does not end the other.

---

## Project structure

```
server/
  server.js                 Express app: helmet, CORS, rate limits, sessions, routes
  db.js                     Mongoose connection
  seed.js                   demo user/admin, clothes, gallery and 16 products
  middleware/
    auth.js                 requireUser (also re-checks the account is active) / requireAdmin
    upload.js               multer image upload (extension + MIME check, 8 MB limit)
  models/                   User, Admin, Clothes, Outfit, Gallery, Product, Cart, Order
  routes/
    auth.js                 register, login, logout, session restore, profile, password
    clothes.js              wardrobe CRUD + photo upload
    outfits.js              save / list / favourite / delete
    products.js             public shop catalog + product detail
    cart.js                 server-side cart (quantity and stock rules)
    orders.js               checkout (atomic stock reservation) + order history
    admin.js                admin login + all admin management
  utils/                    escapeRegex, validators, pricing rules, session helpers, isValidId
  uploads/                  uploaded photos (served at /uploads/<file>)

src/
  App.jsx                   routes (+ 404 page, per-page browser titles)
  context/                  AuthContext, AdminAuthContext, CartContext
  components/               navbars, route guards, Loading, ConfirmDialog, TitleManager
  pages/                    one file per shopper route
  pages/admin/              admin panel pages
  utils/api.js              API client (handles expired sessions centrally)
  utils/outfitMatcher.js    outfit scoring / matching logic
  utils/constants.js        shared limits
```

### Main routes

| Route | Page |
|-------|------|
| `/`, `/login`, `/register` | public landing, login, sign-up |
| `/dashboard`, `/wardrobe`, `/outfit-generator`, `/my-outfits`, `/favourites`, `/profile` | shopper area (login required) |
| `/shop`, `/shop/:id`, `/cart`, `/checkout`, `/orders` | shopping flow (login required) |
| `/admin/login`, `/admin/dashboard`, `/admin/users`, `/admin/clothes`, `/admin/products`, `/admin/orders`, `/admin/gallery`, `/admin/outfits` | admin panel |
| anything else | 404 page |

---

## Security measures

- Passwords hashed with bcrypt; sessions stored server-side in MongoDB behind an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production).
- Every shopper query is filtered by the logged-in `userId`; admin routes sit behind `requireAdmin`.
- Deactivating a user takes effect immediately, on their very next request.
- Login rate-limited (10 failed attempts / 15 min / IP); account creation rate-limited.
- `helmet` security headers; JSON bodies limited to 100 KB.
- Search text is regex-escaped and query values are coerced to strings (no ReDoS / operator injection).
- Prices, shipping and totals are always calculated on the server, never trusted from the browser.
- Stock is reserved with an atomic "subtract only if enough remains" update, so stock can't go negative or be oversold; a failed checkout puts it back.
- Uploads accept only images (extension **and** MIME type).

---

## Known limitations

- Checkout is a **mock**; no payment gateway is connected.
- The landing-page contact form is a front-end demo only (it doesn't send an email).
- No CSRF token; `SameSite=Lax` cookies cover the common cases (see SETUP.md for production notes).
- Hero and demo-wardrobe photos are loaded from Unsplash, so they need an internet connection.

---

## Building for production

```bash
npm run build        # outputs the frontend to dist/
```

Host `dist/` on any static host, and run `server/` (`npm --prefix server start`) with
`NODE_ENV=production`, a real `SESSION_SECRET` (32+ characters) and a MongoDB Atlas
`MONGO_URI`. Set `VITE_API_URL` when building if the API isn't at `http://localhost:4000/api`.
See "Before deploying" in [SETUP.md](SETUP.md).
