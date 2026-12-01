import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "./Loading.jsx";

// Mirrors `if (!isset($_SESSION['user_id'])) header("Location: login.php")`.
// Note this is a UI convenience only — the real check is the requireUser
// middleware on the server, which the browser can't bypass.
export default function RequireAuth({ children }) {
  const { session, loading } = useAuth();

  // Wait for /api/auth/me before deciding, or a refresh would
  // kick a logged-in user out to the login page.
  if (loading) return <Loading />;

  if (!session) return <Navigate to="/login" replace />;

  return children;
}
