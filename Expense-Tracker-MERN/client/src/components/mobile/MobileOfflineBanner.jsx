import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, WifiOff, CloudUpload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  flushPendingTransactionDrafts,
  getPendingTransactionDrafts,
  subscribeNetworkStatus,
} from '../../native/offlineSync';

export default function MobileOfflineBanner() {
  const { user } = useAuth();
  const [online, setOnline] = useState(true);
  const [draftCount, setDraftCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refreshDrafts = useCallback(async () => {
    if (!user?._id) {
      setDraftCount(0);
      return;
    }
    const drafts = await getPendingTransactionDrafts(user._id);
    setDraftCount(drafts.length);
  }, [user?._id]);

  const handleSyncNow = useCallback(async () => {
    if (!user?._id || !online || syncing) return;
    setSyncing(true);
    try {
      await flushPendingTransactionDrafts(user._id);
      await refreshDrafts();
    } finally {
      setSyncing(false);
    }
  }, [user?._id, online, syncing, refreshDrafts]);

  useEffect(() => {
    const unsub = subscribeNetworkStatus(async (isConnected) => {
      setOnline(isConnected);
      if (isConnected && user?._id) {
        setSyncing(true);
        await flushPendingTransactionDrafts(user._id).catch(() => {});
        await refreshDrafts();
        setSyncing(false);
      }
    });

    refreshDrafts();

    const onDraftsUpdated = (e) => {
      if (typeof e?.detail?.count === 'number') {
        setDraftCount(e.detail.count);
      } else {
        refreshDrafts();
      }
    };

    window.addEventListener('coinkeeper:drafts-updated', onDraftsUpdated);
    return () => {
      unsub();
      window.removeEventListener('coinkeeper:drafts-updated', onDraftsUpdated);
    };
  }, [user?._id, refreshDrafts]);

  if (online && draftCount === 0) {
    return null;
  }

  return (
    <div className="mb-4 rounded-2xl border border-amber-400/35 bg-amber-50/90 dark:bg-amber-500/10 px-4 py-3 text-xs font-medium text-[#D97706] dark:text-amber-300 flex flex-wrap items-center justify-between gap-2 shadow-sm">
      <div className="flex items-center gap-2 min-w-0">
        {!online ? (
          <WifiOff size={15} className="shrink-0" />
        ) : (
          <CloudUpload size={15} className="shrink-0" />
        )}
        <span className="truncate">
          {!online
            ? `Offline Mode — Showing cached records${draftCount > 0 ? ` · ${draftCount} draft(s) queued` : ''}`
            : `Back online · ${draftCount} pending transaction draft(s) ready to sync`}
        </span>
      </div>

      {online && draftCount > 0 && (
        <button
          type="button"
          onClick={handleSyncNow}
          disabled={syncing}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 text-white px-3 py-1.5 text-[11px] font-bold hover:bg-amber-600 transition disabled:opacity-60"
        >
          <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>
      )}
    </div>
  );
}
