import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { isNativePlatform } from './platform';

const MAX_BYTES = 1.8 * 1024 * 1024; // Leave comfortable margin below backend 2MB cap

function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(parts[1]);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function compressImageDataUrl(dataUrl, maxDim = 960, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

/**
 * Captures or selects an avatar photo natively on Android/iOS using Capacitor Camera.
 * Automatically checks permissions and scales down high-resolution phone photos below 2 MB.
 */
export async function pickMobileAvatar(mode = 'prompt') {
  if (!isNativePlatform()) {
    throw new Error('Native camera is only available on mobile devices.');
  }

  const perms = await Camera.checkPermissions().catch(() => null);
  if (perms && (perms.camera === 'prompt' || perms.photos === 'prompt' || perms.camera === 'denied' || perms.photos === 'denied')) {
    const req = await Camera.requestPermissions({ permissions: ['camera', 'photos'] }).catch(() => null);
    if (mode === 'camera' && req?.camera === 'denied') {
      throw new Error('Camera permission was denied. Enable it in device app settings.');
    }
    if (mode === 'photos' && req?.photos === 'denied') {
      throw new Error('Photo library permission was denied. Enable it in device app settings.');
    }
  }

  const source =
    mode === 'camera'
      ? CameraSource.Camera
      : mode === 'photos'
        ? CameraSource.Photos
        : CameraSource.Prompt;

  const photo = await Camera.getPhoto({
    quality: 85,
    width: 1024,
    allowEditing: true,
    resultType: CameraResultType.Base64,
    source,
    correctOrientation: true,
  });

  if (!photo?.base64String) {
    throw new Error('No image data returned.');
  }

  const rawMime = photo.format === 'png' ? 'image/png' : 'image/jpeg';
  let dataUrl = `data:${rawMime};base64,${photo.base64String}`;
  let blob = dataUrlToBlob(dataUrl);

  if (blob.size > MAX_BYTES) {
    dataUrl = await compressImageDataUrl(dataUrl, 860, 0.8);
    blob = dataUrlToBlob(dataUrl);
  }

  const ext = blob.type === 'image/png' ? 'png' : 'jpg';
  return new File([blob], `coinkeeper-avatar-${Date.now()}.${ext}`, {
    type: blob.type || 'image/jpeg',
  });
}
