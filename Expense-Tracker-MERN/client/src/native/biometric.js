import { BiometricAuth, BiometryType } from '@aparajita/capacitor-biometric-auth';
import { Preferences } from '@capacitor/preferences';
import { isNativePlatform } from './platform';

const BIOMETRIC_LOCK_KEY = 'ck_biometric_lock_enabled';

const BIOMETRY_NAMES = {
  [BiometryType.touchId]: 'Touch ID',
  [BiometryType.faceId]: 'Face ID',
  [BiometryType.fingerprintAuthentication]: 'Fingerprint',
  [BiometryType.faceAuthentication]: 'Face Unlock',
  [BiometryType.irisAuthentication]: 'Iris Unlock',
};

export async function getBiometricAvailability() {
  if (!isNativePlatform()) {
    return { isAvailable: false, label: 'Biometrics', strongBiometryIsAvailable: false };
  }
  try {
    const info = await BiometricAuth.checkBiometry();
    return {
      isAvailable: Boolean(info?.isAvailable),
      strongBiometryIsAvailable: Boolean(info?.strongBiometryIsAvailable),
      biometryType: info?.biometryType || BiometryType.none,
      label: BIOMETRY_NAMES[info?.biometryType] || 'Biometric Lock',
      reason: info?.reason || '',
    };
  } catch {
    return { isAvailable: false, label: 'Biometric Lock', strongBiometryIsAvailable: false };
  }
}

export async function isBiometricLockEnabled() {
  if (!isNativePlatform()) return false;
  try {
    const { value } = await Preferences.get({ key: BIOMETRIC_LOCK_KEY });
    return value === '1';
  } catch {
    return false;
  }
}

export async function setBiometricLockEnabled(enabled) {
  if (!isNativePlatform()) return false;
  try {
    if (enabled) {
      await Preferences.set({ key: BIOMETRIC_LOCK_KEY, value: '1' });
    } else {
      await Preferences.remove({ key: BIOMETRIC_LOCK_KEY });
    }
    return Boolean(enabled);
  } catch {
    return false;
  }
}

export async function authenticateWithBiometrics(reason = 'Unlock your CoinKeeper LK wallet') {
  if (!isNativePlatform()) return { success: true };
  try {
    await BiometricAuth.authenticate({
      reason,
      cancelTitle: 'Cancel',
      allowDeviceCredential: true,
      iosFallbackTitle: 'Use Device Passcode',
      androidTitle: 'CoinKeeper LK Security',
      androidSubtitle: 'Verify identity to view financial records',
    });
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err?.message || 'Biometric verification was cancelled or failed.',
    };
  }
}
