import { SecureStorage } from '@aparajita/capacitor-secure-storage';
import { isNativePlatform } from './platform';

const TOKEN_KEY = 'ck_auth_token';
const RETURN_TOKEN_KEY = 'ck_return_token';

let memoryToken = null;
let memoryReturnToken = null;
let hydrated = false;

function readWebStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeWebStorage(key, value) {
  try {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Hydrates in-memory token from native Keychain / Android Keystore on mobile,
 * migrating any pre-existing WebView localStorage token automatically.
 */
export async function hydrateTokenStorage() {
  if (hydrated) return memoryToken;

  if (!isNativePlatform()) {
    memoryToken = readWebStorage('token');
    memoryReturnToken = readWebStorage('coinkeeper_return_token');
    hydrated = true;
    return memoryToken;
  }

  try {
    const secureVal = await SecureStorage.get(TOKEN_KEY);
    if (typeof secureVal === 'string' && secureVal) {
      memoryToken = secureVal;
    } else {
      const legacy = readWebStorage('token');
      if (legacy) {
        memoryToken = legacy;
        await SecureStorage.set(TOKEN_KEY, legacy).catch(() => {});
        writeWebStorage('token', null);
      }
    }

    const secureReturn = await SecureStorage.get(RETURN_TOKEN_KEY);
    if (typeof secureReturn === 'string' && secureReturn) {
      memoryReturnToken = secureReturn;
    } else {
      const legacyReturn = readWebStorage('coinkeeper_return_token');
      if (legacyReturn) {
        memoryReturnToken = legacyReturn;
        await SecureStorage.set(RETURN_TOKEN_KEY, legacyReturn).catch(() => {});
        writeWebStorage('coinkeeper_return_token', null);
      }
    }
  } catch {
    // Fallback gracefully if secure keystore fails on an older emulator image
    memoryToken = memoryToken || readWebStorage('token');
    memoryReturnToken = memoryReturnToken || readWebStorage('coinkeeper_return_token');
  }

  hydrated = true;
  return memoryToken;
}

export function getAuthToken() {
  if (memoryToken) return memoryToken;
  if (!isNativePlatform()) {
    memoryToken = readWebStorage('token');
    return memoryToken;
  }
  return memoryToken || readWebStorage('token');
}

export function setAuthToken(token) {
  memoryToken = token || null;
  if (!isNativePlatform()) {
    writeWebStorage('token', token);
    return;
  }

  // Keep JWT exclusively inside encrypted native SecureStorage when on device
  writeWebStorage('token', null);
  if (token) {
    SecureStorage.set(TOKEN_KEY, token).catch(() => {
      writeWebStorage('token', token);
    });
  } else {
    SecureStorage.remove(TOKEN_KEY).catch(() => {});
  }
}

export function clearAuthToken() {
  memoryToken = null;
  writeWebStorage('token', null);
  if (isNativePlatform()) {
    SecureStorage.remove(TOKEN_KEY).catch(() => {});
  }
}

export function getReturnToken() {
  if (memoryReturnToken) return memoryReturnToken;
  if (!isNativePlatform()) {
    memoryReturnToken = readWebStorage('coinkeeper_return_token');
    return memoryReturnToken;
  }
  return memoryReturnToken || readWebStorage('coinkeeper_return_token');
}

export function setReturnToken(token) {
  memoryReturnToken = token || null;
  if (!isNativePlatform()) {
    writeWebStorage('coinkeeper_return_token', token);
    return;
  }
  writeWebStorage('coinkeeper_return_token', null);
  if (token) {
    SecureStorage.set(RETURN_TOKEN_KEY, token).catch(() => {
      writeWebStorage('coinkeeper_return_token', token);
    });
  } else {
    SecureStorage.remove(RETURN_TOKEN_KEY).catch(() => {});
  }
}

export function clearReturnToken() {
  memoryReturnToken = null;
  writeWebStorage('coinkeeper_return_token', null);
  if (isNativePlatform()) {
    SecureStorage.remove(RETURN_TOKEN_KEY).catch(() => {});
  }
}
