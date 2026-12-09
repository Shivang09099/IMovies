import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

// Holds the logged-in user and token for the whole app (useContext for global state)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('imovies_user');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = ({ token, user }) => {
    localStorage.setItem('imovies_token', token);
    localStorage.setItem('imovies_user', JSON.stringify(user));
    setUser(user);
    return user;
  };

  const login = async (email, password) => saveSession((await api.post('/auth/login', { email, password })).data);
  const register = async (data) => saveSession((await api.post('/auth/register', data)).data);

  const logout = () => {
    localStorage.removeItem('imovies_token');
    localStorage.removeItem('imovies_user');
    setUser(null);
  };

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener('imovies-logout', onExpired);
    return () => window.removeEventListener('imovies-logout', onExpired);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAdmin: user?.role === 'admin', login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
