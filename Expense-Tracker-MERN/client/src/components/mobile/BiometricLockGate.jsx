import { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Fingerprint, Lock, LogOut, ShieldCheck } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { isNativePlatform } from '../../native/platform';
import {
  authenticateWithBiometrics,
  getBiometricAvailability,
  isBiometricLockEnabled,
} from '../../native/biometric';

const RELOCK_AFTER_MS = 15000;

export default function BiometricLockGate({ children }) {
  const { user, logout } = useAuth();
  const [locked, setLocked] = useState(false);
  const [biometryLabel, setBiometryLabel] = useState('Biometrics');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const backgroundedAtRef = useRef(0);
  const initialCheckedRef = useRef(false);

  const attemptUnlock = useCallback(async () => {
    setBusy(true);
    setAuthError('');
    try {
      const res = await authenticateWithBiometrics('Unlock CoinKeeper LK');
      if (res.success) {
        setLocked(false);
      } else {
        setAuthError(res.error || 'Authentication failed. Tap below to try again.');
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!isNativePlatform() || !user) {
      setLocked(false);
      initialCheckedRef.current = false;
      return undefined;
    }

    let active = true;
    const checkInitialLock = async () => {
      if (initialCheckedRef.current) return;
      initialCheckedRef.current = true;
      const [enabled, info] = await Promise.all([
        isBiometricLockEnabled(),
        getBiometricAvailability(),
      ]);
      if (!active) return;
      if (info?.label) setBiometryLabel(info.label);
      if (enabled && info?.isAvailable) {
        setLocked(true);
        attemptUnlock();
      }
    };

    checkInitialLock();

    const stateHandle = CapApp.addListener('appStateChange', async ({ isActive }) => {
      if (!isActive) {
        backgroundedAtRef.current = Date.now();
        return;
      }
      const elapsed = Date.now() - (backgroundedAtRef.current || Date.now());
      if (elapsed >= RELOCK_AFTER_MS) {
        const [enabled, info] = await Promise.all([
          isBiometricLockEnabled(),
          getBiometricAvailability(),
        ]);
        if (active && enabled && info?.isAvailable) {
          setBiometryLabel(info.label || 'Biometrics');
          setLocked(true);
          attemptUnlock();
        }
      }
    });

    return () => {
      active = false;
      stateHandle?.then?.((l) => l.remove()).catch(() => {});
    };
  }, [user, attemptUnlock]);

  if (!locked || !user) {
    return children;
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#F5F6FA] dark:bg-fintech-dark px-6 py-10 pt-safe pb-safe">
      <div className="w-full max-w-sm rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-fintech-card p-8 text-center shadow-2xl space-y-6">
        <div className="flex justify-center">
          <BrandLogo variant="full" size="sm" surface="auto" />
        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
          <Fingerprint size={32} />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-black text-[#171326] dark:text-white flex items-center justify-center gap-2">
            <Lock size={18} className="text-[#6D4AFF] dark:text-yellow-400" />
            App Locked
          </h2>
          <p className="text-xs text-[#6B667A] dark:text-slate-300 leading-relaxed">
            Verify with {biometryLabel} or your device passcode to view your financial dashboard.
          </p>
        </div>

        {authError && (
          <p className="rounded-xl bg-[#FEF2F2] dark:bg-red-500/15 border border-[#DC2626]/25 px-3 py-2 text-xs font-medium text-[#DC2626] dark:text-red-300">
            {authError}
          </p>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={busy}
            onClick={attemptUnlock}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-accent dark:text-fintech-dark py-3.5 text-sm font-bold text-white shadow-lg transition disabled:opacity-60"
          >
            <ShieldCheck size={18} />
            {busy ? 'Verifying...' : `Unlock with ${biometryLabel}`}
          </button>

          <button
            type="button"
            onClick={logout}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[#6B667A] hover:text-[#DC2626] dark:text-slate-400 dark:hover:text-red-400 transition-colors"
          >
            <LogOut size={14} />
            Sign Out / Switch Account
          </button>
        </div>
      </div>
    </div>
  );
}
