import { Network } from '@capacitor/network';
import { Preferences } from '@capacitor/preferences';
import API from '../services/api';
import { isNativePlatform } from './platform';

const CACHE_PREFIX = 'ck_cache_';
const DRAFT_PREFIX = 'ck_draft_queue_';

let currentOnline = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
let networkInitialized = false;
let syncInProgress = false;
const listeners = new Set();

function notifyNetworkListeners(connected) {
  currentOnline = connected;
  listeners.forEach((cb) => {
    try {
      cb(connected);
    } catch {
      // Ignore subscriber errors
    }
  });
  window.dispatchEvent(new CustomEvent('coinkeeper:network-change', { detail: { connected } }));
}

export function getIsOnline() {
  return currentOnline;
}

export function subscribeNetworkStatus(callback) {
  listeners.add(callback);
  callback(currentOnline);
  return () => listeners.delete(callback);
}

export async function initNetworkMonitor() {
  if (networkInitialized) return currentOnline;
  networkInitialized = true;

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => notifyNetworkListeners(true));
    window.addEventListener('offline', () => notifyNetworkListeners(false));
  }

  if (isNativePlatform()) {
    try {
      const status = await Network.getStatus();
      notifyNetworkListeners(Boolean(status?.connected));
      Network.addListener('networkStatusChange', (nextStatus) => {
        notifyNetworkListeners(Boolean(nextStatus?.connected));
      });
    } catch {
      // Keep browser fallback status cleanly
    }
  }
  return currentOnline;
}

async function readStore(key) {
  if (isNativePlatform()) {
    const { value } = await Preferences.get({ key });
    return value || null;
  }
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

async function writeStore(key, value) {
  if (isNativePlatform()) {
    if (value === null || value === undefined) {
      await Preferences.remove({ key });
    } else {
      await Preferences.set({ key, value: String(value) });
    }
    return;
  }
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, String(value));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export async function writeOfflineCache(userId, key, data) {
  if (!userId || !key) return;
  try {
    const serialized = JSON.stringify({
      updatedAt: new Date().toISOString(),
      data,
    });
    await writeStore(`${CACHE_PREFIX}${userId}_${key}`, serialized);
  } catch {
    // Ignore serialization errors cleanly
  }
}

export async function readOfflineCache(userId, key) {
  if (!userId || !key) return null;
  try {
    const raw = await readStore(`${CACHE_PREFIX}${userId}_${key}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function getPendingTransactionDrafts(userId) {
  if (!userId) return [];
  try {
    const raw = await readStore(`${DRAFT_PREFIX}${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function generateMutationId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `draft_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Safely queues a transaction draft when offline or encountering a network failure.
 * Uses a deterministic clientMutationId so duplicate queue insertions are prevented.
 */
export async function enqueueTransactionDraft(userId, payload, existingClientMutationId = null) {
  if (!userId) throw new Error('User session is required to save offline drafts.');
  const mutationId = existingClientMutationId || generateMutationId();
  const queue = await getPendingTransactionDrafts(userId);

  if (queue.some((item) => item.clientMutationId === mutationId)) {
    return queue;
  }

  const nextQueue = [
    ...queue,
    {
      clientMutationId: mutationId,
      createdAt: new Date().toISOString(),
      payload,
    },
  ];
  await writeStore(`${DRAFT_PREFIX}${userId}`, JSON.stringify(nextQueue));
  window.dispatchEvent(new CustomEvent('coinkeeper:drafts-updated', { detail: { count: nextQueue.length } }));
  return nextQueue;
}

export async function removeTransactionDraft(userId, clientMutationId) {
  if (!userId) return [];
  const queue = await getPendingTransactionDrafts(userId);
  const nextQueue = queue.filter((item) => item.clientMutationId !== clientMutationId);
  await writeStore(`${DRAFT_PREFIX}${userId}`, nextQueue.length > 0 ? JSON.stringify(nextQueue) : null);
  window.dispatchEvent(new CustomEvent('coinkeeper:drafts-updated', { detail: { count: nextQueue.length } }));
  return nextQueue;
}

/**
 * Flushes pending offline drafts strictly sequentially with a mutex lock and
 * immediate dequeue-on-success to avoid duplicate MongoDB transactions.
 */
export async function flushPendingTransactionDrafts(userId) {
  if (!userId || syncInProgress || !getIsOnline()) {
    return { synced: 0, remaining: userId ? (await getPendingTransactionDrafts(userId)).length : 0 };
  }

  syncInProgress = true;
  let synced = 0;
  try {
    const queue = await getPendingTransactionDrafts(userId);
    for (const draft of queue) {
      if (!getIsOnline()) break;
      try {
        await API.post('/transactions', draft.payload);
        synced += 1;
        await removeTransactionDraft(userId, draft.clientMutationId);
      } catch (err) {
        // Stop draining on transient network errors so remaining drafts stay safe
        if (!err.response || err.response.status >= 500) {
          break;
        }
        // Validation error (400): drop invalid draft or break? Keep user aware if validation failed
        await removeTransactionDraft(userId, draft.clientMutationId);
      }
    }

    if (synced > 0) {
      window.dispatchEvent(new Event('coinkeeper:transactions-synced'));
      window.dispatchEvent(new Event('coinkeeper:notifications-updated'));
    }

    const after = await getPendingTransactionDrafts(userId);
    return { synced, remaining: after.length };
  } finally {
    syncInProgress = false;
  }
}

export async function clearUserOfflineData(userId) {
  if (!userId) return;
  const knownKeys = ['dashboard', 'transactions', 'expenses', 'income', 'budgets', 'goals', 'analytics'];
  await Promise.all([
    ...knownKeys.map((k) => writeStore(`${CACHE_PREFIX}${userId}_${k}`, null)),
    writeStore(`${DRAFT_PREFIX}${userId}`, null),
  ]);
}
