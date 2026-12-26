import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Camera,
  CheckCircle2,
  Coins,
  Edit3,
  FolderOpen,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User as UserIcon,
  X
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import UserAvatar from '../components/ui/UserAvatar';
import MotionIllustration from '../components/ui/MotionIllustration';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import { validateAvatarFile } from '../utils/avatar';
import { CURRENCY_OPTIONS } from '../utils/currency';
import { isNativePlatform } from '../native/platform';
import { pickMobileAvatar } from '../native/media';

const PROVIDER_LABELS = {
  local: 'Local (Email & Password)',
  google: 'Google OAuth',
  apple: 'Apple Sign-In'
};

function formatMemberDate(dateString) {
  if (!dateString) return 'N/A';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return 'N/A';
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function getPasswordStrength(password) {
  if (!password) return null;
  if (password.length < 6) {
    return { text: 'Weak (min 6 characters)', color: 'text-red-500 dark:text-red-400' };
  }
  if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
    return { text: 'Strong', color: 'text-emerald-600 dark:text-emerald-400' };
  }
  return { text: 'Good', color: 'text-amber-600 dark:text-amber-400' };
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(user || null);
  const [pageLoading, setPageLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Edit profile state
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    location: '',
    currency: 'LKR',
    bio: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileAlert, setProfileAlert] = useState(null); // { type: 'success' | 'error', text: string }

  // Avatar preview & upload state
  const [pendingAvatarFile, setPendingAvatarFile] = useState(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState('');
  const [pendingRemoveAvatar, setPendingRemoveAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // Security / change password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordAlert, setPasswordAlert] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const syncFormFromUser = (u) => {
    setFormData({
      fullName: u?.fullName || u?.name || '',
      phone: u?.phone || '',
      location: u?.location || '',
      currency: u?.currency || 'LKR',
      bio: u?.bio || ''
    });
  };

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      setPageLoading(true);
      setLoadError('');
      try {
        const res = await authService.getProfile();
        if (active && res?.user) {
          setProfile(res.user);
          syncFormFromUser(res.user);
          updateUser(res.user);
        }
      } catch (err) {
        if (active) {
          setLoadError(err.response?.data?.message || 'Unable to load profile data.');
          if (user) {
            setProfile(user);
            syncFormFromUser(user);
          }
        }
      } finally {
        if (active) setPageLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [updateUser]);

  // Cleanup object URLs on change/unmount
  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
    };
  }, [avatarPreviewUrl]);

  const clearPendingAvatar = () => {
    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl);
    }
    setPendingAvatarFile(null);
    setAvatarPreviewUrl('');
    setPendingRemoveAvatar(false);
    setAvatarError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartEdit = () => {
    syncFormFromUser(profile);
    clearPendingAvatar();
    setFormErrors({});
    setProfileAlert(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    syncFormFromUser(profile);
    clearPendingAvatar();
    setFormErrors({});
    setIsEditing(false);
  };

  const handleSelectAvatarFile = (file) => {
    setAvatarError('');
    setProfileAlert(null);
    if (!file) return;

    const validation = validateAvatarFile(file);
    if (!validation.valid) {
      setAvatarError(validation.error);
      return;
    }

    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl);
    }
    const preview = URL.createObjectURL(file);
    setPendingAvatarFile(file);
    setAvatarPreviewUrl(preview);
    setPendingRemoveAvatar(false);

    if (!isEditing) {
      setIsEditing(true);
    }
  };

  const handleNativePickAvatar = async (source) => {
    setAvatarError('');
    setProfileAlert(null);
    try {
      const file = await pickMobileAvatar(source);
      handleSelectAvatarFile(file);
    } catch (err) {
      const msg = String(err?.message || '');
      if (!msg.toLowerCase().includes('cancel')) {
        setAvatarError(msg || 'Unable to access camera or photo library.');
      }
    }
  };

  const handleMarkRemoveAvatar = () => {
    setAvatarError('');
    if (avatarPreviewUrl) {
      URL.revokeObjectURL(avatarPreviewUrl);
      setAvatarPreviewUrl('');
    }
    setPendingAvatarFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (profile?.profilePicture) {
      setPendingRemoveAvatar(true);
      if (!isEditing) setIsEditing(true);
    } else {
      setPendingRemoveAvatar(false);
    }
  };

  const validateProfileForm = () => {
    const errs = {};
    const trimmedName = formData.fullName.trim();
    if (!trimmedName) {
      errs.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 80) {
      errs.fullName = 'Full name must be between 2 and 80 characters.';
    }

    const trimmedPhone = formData.phone.trim();
    if (trimmedPhone && (trimmedPhone.length > 25 || !/^[+\d\s().-]+$/.test(trimmedPhone))) {
      errs.phone = 'Please enter a valid phone number.';
    }

    if (formData.location.trim().length > 80) {
      errs.location = 'Location must not exceed 80 characters.';
    }

    if (formData.bio.trim().length > 200) {
      errs.bio = 'Bio must not exceed 200 characters.';
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileAlert(null);

    if (!validateProfileForm()) return;

    setSavingProfile(true);
    try {
      let latestUser = profile;

      // 1. Update text profile fields if modified
      const profilePayload = {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        currency: formData.currency,
        bio: formData.bio.trim()
      };
      const profileRes = await authService.updateProfile(profilePayload);
      if (profileRes?.user) {
        latestUser = profileRes.user;
      }

      // 2. Commit pending avatar upload or removal
      if (pendingAvatarFile) {
        const avatarRes = await authService.uploadProfilePicture(pendingAvatarFile);
        if (avatarRes?.user) {
          latestUser = avatarRes.user;
        }
      } else if (pendingRemoveAvatar) {
        const removeRes = await authService.removeProfilePicture();
        if (removeRes?.user) {
          latestUser = removeRes.user;
        }
      }

      setProfile(latestUser);
      syncFormFromUser(latestUser);
      updateUser(latestUser);
      clearPendingAvatar();
      setIsEditing(false);
      setProfileAlert({
        type: 'success',
        text: 'Your profile changes have been saved.'
      });
    } catch (err) {
      setProfileAlert({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save profile changes.'
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const validatePasswordForm = () => {
    const errs = {};
    if (!passwordForm.currentPassword) {
      errs.currentPassword = 'Current password is required.';
    }
    if (!passwordForm.newPassword) {
      errs.newPassword = 'New password is required.';
    } else if (passwordForm.newPassword.length < 6) {
      errs.newPassword = 'New password must be at least 6 characters.';
    } else if (passwordForm.newPassword === passwordForm.currentPassword) {
      errs.newPassword = 'New password must be different from your current password.';
    }

    if (!passwordForm.confirmPassword) {
      errs.confirmPassword = 'Please confirm your new password.';
    } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setPasswordErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordChangeSubmit = async (e) => {
    e.preventDefault();
    setPasswordAlert(null);

    if (!validatePasswordForm()) return;

    setSavingPassword(true);
    try {
      const res = await authService.changePassword(passwordForm);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setPasswordErrors({});
      setPasswordAlert({
        type: 'success',
        text: res.message || 'Password updated successfully.'
      });
    } catch (err) {
      setPasswordAlert({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update password.'
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const displayedAvatarSrc = pendingRemoveAvatar
    ? ''
    : avatarPreviewUrl || profile?.profilePicture || '';

  const previewUserObj = pendingRemoveAvatar
    ? { ...profile, profilePicture: '' }
    : profile;

  const hasExistingOrPreviewAvatar = Boolean(
    avatarPreviewUrl || (!pendingRemoveAvatar && profile?.profilePicture)
  );

  const authProvider = profile?.authProvider || 'local';
  const isLocalAccount = authProvider === 'local';
  const passwordStrength = getPasswordStrength(passwordForm.newPassword);

  return (
    <DashboardLayout rightSidebar={false} showFab={false}>
      <div className="w-full space-y-6 pb-12">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">
              Profile &amp; Security
            </h1>
            <p className="mt-1 text-[#6B667A] dark:text-fintech-muted">
              Manage your personal information, profile picture, and account security.
            </p>
          </div>
          {!pageLoading && profile && !isEditing && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleStartEdit}
              className="w-full sm:w-auto"
            >
              <Edit3 size={16} />
              Edit Profile
            </Button>
          )}
        </div>

        {loadError && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-sm">
            <AlertCircle size={18} className="shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        {profileAlert && (
          <div
            className={`flex items-center gap-3 p-4 rounded-2xl border text-sm ${
              profileAlert.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                : 'bg-red-500/10 border-red-500/25 text-red-600 dark:text-red-400'
            }`}
          >
            {profileAlert.type === 'success' ? (
              <CheckCircle2 size={18} className="shrink-0" />
            ) : (
              <AlertCircle size={18} className="shrink-0" />
            )}
            <span>{profileAlert.text}</span>
          </div>
        )}

        {pageLoading && !profile ? (
          <div className="space-y-6">
            <div className="h-44 rounded-[24px] bg-white dark:bg-fintech-card/80 animate-pulse border border-[#E8E5F0] dark:border-white/5" />
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <div className="h-96 rounded-[24px] bg-white dark:bg-fintech-card/80 animate-pulse border border-[#E8E5F0] dark:border-white/5" />
              <div className="h-96 rounded-[24px] bg-white dark:bg-fintech-card/80 animate-pulse border border-[#E8E5F0] dark:border-white/5" />
              <div className="h-96 rounded-[24px] bg-white dark:bg-fintech-card/80 animate-pulse border border-[#E8E5F0] dark:border-white/5" />
            </div>
          </div>
        ) : (
          <>
            {/* Top Profile Summary Hero Card */}
            <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                {/* Avatar Display with Quick Camera Trigger */}
                <div className="relative group shrink-0">
                  <UserAvatar
                    user={previewUserObj}
                    src={displayedAvatarSrc}
                    size="xl"
                    className="ring-4 ring-[#F0EBFF] dark:ring-white/10 shadow-lg"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload profile picture"
                    className="absolute -bottom-1 -right-1 h-9 w-9 rounded-full bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-accent dark:hover:bg-lime-300 text-white dark:text-fintech-dark flex items-center justify-center shadow-lg border-2 border-white dark:border-fintech-card transition-transform hover:scale-105"
                  >
                    <Camera size={16} />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleSelectAvatarFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </div>

                {/* User Summary Info */}
                <div className="flex-1 text-center md:text-left min-w-0">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                    <h2 className="text-2xl font-bold text-[#171326] dark:text-white truncate">
                      {profile?.fullName || profile?.name || 'User'}
                    </h2>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        profile?.isVerified
                          ? 'bg-[#F0FDF4] text-[#16A34A] dark:bg-emerald-500/15 dark:text-emerald-400 border border-[#16A34A]/20 dark:border-emerald-500/20'
                          : 'bg-[#FEF9C3] text-[#D97706] dark:bg-amber-500/15 dark:text-amber-400 border border-[#D97706]/20 dark:border-amber-500/20'
                      }`}
                    >
                      <ShieldCheck size={13} />
                      {profile?.isVerified ? 'Verified Account' : 'Pending Verification'}
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-indigo-200 border border-[#6D4AFF]/20 dark:border-fintech-primary/30 capitalize">
                      {authProvider} Sign-In
                    </span>

                    {(profile?.isDemo || profile?.accountType === 'demo') && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300/80 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
                        DEMO Account
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300 flex items-center justify-center md:justify-start gap-2 break-all">
                    <Mail size={14} className="text-[#9691A3] shrink-0" />
                    {profile?.email || 'No email available'}
                  </p>

                  {profile?.bio && (
                    <p className="mt-3 text-sm text-[#6B667A] dark:text-slate-300 max-w-2xl">
                      {profile.bio}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-[#6B667A] dark:text-fintech-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} />
                      Member since {formatMemberDate(profile?.createdAt)}
                    </span>
                    {profile?.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={14} />
                        {profile.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Coins size={14} />
                      Currency: {profile?.currency || 'LKR'}
                    </span>
                  </div>

                  {/* Quick Avatar Controls & Unsaved Preview Indicator */}
                  {(avatarPreviewUrl || pendingRemoveAvatar) && (
                    <p className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FEF9C3] text-[#D97706] dark:bg-amber-500/15 dark:text-amber-300 text-xs font-semibold">
                      {avatarPreviewUrl
                        ? 'Preview ready — click "Save Changes" below to apply your new picture.'
                        : 'Profile picture marked for removal — click "Save Changes" to confirm.'}
                    </p>
                  )}
                </div>

                <MotionIllustration
                  src="/assets/illustrations/user-profile.png"
                  alt="User profile 3D illustration"
                  preset="welcome"
                  glow="violet"
                  lazy={false}
                  className="hidden lg:inline-flex h-28 w-28 shrink-0"
                />
              </div>
            </div>

            {/* Main Content Grid - Full Page 3 Columns on XL */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
              {/* Column 1: Edit Profile & Profile Picture Management */}
              <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-7 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-6 flex flex-col">
                <div className="flex items-center justify-between border-b border-[#E8E5F0] dark:border-white/10 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#171326] dark:text-white">
                      {isEditing ? 'Edit Profile' : 'Personal Information'}
                    </h3>
                    <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-0.5">
                      {isEditing
                        ? 'Update your details and preview your profile picture before saving.'
                        : 'Your personal details and preferences.'}
                    </p>
                  </div>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#6D4AFF] bg-[#F0EBFF] hover:bg-[#E5DCFF] dark:text-fintech-accent dark:bg-white/5 dark:hover:bg-white/10 transition-colors"
                    >
                      <Edit3 size={14} />
                      Edit
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form onSubmit={handleSaveProfile} className="space-y-5">
                    {/* Profile Picture Upload / Preview / Remove Panel */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        handleSelectAvatarFile(e.dataTransfer.files?.[0]);
                      }}
                      className={`rounded-2xl border-2 border-dashed p-4 transition-colors ${
                        dragActive
                          ? 'border-[#6D4AFF] bg-[#F0EBFF]/70 dark:border-fintech-accent dark:bg-fintech-accent/5'
                          : 'border-[#E8E5F0] dark:border-white/15 bg-[#F8F7FF] dark:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <UserAvatar
                          user={previewUserObj}
                          src={displayedAvatarSrc}
                          size="lg"
                        />
                        <div className="flex-1 text-center sm:text-left">
                          <p className="text-sm font-semibold text-[#171326] dark:text-white">
                            Profile Picture
                          </p>
                          <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-0.5">
                            JPG, PNG, or WebP up to 2 MB. Drag &amp; drop or choose a file.
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#6D4AFF] text-white hover:bg-[#5B38EB] dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 transition-colors"
                            >
                              <Upload size={13} />
                              {hasExistingOrPreviewAvatar ? 'Change Picture' : 'Upload Picture'}
                            </button>
                            {isNativePlatform() && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleNativePickAvatar('camera')}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#ECFCCB] text-[#16A34A] hover:bg-[#D9F99D] dark:bg-fintech-accent/20 dark:text-fintech-accent transition-colors"
                                >
                                  <Camera size={13} />
                                  Camera
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleNativePickAvatar('photos')}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-[#E8E5F0] text-[#171326] dark:bg-white/10 dark:border-white/15 dark:text-white transition-colors"
                                >
                                  <FolderOpen size={13} />
                                  Gallery
                                </button>
                              </>
                            )}
                            {hasExistingOrPreviewAvatar && (
                              <button
                                type="button"
                                onClick={handleMarkRemoveAvatar}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#DC2626] bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-500/10 dark:hover:bg-red-500/20 transition-colors"
                              >
                                <Trash2 size={13} />
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      {avatarError && (
                        <p className="mt-2.5 text-xs text-[#DC2626] dark:text-red-400 flex items-center gap-1.5">
                          <AlertCircle size={13} />
                          {avatarError}
                        </p>
                      )}
                    </div>

                    <Input
                      label="Full Name"
                      name="fullName"
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, fullName: e.target.value }));
                        if (formErrors.fullName) setFormErrors((prev) => ({ ...prev, fullName: '' }));
                      }}
                      placeholder="Enter your full name"
                      error={formErrors.fullName}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Phone Number"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, phone: e.target.value }));
                          if (formErrors.phone) setFormErrors((prev) => ({ ...prev, phone: '' }));
                        }}
                        placeholder="+94 77 123 4567"
                        error={formErrors.phone}
                      />

                      <Input
                        label="Location"
                        name="location"
                        value={formData.location}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, location: e.target.value }));
                          if (formErrors.location) setFormErrors((prev) => ({ ...prev, location: '' }));
                        }}
                        placeholder="Colombo, Sri Lanka"
                        error={formErrors.location}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="currency"
                        className="text-sm font-medium text-[#171326] dark:text-slate-300"
                      >
                        Preferred Currency
                      </label>
                      <select
                        id="currency"
                        name="currency"
                        value={formData.currency}
                        onChange={(e) => setFormData((prev) => ({ ...prev, currency: e.target.value }))}
                        className="w-full rounded-xl border border-[#E8E5F0] bg-white px-4 py-3 text-sm text-[#171326] outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:border-white/10 dark:bg-slate-900/50 dark:text-white dark:focus:border-yellow-400 dark:focus:ring-yellow-400/20"
                      >
                        {CURRENCY_OPTIONS.map((c) => (
                          <option key={c.value} value={c.value} className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <label
                          htmlFor="bio"
                          className="text-sm font-medium text-[#171326] dark:text-slate-300"
                        >
                          Bio
                        </label>
                        <span className="text-[11px] text-[#9691A3] dark:text-fintech-muted">
                          {formData.bio.length}/200
                        </span>
                      </div>
                      <textarea
                        id="bio"
                        name="bio"
                        rows={3}
                        maxLength={200}
                        value={formData.bio}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, bio: e.target.value }));
                          if (formErrors.bio) setFormErrors((prev) => ({ ...prev, bio: '' }));
                        }}
                        placeholder="A short note about your financial goals..."
                        className="w-full rounded-xl border border-[#E8E5F0] bg-white px-4 py-3 text-sm text-[#171326] placeholder:text-[#9691A3] outline-none focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20 dark:border-white/10 dark:bg-slate-900/50 dark:text-white dark:focus:border-yellow-400 dark:focus:ring-yellow-400/20 resize-none"
                      />
                      {formErrors.bio && (
                        <p className="text-xs text-[#DC2626] dark:text-red-400">{formErrors.bio}</p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        loading={savingProfile}
                        className="flex-1 py-2.5"
                      >
                        <Save size={16} />
                        Save Changes
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={savingProfile}
                        onClick={handleCancelEdit}
                        className="flex-1 py-2.5"
                      >
                        <X size={16} />
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted flex items-center gap-1.5">
                          <UserIcon size={12} /> Full Name
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-[#171326] dark:text-white">
                          {profile?.fullName || 'Not set'}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted flex items-center gap-1.5">
                          <Phone size={12} /> Phone
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-[#171326] dark:text-white">
                          {profile?.phone || 'Not provided'}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted flex items-center gap-1.5">
                          <MapPin size={12} /> Location
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-[#171326] dark:text-white">
                          {profile?.location || 'Not provided'}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted flex items-center gap-1.5">
                          <Coins size={12} /> Currency
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-[#171326] dark:text-white">
                          {profile?.currency || 'LKR'}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
                        Bio
                      </p>
                      <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300 leading-relaxed">
                        {profile?.bio || 'No bio added yet. Click Edit to add a short personal note.'}
                      </p>
                    </div>

                    {/* Direct Profile Picture Actions in View Mode */}
                    <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="text-center sm:text-left">
                        <p className="text-sm font-semibold text-[#171326] dark:text-white">
                          Profile Photo
                        </p>
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted">
                          JPG, PNG, or WebP up to 2 MB.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#6D4AFF] text-white hover:bg-[#5B38EB] dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 transition-colors"
                        >
                          <Camera size={14} />
                          {profile?.profilePicture ? 'Change Photo' : 'Upload Photo'}
                        </button>
                        {profile?.profilePicture && (
                          <button
                            type="button"
                            onClick={handleMarkRemoveAvatar}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#DC2626] bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-500/10 dark:hover:bg-red-500/20 transition-colors"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {avatarError && (
                      <p className="text-xs text-[#DC2626] dark:text-red-400 flex items-center gap-1.5">
                        <AlertCircle size={14} />
                        {avatarError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Column 2: Account Information */}
              <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-7 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 flex flex-col justify-between">
                <div>
                  <div className="border-b border-[#E8E5F0] dark:border-white/10 pb-4 mb-5">
                    <h3 className="text-lg font-bold text-[#171326] dark:text-white">
                      Account Information
                    </h3>
                    <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-0.5">
                      Verified identity and authentication metadata.
                    </p>
                  </div>

                  <dl className="divide-y divide-[#E8E5F0] dark:divide-white/5 text-sm">
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <dt className="text-[#6B667A] dark:text-fintech-muted font-medium">Name</dt>
                      <dd className="font-semibold text-[#171326] dark:text-white">
                        {profile?.fullName || 'N/A'}
                      </dd>
                    </div>
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <dt className="text-[#6B667A] dark:text-fintech-muted font-medium">Email</dt>
                      <dd className="font-semibold text-[#171326] dark:text-white break-all">
                        {profile?.email || 'N/A'}
                      </dd>
                    </div>
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <dt className="text-[#6B667A] dark:text-fintech-muted font-medium">
                        Account Created
                      </dt>
                      <dd className="font-semibold text-[#171326] dark:text-white">
                        {formatMemberDate(profile?.createdAt)}
                      </dd>
                    </div>
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <dt className="text-[#6B667A] dark:text-fintech-muted font-medium">
                        Login Provider
                      </dt>
                      <dd className="font-semibold text-[#171326] dark:text-white">
                        {PROVIDER_LABELS[authProvider] || authProvider}
                      </dd>
                    </div>
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <dt className="text-[#6B667A] dark:text-fintech-muted font-medium">
                        Account Type
                      </dt>
                      <dd className="font-semibold text-[#171326] dark:text-white">
                        {profile?.isDemo || profile?.accountType === 'demo' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            DEMO Account
                          </span>
                        ) : (
                          'Standard Account'
                        )}
                      </dd>
                    </div>
                    <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <dt className="text-[#6B667A] dark:text-fintech-muted font-medium">
                        Account Status
                      </dt>
                      <dd>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            profile?.isVerified
                              ? 'bg-[#F0FDF4] text-[#16A34A] dark:bg-emerald-500/15 dark:text-emerald-400'
                              : 'bg-[#FEF9C3] text-[#D97706] dark:bg-amber-500/15 dark:text-amber-400'
                          }`}
                        >
                          {profile?.isVerified ? 'Verified' : 'Unverified'}
                        </span>
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-4 flex items-center gap-3">
                  <MotionIllustration
                    src="/assets/illustrations/security-shield.png"
                    alt="Account protection shield"
                    preset="security"
                    glow="violet"
                    showGlow={false}
                    className="hidden sm:inline-flex h-14 w-14 shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D4AFF] dark:text-fintech-accent">
                      <ShieldCheck size={14} />
                      Account Protection
                    </div>
                    <p className="mt-1.5 text-xs text-[#6B667A] dark:text-slate-300 leading-relaxed">
                      Your profile data and financial records are isolated to your authenticated
                      account and protected by JWT session validation.
                    </p>
                  </div>
                </div>
              </div>

              {/* Column 3: Security & Password */}
              <div className="md:col-span-2 xl:col-span-1 bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-7 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10">
                  <div className="flex items-center justify-between gap-3 border-b border-[#E8E5F0] dark:border-white/10 pb-4 mb-5">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent shrink-0">
                        <KeyRound size={20} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#171326] dark:text-white">
                          Security &amp; Password
                        </h3>
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-0.5">
                          Keep your account credentials secure.
                        </p>
                      </div>
                    </div>
                    <MotionIllustration
                      src="/assets/illustrations/account-security.png"
                      alt="Account verification security"
                      preset="security"
                      glow="emerald"
                      showGlow={false}
                      className="hidden sm:inline-flex h-12 w-20 shrink-0"
                    />
                  </div>

                  {isLocalAccount ? (
                    <form onSubmit={handlePasswordChangeSubmit} className="space-y-4">
                      {passwordAlert && (
                        <div
                          className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm ${
                            passwordAlert.type === 'success'
                              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-400'
                              : 'bg-red-500/10 border-red-500/25 text-red-600 dark:text-red-400'
                          }`}
                        >
                          {passwordAlert.type === 'success' ? (
                            <CheckCircle2 size={16} className="shrink-0" />
                          ) : (
                            <AlertCircle size={16} className="shrink-0" />
                          )}
                          <span>{passwordAlert.text}</span>
                        </div>
                      )}

                      <Input
                        label="Current Password"
                        name="currentPassword"
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => {
                          setPasswordForm((prev) => ({
                            ...prev,
                            currentPassword: e.target.value
                          }));
                          if (passwordErrors.currentPassword) {
                            setPasswordErrors((prev) => ({ ...prev, currentPassword: '' }));
                          }
                        }}
                        placeholder="Enter current password"
                        autoComplete="current-password"
                        error={passwordErrors.currentPassword}
                      />

                      <div>
                        <Input
                          label="New Password"
                          name="newPassword"
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => {
                            setPasswordForm((prev) => ({
                              ...prev,
                              newPassword: e.target.value
                            }));
                            if (passwordErrors.newPassword) {
                              setPasswordErrors((prev) => ({ ...prev, newPassword: '' }));
                            }
                          }}
                          placeholder="At least 6 characters"
                          autoComplete="new-password"
                          error={passwordErrors.newPassword}
                        />
                        {passwordStrength && !passwordErrors.newPassword && (
                          <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                            Strength:{' '}
                            <span className={`font-semibold ${passwordStrength.color}`}>
                              {passwordStrength.text}
                            </span>
                          </p>
                        )}
                      </div>

                      <Input
                        label="Confirm New Password"
                        name="confirmPassword"
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => {
                          setPasswordForm((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value
                          }));
                          if (passwordErrors.confirmPassword) {
                            setPasswordErrors((prev) => ({ ...prev, confirmPassword: '' }));
                          }
                        }}
                        placeholder="Re-enter new password"
                        autoComplete="new-password"
                        error={passwordErrors.confirmPassword}
                      />

                      <Button
                        type="submit"
                        variant="primary"
                        loading={savingPassword}
                        className="w-full py-2.5 mt-2"
                      >
                        <Lock size={16} />
                        Update Password
                      </Button>
                    </form>
                  ) : (
                    <div className="rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/10 p-5 space-y-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#171326] dark:text-white">
                        <Lock size={16} className="text-[#6D4AFF] dark:text-fintech-accent shrink-0" />
                        Managed by {authProvider === 'google' ? 'Google' : 'Apple'}
                      </div>
                      <p className="text-xs sm:text-sm text-[#6B667A] dark:text-slate-300 leading-relaxed">
                        You signed in with{' '}
                        <span className="font-semibold capitalize">{authProvider}</span>. Password
                        changes are disabled here because your login credentials and security
                        settings are managed directly through your{' '}
                        <span className="capitalize">{authProvider}</span> account.
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
