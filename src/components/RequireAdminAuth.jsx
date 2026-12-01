import { Navigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";
import Loading from "./Loading.jsx";

// Mirrors `if (!isset($_SESSION['admin_id'])) header("Location: admin_login.php")`
export default function RequireAdminAuth({ children }) {
  const { adminSession, loading } = useAdminAuth();

  if (loading) return <Loading />;

  if (!adminSession) return <Navigate to="/admin/login" replace />;

  return children;
}
