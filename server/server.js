import express from "express";
import session from "express-session";
import MongoStore from "connect-mongo";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

import { connectDb } from "./db.js";
import { UPLOAD_DIR } from "./middleware/upload.js";
import authRoutes from "./routes/auth.js";
import clothesRoutes from "./routes/clothes.js";
import outfitsRoutes from "./routes/outfits.js";
import adminRoutes from "./routes/admin.js";
import productsRoutes from "./routes/products.js";
import cartRoutes from "./routes/cart.js";
import ordersRoutes from "./routes/orders.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/wardrobesync";
const IS_PRODUCTION = process.env.NODE_ENV === "production";

/*
  A forgeable session secret means anyone can fake a login, so in
  production the server refuses to start without a real one. In
  development a fallback is fine so the project runs out of the box.
*/
const SESSION_SECRET = process.env.SESSION_SECRET || "dev-only-insecure-secret";

if (
  IS_PRODUCTION &&
  (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)
) {
  console.error(
    "SESSION_SECRET must be set to a random string of 32+ characters in production."
  );
  process.exit(1);
}

// Behind a proxy (Render, Railway, Nginx...) the real client IP and
// HTTPS status come from forwarded headers; needed for rate limiting
// and secure cookies to work correctly there.
if (IS_PRODUCTION) app.set("trust proxy", 1);

/*
  helmet adds standard security headers. Product photos are served from
  this server but displayed on the React app's origin, so the
  cross-origin resource policy has to allow that.
*/
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// small JSON bodies only — nothing in this app needs more
app.use(express.json({ limit: "100kb" }));

/*
  CORS with credentials: true is required for the session
  cookie to travel between the Vite dev server (port 5173)
  and this API (port 4000). `origin` cannot be "*" when
  credentials are enabled — it must name the exact origin.
*/
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);

/*
  Sessions are stored in MongoDB (via connect-mongo) instead of
  in memory. That means restarting the server no longer logs
  everyone out, and it would work across multiple server
  processes if this were ever scaled that way — the in-memory
  default can't do either.
*/
app.use(
  session({
    name: "ws.sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: MONGO_URI,
      collectionName: "sessions",
      ttl: 60 * 60 * 24 * 7, // 7 days, matches the cookie below
    }),
    cookie: {
      httpOnly: true, // JS can't read it, so XSS can't steal the session
      sameSite: "lax",
      secure: IS_PRODUCTION, // cookie only travels over HTTPS in production
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

/*
  Brute-force protection: at most 10 failed logins per IP per 15
  minutes. Successful logins don't count against the limit.
*/
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please try again in 15 minutes." },
});

// Stops one IP from mass-creating accounts.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many accounts created. Please try again later." },
});

app.use("/api/auth/login", loginLimiter);
app.use("/api/admin/login", loginLimiter);
app.use("/api/auth/register", registerLimiter);

// Uploaded product photos (server/uploads/<file>) are served back out
// at /uploads/<file> — no auth needed to view a product image.
app.use("/uploads", express.static(UPLOAD_DIR));

app.use("/api/auth", authRoutes);
app.use("/api/clothes", clothesRoutes);
app.use("/api/outfits", outfitsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", ordersRoutes);

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("unhandled:", err);
  res.status(500).json({ error: "Something went wrong." });
});

async function start() {
  try {
    await connectDb();
    console.log("MongoDB connected.");
  } catch (err) {
    console.error("\nCould not connect to MongoDB.");
    console.error("Check that mongod is running and MONGO_URI in server/.env is correct.");
    console.error("Detail:", err.message, "\n");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

start();
