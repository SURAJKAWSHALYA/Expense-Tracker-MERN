const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const CUSTOM_UPLOADS_DIR = String(process.env.UPLOADS_DIR || '').trim();
const UPLOADS_ROOT = CUSTOM_UPLOADS_DIR
  ? path.resolve(CUSTOM_UPLOADS_DIR)
  : path.join(__dirname, '..', 'uploads');
const AVATARS_DIR = path.join(UPLOADS_ROOT, 'avatars');
const MAX_AVATAR_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

// Ensure avatar storage directory exists on startup
fs.mkdirSync(AVATARS_DIR, { recursive: true });

// Detect actual image format using file magic bytes to prevent spoofed extensions/MIME types
const detectImageExtension = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // WebP: "RIFF" ... "WEBP"
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_AVATAR_SIZE,
    files: 1
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Invalid file type. Only JPG, PNG, and WebP images are allowed.'));
    }
    cb(null, true);
  }
});

const handleAvatarUpload = (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'Image size must not exceed 2MB.' });
      }
      return res.status(400).json({ message: err.message || 'Invalid image upload.' });
    }
    return next();
  });
};

const saveAvatarBuffer = async (userId, buffer) => {
  const ext = detectImageExtension(buffer);
  if (!ext) {
    throw new Error('Invalid image file content. Please upload a valid JPG, PNG, or WebP image.');
  }

  const filename = `avatar-${userId}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const targetPath = path.join(AVATARS_DIR, filename);
  await fs.promises.writeFile(targetPath, buffer);

  return `/uploads/avatars/${filename}`;
};

const deleteLocalAvatar = async (profilePictureUrl) => {
  if (!profilePictureUrl || typeof profilePictureUrl !== 'string') return;
  if (!profilePictureUrl.startsWith('/uploads/avatars/')) return;

  const filename = path.basename(profilePictureUrl);
  const resolvedPath = path.resolve(AVATARS_DIR, filename);
  const resolvedBase = path.resolve(AVATARS_DIR);

  // Guard against directory traversal
  if (!resolvedPath.startsWith(resolvedBase + path.sep)) return;

  try {
    await fs.promises.unlink(resolvedPath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Failed to delete old avatar:', err.message);
    }
  }
};

module.exports = {
  UPLOADS_ROOT,
  AVATARS_DIR,
  MAX_AVATAR_SIZE,
  handleAvatarUpload,
  saveAvatarBuffer,
  deleteLocalAvatar
};
