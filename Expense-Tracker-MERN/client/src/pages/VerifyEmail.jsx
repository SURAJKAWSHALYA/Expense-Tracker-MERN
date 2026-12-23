import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { KeyRound, Mail } from 'lucide-react';
import AuthInput from '../components/auth/AuthInput';
import MagneticButton from '../components/landing/MagneticButton';
import { useAuth } from '../context/AuthContext';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const shouldReduceMotion = useReducedMotion();
  const { verifyEmail, resendCode } = useAuth();

  const initialEmail = location.state?.email || searchParams.get('email') || '';
  const [emailInput, setEmailInput] = useState(initialEmail);
  const email = emailInput.trim();

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await verifyEmail(email, code);
      setMessage(res.message);

      const intentPlan = res?.planIntent?.planId || location.state?.selectedPlan || 'free';
      const intentCycle = res?.planIntent?.billingCycle || location.state?.billingCycle || 'monthly';
      const intentMode = res?.planIntent?.paymentMode || location.state?.paymentMode || 'one_time';

      setTimeout(() => {
        navigate('/welcome', {
          replace: true,
          state: {
            planIntent: {
              planId: intentPlan,
              billingCycle: intentCycle,
              paymentMode: intentMode,
            },
            userName: res?.user?.fullName || res?.user?.name || '',
          },
        });
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }
    setResending(true);
    setError('');
    setMessage('');

    try {
      const res = await resendCode(email);
      setMessage(res.message);
    } catch (err) {
      if (!err.response) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(err.response?.data?.message || 'Failed to resend code.');
      }
    } finally {
      setResending(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.36 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="show"
      className="flex flex-col gap-4"
    >
      <motion.div variants={itemVariants} className="text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#171326] dark:text-white">
          Verify your email
        </h1>
        <p className="mt-1.5 text-sm text-[#6B667A] dark:text-slate-300">
          {email
            ? `We've sent a 6-digit verification code to ${email}`
            : 'Enter your registered email and 6-digit verification code.'}
        </p>
      </motion.div>

      {message && (
        <motion.div
          variants={itemVariants}
          className="p-3.5 text-sm text-[#16A34A] bg-[#F0FDF4] dark:bg-green-900/30 dark:text-green-400 rounded-2xl border border-[#16A34A]/20"
        >
          {message}
        </motion.div>
      )}

      {error && (
        <motion.div
          variants={itemVariants}
          className="p-3.5 text-sm text-[#DC2626] bg-[#FEF2F2] dark:bg-red-900/30 dark:text-red-400 rounded-2xl border border-[#DC2626]/20"
        >
          {error}
        </motion.div>
      )}

      {!initialEmail && (
        <motion.div variants={itemVariants}>
          <AuthInput
            label="Registered Email Address"
            name="email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            autoComplete="email"
          />
        </motion.div>
      )}

      <form onSubmit={handleVerify} className="flex flex-col gap-4 mt-1">
        <motion.div variants={itemVariants}>
          <AuthInput
            label="Verification Code"
            name="code"
            type="text"
            icon={KeyRound}
            placeholder="123456"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            disabled={!email || loading || message.includes('successfully')}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <MagneticButton
            type="submit"
            variant="primary"
            glowHalo
            loading={loading}
            disabled={!email || code.length !== 6 || message.includes('successfully')}
            className="mt-1 w-full py-3.5 text-sm font-bold"
          >
            Verify Email
          </MagneticButton>
        </motion.div>
      </form>

      <motion.p variants={itemVariants} className="mt-2 text-center text-sm text-[#6B667A] dark:text-slate-400">
        Didn&apos;t receive the code?{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending || !email || message.includes('successfully')}
          className="font-semibold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {resending ? 'Sending...' : 'Resend Code'}
        </button>
      </motion.p>

      <motion.p variants={itemVariants} className="text-center text-xs text-[#9691A3] dark:text-slate-500">
        <Link to="/login" className="font-medium hover:underline text-[#6D4AFF] dark:text-yellow-400">
          Back to Sign In
        </Link>
      </motion.p>
    </motion.div>
  );
}
