/*
  Server-side equivalents of the PHP guards:

    if (!isset($_SESSION['user_id']))  -> requireUser
    if (!isset($_SESSION['admin_id'])) -> requireAdmin

  These are the real security boundary. The React
  <RequireAuth> components only hide UI — a user can fake
  those in DevTools. These cannot be bypassed from the
  browser, because the session lives on the server and the
  cookie is signed.

  Every 401 carries `code: "UNAUTHENTICATED"` so the React app can
  tell "your session ended" apart from other 401s such as
  "old password is incorrect".
*/

import User from "../models/User.js";
import { clearUserSession } from "../utils/sessionHelpers.js";

export async function requireUser(req, res, next) {
  if (!req.session?.userId) {
    return res
      .status(401)
      .json({ error: "Not logged in.", code: "UNAUTHENTICATED" });
  }

  try {
    // Re-check the account on every request: if an admin deactivated
    // this user after they logged in, they lose access immediately
    // instead of keeping a working session for up to 7 days.
    const active = await User.exists({ _id: req.session.userId, status: 1 });

    if (!active) {
      return clearUserSession(req, () =>
        res.status(401).json({
          error: "Your account is inactive or no longer exists.",
          code: "UNAUTHENTICATED",
        })
      );
    }

    next();
  } catch (err) {
    next(err);
  }
}

export function requireAdmin(req, res, next) {
  if (!req.session?.adminId) {
    return res
      .status(401)
      .json({ error: "Not logged in as admin.", code: "UNAUTHENTICATED" });
  }
  next();
}
