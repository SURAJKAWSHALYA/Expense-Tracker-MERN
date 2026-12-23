import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import AuthInput from '../components/auth/AuthInput';
import MagneticButton from '../components/landing/MagneticButton';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import AppleSignin from 'react-apple-signin-auth';
import { getPlans } from '../services/billingService';
import { BRAND } from '../config/brand';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID;

const isGoogleConfigured = Boolean(GOOGLE_CLIENT_ID && !String(GOOGLE_CLIENT_ID).includes('dummy'));
const isAppleConfigured = Boolean(APPLE_CLIENT_ID && !String(APPLE_CLIENT_ID).includes('dummy'));

function GoogleSignUpButton({ onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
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

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const { register, googleLogin, appleLogin } = useAuth();

  const initialPlanParam = searchParams.get('plan');
  const initialPlan = ['free', 'pro', 'premium'].includes(initialPlanParam) ? initialPlanParam : 'free';
  const initialCycle = searchParams.get('cycle') === 'yearly' ? 'yearly' : 'monthly';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
    privacyAccepted: false,
  });

  const [plans, setPlans] = useState([]);
  const [legalVersions, setLegalVersions] = useState({
    terms: BRAND.legalTermsVersion,
    privacy: BRAND.legalPrivacyVersion,
  });
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlan);
  const [billingCycle, setBillingCycle] = useState(initialCycle);
  const [paymentMode, setPaymentMode] = useState('one_time');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    getPlans()
      .then((res) => {
        if (active) {
          if (Array.isArray(res?.plans)) setPlans(res.plans);
          if (res?.legalVersions) setLegalVersions(res.legalVersions);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const getPasswordStrength = (password) => {
    if (!password) return null;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (password.length < 8 || score <= 1) {
      return { score: 1, text: 'Weak (use 8+ chars with letters & numbers)', color: 'text-[#DC2626] dark:text-red-400', bar: 'bg-red-500 w-1/4' };
    }
    if (score === 2) {
      return { score: 2, text: 'Fair', color: 'text-[#D97706] dark:text-amber-400', bar: 'bg-amber-500 w-2/4' };
    }
    if (score === 3) {
      return { score: 3, text: 'Good', color: 'text-[#6D4AFF] dark:text-yellow-400', bar: 'bg-[#6D4AFF] dark:bg-yellow-400 w-3/4' };
    }
    return { score: 4, text: 'Strong', color: 'text-[#16A34A] dark:text-fintech-accent', bar: 'bg-[#16A34A] dark:bg-fintech-accent w-full' };
  };

  const strength = getPasswordStrength(formData.password);
  const confirmMatchHint =
    formData.confirmPassword && !errors.confirmPassword && formData.confirmPassword === formData.password
      ? 'Passwords match'
      : undefined;

  const validateLegalConsent = () => {
    const consentErrors = {};
    if (!formData.termsAccepted) {
      consentErrors.termsAccepted = 'You must accept the Terms & Conditions.';
    }
    if (!formData.privacyAccepted) {
      consentErrors.privacyAccepted = 'You must acknowledge the Privacy Policy.';
    }
    return consentErrors;
  };

  const validate = () => {
    const newErrors = { ...validateLegalConsent() };
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName) newErrors.name = 'Full name is required';
    else if (trimmedName.length < 2) newErrors.name = 'Name must be at least 2 characters';

    if (!trimmedEmail) newErrors.email = 'Email address is required';
    else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) newErrors.email = 'Please enter a valid email address';

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/[a-zA-Z]/.test(formData.password) || !/[0-9!@#$%^&*(),.?":{}|<>_\-]/.test(formData.password)) {
      newErrors.password = 'Include letters plus a number or symbol for account security';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
    if (serverError) setServerError('');
  };

  const googleAuth = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        const data = await googleLogin({
          accessToken: tokenResponse.access_token,
          termsAccepted: formData.termsAccepted,
          privacyAccepted: formData.privacyAccepted,
          termsVersion: legalVersions.terms,
          privacyVersion: legalVersions.privacy,
          selectedPlanId,
          selectedBillingCycle: billingCycle,
          selectedPaymentMode: paymentMode,
        });
        const intentPlan = data?.user?.planIntent?.planId || selectedPlanId;
        if (data?.isNewUser) {
          navigate('/welcome', {
            replace: true,
            state: {
              planIntent: {
                planId: intentPlan || 'free',
                billingCycle,
                paymentMode,
              },
              userName: data?.user?.fullName || data?.user?.name || '',
            },
          });
        } else if (intentPlan && intentPlan !== 'free') {
          navigate(`/billing?checkout=${intentPlan}&cycle=${billingCycle}&mode=${paymentMode}`);
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        setServerError(err.response?.data?.message || 'Google sign-up failed.');
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setServerError('Google sign-up failed or was cancelled.');
    },
  });

  const handleGoogleClick = () => {
    const consentErrors = validateLegalConsent();
    if (Object.keys(consentErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...consentErrors }));
      setServerError('Please accept the Terms & Conditions and Privacy Policy before continuing with Google.');
      return;
    }
    googleAuth();
  };

  const handleAppleSuccess = async (response) => {
    const consentErrors = validateLegalConsent();
    if (Object.keys(consentErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...consentErrors }));
      return;
    }
    try {
      setLoading(true);
      await appleLogin(response.authorization.id_token, response.user);
      if (selectedPlanId !== 'free') {
        navigate(`/billing?checkout=${selectedPlanId}&cycle=${billingCycle}&mode=${paymentMode}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Apple sign-up failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        termsAccepted: formData.termsAccepted,
        privacyAccepted: formData.privacyAccepted,
        termsVersion: legalVersions.terms,
        privacyVersion: legalVersions.privacy,
        selectedPlanId,
        selectedBillingCycle: billingCycle,
        selectedPaymentMode: paymentMode,
      });

      navigate('/verify', {
        state: {
          email: res.email || formData.email.trim(),
          selectedPlan: res.selectedPlan || selectedPlanId,
          billingCycle: res.billingCycle || billingCycle,
          paymentMode: res.paymentMode || paymentMode,
        },
      });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedPlanObj = plans.find((p) => p.id === selectedPlanId);
  const hasSocial = isGoogleConfigured || isAppleConfigured;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="show"
      className="flex flex-col gap-3.5"
    >
      {/* Quick Sign In / Create Account Switcher Pill */}
      <motion.div variants={itemVariants} className="flex justify-center sm:justify-start">
        <div className="inline-flex rounded-full border border-[#E8E5F0] bg-[#F8F7FF] p-1 text-xs font-bold dark:border-white/10 dark:bg-[#0d0714]/80">
          <Link
            to="/login"
            className="rounded-full px-4 py-1.5 text-[#6B667A] transition-colors hover:text-[#171326] dark:text-slate-300 dark:hover:text-white"
          >
            Sign In
          </Link>
          <span className="rounded-full bg-[#6D4AFF] px-4 py-1.5 text-white shadow-sm dark:bg-yellow-400 dark:text-[#171326]">
            Create Account
          </span>
        </div>
      </motion.div>

      {/* Heading & Description */}
      <motion.div variants={itemVariants} className="text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#171326] dark:text-white">
          Start Your Financial Journey
        </h1>
        <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300">
          Create your account and take control of your money.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {serverError && (
          <motion.div
            key={serverError}
            role="alert"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex items-start gap-2.5 rounded-2xl border border-red-300/60 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-[#DC2626] dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Plan Selection Step */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF]/90 dark:bg-white/[0.03] p-3.5 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D4AFF] dark:text-yellow-400 flex items-center gap-1.5">
            <CreditCard size={13} /> Select Starting Plan
          </span>
          {selectedPlanId !== 'free' && (
            <div className="inline-flex rounded-full bg-white dark:bg-[#0d0714] border border-[#E8E5F0] dark:border-white/10 p-0.5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-2 py-0.5 rounded-full transition ${billingCycle === 'monthly' ? 'bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-[#171326]' : 'text-[#6B667A] dark:text-slate-300'}`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-2 py-0.5 rounded-full transition ${billingCycle === 'yearly' ? 'bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-[#171326]' : 'text-[#6B667A] dark:text-slate-300'}`}
              >
                Yearly
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(plans.length > 0
            ? plans
            : [
                { id: 'free', name: 'Free', pricing: { currency: 'LKR', monthly: 0, yearly: 0 } },
                { id: 'pro', name: 'Pro', pricing: { currency: 'LKR', monthly: 990, yearly: 9900 } },
                { id: 'premium', name: 'Premium', pricing: { currency: 'LKR', monthly: 2490, yearly: 24900 } },
              ]
          ).map((plan) => {
            const active = selectedPlanId === plan.id;
            const price = billingCycle === 'yearly' ? plan.pricing.yearly : plan.pricing.monthly;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlanId(plan.id)}
                className={`rounded-xl p-2.5 text-left border transition-all ${
                  active
                    ? 'border-[#6D4AFF] bg-white shadow-sm dark:border-yellow-400 dark:bg-white/10'
                    : 'border-[#E8E5F0]/80 bg-white/60 hover:bg-white dark:border-white/10 dark:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171326] dark:text-white">{plan.name}</span>
                  {active && <Check size={12} className="text-[#6D4AFF] dark:text-yellow-400" />}
                </div>
                <p className="text-[11px] font-extrabold text-[#6D4AFF] dark:text-yellow-400 mt-1">
                  {price === 0 ? 'LKR 0' : `${plan.pricing.currency} ${price.toLocaleString()}`}
                </p>
                <p className="text-[9px] text-[#6B667A] dark:text-slate-400">
                  {price === 0 ? 'No payment needed' : `/${billingCycle === 'yearly' ? 'year' : 'month'}`}
                </p>
              </button>
            );
          })}
        </div>

        {selectedPlanObj && (
          <p className="text-[11px] text-[#6B667A] dark:text-slate-400 leading-snug">
            {selectedPlanId === 'free'
              ? 'Path A: Verify email and enter dashboard immediately without payment.'
              : 'Path B: Verify email, then complete PayHere checkout in LKR. Paid access unlocks only after server payment verification.'}
          </p>
        )}

        {selectedPlanId !== 'free' && (
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#E8E5F0] dark:border-white/10">
            <span className="text-[#6B667A] dark:text-slate-400">PayHere mode:</span>
            <div className="flex gap-2">
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMode"
                  checked={paymentMode === 'one_time'}
                  onChange={() => setPaymentMode('one_time')}
                />
                <span className="text-[#171326] dark:text-slate-200 font-medium">One-time</span>
              </label>
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMode"
                  checked={paymentMode === 'recurring'}
                  onChange={() => setPaymentMode('recurring')}
                />
                <span className="text-[#171326] dark:text-slate-200 font-medium">Recurring</span>
              </label>
            </div>
          </div>
        )}
      </motion.div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <AuthInput
            label="Full Name"
            name="name"
            type="text"
            icon={User}
            placeholder="Kasun Perera"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            autoComplete="name"
          />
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

        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <AuthInput
              label="Password"
              name="password"
              type="password"
              icon={Lock}
              placeholder="Min 8 chars + number"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="new-password"
            />
            {strength && !errors.password && (
              <div className="mt-1.5 space-y-1">
                <div className="h-1.5 w-full rounded-full bg-[#E8E5F0] dark:bg-white/10 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${strength.bar}`} />
                </div>
                <p className="text-[11px] text-[#6B667A] dark:text-slate-400">
                  Strength: <span className={`font-semibold ${strength.color}`}>{strength.text}</span>
                </p>
              </div>
            )}
          </div>
          <AuthInput
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            icon={Lock}
            placeholder="Re-enter password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            hint={confirmMatchHint}
            autoComplete="new-password"
          />
        </motion.div>

        {/* Explicit Legal Consent Checkboxes (Never preselected) */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF]/60 dark:bg-white/[0.02] p-3.5 space-y-2"
        >
          <p className="text-[11px] font-bold text-[#171326] dark:text-white flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-[#6D4AFF] dark:text-yellow-400" />
            Legal Consent (v{legalVersions.terms})
          </p>
          <div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleChange}
                className="mt-0.5 rounded border-[#E8E5F0] dark:border-white/20 text-[#6D4AFF] dark:text-yellow-400"
              />
              <span className="text-xs text-[#6B667A] dark:text-slate-300">
                I explicitly accept the{' '}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#6D4AFF] dark:text-yellow-400 underline"
                >
                  Terms &amp; Conditions
                </Link>
                .
              </span>
            </label>
            {errors.termsAccepted && (
              <p className="text-[11px] text-[#DC2626] dark:text-red-400 mt-0.5 pl-5">{errors.termsAccepted}</p>
            )}
          </div>

          <div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="privacyAccepted"
                checked={formData.privacyAccepted}
                onChange={handleChange}
                className="mt-0.5 rounded border-[#E8E5F0] dark:border-white/20 text-[#6D4AFF] dark:text-yellow-400"
              />
              <span className="text-xs text-[#6B667A] dark:text-slate-300">
                I acknowledge and agree to the{' '}
                <Link
                  to="/privacy-policy"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#6D4AFF] dark:text-yellow-400 underline"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.privacyAccepted && (
              <p className="text-[11px] text-[#DC2626] dark:text-red-400 mt-0.5 pl-5">{errors.privacyAccepted}</p>
            )}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="pt-1">
          <MagneticButton
            type="submit"
            variant="primary"
            glowHalo
            loading={loading}
            className="w-full py-3.5 text-sm font-bold"
          >
            {selectedPlanId === 'free'
              ? 'Create Free Account'
              : `Create Account & Continue to ${selectedPlanObj?.name || selectedPlanId.toUpperCase()}`}
            <ArrowRight size={16} />
          </MagneticButton>
        </motion.div>
      </form>

      {hasSocial && (
        <>
          <motion.div variants={itemVariants} className="flex items-center gap-4">
            <div className="flex-1 h-px bg-[#E8E5F0] dark:bg-white/10" />
            <span className="text-xs text-[#6B667A] dark:text-slate-400 font-medium">OR SIGN UP WITH</span>
            <div className="flex-1 h-px bg-[#E8E5F0] dark:bg-white/10" />
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-2">
            {isGoogleConfigured && (
              <div className="flex-1">
                <GoogleSignUpButton onClick={handleGoogleClick} disabled={loading} />
              </div>
            )}

            {isAppleConfigured && (
              <div className="flex-1">
                <AppleSignin
                  authOptions={{
                    clientId: APPLE_CLIENT_ID,
                    scope: 'email name',
                    redirectURI: `${window.location.origin}/register`,
                    state: 'coinkeeper-apple-reg',
                    nonce: 'coinkeeper-nonce-reg',
                    usePopup: true,
                  }}
                  onSuccess={handleAppleSuccess}
                  onError={() => setServerError('Apple sign-up failed or was cancelled.')}
                  render={(props) => (
                    <button
                      {...props}
                      type="button"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-[#1a0f2e]/80 px-4 py-3 text-sm font-medium text-[#171326] dark:text-slate-200 hover:bg-[#F8F7FF] dark:hover:bg-white/10 transition-colors shadow-sm"
                    >
                      Apple
                    </button>
                  )}
                />
              </div>
            )}
          </motion.div>
        </>
      )}

      <motion.p variants={itemVariants} className="text-center text-sm text-[#6B667A] dark:text-slate-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors"
        >
          Sign in instead
        </Link>
      </motion.p>
    </motion.div>
  );
}
