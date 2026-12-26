import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { getMySubscription } from '../services/billingService';
import {
  clearAuthToken,
  clearReturnToken,
  getAuthToken,
  getReturnToken,
  setAuthToken,
  setReturnToken,
} from '../native/tokenStorage';
import {
  clearUserOfflineData,
  flushPendingTransactionDrafts,
  readOfflineCache,
  writeOfflineCache,
} from '../native/offlineSync';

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
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setSubscription(null);
      return null;
    }

    const data = await authService.getProfile();
    const hydrated = { token, ...data.user };
    setUser(hydrated);
    if (data?.user?._id) {
      writeOfflineCache('session', `profile_${String(token).slice(-12)}`, data.user).catch(() => {});
      flushPendingTransactionDrafts(data.user._id).catch(() => {});
    }
    await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return hydrated;
  }, [syncSubscription]);

  // Hydrate authenticated user profile from backend (with safe offline profile cache fallback)
  useEffect(() => {
    let active = true;

    const initAuth = async () => {
      const token = getAuthToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const data = await authService.getProfile();
        if (active) {
          setUser({ token, ...data.user });
          if (data?.user?._id) {
            writeOfflineCache('session', `profile_${String(token).slice(-12)}`, data.user).catch(() => {});
            flushPendingTransactionDrafts(data.user._id).catch(() => {});
          }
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
            clearAuthToken();
            setUser(null);
            setSubscription(null);
          } else {
            // Preserve authenticated session and restore last synced profile when offline
            const cachedProfile = await readOfflineCache('session', `profile_${String(token).slice(-12)}`).catch(() => null);
            if (cachedProfile?.data) {
              setUser({ token, ...cachedProfile.data });
              setSubscription(cachedProfile.data.subscription || { planId: 'free', status: 'active' });
            } else {
              setUser({ token });
            }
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
      const token = getAuthToken() || prev?.token;
      if (!updatedFields) return prev;
      const merged = {
        ...prev,
        ...updatedFields,
        ...(token ? { token } : {}),
      };
      if (token && merged._id) {
        writeOfflineCache('session', `profile_${String(token).slice(-12)}`, merged).catch(() => {});
      }
      return merged;
    });
  }, []);

  const login = async (userData) => {
    clearReturnToken();
    const data = await authService.login(userData);
    setUser({ token: data.token, ...data.user });
    if (data?.token && data?.user?._id) {
      writeOfflineCache('session', `profile_${String(data.token).slice(-12)}`, data.user).catch(() => {});
      flushPendingTransactionDrafts(data.user._id).catch(() => {});
    }
    const subData = await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return { ...data, subscription: subData };
  };

  const activateDemoMode = async (options = {}) => {
    const existingToken = getAuthToken();
    const alreadyDemo = Boolean(user?.isDemo || user?.accountType === 'demo');
    if (existingToken && !alreadyDemo) {
      setReturnToken(existingToken);
    }
    const data = await authService.demoLogin(options);
    setUser({ token: data.token, ...data.user });
    await syncSubscription(data.user);
    return data;
  };

  const exitDemoMode = async () => {
    const returnToken = getReturnToken();
    if (returnToken) {
      setAuthToken(returnToken);
      clearReturnToken();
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
    clearReturnToken();
    const data = await authService.googleLogin(tokenData);
    setUser({ token: data.token, ...data.user });
    const subData = await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return { ...data, subscription: subData };
  };

  const appleLogin = async (identityToken, userObj) => {
    clearReturnToken();
    const data = await authService.appleLogin(identityToken, userObj);
    setUser({ token: data.token, ...data.user });
    const subData = await syncSubscription(data.user);
    if (data?.user?.settings?.theme) {
      window.dispatchEvent(new CustomEvent('coinkeeper:sync-theme', { detail: data.user.settings.theme }));
    }
    return { ...data, subscription: subData };
  };

  const verifyEmail = async (email, code) => {
    clearReturnToken();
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
    const prevUserId = user?._id;
    const token = getAuthToken();
    clearReturnToken();
    authService.logout();
    if (prevUserId) clearUserOfflineData(prevUserId).catch(() => {});
    if (token) writeOfflineCache('session', `profile_${String(token).slice(-12)}`, null).catch(() => {});
    setUser(null);
    setSubscription(null);
    window.location.href = '/login';
  };

  const isDemoSession = Boolean(user?.isDemo || user?.accountType === 'demo');
  const canReturnFromDemo = isDemoSession && Boolean(getReturnToken());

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
