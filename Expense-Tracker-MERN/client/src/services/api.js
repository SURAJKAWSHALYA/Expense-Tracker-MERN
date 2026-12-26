import axios from 'axios';
import { getApiBaseUrl } from '../native/platform';
import { clearAuthToken, getAuthToken } from '../native/tokenStorage';
import { readOfflineCache, writeOfflineCache } from '../native/offlineSync';

const CACHEABLE_GET_PREFIXES = [
  '/transactions',
  '/expenses',
  '/analytics',
  '/budgets',
  '/goals',
  '/categories',
  '/notifications',
  '/billing/plans',
  '/billing/subscription',
];

function getTokenScopeKey(token) {
  if (!token) return 'public';
  // Use deterministic tail slice (never the full secret JWT) for per-user cache isolation
  return `u_${String(token).slice(-12)}`;
}

function shouldCacheGetUrl(url = '') {
  return CACHEABLE_GET_PREFIXES.some((prefix) => String(url).startsWith(prefix));
}

const API = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Resolve dynamic API URL + attach JWT token cleanly
API.interceptors.request.use(
  (req) => {
    req.baseURL = getApiBaseUrl();
    const token = getAuthToken();
    if (token) {
      req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Cache synced financial GET responses, handle offline cache fallback & 401 expiry
API.interceptors.response.use(
  async (response) => {
    const method = String(response?.config?.method || 'get').toLowerCase();
    const url = String(response?.config?.url || '');
    if (method === 'get' && shouldCacheGetUrl(url) && response?.data !== undefined) {
      const scope = getTokenScopeKey(getAuthToken());
      writeOfflineCache(scope, `get_${url}`, response.data).catch(() => {});
    }
    return response;
  },
  async (error) => {
    if (error.response && error.response.status === 401) {
      const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password', '/verify'];
      const isAuthRoute = authRoutes.includes(window.location.pathname);
      const hadToken = Boolean(getAuthToken());
      if (hadToken) {
        clearAuthToken();
      }
      if (hadToken && !isAuthRoute) {
        window.location.href = '/login?expired=1';
      }
      return Promise.reject(error);
    }

    // Serve cached online data seamlessly on GET requests when device is offline
    const config = error?.config;
    const method = String(config?.method || '').toLowerCase();
    const url = String(config?.url || '');
    if (!error.response && config && method === 'get' && shouldCacheGetUrl(url)) {
      const scope = getTokenScopeKey(getAuthToken());
      const cached = await readOfflineCache(scope, `get_${url}`).catch(() => null);
      if (cached && cached.data !== undefined) {
        return {
          data: cached.data,
          status: 200,
          statusText: 'OK (Offline Cache)',
          headers: {},
          config,
          cachedOffline: true,
        };
      }
    }

    return Promise.reject(error);
  }
);

export default API;
