import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Monitor, Check, Coins, Sparkles, RotateCcw, ArrowLeftRight } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import { CURRENCY_OPTIONS, getCurrencySymbol } from '../utils/currency';

function Settings() {
  const navigate = useNavigate();
  const { theme, themeMode, setThemeMode } = useTheme();
  const { user, updateUser, isDemoSession, canReturnFromDemo, activateDemoMode, exitDemoMode } = useAuth();
  const selectedCurrency = (user?.currency || 'LKR').toUpperCase();
  const [savingCurrency, setSavingCurrency] = useState(false);
  const [currencyFeedback, setCurrencyFeedback] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoFeedback, setDemoFeedback] = useState('');

  const handleActivateDemo = async (reset = false) => {
    if (demoLoading) return;
    setDemoLoading(true);
    setDemoFeedback('');
    try {
      await activateDemoMode({ reset });
      setDemoFeedback(reset ? 'Demo data reset cleanly (354 LKR transactions).' : 'Demo data activated! Switching to demo workspace...');
      navigate('/dashboard');
    } catch (err) {
      setDemoFeedback(err.response?.data?.message || 'Unable to activate demo data.');
    } finally {
      setDemoLoading(false);
    }
  };

  const handleExitDemo = async () => {
    if (demoLoading) return;
    setDemoLoading(true);
    try {
      const res = await exitDemoMode();
      if (res?.returnedToAccount) {
        navigate('/dashboard');
      }
    } finally {
      setDemoLoading(false);
    }
  };

  const handleCurrencyChange = async (nextCurrency) => {
    if (nextCurrency === selectedCurrency || savingCurrency) return;
    setSavingCurrency(true);
    setCurrencyFeedback('');
    try {
      const res = await authService.updateProfile({ currency: nextCurrency });
      if (res?.user) {
        updateUser(res.user);
      }
      setCurrencyFeedback(`Display currency updated to ${nextCurrency}.`);
    } catch (err) {
      setCurrencyFeedback(err.response?.data?.message || 'Failed to update currency.');
    } finally {
      setSavingCurrency(false);
    }
  };

  return (
    <DashboardLayout rightSidebar={false} showFab={false}>
      <div className="w-full space-y-6 pb-12">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">
            Settings
          </h1>
          <p className="mt-1 text-[#6B667A] dark:text-fintech-muted">
            Configure your appearance and application preferences.
          </p>
        </div>

        <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#171326] dark:text-white">
              Color Theme
            </h2>
            <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
              Choose between CoinKeeper Light Mode, Dark Mode, or follow your system preference.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl">
            {/* Light Mode Card */}
            <button
              type="button"
              onClick={() => setThemeMode('light')}
              className={`relative flex items-start gap-4 p-5 rounded-2xl border-2 text-left transition-all ${
                themeMode === 'light'
                  ? 'border-[#6D4AFF] bg-[#F8F7FF] shadow-sm shadow-[#6D4AFF]/10'
                  : 'border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF]/50 dark:bg-white/[0.03] hover:border-[#6D4AFF]/40 dark:hover:border-white/20'
              }`}
            >
              <div className="p-3 rounded-xl bg-[#F0EBFF] text-[#6D4AFF] border border-[#E8E5F0] shadow-sm shrink-0">
                <Sun size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#171326] dark:text-white">Light Mode</p>
                <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-1">
                  Clean white &amp; soft lavender surfaces with purple, yellow, and lime accents.
                </p>
              </div>
              {themeMode === 'light' && (
                <span className="h-6 w-6 rounded-full bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
                  <Check size={14} />
                </span>
              )}
            </button>

            {/* Dark Mode Card */}
            <button
              type="button"
              onClick={() => setThemeMode('dark')}
              className={`relative flex items-start gap-4 p-5 rounded-2xl border-2 text-left transition-all ${
                themeMode === 'dark'
                  ? 'border-fintech-accent bg-fintech-primary/15 shadow-sm'
                  : 'border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF]/50 dark:bg-white/[0.03] hover:border-[#6D4AFF]/40 dark:hover:border-white/20'
              }`}
            >
              <div className="p-3 rounded-xl bg-[#0d0714] border border-white/15 text-fintech-accent shadow-sm shrink-0">
                <Moon size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#171326] dark:text-white">Dark Mode</p>
                <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-1">
                  Deep purple &amp; obsidian surfaces with violet &amp; lime highlights.
                </p>
              </div>
              {themeMode === 'dark' && (
                <span className="h-6 w-6 rounded-full bg-fintech-accent text-fintech-dark flex items-center justify-center shrink-0">
                  <Check size={14} />
                </span>
              )}
            </button>

            {/* System Mode Card */}
            <button
              type="button"
              onClick={() => setThemeMode('system')}
              className={`relative flex items-start gap-4 p-5 rounded-2xl border-2 text-left transition-all ${
                themeMode === 'system'
                  ? 'border-[#6D4AFF] dark:border-fintech-accent bg-[#F8F7FF] dark:bg-fintech-primary/15 shadow-sm'
                  : 'border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF]/50 dark:bg-white/[0.03] hover:border-[#6D4AFF]/40 dark:hover:border-white/20'
              }`}
            >
              <div className="p-3 rounded-xl bg-[#F5F6FA] dark:bg-white/10 border border-[#E8E5F0] dark:border-white/15 text-[#6D4AFF] dark:text-white shadow-sm shrink-0">
                <Monitor size={22} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#171326] dark:text-white">System Default</p>
                <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-1">
                  Matches your device OS ({theme === 'dark' ? 'currently Dark' : 'currently Light'}).
                </p>
              </div>
              {themeMode === 'system' && (
                <span className="h-6 w-6 rounded-full bg-[#6D4AFF] dark:bg-fintech-accent text-white dark:text-fintech-dark flex items-center justify-center shrink-0">
                  <Check size={14} />
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#171326] dark:text-white flex items-center gap-2">
                <Coins size={20} className="text-[#6D4AFF] dark:text-fintech-accent" />
                Currency Preference
              </h2>
              <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                Active display currency saved on your CoinKeeper LK profile.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#F0EBFF] text-[#6D4AFF] border border-[#6D4AFF]/20 dark:bg-fintech-primary/20 dark:text-fintech-accent dark:border-fintech-primary/30 self-start sm:self-auto">
              Selected: {selectedCurrency} ({getCurrencySymbol(selectedCurrency)})
            </span>
          </div>

          <div className="max-w-md space-y-2">
            <label
              htmlFor="settings-currency-select"
              className="block text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted"
            >
              Default Display Currency
            </label>
            <select
              id="settings-currency-select"
              value={selectedCurrency}
              disabled={savingCurrency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm font-medium bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/25 dark:focus:ring-fintech-accent/30 disabled:opacity-60"
            >
              {CURRENCY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="text-[#171326] bg-white">
                  {opt.label}
                </option>
              ))}
            </select>
            {currencyFeedback && (
              <p className="text-xs font-semibold text-[#16A34A] dark:text-fintech-accent">
                {currencyFeedback}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#171326] dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-[#6D4AFF] dark:text-fintech-accent" />
                Demo Data &amp; Preview Mode
              </h2>
              <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                Switch into the isolated development demo workspace (<span className="font-semibold">demo@coinkeeper.lk</span>) with 354 LKR transactions, 30 categories, 12 budgets, and 5 goals without modifying your personal records.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold self-start sm:self-auto shrink-0 ${
                isDemoSession
                  ? 'bg-amber-100 text-amber-800 border border-amber-300/80 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30'
                  : 'bg-[#F5F6FA] text-[#6B667A] border border-[#E8E5F0] dark:bg-white/5 dark:text-fintech-muted dark:border-white/10'
              }`}
            >
              {isDemoSession ? 'Demo Data Activated' : 'Not Activated'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isDemoSession ? (
              <button
                type="button"
                onClick={() => handleActivateDemo(false)}
                disabled={demoLoading}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 dark:text-fintech-dark transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-accent/20 disabled:opacity-60"
              >
                <Sparkles size={16} />
                {demoLoading ? 'Activating Demo Data...' : 'Activate Demo Data'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleActivateDemo(true)}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#F0EBFF] hover:bg-[#6D4AFF] text-[#6D4AFF] hover:text-white border border-[#6D4AFF]/20 dark:bg-white/10 dark:text-white dark:border-white/15 dark:hover:bg-white/20 transition-all disabled:opacity-60"
                >
                  <RotateCcw size={16} />
                  {demoLoading ? 'Refreshing Demo...' : 'Reset Demo Data'}
                </button>
                <button
                  type="button"
                  onClick={handleExitDemo}
                  disabled={demoLoading}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white transition-all shadow-sm disabled:opacity-60"
                >
                  <ArrowLeftRight size={16} />
                  {canReturnFromDemo ? 'Return to Personal Account' : 'Exit Demo Mode'}
                </button>
              </>
            )}
          </div>

          {demoFeedback && (
            <p className="text-xs font-semibold text-[#6D4AFF] dark:text-fintech-accent">
              {demoFeedback}
            </p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Settings;
