import { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('pola_token') || '');

  useEffect(() => {
    const storedUser = localStorage.getItem('pola_user');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, [token]);

  const loginState = (userData, userToken) => {
    localStorage.setItem('pola_token', userToken);
    localStorage.setItem('pola_user', JSON.stringify(userData));
    setToken(userToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('pola_token');
    localStorage.removeItem('pola_user');
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loginState, logout }}>
      {children}
    </AuthContext.Provider>
  );
};