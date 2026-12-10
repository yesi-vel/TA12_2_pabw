import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getToken, setToken } from '../api/client_12';

const AuthContext = createContext(null);

function extractUser(payload) {
  if (!payload) return null;
  return payload.user || payload.data?.user || (payload.id ? payload : null);
}

function extractToken(payload) {
  if (!payload) return '';
  return payload.token || payload.access_token || payload.data?.token || '';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setAuthToken] = useState(() => getToken());
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    const currentToken = getToken();
    if (!currentToken) {
      setUser(null);
      setAuthToken('');
      setLoading(false);
      return;
    }

    try {
      const res = await apiRequest('/auth/me', { token: currentToken });
      setUser(extractUser(res));
      setAuthToken(currentToken);
    } catch (err) {
      if (err.status === 401) {
        setToken('');
        setAuthToken('');
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (credentials) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    });
    const newToken = extractToken(res);
    if (newToken) {
      setToken(newToken);
      setAuthToken(newToken);
    }
    const loggedInUser = extractUser(res);
    if (loggedInUser) {
      setUser(loggedInUser);
    } else if (newToken) {
      await checkAuth();
    }
    return res;
  };

  const register = async (payload) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: payload,
    });
    const newToken = extractToken(res);
    if (newToken) {
      setToken(newToken);
      setAuthToken(newToken);
      const registeredUser = extractUser(res);
      if (registeredUser) {
        setUser(registeredUser);
      } else {
        await checkAuth();
      }
    }
    return res;
  };

  const logout = async () => {
    try {
      if (getToken()) {
        await apiRequest('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Tetap bersihkan state lokal meskipun token sudah kedaluwarsa/server mati
    } finally {
      setToken('');
      setAuthToken('');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        loading,
        login,
        register,
        logout,
        refreshUser: checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}