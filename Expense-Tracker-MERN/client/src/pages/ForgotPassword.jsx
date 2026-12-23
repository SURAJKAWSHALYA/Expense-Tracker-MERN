import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Mail, AlertCircle } from 'lucide-react';
import AuthInput from '../components/auth/AuthInput';
import MagneticButton from '../components/landing/MagneticButton';
import authService from '../services/authService';

export default function ForgotPassword() {
  const shouldReduceMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Email address is required');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmed)) {
      setError('Please enter a valid email address');
      return;
    }

    setError('');
    setSuccessMessage('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(trimmed);
      setSuccessMessage(
        res?.message || 'If an account matches that email address, a password reset link has been sent.'
      );
    } catch (err) {
      if (!err.response) {
        setError('Network error. Please check your internet connection and try again.');
      } else {
        setError(err.response?.data?.message || 'Unable to process your request right now.');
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
          Forgot your password?
        </h1>
        <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300">
          Enter your registered email address and we will send you a secure single-use reset link.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {successMessage && (
          <motion.div
            key="fp-success"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3 rounded-2xl border border-lime-500/35 bg-lime-50 dark:bg-lime-500/10 p-4 text-sm text-[#16A34A] dark:text-lime-300 shadow-sm"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">{successMessage}</p>
              <p className="text-xs opacity-90">
                Please check your inbox and spam folder. Reset links remain valid for 15 minutes and can be used once.
              </p>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            key="fp-error"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3 rounded-2xl border border-red-300/60 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-3.5 text-sm text-[#DC2626] dark:text-red-300"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <AuthInput
          label="Registered Email Address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError('');
          }}
          autoComplete="email"
        />

        <MagneticButton
          type="submit"
          variant="primary"
          glowHalo
          loading={loading}
          className="w-full py-3.5 text-sm font-bold"
        >
          <Mail className="h-4 w-4" />
          Send Password Reset Link
        </MagneticButton>
      </form>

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
