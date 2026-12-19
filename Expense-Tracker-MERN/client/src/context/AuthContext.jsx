import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { getMySubscription } from '../services/billingService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncSubscription = useCallback(async (fallbackUser = null) => {
    try {
      const subData = await getMySubscription();
      setSubscription(subData);
      setUser((prev) => (prev ? { ...prev, subscription: subData } : prev));
      return subData;
    } catch {
      const fallback = fallbackUser?.subscription || { planId: 'free', status: 'active' };
      setSubscription(fallback);
      return fallback;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setSubscription(null);
      return null;
    }

    const data = await authService.getProfile();
    const hydrated = { token, ...data.user };
    setUser(hydrated);
    await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return hydrated;
  }, [syncSubscription]);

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
          try {
            const subData = await getMySubscription();
            if (active) {
              setSubscription(subData);
              setUser((prev) => (prev ? { ...prev, subscription: subData } : prev));
            }
          } catch {
            if (active) setSubscription(data?.user?.subscription || { planId: 'free', status: 'active' });
          }
          if (data?.user?.settings?.theme) {
            window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
          }
        }
      } catch (err) {
        if (active) {
          if (err?.response?.status === 401) {
            localStorage.removeItem('token');
            setUser(null);
            setSubscription(null);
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
    localStorage.removeItem('coinkeeper_return_token');
    const data = await authService.login(userData);
    setUser({ token: data.token, ...data.user });
    const subData = await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return { ...data, subscription: subData };
  };

  const activateDemoMode = async (options = {}) => {
    const existingToken = localStorage.getItem('token');
    const alreadyDemo = Boolean(user?.isDemo || user?.accountType === 'demo');
    if (existingToken && !alreadyDemo) {
      localStorage.setItem('coinkeeper_return_token', existingToken);
    }
    const data = await authService.demoLogin(options);
    setUser({ token: data.token, ...data.user });
    await syncSubscription(data.user);
    return data;
  };

  const exitDemoMode = async () => {
    const returnToken = localStorage.getItem('coinkeeper_return_token');
    if (returnToken) {
      localStorage.setItem('token', returnToken);
      localStorage.removeItem('coinkeeper_return_token');
      try {
        const restored = await refreshUser();
        if (restored) {
          return { returnedToAccount: true, user: restored };
        }
      } catch {
        // Fall through to clean logout if previous session expired
      }
    }
    logout();
    return { returnedToAccount: false };
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    return data;
  };

  const googleLogin = async (tokenData) => {
    localStorage.removeItem('coinkeeper_return_token');
    const data = await authService.googleLogin(tokenData);
    setUser({ token: data.token, ...data.user });
    const subData = await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return { ...data, subscription: subData };
  };

  const appleLogin = async (identityToken, userObj) => {
    localStorage.removeItem('coinkeeper_return_token');
    const data = await authService.appleLogin(identityToken, userObj);
    setUser({ token: data.token, ...data.user });
    const subData = await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return { ...data, subscription: subData };
  };

  const verifyEmail = async (email, code) => {
    localStorage.removeItem('coinkeeper_return_token');
    const data = await authService.verifyEmail({ email, code });
    if (data.token) {
      setUser({ token: data.token, ...data.user });
      await syncSubscription(data.user);
    }
    return data;
  };

  const resendCode = async (email) => {
    const data = await authService.resendVerificationCode({ email });
    return data;
  };

  const logout = () => {
    localStorage.removeItem('coinkeeper_return_token');
    authService.logout();
    setUser(null);
    setSubscription(null);
    window.location.href = '/login';
  };

  const isDemoSession = Boolean(user?.isDemo || user?.accountType === 'demo');
  const canReturnFromDemo = isDemoSession && Boolean(localStorage.getItem('coinkeeper_return_token'));

  return (
    <AuthContext.Provider
      value={{
        user,
        subscription,
        loading,
        isDemoSession,
        canReturnFromDemo,
        login,
        activateDemoMode,
        exitDemoMode,
        register,
        googleLogin,
        appleLogin,
        verifyEmail,
        resendCode,
        logout,
        updateUser,
        refreshUser,
        refreshSubscription: syncSubscription,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
