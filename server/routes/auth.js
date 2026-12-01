import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { requireUser } from "../middleware/auth.js";
import {
  clearUserSession,
  regenerateKeeping,
} from "../utils/sessionHelpers.js";
import { isValidEmail } from "../utils/validators.js";

const router = express.Router();

/* =====================================================
   POST /api/auth/register       (register.php)
===================================================== */

router.post("/register", async (req, res) => {
  const username = (req.body.username || "").trim();
  const email = (req.body.email || "").trim();
  const password = req.body.password || "";

  if (!username || !email || !password) {
    return res.status(400).json({ error: "All fields are required." });
  }

  if (username.length < 3 || username.length > 30) {
    return res
      .status(400)
      .json({ error: "Username must be 3 to 30 characters." });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  // bcrypt only reads the first 72 bytes, so longer passwords add nothing
  if (password.length < 6 || password.length > 72) {
    return res
      .status(400)
      .json({ error: "Password must be 6 to 72 characters." });
  }

  try {
    const existing = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existing) {
      return res
        .status(409)
        .json({ error: "Username or email already exists." });
    }

    const hash = await bcrypt.hash(password, 10);

    await User.create({ username, email, password: hash, status: 1 });

    res.status(201).json({ success: true });
  } catch (err) {
    // a race condition can still slip past the findOne check above;
    // the unique index on the schema is the real guarantee
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: "Username or email already exists." });
    }

    console.error("register:", err);
    res.status(500).json({ error: "Registration failed." });
  }
});

/* =====================================================
   POST /api/auth/login          (login.php)
===================================================== */

router.post("/login", async (req, res) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Please enter username and password." });
  }

  try {
    const user = await User.findOne({ username });

    // One generic message for both "no such user" and "wrong password" —
    // separate messages let an attacker enumerate valid usernames.
    const generic = "Invalid username or password.";

    if (!user) {
      return res.status(401).json({ error: generic });
    }

    if (user.status !== 1) {
      return res.status(403).json({ error: "This account is inactive." });
    }

    const ok = await bcrypt.compare(password, user.password);

    if (!ok) {
      return res.status(401).json({ error: generic });
    }

    // keep an admin login (if any) alive in the same browser
    regenerateKeeping(req, ["adminId", "adminUsername"], (err) => {
      if (err) {
        console.error("session regenerate:", err);
        return res.status(500).json({ error: "Login failed." });
      }

      req.session.userId = user._id.toString();
      req.session.username = user.username;

      res.json({ userId: user._id, username: user.username });
    });
  } catch (err) {
    console.error("login:", err);
    res.status(500).json({ error: "Login failed." });
  }
});

/* =====================================================
   POST /api/auth/logout         (logout.php)
===================================================== */

router.post("/logout", (req, res) => {
  // only ends the shopper login; an admin login in this browser stays
  clearUserSession(req, () => {
    if (!req.session) res.clearCookie("ws.sid");
    res.json({ success: true });
  });
});

/* =====================================================
   GET /api/auth/me
   Lets the React app restore the session on page reload.
===================================================== */

router.get("/me", async (req, res) => {
  if (!req.session?.userId) {
    return res.json({ session: null });
  }

  try {
    const user = await User.findOne({
      _id: req.session.userId,
      status: 1,
    });

    if (!user) {
      // deactivated by an admin mid-session
      return clearUserSession(req, () => res.json({ session: null }));
    }

    res.json({ session: { userId: user._id, username: user.username } });
  } catch (err) {
    console.error("me:", err);
    res.status(500).json({ error: "Could not load session." });
  }
});

/* =====================================================
   GET /api/auth/profile         (profile.php — read)
===================================================== */

router.get("/profile", requireUser, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    });
  } catch (err) {
    console.error("profile get:", err);
    res.status(500).json({ error: "Could not load profile." });
  }
});

/* =====================================================
   PUT /api/auth/profile         (profile.php — update)
===================================================== */

router.put("/profile", requireUser, async (req, res) => {
  const username = (req.body.username || "").trim();
  const email = (req.body.email || "").trim();

  if (!username || !email) {
    return res.status(400).json({ error: "Please fill all fields." });
  }

  if (username.length < 3 || username.length > 30) {
    return res
      .status(400)
      .json({ error: "Username must be 3 to 30 characters." });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  try {
    const clash = await User.findOne({
      $or: [{ username }, { email }],
      _id: { $ne: req.session.userId },
    });

    if (clash) {
      return res
        .status(409)
        .json({ error: "Username or email already exists." });
    }

    await User.findByIdAndUpdate(req.session.userId, { username, email });

    req.session.username = username;

    res.json({ username, email });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: "Username or email already exists." });
    }

    console.error("profile update:", err);
    res.status(500).json({ error: "Could not update profile." });
  }
});

/* =====================================================
   PUT /api/auth/password        (profile.php — password)
===================================================== */

router.put("/password", requireUser, async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: "Please fill all password fields." });
  }

  if (newPassword.length < 6 || newPassword.length > 72) {
    return res
      .status(400)
      .json({ error: "Password must be 6 to 72 characters." });
  }

  try {
    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const ok = await bcrypt.compare(oldPassword, user.password);

    if (!ok) {
      return res.status(401).json({ error: "Old password is incorrect." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ success: true });
  } catch (err) {
    console.error("password change:", err);
    res.status(500).json({ error: "Could not change password." });
  }
});

export default router;
