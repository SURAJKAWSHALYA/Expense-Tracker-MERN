import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import AuthInput from '../components/auth/AuthInput';
import MagneticButton from '../components/landing/MagneticButton';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import AppleSignin from 'react-apple-signin-auth';

const REMEMBER_EMAIL_KEY = 'coinkeeper_remember_email';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID;

const isGoogleConfigured = Boolean(GOOGLE_CLIENT_ID && !String(GOOGLE_CLIENT_ID).includes('dummy'));
const isAppleConfigured = Boolean(APPLE_CLIENT_ID && !String(APPLE_CLIENT_ID).includes('dummy'));

function GoogleSignInButton({ onSuccess, onError, disabled }) {
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess,
    onError,
  });

  return (
    <button
      type="button"
      onClick={() => triggerGoogleLogin()}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-2.5 rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-[#1a0f2e]/80 px-4 py-3 text-sm font-medium text-[#171326] dark:text-slate-200 hover:bg-[#F8F7FF] dark:hover:bg-white/10 transition-colors shadow-sm disabled:opacity-60"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
      </svg>
      Continue with Google
    </button>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const { login, activateDemoMode, googleLogin, appleLogin } = useAuth();

  const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY) || '';

  const [formData, setFormData] = useState({
    email: savedEmail,
    password: '',
  });
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [authBanner, setAuthBanner] = useState(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState('');

  const sessionExpired = searchParams.get('expired') === '1';
  const passwordResetSuccess = searchParams.get('reset') === '1';
  const rawRedirect = searchParams.get('redirect') || '';
  const safeRedirect =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '';

  const resolveDestination = (subData) => {
    if (safeRedirect) return safeRedirect;
    const status = subData?.status;
    if (status === 'pending' || status === 'payment_pending' || status === 'expired') {
      return `/pricing?subscription=${encodeURIComponent(status)}`;
    }
    return '/dashboard';
  };

  const handleActivateDemo = async () => {
    setDemoError('');
    setAuthBanner(null);
    setDemoLoading(true);
    try {
      await activateDemoMode();
      navigate('/dashboard');
    } catch (err) {
      setDemoError(
        err.response?.data?.message ||
          (!err.response
            ? 'Network error while starting demo mode. Please check your server connection.'
            : 'Unable to activate demo data.')
      );
    } finally {
      setDemoLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    const trimmedEmail = formData.email.trim();
    if (!trimmedEmail) {
      newErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGoogleSuccess = async (tokenResponse) => {
    setAuthBanner(null);
    setUnverifiedEmail('');
    try {
      setLoading(true);
      const data = await googleLogin({ accessToken: tokenResponse.access_token });
      navigate(resolveDestination(data?.subscription), { replace: true });
    } catch (err) {
      setAuthBanner({
        type: 'error',
        message:
          err.response?.data?.message ||
          (!err.response ? 'Network error during Google sign-in.' : 'Google authentication failed.'),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setAuthBanner({
      type: 'error',
      message: 'Google sign-in failed or was cancelled.',
    });
  };

  const handleAppleSuccess = async (response) => {
    setAuthBanner(null);
    setUnverifiedEmail('');
    try {
      setLoading(true);
      const data = await appleLogin(response.authorization.id_token, response.user);
      navigate(resolveDestination(data?.subscription), { replace: true });
    } catch (err) {
      setAuthBanner({
        type: 'error',
        message:
          err.response?.data?.message ||
          (!err.response ? 'Network error during Apple sign-in.' : 'Apple authentication failed.'),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (authBanner) setAuthBanner(null);
    if (unverifiedEmail) setUnverifiedEmail('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthBanner(null);
    setUnverifiedEmail('');

    if (!validate()) return;

    const cleanEmail = formData.email.trim();
    setLoading(true);
    try {
      const data = await login({
        email: cleanEmail,
        password: formData.password,
        rememberMe,
      });

      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, cleanEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      navigate(resolveDestination(data?.subscription), { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const payload = err.response?.data;

      if (!err.response) {
        setAuthBanner({
          type: 'error',
          message: 'Network error. Please check your connection and try again.',
        });
      } else if (status === 403 && payload?.requiresVerification) {
        setUnverifiedEmail(payload.email || cleanEmail);
        setAuthBanner({
          type: 'warning',
          message: payload.message || 'Please verify your email address before signing in.',
        });
      } else if (status === 429) {
        setAuthBanner({
          type: 'warning',
          message: payload?.message || 'Too many login attempts. Please wait before trying again.',
        });
      } else {
        setAuthBanner({
          type: 'error',
          message: payload?.message || 'Invalid email or password. Please try again.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.065, delayChildren: 0.12 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const hasSocialProviders = isGoogleConfigured || isAppleConfigured;

  return (
    <motion.div
      variants={containerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="show"
      className="flex flex-col gap-4"
    >
      {/* Quick Sign In / Create Account Switcher Pill */}
      <motion.div variants={itemVariants} className="flex justify-center sm:justify-start">
        <div className="inline-flex rounded-full border border-[#E8E5F0] bg-[#F8F7FF] p-1 text-xs font-bold dark:border-white/10 dark:bg-[#0d0714]/80">
          <span className="rounded-full bg-[#6D4AFF] px-4 py-1.5 text-white shadow-sm dark:bg-yellow-400 dark:text-[#171326]">
            Sign In
          </span>
          <Link
            to="/register"
            className="rounded-full px-4 py-1.5 text-[#6B667A] transition-colors hover:text-[#171326] dark:text-slate-300 dark:hover:text-white"
          >
            Create Account
          </Link>
        </div>
      </motion.div>

      {/* Step 5: Staggered Heading & Description */}
      <motion.div variants={itemVariants} className="text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#171326] dark:text-white">
          Welcome Back
        </h1>
        <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300">
          Your financial journey continues here.
        </p>
      </motion.div>

      {/* Session Expired / Password Reset / Error Notifications */}
      <AnimatePresence mode="wait">
        {sessionExpired && !authBanner && (
          <motion.div
            key="session-expired"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-50 dark:bg-amber-500/10 p-3.5 text-sm text-[#D97706] dark:text-amber-300"
          >
            <Clock className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Your session expired. Please sign in again to continue.</span>
          </motion.div>
        )}

        {passwordResetSuccess && !authBanner && (
          <motion.div
            key="reset-success"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 rounded-2xl border border-lime-500/35 bg-lime-50 dark:bg-lime-500/10 p-3.5 text-sm text-[#16A34A] dark:text-lime-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>Password updated successfully. Sign in with your new password.</span>
          </motion.div>
        )}

        {authBanner && (
          <motion.div
            key={authBanner.message}
            role="alert"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className={`flex flex-col gap-2 rounded-2xl border p-3.5 text-sm ${
              authBanner.type === 'warning'
                ? 'border-amber-400/40 bg-amber-50 dark:bg-amber-500/10 text-[#D97706] dark:text-amber-300'
                : 'border-red-300/60 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-[#DC2626] dark:text-red-300'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {authBanner.type === 'warning' ? (
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{authBanner.message}</span>
            </div>

            {unverifiedEmail && (
              <div className="pl-6">
                <Link
                  to="/verify"
                  state={{ email: unverifiedEmail }}
                  className="inline-flex items-center font-semibold underline hover:opacity-80"
                >
                  Verify your email address &rarr;
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Configured OAuth Social Logins */}
      {hasSocialProviders && (
        <>
          <div className="flex flex-col sm:flex-row gap-2">
            {isGoogleConfigured && (
              <motion.div variants={itemVariants} className="flex-1">
                <GoogleSignInButton
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  disabled={loading || demoLoading}
                />
              </motion.div>
            )}

            {isAppleConfigured && (
              <motion.div variants={itemVariants} className="flex-1">
                <AppleSignin
                  authOptions={{
                    clientId: APPLE_CLIENT_ID,
                    scope: 'email name',
                    redirectURI: window.location.origin + '/login',
                    state: 'coinkeeper-apple',
                    nonce: 'coinkeeper-nonce',
                    usePopup: true,
                  }}
                  onSuccess={handleAppleSuccess}
                  onError={() =>
                    setAuthBanner({ type: 'error', message: 'Apple sign-in failed or was cancelled.' })
                  }
                  render={(props) => (
                    <button
                      {...props}
                      type="button"
                      disabled={loading || demoLoading}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-[#1a0f2e]/80 px-4 py-3 text-sm font-medium text-[#171326] dark:text-slate-200 hover:bg-[#F8F7FF] dark:hover:bg-white/10 transition-colors shadow-sm disabled:opacity-60"
                    >
                      <svg className="h-5 w-5 dark:fill-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.04 2.26-.74 3.58-.8 1.58.07 2.87.69 3.78 1.83-3.27 1.95-2.73 6.43.51 7.73-.66 1.67-1.55 3.3-2.95 3.41zm-2.85-13.62c-.74.92-1.79 1.48-2.85 1.44-.2-1.25.35-2.42 1.05-3.25.75-.92 1.89-1.53 2.97-1.48.24 1.25-.43 2.37-1.17 3.29z" />
                      </svg>
                      Apple
                    </button>
                  )}
                />
              </motion.div>
            )}
          </div>

          <motion.div variants={itemVariants} className="flex items-center gap-4">
            <div className="flex-1 h-px bg-[#E8E5F0] dark:bg-white/10" />
            <span className="text-xs text-[#6B667A] dark:text-slate-400 font-medium">OR</span>
            <div className="flex-1 h-px bg-[#E8E5F0] dark:bg-white/10" />
          </motion.div>
        </>
      )}

      {/* Email & Password Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <motion.div variants={itemVariants}>
          <AuthInput
            label="Email Address"
            name="email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
          />
        </motion.div>

        <motion.div variants={itemVariants} className="flex flex-col gap-2">
          <AuthInput
            label="Password"
            name="password"
            type="password"
            icon={Lock}
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="current-password"
          />
          <div className="flex items-center justify-between mt-1 text-sm">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#E8E5F0] dark:border-white/20 bg-white dark:bg-[#0d0714] text-[#6D4AFF] dark:text-yellow-400 focus:ring-[#6D4AFF]/20 dark:focus:ring-yellow-400/20"
              />
              <span className="text-[#6B667A] dark:text-slate-400 transition-colors">
                Remember me
              </span>
            </label>
            <Link
              to="/forgot-password"
              className="font-semibold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        </motion.div>

        {/* Step 6: Glowing Primary CTA Button */}
        <motion.div variants={itemVariants} className="pt-1">
          <MagneticButton
            type="submit"
            variant="primary"
            glowHalo
            loading={loading}
            disabled={demoLoading}
            className="w-full py-3.5 text-sm font-bold"
          >
            Sign in to your account
            <ArrowRight size={16} />
          </MagneticButton>
        </motion.div>
      </form>

      {/* One-Click Demo Activation */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-[#E8E5F0] dark:border-fintech-primary/30 bg-[#F8F7FF]/90 dark:bg-white/[0.03] p-4 space-y-2.5"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#6D4AFF] dark:text-fintech-accent">
            Instant Demo Mode
          </p>
          <p className="text-xs text-[#6B667A] dark:text-slate-400 mt-0.5">
            Explore CoinKeeper LK pre-loaded with 354 LKR transactions, budgets, goals &amp; analytics.
          </p>
        </div>
        <button
          type="button"
          onClick={handleActivateDemo}
          disabled={demoLoading || loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 dark:text-fintech-dark transition-all shadow-md shadow-[#6D4AFF]/20 dark:shadow-fintech-accent/20 disabled:opacity-60"
        >
          <Sparkles size={16} />
          {demoLoading ? 'Activating Demo Data...' : 'Activate Demo Data (LKR)'}
        </button>
        {demoError && (
          <p className="text-xs text-[#DC2626] dark:text-red-400 font-medium">{demoError}</p>
        )}
      </motion.div>

      <motion.div variants={itemVariants} className="mt-1 space-y-2 text-center">
        <p className="text-sm text-[#6B667A] dark:text-slate-400 transition-colors">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors"
          >
            Sign up for free
          </Link>
        </p>
        <p className="text-xs text-[#9691A3] dark:text-slate-500">
          By signing in, you agree to our{' '}
          <Link to="/terms" className="font-medium hover:underline text-[#6B667A] dark:text-slate-400">
            Terms &amp; Conditions
          </Link>
          {' and '}
          <Link to="/privacy-policy" className="font-medium hover:underline text-[#6B667A] dark:text-slate-400">
            Privacy Policy
          </Link>
          .
        </p>
      </motion.div>
    </motion.div>
  );
}
