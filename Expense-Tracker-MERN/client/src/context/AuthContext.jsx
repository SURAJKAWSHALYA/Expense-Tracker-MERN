import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      return null;
    }

    const data = await authService.getProfile();
    const hydrated = { token, ...data.user };
    setUser(hydrated);
    return hydrated;
  }, []);

  // Hydrate authenticated user profile from backend on initial load
  useEffect(() => {
    let active = true;

    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const data = await authService.getProfile();
        if (active) {
          setUser({ token, ...data.user });
        }
      } catch (err) {
        if (active) {
          if (err?.response?.status === 401) {
            localStorage.removeItem('token');
            setUser(null);
          } else {
            // Preserve token if server is temporarily unreachable
            setUser({ token });
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initAuth();
    return () => {
      active = false;
    };
  }, []);

  const updateUser = useCallback((updatedFields) => {
    setUser((prev) => {
      const token = localStorage.getItem('token') || prev?.token;
      if (!updatedFields) return prev;
      return {
        ...prev,
        ...updatedFields,
        ...(token ? { token } : {})
      };
    });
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
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        appleLogin,
        verifyEmail,
        resendCode,
        logout,
        updateUser,
        refreshUser
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
