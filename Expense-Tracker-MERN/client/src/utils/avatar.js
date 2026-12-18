export const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export function resolveAvatarUrl(profilePicture) {
  if (!profilePicture || typeof profilePicture !== 'string') return '';
  const trimmed = profilePicture.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL || '';
  const origin = apiBase.replace(/\/api\/?$/, '');
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${origin}${normalizedPath}`;
}

export function validateAvatarFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an image file.' };
  }
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Please choose a JPG, PNG, or WebP image.'
    };
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 2 MB or less.'
    };
  }
  return { valid: true };
}

export function getUserInitials(user) {
  const source = user?.fullName || user?.name || user?.email || 'U';
  const parts = String(source).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
