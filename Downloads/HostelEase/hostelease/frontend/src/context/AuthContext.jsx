import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (!tokenStore.access && !tokenStore.refresh) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.get('/auth/me');
        if (active) setUser(data.user);
      } catch (e) {
        tokenStore.clear();
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    const onLogout = () => setUser(null);
    window.addEventListener('ha-logout', onLogout);
    return () => {
      active = false;
      window.removeEventListener('ha-logout', onLogout);
    };
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password }, false);
    tokenStore.set(data.accessToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const register = async (form) => {
    const data = await api.post('/auth/register', form, false);
    tokenStore.set(data.accessToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      /* ignore - we clear locally anyway */
    }
    tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
