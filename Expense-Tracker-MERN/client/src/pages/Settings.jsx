import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Monitor,
  Check,
  Coins,
  Globe,
  Bell,
  Shield,
  Lock,
  Database,
  Download,
  FileSpreadsheet,
  FileJson,
  Trash2,
  LogOut,
  Sparkles,
  RotateCcw,
  ArrowLeftRight,
  Laptop,
  Save,
  AlertTriangle,
  Fingerprint,
  Smartphone,
  RefreshCw,
} from 'lucide-react';
import {
  getApiBaseUrl,
  getApiBaseUrlOverride,
  isNativePlatform,
  setApiBaseUrlOverride,
} from '../native/platform';
import {
  authenticateWithBiometrics,
  getBiometricAvailability,
  isBiometricLockEnabled,
  setBiometricLockEnabled,
} from '../native/biometric';
import { requestMobileNotificationPermissions } from '../native/notifications';
import { flushPendingTransactionDrafts, getPendingTransactionDrafts } from '../native/offlineSync';
import DashboardLayout from '../layouts/DashboardLayout';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import {
  CURRENCY_OPTIONS,
  formatCurrency,
  formatRegionalDate,
  formatRegionalTime,
  getCurrencySymbol,
} from '../utils/currency';

const DEFAULT_REGIONAL = {
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12h',
  language: 'en',
  numberFormat: 'standard',
};

const DEFAULT_NOTIFICATIONS = {
  budgetAlerts: true,
  expenseNotifications: true,
  incomeNotifications: true,
  goalNotifications: true,
  accountNotifications: true,
};

const SECTION_TABS = [
  { id: 'all', label: 'All Sections' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'regional', label: 'Currency & Regional' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'security', label: 'Privacy & Security' },
  { id: 'data', label: 'Data Management' },
];

function csvEscape(val) {
  const str = String(val ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function Settings() {
  const navigate = useNavigate();
  const { theme, themeMode, setThemeMode } = useTheme();
  const {
    user,
    updateUser,
    logout,
    isDemoSession,
    canReturnFromDemo,
    activateDemoMode,
    exitDemoMode,
  } = useAuth();

  const [activeTab, setActiveTab] = useState('all');
  const [selectedCurrency, setSelectedCurrency] = useState((user?.currency || 'LKR').toUpperCase());
  const [regional, setRegional] = useState({
    ...DEFAULT_REGIONAL,
    ...(user?.settings?.regional || {}),
  });
  const [notifPrefs, setNotifPrefs] = useState({
    ...DEFAULT_NOTIFICATIONS,
    ...(user?.settings?.notifications || {}),
  });

  const [savingAll, setSavingAll] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState(null);

  // Password form state
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwFeedback, setPwFeedback] = useState(null);

  // Data management & Danger modals
  const [exportBusy, setExportBusy] = useState('');
  const [dataFeedback, setDataFeedback] = useState(null);
  const [dangerModal, setDangerModal] = useState(null); // 'data' | 'account' | null
  const [confirmText, setConfirmText] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [dangerBusy, setDangerBusy] = useState(false);
  const [dangerError, setDangerError] = useState('');

  // Demo mode state
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoFeedback, setDemoFeedback] = useState('');

  // Mobile Capacitor controls state
  const isNative = isNativePlatform();
  const [bioAvailable, setBioAvailable] = useState(false);
  const [bioLabel, setBioLabel] = useState('Biometric Lock');
  const [bioEnabled, setBioEnabled] = useState(false);
  const [mobileApiUrl, setMobileApiUrl] = useState(() => getApiBaseUrlOverride() || getApiBaseUrl());
  const [mobileDraftsCount, setMobileDraftsCount] = useState(0);
  const [mobileStatusMsg, setMobileStatusMsg] = useState('');

  useEffect(() => {
    if (!isNative) return;
    getBiometricAvailability().then((info) => {
      setBioAvailable(Boolean(info?.isAvailable));
      if (info?.label) setBioLabel(info.label);
    });
    isBiometricLockEnabled().then(setBioEnabled);
    if (user?._id) {
      getPendingTransactionDrafts(user._id).then((q) => setMobileDraftsCount(q.length));
    }
  }, [isNative, user?._id]);

  const handleToggleBiometric = async () => {
    setMobileStatusMsg('');
    const next = !bioEnabled;
    if (next) {
      const check = await authenticateWithBiometrics(`Confirm ${bioLabel} to enable App Lock`);
      if (!check.success) {
        setMobileStatusMsg(check.error || 'Biometric verification failed.');
        return;
      }
    }
    await setBiometricLockEnabled(next);
    setBioEnabled(next);
    setMobileStatusMsg(next ? `${bioLabel} app lock enabled.` : 'Biometric app lock disabled.');
  };

  const handleSaveMobileApiUrl = async () => {
    await setApiBaseUrlOverride(mobileApiUrl);
    setMobileStatusMsg(`API Server URL updated to ${getApiBaseUrl()}.`);
  };

  const handleResetMobileApiUrl = async () => {
    await setApiBaseUrlOverride('');
    const resetVal = getApiBaseUrl();
    setMobileApiUrl(resetVal);
    setMobileStatusMsg(`API Server URL reset to default (${resetVal}).`);
  };

  const handleSyncOfflineDrafts = async () => {
    if (!user?._id) return;
    const res = await flushPendingTransactionDrafts(user._id);
    setMobileDraftsCount(res.remaining || 0);
    setMobileStatusMsg(`Synced ${res.synced || 0} draft(s). Remaining queued: ${res.remaining || 0}.`);
  };

  useEffect(() => {
    let mounted = true;
    authService
      .getSettings()
      .then((res) => {
        if (!mounted || !res) return;
        if (res.currency) setSelectedCurrency(res.currency.toUpperCase());
        if (res.settings?.regional) setRegional({ ...DEFAULT_REGIONAL, ...res.settings.regional });
        if (res.settings?.notifications) {
          setNotifPrefs({ ...DEFAULT_NOTIFICATIONS, ...res.settings.notifications });
        }
        if (res.settings?.theme && ['light', 'dark', 'system'].includes(res.settings.theme)) {
          setThemeMode(res.settings.theme);
        }
      })
      .catch(() => {
        // Fall back to user context values gracefully
      });
    return () => {
      mounted = false;
    };
  }, [user?._id]);

  const showSection = (id) => activeTab === 'all' || activeTab === id;

  const persistSettings = async (overridePayload = {}, successMsg = 'Settings saved to your account.') => {
    setSavingAll(true);
    setSettingsFeedback(null);
    try {
      const res = await authService.updateSettings({
        currency: overridePayload.currency ?? selectedCurrency,
        theme: overridePayload.theme ?? themeMode,
        regional: overridePayload.regional ?? regional,
        notifications: overridePayload.notifications ?? notifPrefs,
      });
      if (res?.user) {
        updateUser(res.user);
      }
      setSettingsFeedback({ type: 'success', text: successMsg });
    } catch (err) {
      setSettingsFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save settings.',
      });
    } finally {
      setSavingAll(false);
    }
  };

  const handleThemeSelect = (nextMode) => {
    setThemeMode(nextMode);
    persistSettings({ theme: nextMode }, `Appearance set to ${nextMode} mode and saved.`);
  };

  const handleCurrencyChange = (nextCurrency) => {
    setSelectedCurrency(nextCurrency);
    persistSettings({ currency: nextCurrency }, `Display currency saved as ${nextCurrency}.`);
  };

  const handleNotifToggle = (key) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    persistSettings({ notifications: updated }, 'Notification preferences updated.');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwFeedback(null);
    setPwBusy(true);
    try {
      const res = await authService.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwFeedback({ type: 'success', text: res.message || 'Password updated successfully.' });
    } catch (err) {
      setPwFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update password.',
      });
    } finally {
      setPwBusy(false);
    }
  };

  const handleExportTransactionsCsv = async () => {
    setExportBusy('csv');
    setDataFeedback(null);
    try {
      const data = await authService.exportPersonalData();
      const rows = [
        ['Date', 'Type', 'Title', 'Category', 'Amount', 'Currency', 'Payment Method', 'Status', 'Recurring', 'Description'].map(csvEscape).join(','),
        ...(data.transactions || []).map((tx) =>
          [
            new Date(tx.date).toISOString().slice(0, 10),
            tx.type,
            tx.title,
            tx.category?.name || 'Uncategorized',
            tx.amount,
            selectedCurrency,
            tx.paymentMethod || '',
            tx.status || 'completed',
            tx.isRecurring ? 'Yes' : 'No',
            tx.description || '',
          ]
            .map(csvEscape)
            .join(',')
        ),
      ].join('\n');

      triggerDownload(`coinkeeper-transactions-${new Date().toISOString().slice(0, 10)}.csv`, rows, 'text/csv;charset=utf-8;');
      setDataFeedback({ type: 'success', text: `Exported ${(data.transactions || []).length} transactions to CSV.` });
    } catch (err) {
      setDataFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to export CSV.' });
    } finally {
      setExportBusy('');
    }
  };

  const handleExportFinancialReport = async () => {
    setExportBusy('report');
    setDataFeedback(null);
    try {
      const data = await authService.exportPersonalData();
      const summary = data.summary || {};
      const lines = [
        ['CoinKeeper LK Financial Summary Report', ''].map(csvEscape).join(','),
        ['Generated At', data.exportedAt].map(csvEscape).join(','),
        ['Account', `${data.user?.fullName} (${data.user?.email})`].map(csvEscape).join(','),
        ['Currency', summary.currency || selectedCurrency].map(csvEscape).join(','),
        ['Total Income', summary.totalIncome || 0].map(csvEscape).join(','),
        ['Total Expense', summary.totalExpense || 0].map(csvEscape).join(','),
        ['Net Savings', summary.netSavings || 0].map(csvEscape).join(','),
        ['Total Transactions', summary.transactionCount || 0].map(csvEscape).join(','),
        '',
        ['Budgets', 'Limit', 'Period'].map(csvEscape).join(','),
        ...(data.budgets || []).map((b) => [b.name, b.limitAmount, b.period].map(csvEscape).join(',')),
        '',
        ['Savings Goals', 'Current Amount', 'Target Amount'].map(csvEscape).join(','),
        ...(data.goals || []).map((g) => [g.name, g.currentAmount, g.targetAmount].map(csvEscape).join(',')),
      ].join('\n');

      triggerDownload(`coinkeeper-financial-report-${new Date().toISOString().slice(0, 10)}.csv`, lines, 'text/csv;charset=utf-8;');
      setDataFeedback({ type: 'success', text: 'Financial summary report downloaded.' });
    } catch (err) {
      setDataFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to export financial report.' });
    } finally {
      setExportBusy('');
    }
  };

  const handleDownloadPersonalJson = async () => {
    setExportBusy('json');
    setDataFeedback(null);
    try {
      const data = await authService.exportPersonalData();
      triggerDownload(
        `coinkeeper-personal-data-${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(data, null, 2),
        'application/json'
      );
      setDataFeedback({ type: 'success', text: 'Complete personal financial archive downloaded.' });
    } catch (err) {
      setDataFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to download personal data.' });
    } finally {
      setExportBusy('');
    }
  };

  const handleDangerConfirm = async (e) => {
    e.preventDefault();
    setDangerError('');
    setDangerBusy(true);
    try {
      if (dangerModal === 'data') {
        const res = await authService.deleteAccountData(confirmText);
        setDataFeedback({ type: 'success', text: res.message || 'Financial data cleared.' });
        setDangerModal(null);
        setConfirmText('');
      } else if (dangerModal === 'account') {
        await authService.deleteAccount({
          confirmText,
          ...(user?.authProvider === 'local' ? { password: deletePassword } : {}),
        });
        logout();
      }
    } catch (err) {
      setDangerError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setDangerBusy(false);
    }
  };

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

  const sampleNow = new Date();
  const browserLabel = typeof navigator !== 'undefined' ? navigator.userAgent.split(' ').slice(-2).join(' ') : 'Web Browser';

  return (
    <DashboardLayout rightSidebar={false} showFab={false}>
      <div className="w-full space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">
              Settings
            </h1>
            <p className="mt-1 text-[#6B667A] dark:text-fintech-muted">
              Manage appearance, currency formatting, regional preferences, notifications, security, and your financial data.
            </p>
          </div>
          <button
            type="button"
            disabled={savingAll}
            onClick={() => persistSettings()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 dark:text-fintech-dark transition-all shadow-lg shadow-[#6D4AFF]/20 dark:shadow-fintech-accent/20 disabled:opacity-60"
          >
            <Save size={16} />
            {savingAll ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>

        {settingsFeedback && (
          <div
            className={`px-4 py-3 rounded-2xl text-sm font-semibold border ${
              settingsFeedback.type === 'success'
                ? 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25'
                : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/20 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/25'
            }`}
          >
            {settingsFeedback.text}
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                activeTab === tab.id
                  ? 'bg-[#6D4AFF] text-white border-[#6D4AFF] dark:bg-fintech-primary dark:border-fintech-primary shadow-sm'
                  : 'bg-white border-[#E8E5F0] text-[#6B667A] hover:text-[#6D4AFF] dark:bg-white/5 dark:border-white/10 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 1. Appearance Settings */}
        {showSection('appearance') && (
          <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#171326] dark:text-white">
                  Appearance Settings
                </h2>
                <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                  Choose your preferred visual theme and preview how CoinKeeper LK renders.
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent self-start sm:self-auto capitalize">
                Active: {themeMode} ({theme})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  id: 'light',
                  title: 'Light Mode',
                  desc: 'Clean white & soft lavender surfaces with purple and lime accents.',
                  icon: <Sun size={22} />,
                  iconWrap: 'bg-[#F0EBFF] text-[#6D4AFF] border border-[#E8E5F0]',
                },
                {
                  id: 'dark',
                  title: 'Dark Mode',
                  desc: 'Deep purple & obsidian surfaces with violet and lime highlights.',
                  icon: <Moon size={22} />,
                  iconWrap: 'bg-[#0d0714] border border-white/15 text-fintech-accent',
                },
                {
                  id: 'system',
                  title: 'System Default',
                  desc: `Matches your device OS (currently ${theme}).`,
                  icon: <Monitor size={22} />,
                  iconWrap: 'bg-[#F5F6FA] dark:bg-white/10 border border-[#E8E5F0] dark:border-white/15 text-[#6D4AFF] dark:text-white',
                },
              ].map((opt) => {
                const selected = themeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleThemeSelect(opt.id)}
                    className={`relative flex items-start gap-4 p-5 rounded-2xl border-2 text-left transition-all ${
                      selected
                        ? 'border-[#6D4AFF] dark:border-fintech-accent bg-[#F8F7FF] dark:bg-fintech-primary/15 shadow-sm'
                        : 'border-[#E8E5F0] dark:border-white/10 bg-[#F8F7FF]/50 dark:bg-white/[0.03] hover:border-[#6D4AFF]/40 dark:hover:border-white/20'
                    }`}
                  >
                    <div className={`p-3 rounded-xl shadow-sm shrink-0 ${opt.iconWrap}`}>{opt.icon}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#171326] dark:text-white">{opt.title}</p>
                      <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-1">{opt.desc}</p>
                    </div>
                    {selected && (
                      <span className="h-6 w-6 rounded-full bg-[#6D4AFF] dark:bg-fintech-accent text-white dark:text-fintech-dark flex items-center justify-center shrink-0">
                        <Check size={14} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Live Theme Preview */}
            <div className="rounded-2xl border border-[#E8E5F0] dark:border-white/10 bg-[#F5F6FA] dark:bg-[#0d0714] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
                  Live Theme Preview
                </p>
                <p className="text-sm font-bold text-[#171326] dark:text-white mt-1">
                  Monthly Budget Snapshot · {formatCurrency(85000, selectedCurrency)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#6D4AFF] text-white">Primary</span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#84CC16] text-[#171326]">Savings</span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FACC15] text-[#171326]">Highlight</span>
              </div>
            </div>
          </div>
        )}

        {/* 2 & 3. Currency & Regional Settings */}
        {showSection('regional') && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Currency Settings */}
            <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#171326] dark:text-white flex items-center gap-2">
                    <Coins size={20} className="text-[#6D4AFF] dark:text-fintech-accent" />
                    Currency Settings
                  </h2>
                  <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                    Select how currency symbols and numbers are formatted across CoinKeeper LK.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent shrink-0">
                  {selectedCurrency} ({getCurrencySymbol(selectedCurrency)})
                </span>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="settings-currency-select"
                  className="block text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted"
                >
                  Preferred Display Currency
                </label>
                <select
                  id="settings-currency-select"
                  value={selectedCurrency}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                  className="w-full rounded-xl px-4 py-3 text-sm font-medium bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/25 dark:focus:ring-fintech-accent/30"
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-[#F8F7FF] dark:bg-white/[0.04] border border-[#E8E5F0] dark:border-white/5 p-3.5 text-xs text-[#6B667A] dark:text-slate-300 leading-relaxed">
                <span className="font-bold text-[#171326] dark:text-white">Display formatting only:</span> Changing currency updates labels and symbols without altering stored transaction amounts or applying synthetic exchange-rate conversions.
              </div>
            </div>

            {/* Regional Settings */}
            <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#171326] dark:text-white flex items-center gap-2">
                  <Globe size={20} className="text-[#6D4AFF] dark:text-fintech-accent" />
                  Regional Settings
                </h2>
                <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                  Customize date, time, language, and number formatting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted mb-1.5">
                    Date Format
                  </label>
                  <select
                    value={regional.dateFormat}
                    onChange={(e) => setRegional((prev) => ({ ...prev, dateFormat: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                  >
                    <option value="DD/MM/YYYY" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">YYYY-MM-DD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted mb-1.5">
                    Time Format
                  </label>
                  <select
                    value={regional.timeFormat}
                    onChange={(e) => setRegional((prev) => ({ ...prev, timeFormat: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                  >
                    <option value="12h" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">12-hour (AM/PM)</option>
                    <option value="24h" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">24-hour</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted mb-1.5">
                    Language
                  </label>
                  <select
                    value={regional.language}
                    onChange={(e) => setRegional((prev) => ({ ...prev, language: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                  >
                    <option value="en" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">English</option>
                    <option value="si" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">සිංහල (Sinhala)</option>
                    <option value="ta" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">தமிழ் (Tamil)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted mb-1.5">
                    Number Formatting
                  </label>
                  <select
                    value={regional.numberFormat}
                    onChange={(e) => setRegional((prev) => ({ ...prev, numberFormat: e.target.value }))}
                    className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                  >
                    <option value="standard" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">1,234.56 (Comma grouping)</option>
                    <option value="space" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">1 234.56 (Space grouping)</option>
                    <option value="compact" className="bg-white text-[#171326] dark:bg-[#160d24] dark:text-white">1,235 (Rounded integer)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8E5F0] dark:border-white/10 text-xs">
                <span className="text-[#6B667A] dark:text-fintech-muted">
                  Preview: <strong className="text-[#171326] dark:text-white">{formatRegionalDate(sampleNow, regional.dateFormat)} · {formatRegionalTime(sampleNow, regional.timeFormat)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => persistSettings({ regional }, 'Regional preferences saved.')}
                  className="font-bold text-[#6D4AFF] hover:underline dark:text-fintech-accent"
                >
                  Save Regional
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 4. Notification Settings */}
        {showSection('notifications') && (
          <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#171326] dark:text-white flex items-center gap-2">
                <Bell size={20} className="text-[#6D4AFF] dark:text-fintech-accent" />
                Notification Settings
              </h2>
              <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                Control which real-time financial and security alerts are created for your account.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'budgetAlerts', title: 'Budget Alerts', desc: 'Notify when spending reaches 80%, 100%, or exceeds a budget.' },
                { key: 'expenseNotifications', title: 'Expense Notifications', desc: 'Notify when expenses are added, updated, or deleted.' },
                { key: 'incomeNotifications', title: 'Income Notifications', desc: 'Notify when new income transactions are recorded.' },
                { key: 'goalNotifications', title: 'Savings Goal Notifications', desc: 'Notify on goal creation, progress updates, and completion.' },
                { key: 'accountNotifications', title: 'Account Security Notifications', desc: 'Notify on profile changes, password updates, and security events.' },
              ].map((item) => {
                const enabled = Boolean(notifPrefs[item.key]);
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.03] border border-[#E8E5F0] dark:border-white/10"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#171326] dark:text-white">{item.title}</p>
                      <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => handleNotifToggle(item.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        enabled ? 'bg-[#6D4AFF] dark:bg-fintech-accent' : 'bg-[#CBD5E1] dark:bg-white/15'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white dark:bg-[#0d0714] shadow transition ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Privacy and Security */}
        {showSection('security') && (
          <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#171326] dark:text-white flex items-center gap-2">
                <Shield size={20} className="text-[#6D4AFF] dark:text-fintech-accent" />
                Privacy &amp; Security
              </h2>
              <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                Manage your password, inspect active session details, or request account deletion.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Change Password */}
              <div className="p-5 rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.03] border border-[#E8E5F0] dark:border-white/10 space-y-4">
                <div className="flex items-center gap-2">
                  <Lock size={16} className="text-[#6D4AFF] dark:text-fintech-accent" />
                  <h3 className="text-sm font-bold text-[#171326] dark:text-white">Change Password</h3>
                </div>

                {user?.authProvider && user.authProvider !== 'local' ? (
                  <p className="text-xs text-[#6B667A] dark:text-slate-300 leading-relaxed">
                    Your account is authenticated via <strong className="capitalize">{user.authProvider}</strong>. Password management is handled by your OAuth provider.
                  </p>
                ) : (
                  <form onSubmit={handleChangePassword} className="space-y-3">
                    <input
                      type="password"
                      required
                      placeholder="Current password"
                      value={pwForm.currentPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="New password (min 6 chars)"
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Confirm new password"
                      value={pwForm.confirmPassword}
                      onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                      className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                    />
                    {pwFeedback && (
                      <p className={`text-xs font-semibold ${pwFeedback.type === 'success' ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#DC2626] dark:text-red-400'}`}>
                        {pwFeedback.text}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={pwBusy}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-primary dark:hover:bg-fintech-primary/90 transition-colors disabled:opacity-60"
                    >
                      {pwBusy ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                )}
              </div>

              {/* Account & Active Session Info */}
              <div className="p-5 rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.03] border border-[#E8E5F0] dark:border-white/10 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Laptop size={16} className="text-[#6D4AFF] dark:text-fintech-accent" />
                    <h3 className="text-sm font-bold text-[#171326] dark:text-white">Account &amp; Active Session</h3>
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#6B667A] dark:text-fintech-muted">Account</dt>
                      <dd className="font-semibold text-[#171326] dark:text-white truncate">{user?.fullName} ({user?.email})</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#6B667A] dark:text-fintech-muted">Auth Provider</dt>
                      <dd className="font-semibold text-[#171326] dark:text-white capitalize">{user?.authProvider || 'local'}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#6B667A] dark:text-fintech-muted">Current Session</dt>
                      <dd className="font-semibold text-[#16A34A] dark:text-fintech-accent">Active ({browserLabel})</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#E8E5F0] dark:border-white/10">
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white border border-[#E8E5F0] text-[#171326] hover:bg-[#F5F6FA] dark:bg-white/5 dark:border-white/10 dark:text-white dark:hover:bg-white/10 transition-colors"
                  >
                    <LogOut size={14} />
                    Log Out
                  </button>
                  {!isDemoSession && (
                    <button
                      type="button"
                      onClick={() => {
                        setDangerModal('account');
                        setConfirmText('');
                        setDeletePassword('');
                        setDangerError('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#FEF2F2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white dark:bg-red-500/15 dark:text-red-400 dark:hover:bg-red-600 dark:hover:text-white transition-colors"
                    >
                      <Trash2 size={14} />
                      Delete Account
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Native Device Security & Connectivity (Capacitor Android/iOS) */}
            {isNative && (
              <div className="p-5 rounded-2xl bg-[#F8F7FF] dark:bg-white/[0.03] border border-[#E8E5F0] dark:border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Smartphone size={16} className="text-[#6D4AFF] dark:text-fintech-accent" />
                    <h3 className="text-sm font-bold text-[#171326] dark:text-white">
                      Mobile Security, Notifications &amp; Server Connection
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                    Native App
                  </span>
                </div>

                {mobileStatusMsg && (
                  <p className="text-xs font-semibold text-[#16A34A] dark:text-fintech-accent">
                    {mobileStatusMsg}
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10">
                    <div>
                      <p className="text-xs font-bold text-[#171326] dark:text-white flex items-center gap-1.5">
                        <Fingerprint size={14} className="text-[#6D4AFF] dark:text-fintech-accent" />
                        {bioLabel} App Lock
                      </p>
                      <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted mt-0.5">
                        {bioAvailable ? 'Require biometric unlock when returning to app.' : 'Biometric hardware not configured on this device.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      disabled={!bioAvailable}
                      aria-checked={bioEnabled}
                      onClick={handleToggleBiometric}
                      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors disabled:opacity-40 ${
                        bioEnabled ? 'bg-[#6D4AFF] dark:bg-fintech-accent' : 'bg-[#CBD5E1] dark:bg-white/15'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white dark:bg-[#0d0714] shadow transition ${
                          bioEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10">
                    <div>
                      <p className="text-xs font-bold text-[#171326] dark:text-white">Offline Draft Queue</p>
                      <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted mt-0.5">
                        Pending queued transactions: {mobileDraftsCount}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const r = await requestMobileNotificationPermissions();
                          setMobileStatusMsg(r.granted ? 'Device alerts permission granted.' : 'Notification permission not enabled.');
                        }}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-indigo-200"
                      >
                        Enable Alerts
                      </button>
                      <button
                        type="button"
                        onClick={handleSyncOfflineDrafts}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent"
                      >
                        <RefreshCw size={12} /> Sync
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B667A] dark:text-fintech-muted">
                    Backend API Base URL (Emulator: http://10.0.2.2:5000/api or Production HTTPS)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={mobileApiUrl}
                      onChange={(e) => setMobileApiUrl(e.target.value)}
                      placeholder="https://your-backend-domain.com/api"
                      className="flex-1 rounded-xl px-3.5 py-2 text-xs bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={handleSaveMobileApiUrl}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#6D4AFF] text-white dark:bg-fintech-accent dark:text-fintech-dark"
                    >
                      Save URL
                    </button>
                    <button
                      type="button"
                      onClick={handleResetMobileApiUrl}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-white border border-[#E8E5F0] text-[#6B667A] dark:bg-white/5 dark:border-white/10 dark:text-slate-300"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 6. Data Management */}
        {showSection('data') && (
          <div className="bg-white dark:bg-fintech-card/80 backdrop-blur-xl rounded-[24px] p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass border border-[#E8E5F0] dark:border-white/10 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#171326] dark:text-white flex items-center gap-2">
                <Database size={20} className="text-[#6D4AFF] dark:text-fintech-accent" />
                Data Management
              </h2>
              <p className="mt-1 text-sm text-[#6B667A] dark:text-fintech-muted">
                Export your transactions, download financial reports or personal archives, or clear stored records.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                type="button"
                disabled={Boolean(exportBusy)}
                onClick={handleExportTransactionsCsv}
                className="flex items-center gap-3 p-4 rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF] hover:border-[#6D4AFF]/40 dark:bg-white/[0.03] dark:border-white/10 dark:hover:border-fintech-accent/40 text-left transition-all"
              >
                <div className="p-2.5 rounded-xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                  <FileSpreadsheet size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#171326] dark:text-white">
                    {exportBusy === 'csv' ? 'Exporting...' : 'Export Transactions'}
                  </p>
                  <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted">CSV spreadsheet</p>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(exportBusy)}
                onClick={handleExportFinancialReport}
                className="flex items-center gap-3 p-4 rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF] hover:border-[#6D4AFF]/40 dark:bg-white/[0.03] dark:border-white/10 dark:hover:border-fintech-accent/40 text-left transition-all"
              >
                <div className="p-2.5 rounded-xl bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent">
                  <Download size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#171326] dark:text-white">
                    {exportBusy === 'report' ? 'Generating...' : 'Financial Report'}
                  </p>
                  <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted">Summary CSV report</p>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(exportBusy)}
                onClick={handleDownloadPersonalJson}
                className="flex items-center gap-3 p-4 rounded-2xl border border-[#E8E5F0] bg-[#F8F7FF] hover:border-[#6D4AFF]/40 dark:bg-white/[0.03] dark:border-white/10 dark:hover:border-fintech-accent/40 text-left transition-all"
              >
                <div className="p-2.5 rounded-xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/10 dark:text-white">
                  <FileJson size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#171326] dark:text-white">
                    {exportBusy === 'json' ? 'Preparing...' : 'Personal Data'}
                  </p>
                  <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted">Full JSON archive</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDangerModal('data');
                  setConfirmText('');
                  setDangerError('');
                }}
                className="flex items-center gap-3 p-4 rounded-2xl border border-[#DC2626]/25 bg-[#FEF2F2]/70 hover:border-[#DC2626]/60 dark:bg-red-500/10 dark:border-red-500/25 text-left transition-all"
              >
                <div className="p-2.5 rounded-xl bg-[#DC2626]/15 text-[#DC2626] dark:text-red-400">
                  <Trash2 size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#DC2626] dark:text-red-400">Delete Account Data</p>
                  <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted">Clear stored records</p>
                </div>
              </button>
            </div>

            {dataFeedback && (
              <p className={`text-xs font-semibold ${dataFeedback.type === 'success' ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#DC2626] dark:text-red-400'}`}>
                {dataFeedback.text}
              </p>
            )}
          </div>
        )}

        {/* Demo Mode & Preview */}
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

      {/* Delete Data / Account Confirmation Modal */}
      {dangerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#171326]/40 dark:bg-black/65 backdrop-blur-sm"
            onClick={() => setDangerModal(null)}
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-[#DC2626] dark:text-red-400">
              <AlertTriangle size={22} />
              <h3 className="text-lg font-bold text-[#171326] dark:text-white">
                {dangerModal === 'account' ? 'Delete Account Permanently?' : 'Delete All Financial Data?'}
              </h3>
            </div>
            <p className="text-xs text-[#6B667A] dark:text-slate-300 leading-relaxed">
              {dangerModal === 'account'
                ? 'This will permanently delete your account, profile, transactions, categories, budgets, goals, and notifications. Type DELETE to confirm.'
                : 'This will remove all your transactions, categories, budgets, goals, and notifications while keeping your login account active. Type DELETE to confirm.'}
            </p>
            <form onSubmit={handleDangerConfirm} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Type DELETE"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
              />
              {dangerModal === 'account' && user?.authProvider === 'local' && (
                <input
                  type="password"
                  required
                  placeholder="Enter current password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className="w-full rounded-xl px-3.5 py-2.5 text-sm bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#171326] dark:text-white"
                />
              )}
              {dangerError && <p className="text-xs font-semibold text-[#DC2626] dark:text-red-400">{dangerError}</p>}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDangerModal(null)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-[#F5F6FA] hover:bg-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:hover:bg-white/10 dark:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dangerBusy || confirmText !== 'DELETE'}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
                >
                  {dangerBusy ? 'Processing...' : 'Confirm Delete'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
