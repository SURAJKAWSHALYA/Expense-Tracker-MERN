import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyEmail, resendCode } = useAuth();
  
  const email = location.state?.email || '';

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
      
      // Navigate to dashboard after 2 seconds
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    setError('');
    setMessage('');

    try {
      const res = await resendCode(email);
      setMessage(res.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <AuthLayout 
      title="Verify your email" 
      subtitle={`We've sent a 6-digit verification code to ${email}`}
    >
      <motion.div 
        variants={containerVariants} 
        initial="hidden" 
        animate="show" 
        className="flex flex-col gap-4"
      >
        {message && (
          <motion.div variants={itemVariants} className="p-3 text-sm text-[#16A34A] bg-[#F0FDF4] dark:bg-green-900/30 dark:text-green-400 rounded-lg">
            {message}
          </motion.div>
        )}
        
        {error && (
          <motion.div variants={itemVariants} className="p-3 text-sm text-[#DC2626] bg-[#FEF2F2] dark:bg-red-900/30 dark:text-red-400 rounded-lg">
            {error}
          </motion.div>
        )}

        {!email && (
          <motion.div variants={itemVariants} className="p-3 text-sm text-[#D97706] bg-[#FEF9C3] dark:bg-amber-900/30 dark:text-amber-400 rounded-lg">
            Please register first to verify an email address.
            <Link to="/register" className="ml-2 font-semibold underline">Go to register</Link>
          </motion.div>
        )}

        <form onSubmit={handleVerify} className="flex flex-col gap-4 mt-2">
          <motion.div variants={itemVariants}>
            <Input
              label="Verification Code"
              name="code"
              type="text"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              disabled={!email || loading || message.includes('successfully')}
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <Button 
              type="submit" 
              variant="primary" 
              className="mt-2 w-full py-2.5" 
              loading={loading}
              disabled={!email || code.length !== 6 || message.includes('successfully')}
            >
              Verify Email
            </Button>
          </motion.div>
        </form>

        <motion.p variants={itemVariants} className="mt-4 text-center text-sm text-[#6B667A] dark:text-slate-400">
          Didn't receive the code?{' '}
          <button 
            type="button"
            onClick={handleResend}
            disabled={resending || !email || message.includes('successfully')}
            className="font-semibold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resending ? 'Sending...' : 'Resend Code'}
          </button>
        </motion.p>
      </motion.div>
    </AuthLayout>
  );
}
