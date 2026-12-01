import { createContext, useContext, useEffect, useState } from "react";
import * as api from "../utils/api.js";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminSession, setAdminSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api
      .fetchAdminSession()
      .then((data) => {
        if (!cancelled) setAdminSession(data.session);
      })
      .catch(() => {
        if (!cancelled) setAdminSession(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // the server says the admin login ended: drop it so
  // RequireAdminAuth redirects to /admin/login
  useEffect(() => {
    function onExpired(e) {
      if (e.detail?.scope === "admin") setAdminSession(null);
    }

    window.addEventListener("ws:session-expired", onExpired);
    return () => window.removeEventListener("ws:session-expired", onExpired);
  }, []);

  async function login(username, password) {
    try {
      const data = await api.adminLogin(username, password);
      setAdminSession({
        adminId: data.adminId,
        adminUsername: data.adminUsername,
      });
      return { session: data };
    } catch (err) {
      return { error: err.message };
    }
  }

  async function logout() {
    try {
      await api.adminLogout();
    } catch {
      // ignore
    }
    setAdminSession(null);
  }

  return (
    <AdminAuthContext.Provider value={{ adminSession, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
