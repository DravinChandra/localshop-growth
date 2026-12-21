import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, clearToken, getToken, saveToken } from './api.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (!getToken()) { setChecking(false); return; }
    apiRequest('/auth/me').then(data => setUser(data.user)).catch(() => { clearToken(); setUser(null); }).finally(() => setChecking(false));
  }, []);
  async function login(email, password) {
    const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    saveToken(data.token); setUser(data.user); return data.user;
  }
  function logout() { clearToken(); setUser(null); }
  return <AuthContext.Provider value={{ user, checking, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
