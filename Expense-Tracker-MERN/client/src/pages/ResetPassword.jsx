import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Lock } from 'lucide-react';
import AuthInput from '../components/auth/AuthInput';
import MagneticButton from '../components/landing/MagneticButton';
import authService from '../services/authService';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const token = (searchParams.get('token') || '').trim();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!password) {
      next.password = 'New password is required';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    } else if (password.length > 128) {
      next.password = 'Password must not exceed 128 characters';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your new password';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token || !validate()) return;

    setServerError('');
    setLoading(true);
    try {
      const res = await authService.resetPassword({ token, password, confirmPassword });
      setSuccessMessage(res?.message || 'Your password has been reset successfully.');
      setTimeout(() => {
        navigate('/login?reset=1', { replace: true });
      }, 2000);
    } catch (err) {
      if (!err.response) {
        setServerError('Network error. Please check your connection and try again.');
      } else {
        setServerError(
          err.response?.data?.message || 'Unable to reset password. The link may have expired.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-5"
    >
      <div className="text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#171326] dark:text-white">
          Set a new password
        </h1>
        <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300">
          Choose a strong password for your CoinKeeper LK account.
        </p>
      </div>

      {!token ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-50 dark:bg-amber-500/10 p-4 text-sm text-[#D97706] dark:text-amber-300">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Invalid or missing reset link</p>
              <p className="text-xs mt-1 opacity-90">
                Please request a new password reset link from the recovery page.
              </p>
            </div>
          </div>
          <Link to="/forgot-password" className="block">
            <MagneticButton type="button" variant="primary" className="w-full py-3">
              Request New Reset Link
            </MagneticButton>
          </Link>
        </div>
      ) : (
        <>
          {successMessage && (
            <div className="flex items-start gap-3 rounded-2xl border border-lime-500/30 bg-lime-50 dark:bg-lime-500/10 p-4 text-sm text-[#16A34A] dark:text-lime-300">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{successMessage}</p>
                <p className="text-xs mt-1 opacity-90">Redirecting you to sign in...</p>
              </div>
            </div>
          )}

          {serverError && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-300/60 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-3.5 text-sm text-[#DC2626] dark:text-red-300">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p>{serverError}</p>
                <Link
                  to="/forgot-password"
                  className="inline-block text-xs font-semibold underline hover:opacity-80"
                >
                  Request a fresh reset link
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <AuthInput
              label="New Password"
              name="password"
              type="password"
              icon={Lock}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              }}
              error={fieldErrors.password}
              autoComplete="new-password"
              disabled={Boolean(successMessage)}
            />

            <AuthInput
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              icon={Lock}
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((p) => ({ ...p, confirmPassword: '' }));
                }
              }}
              error={fieldErrors.confirmPassword}
              autoComplete="new-password"
              disabled={Boolean(successMessage)}
            />

            <MagneticButton
              type="submit"
              variant="primary"
              glowHalo
              loading={loading}
              disabled={Boolean(successMessage)}
              className="w-full py-3.5 text-sm font-bold"
            >
              <KeyRound className="h-4 w-4" />
              Reset Password
            </MagneticButton>
          </form>
        </>
      )}

      <div className="flex flex-col gap-3 pt-1 text-center text-sm">
        <Link
          to="/login"
          className="inline-flex items-center justify-center gap-1.5 font-semibold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign In
        </Link>

        <p className="text-xs text-[#9691A3] dark:text-slate-500">
          <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
          {' · '}
          <Link to="/terms" className="hover:underline">Terms &amp; Conditions</Link>
        </p>
      </div>
    </motion.div>
  );
}
