import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import AppleSignin from 'react-apple-signin-auth';

export default function Login() {
  const navigate = useNavigate();
  const { login, activateDemoMode, googleLogin, appleLogin } = useAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState('');

  const handleActivateDemo = async () => {
    setDemoError('');
    setDemoLoading(true);
    try {
      await activateDemoMode();
      navigate('/dashboard');
    } catch (err) {
      setDemoError(err.response?.data?.message || 'Unable to activate demo data.');
    } finally {
      setDemoLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const googleAuth = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setLoading(true);
        await googleLogin({ accessToken: tokenResponse.access_token });
        navigate('/dashboard');
      } catch (err) {
        setErrors((prev) => ({ 
          ...prev, 
          email: err.response?.data?.message || 'Google login failed.' 
        }));
      } finally {
        setLoading(false);
      }
    },
    onError: (error) => {
      console.error(error);
      setErrors((prev) => ({ ...prev, email: 'Google login failed or was cancelled.' }));
    }
  });

  const handleAppleSuccess = async (response) => {
    try {
      setLoading(true);
      await appleLogin(response.authorization.id_token, response.user);
      navigate('/dashboard');
    } catch (err) {
      setErrors((prev) => ({ 
        ...prev, 
        email: err.response?.data?.message || 'Apple login failed.' 
      }));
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validate()) {
      setLoading(true);
      try {
        await login({ email: formData.email, password: formData.password });
        navigate('/dashboard');
      } catch (err) {
        setErrors((prev) => ({ 
          ...prev, 
          email: err.response?.data?.message || 'Login failed. Please check your credentials.' 
        }));
      } finally {
        setLoading(false);
      }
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
      title="Welcome back" 
      subtitle="Enter your details to access your account."
    >
      <motion.div 
        variants={containerVariants} 
        initial="hidden" 
        animate="show" 
        className="flex flex-col gap-4"
      >
        {/* Social Logins */}
        <div className="flex flex-col sm:flex-row gap-2">
          <motion.div variants={itemVariants} className="flex-1">
            <button 
              type="button" 
              onClick={() => googleAuth()}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/50 px-4 py-2.5 text-sm font-medium text-[#171326] dark:text-slate-300 hover:bg-[#F8F7FF] dark:hover:bg-slate-800 transition-colors shadow-sm"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </button>
          </motion.div>
          <motion.div variants={itemVariants} className="flex-1">
            <AppleSignin
              authOptions={{
                clientId: import.meta.env.VITE_APPLE_CLIENT_ID || 'com.example.dummy',
                scope: 'email name',
                redirectURI: 'https://example.com',
                state: 'state',
                nonce: 'nonce',
                usePopup: true
              }}
              onSuccess={handleAppleSuccess}
              onError={(error) => console.error(error)}
              render={(props) => (
                <button 
                  {...props} 
                  type="button" 
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-slate-900/50 px-4 py-2.5 text-sm font-medium text-[#171326] dark:text-slate-300 hover:bg-[#F8F7FF] dark:hover:bg-slate-800 transition-colors shadow-sm"
                >
                  <svg className="h-5 w-5 dark:fill-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.04 2.26-.74 3.58-.8 1.58.07 2.87.69 3.78 1.83-3.27 1.95-2.73 6.43.51 7.73-.66 1.67-1.55 3.3-2.95 3.41zm-2.85-13.62c-.74.92-1.79 1.48-2.85 1.44-.2-1.25.35-2.42 1.05-3.25.75-.92 1.89-1.53 2.97-1.48.24 1.25-.43 2.37-1.17 3.29z" />
                  </svg>
                  Apple
                </button>
              )}
            />
          </motion.div>
        </div>

        <motion.div variants={itemVariants} className="flex items-center gap-4">
          <div className="flex-1 h-px bg-[#E8E5F0] dark:bg-white/10"></div>
          <span className="text-xs text-[#6B667A] font-medium">OR</span>
          <div className="flex-1 h-px bg-[#E8E5F0] dark:bg-white/10"></div>
        </motion.div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <motion.div variants={itemVariants}>
            <Input
              label="Email address"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              autoComplete="email"
            />
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col gap-2">
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="current-password"
            />
            <div className="flex items-center justify-between mt-1 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="rounded border-[#E8E5F0] dark:border-white/20 bg-white dark:bg-slate-900/50 text-[#6D4AFF] dark:text-yellow-400 focus:ring-[#6D4AFF]/20 dark:focus:ring-yellow-400/20"
                />
                <span className="text-[#6B667A] dark:text-slate-400 transition-colors">Remember me</span>
              </label>
              <a href="#" className="font-medium text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors">
                Forgot password?
              </a>
            </div>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Button 
              type="submit" 
              variant="primary" 
              className="mt-1 w-full py-2.5" 
              loading={loading}
            >
              Sign in to your account
            </Button>
          </motion.div>
        </form>

        {/* One-Click Demo Activation */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl border border-[#6D4AFF]/25 dark:border-fintech-primary/30 bg-[#F8F7FF] dark:bg-white/[0.03] p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6D4AFF] dark:text-fintech-accent">
                Instant Demo Mode
              </p>
              <p className="text-xs text-[#6B667A] dark:text-slate-400 mt-0.5">
                Explore CoinKeeper LK pre-loaded with 354 LKR transactions, budgets, goals &amp; analytics.
              </p>
            </div>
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
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">{demoError}</p>
          )}
        </motion.div>

        <motion.p variants={itemVariants} className="mt-2 text-center text-sm text-[#6B667A] dark:text-slate-400 transition-colors">
          Don't have an account?{' '}
          <Link 
            to="/register" 
            className="font-semibold text-[#6D4AFF] hover:text-[#8B5CF6] dark:text-yellow-400 dark:hover:text-yellow-300 transition-colors"
          >
            Sign up for free
          </Link>
        </motion.p>
      </motion.div>
    </AuthLayout>
  );
}