import { createContext, useCallback, useEffect, useState } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slowWakeup, setSlowWakeup] = useState(false);

  const fetchMe = useCallback(async () => {
    const timer = setTimeout(() => setSlowWakeup(true), 5000);
    try {
      const res = await api.get('/auth/me');
      setUser(res.data?.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      clearTimeout(timer);
      setSlowWakeup(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const loginWithGoogle = async (credential) => {
    const res = await api.post('/auth/google', { credential });
    const loggedInUser = res.data?.data?.user || null;
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  const deleteAccount = async () => {
    await api.delete('/auth/me');
    setUser(null);
  };

  const updateCredits = (newCredits) => {
    setUser((prev) => (prev ? { ...prev, credits: newCredits } : prev));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        slowWakeup,
        isAuthenticated: Boolean(user),
        loginWithGoogle,
        logout,
        deleteAccount,
        refreshUser: fetchMe,
        updateCredits,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
