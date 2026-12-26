import { App as CapApp } from '@capacitor/app';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { isNativePlatform, isAndroid } from './platform';

let runtimeInitialized = false;
let splashHidden = false;

export async function hideNativeSplash() {
  if (splashHidden || !isNativePlatform()) return;
  splashHidden = true;
  try {
    await SplashScreen.hide({ fadeOutDuration: 260 });
  } catch {
    // Ignore splash hide errors on unsupported environments
  }
}

export async function syncNativeStatusBar(theme = 'dark') {
  if (!isNativePlatform()) return;
  const isDark = theme === 'dark';
  try {
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    if (isAndroid()) {
      await StatusBar.setOverlaysWebView({ overlay: false });
      await StatusBar.setBackgroundColor({ color: isDark ? '#0d0714' : '#F5F6FA' });
    }
  } catch {
    // Ignore status bar exceptions cleanly
  }
}

function parseDeepLinkPath(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol === 'coinkeeper:') {
      const joined = `/${url.host || ''}${url.pathname || ''}`.replace(/\/+/g, '/');
      return `${joined === '/' ? '/dashboard' : joined}${url.search || ''}`;
    }
    if (
      url.hostname === 'coinkeeper.app' ||
      url.hostname === 'www.coinkeeper.app' ||
      url.hostname === 'lk.coinkeeper.app'
    ) {
      return `${url.pathname || '/'}${url.search || ''}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function initMobileRuntime({ onNavigate, onHardwareBack }) {
  if (runtimeInitialized) return () => {};
  runtimeInitialized = true;

  // Fail-safe timer so splash never stays stuck
  const safetyTimer = setTimeout(() => {
    hideNativeSplash();
  }, 2400);

  if (!isNativePlatform()) {
    return () => clearTimeout(safetyTimer);
  }

  let appUrlListener = null;
  let backListener = null;
  let kbShowListener = null;
  let kbHideListener = null;

  try {
    Keyboard.setAccessoryBarVisible({ isVisible: true }).catch(() => {});
    kbShowListener = Keyboard.addListener('keyboardWillShow', () => {
      document.body.classList.add('keyboard-open');
    });
    kbHideListener = Keyboard.addListener('keyboardWillHide', () => {
      document.body.classList.remove('keyboard-open');
    });
  } catch {
    // Ignore unsupported keyboard hooks
  }

  try {
    appUrlListener = CapApp.addListener('appUrlOpen', (event) => {
      const targetPath = parseDeepLinkPath(event?.url);
      if (targetPath && onNavigate) {
        onNavigate(targetPath);
      }
    });

    CapApp.getLaunchUrl()
      .then((launch) => {
        const targetPath = parseDeepLinkPath(launch?.url);
        if (targetPath && onNavigate) {
          onNavigate(targetPath);
        }
      })
      .catch(() => {});

    if (isAndroid()) {
      backListener = CapApp.addListener('backButton', ({ canGoBack }) => {
        if (onHardwareBack) {
          onHardwareBack(canGoBack, () => CapApp.exitApp());
        } else if (canGoBack) {
          window.history.back();
        } else {
          CapApp.exitApp();
        }
      });
    }
  } catch {
    // Ignore native listener registration errors cleanly
  }

  return () => {
    clearTimeout(safetyTimer);
    appUrlListener?.then?.((l) => l.remove()).catch(() => {});
    backListener?.then?.((l) => l.remove()).catch(() => {});
    kbShowListener?.then?.((l) => l.remove()).catch(() => {});
    kbHideListener?.then?.((l) => l.remove()).catch(() => {});
  };
}
