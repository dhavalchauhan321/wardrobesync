import { createContext, useContext, useEffect, useState } from "react";
import * as api from "../utils/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);

  // `loading` matters: on a page refresh we don't yet know whether
  // there's a valid session cookie, and rendering RequireAuth before
  // the answer arrives would bounce a logged-in user to /login.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api
      .fetchSession()
      .then((data) => {
        if (!cancelled) setSession(data.session);
      })
      .catch(() => {
        if (!cancelled) setSession(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // the server says our login ended (expired, deactivated, ...):
  // drop the local session so RequireAuth redirects to /login
  useEffect(() => {
    function onExpired(e) {
      if (e.detail?.scope === "user") setSession(null);
    }

    window.addEventListener("ws:session-expired", onExpired);
    return () => window.removeEventListener("ws:session-expired", onExpired);
  }, []);

  async function login(username, password) {
    try {
      const data = await api.login(username, password);
      setSession({ userId: data.userId, username: data.username });
      return { session: data };
    } catch (err) {
      return { error: err.message };
    }
  }

  async function register(fields) {
    try {
      await api.register(fields);
      return { success: true };
    } catch (err) {
      return { error: err.message };
    }
  }

  async function logout() {
    try {
      await api.logout();
    } catch {
      // even if the call fails, drop the local session
    }
    setSession(null);
  }

  function refreshUsername(username) {
    setSession((s) => (s ? { ...s, username } : s));
  }

  return (
    <AuthContext.Provider
      value={{ session, loading, login, register, logout, refreshUsername }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
