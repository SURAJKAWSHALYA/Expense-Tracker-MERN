import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const API_OVERRIDE_KEY = 'ck_api_base_url';
let cachedApiOverride = '';

export function isNativePlatform() {
  return Capacitor.isNativePlatform();
}

export function getNativePlatform() {
  return Capacitor.getPlatform(); // 'android' | 'ios' | 'web'
}

export function isAndroid() {
  return Capacitor.getPlatform() === 'android';
}

export function isIos() {
  return Capacitor.getPlatform() === 'ios';
}

export async function hydrateApiBaseUrl() {
  if (!isNativePlatform()) return getApiBaseUrl();
  try {
    const { value } = await Preferences.get({ key: API_OVERRIDE_KEY });
    if (value && typeof value === 'string') {
      cachedApiOverride = value.trim().replace(/\/+$/, '');
    }
  } catch {
    // Ignore preferences read errors gracefully
  }
  return getApiBaseUrl();
}

export async function setApiBaseUrlOverride(rawUrl) {
  const cleaned = String(rawUrl || '').trim().replace(/\/+$/, '');
  cachedApiOverride = cleaned;
  try {
    if (cleaned) {
      await Preferences.set({ key: API_OVERRIDE_KEY, value: cleaned });
    } else {
      await Preferences.remove({ key: API_OVERRIDE_KEY });
    }
  } catch {
    // Ignore storage failures
  }
  return getApiBaseUrl();
}

export function getApiBaseUrlOverride() {
  return cachedApiOverride;
}

export function getApiBaseUrl() {
  if (cachedApiOverride) return cachedApiOverride;
  const envUrl = String(import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;
  return 'http://localhost:5000/api';
}

export function getApiOrigin() {
  return getApiBaseUrl().replace(/\/api\/?$/, '');
}
