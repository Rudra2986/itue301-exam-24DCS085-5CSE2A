import React, { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const storageKey = 'swiftparcel-session';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey)) || {};
    } catch {
      return {};
    }
  });
  const login = useCallback((next) => {
    sessionStorage.setItem(storageKey, JSON.stringify(next));
    setSession(next);
  }, []);
  const logout = useCallback(() => {
    sessionStorage.removeItem(storageKey);
    setSession({});
  }, []);
  return <AuthContext.Provider value={{ ...session, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
