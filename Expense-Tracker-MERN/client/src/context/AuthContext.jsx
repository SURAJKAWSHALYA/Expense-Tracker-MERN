import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in on initial load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // In a real app, you might decode the JWT or fetch user details here
      // For now, if a token exists, we consider them logged in.
      setUser({ token }); 
    }
    setLoading(false);
  }, []);

  const login = async (userData) => {
    const data = await authService.login(userData);
    setUser({ token: data.token, ...data.user });
    return data;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    return data;
  };

  const googleLogin = async (tokenData) => {
    const data = await authService.googleLogin(tokenData);
    setUser({ token: data.token, ...data.user });
    return data;
  };

  const appleLogin = async (identityToken, userObj) => {
    const data = await authService.appleLogin(identityToken, userObj);
    setUser({ token: data.token, ...data.user });
    return data;
  };

  const verifyEmail = async (email, code) => {
    const data = await authService.verifyEmail({ email, code });
    if (data.token) {
      setUser({ token: data.token, ...data.user });
    }
    return data;
  };

  const resendCode = async (email) => {
    const data = await authService.resendVerificationCode({ email });
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, login, register, googleLogin, appleLogin, verifyEmail, resendCode, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
