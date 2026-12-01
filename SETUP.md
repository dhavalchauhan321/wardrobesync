# WardrobeSync: Setup Guide

The app is **two programs** running at the same time:

| Part     | Folder       | Port | What it does |
|----------|--------------|------|--------------|
| Frontend | project root | 5173 | React UI (Vite) |
| Backend  | `server/`    | 4000 | Express API + MongoDB (Mongoose) |

Requirements: **Node.js 18 or newer** and **MongoDB**.

---

## Step 1: Make sure MongoDB is running

**Windows**: MongoDB usually installs as a service and starts automatically.
Check for "MongoDB Server" in Services (`services.msc`), or run:
```
net start MongoDB
```

**macOS (Homebrew)**
```bash
brew services start mongodb-community
```

**Linux (systemd)**
```bash
sudo systemctl start mongod
```

**Verify**: run `mongosh`. If you get a `>` prompt it's up (type `exit` to leave).

No database or tables need to be created by hand: MongoDB creates the
`wardrobesync` database and its collections the first time data is written.

Prefer the cloud? Create a free MongoDB Atlas cluster and put its connection
string in `MONGO_URI` (Step 2). Nothing else changes.

---

## Step 2: Install and configure

From the project root:

```bash
npm run setup                          # installs frontend + backend packages
cp server/.env.example server/.env     # Windows: copy server\.env.example server\.env
```

Open `server/.env` and set `SESSION_SECRET` to a long random string. Generate one with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## Step 3: Seed the demo data

```bash
npm run seed
```

Creates the demo shopper, the demo admin, starter wardrobe items, gallery images
and 16 shop products, all with properly hashed passwords. Safe to re-run: it skips
anything that already exists. If it fails with a connection error, go back to Step 1.

---

## Step 4: Start everything

```bash
npm run dev:all
```

This starts the API (`MongoDB connected.` / `API listening on http://localhost:4000`)
and the frontend (open the URL Vite prints, usually <http://localhost:5173>).

Prefer two terminals? Run `npm run server` in one and `npm run dev` in the other.

---

## Logging in

| | Where | Username | Password |
|---|---|---|---|
| Shopper | `/login` | `demo` | `demo123` |
| Admin | `/admin/login` | `admin` | `admin123` |

Both can be signed in at once in the same browser. They are independent logins.

---

## Where your data lives

Database `wardrobesync`, collections: `users`, `admins`, `clothes`, `outfits`,
`galleries`, `products`, `carts`, `orders`, plus `sessions` (managed automatically).
Uploaded photos are stored as files in `server/uploads/` and served at `/uploads/<file>`.

To look at the data:
```bash
mongosh
use wardrobesync
db.users.find().pretty()
db.orders.find().pretty()
```
or use **MongoDB Compass** pointed at `mongodb://127.0.0.1:27017`.

### How outfits and orders are stored
An outfit is one document with its items embedded (no join table). Each item keeps
a `clothesId` reference plus a snapshot of its name/color/image, so a saved outfit
still displays correctly if you later edit or delete the wardrobe item. Orders work
the same way: each order line snapshots the product's name, price and image at
purchase time.

---

## Security notes

Already built in:

- bcrypt password hashing; server-side sessions in MongoDB with an `httpOnly` cookie.
- Rate limiting on login (10 failed attempts per 15 minutes) and sign-up; `helmet` headers.
- Server-side validation of every input, regex-escaped search, and prices/shipping/totals calculated only on the server.
- Atomic stock reservation at checkout (no overselling, no negative stock).
- Deactivated users lose access immediately; image uploads are checked by extension and MIME type.

### Before deploying
1. Set `NODE_ENV=production`. The server then **refuses to start** without a `SESSION_SECRET` of 32+ characters and sends the session cookie only over HTTPS.
2. Serve the site over HTTPS. If the frontend and API are on different domains, set `CLIENT_ORIGIN` to the exact frontend URL and review the cookie `sameSite` setting (cross-site cookies need `sameSite: "none"` with `secure`).
3. Remove the demo credentials hints from `src/pages/Login.jsx` and `src/pages/admin/AdminLogin.jsx`, and change or delete the seeded `demo` / `admin` accounts.
4. For a real shop, add CSRF protection and a real payment provider (checkout here is a mock).
5. Uploaded photos live on the server's disk; on hosts with temporary disks use cloud storage (S3, Cloudinary...).

---

## Troubleshooting

**"Could not connect to MongoDB" when the server starts**
`mongod` isn't running. See Step 1.

**"Could not reach the server. Is the API running on port 4000?"**
The backend isn't running or crashed. Check its terminal.

**Login says "Invalid username or password" for the demo account**
You skipped `npm run seed`. Run it again; it's safe to repeat.

**"Too many login attempts"**
The rate limiter blocked your IP for 15 minutes after 10 failed logins. Restart the API to reset it while developing.

**Everything loads but every request returns 401**
Usually a CORS/cookie mismatch. `CLIENT_ORIGIN` in `server/.env` must exactly match the URL in your browser. `localhost` and `127.0.0.1` count as different origins.

**`MongoServerError: connect ECONNREFUSED 127.0.0.1:27017`**
MongoDB isn't listening on the default port. Confirm it's running (Step 1).

**Product or wardrobe photos don't show**
Uploaded photos are served by the API at `http://localhost:4000/uploads/...`. Make sure the API is running. Unsplash photos need an internet connection.

**`vite: Permission denied` / missing native module after moving the project between computers or operating systems**
Delete the `node_modules` folders and run `npm run setup` again. Never copy `node_modules` between machines.
