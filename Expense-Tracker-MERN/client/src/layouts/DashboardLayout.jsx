import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import RightSidebar from '../components/RightSidebar';
import BrandLogo from '../components/ui/BrandLogo';
import UserAvatar from '../components/ui/UserAvatar';
import { Menu, Search, ChevronDown, Bell, Home, Receipt, PlusCircle, PieChart, User, Sun, Moon, AlertTriangle, ShieldAlert, CheckCircle2, CalendarClock, Repeat, Target, Wallet, CheckCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getBudgets } from '../services/budgetService';
import { getGoals } from '../services/goalService';
import { getTransactions } from '../services/transactionService';
import { getAnalytics } from '../services/analyticsService';
import { formatCurrency } from '../utils/currency';
import AddTransactionModal from '../components/AddTransactionModal';

const getNotificationStorageKey = (user) => {
  const uid = user?._id || user?.id || user?.email || 'default';
  return `coinkeeper_notifications_read_${uid}`;
};

const loadStoredReadMap = (storageKey) => {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export default function DashboardLayout({ children, rightSidebar = true, showFab = true }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notificationRef = useRef(null);

  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const currency = user?.currency || 'LKR';

  useEffect(() => {
    let active = true;
    const loadAlerts = async () => {
      try {
        const [budgets, goals, txRes, analytics] = await Promise.all([
          getBudgets().catch(() => []),
          getGoals().catch(() => []),
          getTransactions({ limit: 60, sortBy: 'date', sortOrder: 'desc' }).catch(() => ({ data: [] })),
          getAnalytics('30d').catch(() => null),
        ]);

        if (!active) return;

        const alerts = [];
        const budgetList = Array.isArray(budgets) ? budgets : [];
        const goalList = Array.isArray(goals) ? goals : [];
        const txList = Array.isArray(txRes?.data) ? txRes.data : [];

        // 1. Budget Exceeded & Approaching 80% alerts
        budgetList.forEach((b) => {
          if (b.status === 'Exceeded') {
            alerts.push({
              id: `budget-exceeded-${b._id}`,
              title: `${b.name} budget exceeded`,
              detail: `Spent ${formatCurrency(b.spent || 0, currency)} of ${formatCurrency(b.limitAmount || 0, currency)}`,
              severity: 'danger',
              kind: 'budget',
              to: '/budgets',
              initialRead: false,
            });
          } else if (b.status === 'Warning') {
            alerts.push({
              id: `budget-warning-${b._id}`,
              title: `${b.name} approaching 80%`,
              detail: `${Math.round(b.percentageUsed || 0)}% used (${formatCurrency(b.spent || 0, currency)})`,
              severity: 'warning',
              kind: 'budget',
              to: '/budgets',
              initialRead: false,
            });
          }
        });

        // 2. Pending / Overdue Bills
        const now = new Date();
        const pendingBills = txList
          .filter((tx) => tx.status === 'pending')
          .sort((a, b) => new Date(a.date) - new Date(b.date));

        pendingBills.slice(0, 6).forEach((bill, idx) => {
          const billDate = new Date(bill.date);
          const isOverdue = billDate < now && billDate.toDateString() !== now.toDateString();
          alerts.push({
            id: `bill-${bill._id}`,
            title: isOverdue ? `Overdue bill: ${bill.title}` : `Upcoming bill: ${bill.title}`,
            detail: `${formatCurrency(bill.amount, currency)} due ${billDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`,
            severity: isOverdue ? 'danger' : 'warning',
            kind: 'bill',
            to: '/transactions',
            initialRead: idx >= 3,
          });
        });

        // 3. Subscription Reminders
        const subscriptions = txList.filter((tx) => tx.isRecurring === true);
        subscriptions.slice(0, 5).forEach((sub, idx) => {
          alerts.push({
            id: `sub-${sub._id}`,
            title: `Subscription reminder: ${sub.title}`,
            detail: `${formatCurrency(sub.amount, currency)} monthly recurring`,
            severity: 'info',
            kind: 'subscription',
            to: '/transactions',
            initialRead: idx >= 2,
          });
        });

        // 4. Savings Goal Progress
        goalList.slice(0, 5).forEach((goal, idx) => {
          const pct = goal.targetAmount > 0 ? Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100) : 0;
          const completed = goal.status === 'completed' || pct >= 100;
          alerts.push({
            id: `goal-${goal._id}`,
            title: completed ? `Goal completed: ${goal.name}` : `Goal milestone: ${goal.name}`,
            detail: `${pct}% funded (${formatCurrency(goal.currentAmount || 0, currency)} / ${formatCurrency(goal.targetAmount || 0, currency)})`,
            severity: completed ? 'success' : 'info',
            kind: 'goal',
            to: '/goals',
            initialRead: !completed && idx >= 1,
          });
        });

        // 5. Monthly Financial Summary
        if (analytics?.summary) {
          const inc = analytics.summary.totalIncome || 0;
          const exp = analytics.summary.totalExpense || 0;
          if (inc > 0 || exp > 0) {
            alerts.push({
              id: `summary-30d`,
              title: 'Monthly financial summary',
              detail: `30d Income: ${formatCurrency(inc, currency)} · Expenses: ${formatCurrency(exp, currency)}`,
              severity: 'info',
              kind: 'summary',
              to: '/analytics',
              initialRead: false,
            });
          }
        }

        // 6. Account Verification Alert
        if (user && user.isVerified === false) {
          alerts.push({
            id: 'verify-account',
            title: 'Verify your account email',
            detail: 'Review account verification status in Profile & Security.',
            severity: 'warning',
            kind: 'budget',
            to: '/profile',
            initialRead: false,
          });
        }

        // 7. Recent Income & Expense Activity (capped at 30 notifications total)
        const recentIncomes = txList.filter((tx) => tx.type === 'income' && tx.status === 'completed');
        recentIncomes.slice(0, 4).forEach((tx, idx) => {
          alerts.push({
            id: `income-${tx._id}`,
            title: `New income: ${tx.title}`,
            detail: `+${formatCurrency(tx.amount, currency)} on ${new Date(tx.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`,
            severity: 'success',
            kind: 'transaction',
            to: '/income',
            initialRead: idx > 0,
          });
        });

        const recentExpenses = txList.filter((tx) => tx.type === 'expense' && tx.status === 'completed' && !tx.isRecurring);
        for (let idx = 0; idx < recentExpenses.length && alerts.length < 30; idx += 1) {
          const tx = recentExpenses[idx];
          alerts.push({
            id: `expense-${tx._id}`,
            title: `New expense: ${tx.title}`,
            detail: `${formatCurrency(tx.amount, currency)} (${tx.category?.name || 'Expense'})`,
            severity: 'info',
            kind: 'transaction',
            to: '/expenses',
            initialRead: idx > 0,
          });
        }

        const storageKey = getNotificationStorageKey(user);
        const storedMap = loadStoredReadMap(storageKey);
        let changed = false;

        const hydrated = alerts.slice(0, 30).map((item) => {
          if (!(item.id in storedMap)) {
            storedMap[item.id] = Boolean(item.initialRead);
            changed = true;
          }
          return {
            ...item,
            isRead: Boolean(storedMap[item.id]),
          };
        });

        if (changed) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(storedMap));
          } catch {
            // Ignore localStorage quota issues
          }
        }

        setNotifications(hydrated);
      } catch {
        // Ignore background alert fetch failures gracefully
      }
    };

    if (user) loadAlerts();
    return () => { active = false; };
  }, [user, currency]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = (id) => {
    const storageKey = getNotificationStorageKey(user);
    const storedMap = loadStoredReadMap(storageKey);
    storedMap[id] = true;
    try {
      localStorage.setItem(storageKey, JSON.stringify(storedMap));
    } catch {
      // Ignore storage failures
    }
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
    );
  };

  const markAllAsRead = () => {
    const storageKey = getNotificationStorageKey(user);
    const storedMap = loadStoredReadMap(storageKey);
    notifications.forEach((item) => {
      storedMap[item.id] = true;
    });
    try {
      localStorage.setItem(storageKey, JSON.stringify(storedMap));
    } catch {
      // Ignore storage failures
    }
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const mobileNav = [
    { name: 'Home', path: '/dashboard', icon: Home },
    { name: 'Activity', path: '/transactions', icon: Receipt },
    { name: 'Add', action: () => setIsAddModalOpen(true), icon: PlusCircle, isCenter: true },
    { name: 'Analytics', path: '/analytics', icon: PieChart },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6FA] dark:bg-fintech-dark flex overflow-hidden transition-colors duration-300">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-[#171326]/30 dark:bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <Sidebar onClose={() => setMobileMenuOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 lg:ml-64 ${rightSidebar ? 'xl:mr-80' : ''} h-screen transition-all duration-300 relative`}>
        
        {/* Top Header */}
        <header className="h-20 px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 bg-white border-b border-[#E8E5F0] dark:bg-transparent dark:border-transparent transition-colors duration-300 relative z-30">
          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl text-[#6D4AFF] hover:bg-[#F8F7FF] dark:text-fintech-muted dark:hover:bg-white/5 shrink-0 transition-colors"
            >
              <Menu size={24} />
            </button>

            <Link
              to="/dashboard"
              className="lg:hidden flex items-center shrink-0 hover:opacity-90 transition-opacity"
            >
              <BrandLogo size="sm" surface="auto" />
            </Link>

            {/* Search Bar */}
            <div className="relative max-w-md w-full hidden sm:block group min-w-0">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#9691A3] dark:text-slate-400 group-focus-within:text-[#6D4AFF] dark:group-focus-within:text-fintech-accent transition-colors">
                <Search size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Search transactions, categories..." 
                className="w-full bg-[#F5F6FA] dark:bg-white/5 border border-[#E8E5F0] dark:border-transparent rounded-full py-3 pl-11 pr-4 text-sm text-[#171326] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent/20 transition-all placeholder:text-[#9691A3] dark:placeholder:text-fintech-muted/50"
              />
            </div>
          </div>

          {/* Right Header actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-full bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-transparent text-[#6D4AFF] dark:text-fintech-muted hover:bg-[#F0EBFF] dark:hover:bg-white/10 dark:hover:text-fintech-accent transition-all"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="relative" ref={notificationRef}>
              <button
                type="button"
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((prev) => !prev)}
                className="p-2.5 rounded-full bg-[#F8F7FF] dark:bg-white/5 border border-[#E8E5F0] dark:border-transparent text-[#6B667A] hover:text-[#6D4AFF] hover:bg-[#F0EBFF] dark:text-fintech-muted dark:hover:text-fintech-accent relative transition-colors"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-extrabold leading-none text-white bg-[#DC2626] dark:bg-red-500 rounded-full border-2 border-white dark:border-fintech-dark">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 shadow-xl shadow-[#171326]/10 dark:shadow-black/50 p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8E5F0] dark:border-white/10 gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#171326] dark:text-white">Notifications</h3>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                        {unreadCount} unread
                      </span>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6D4AFF] hover:text-[#5B38EB] dark:text-fintech-accent dark:hover:opacity-80 transition-colors"
                      >
                        <CheckCheck size={13} />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="mt-3 space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-0.5">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center">
                        <CheckCircle2 size={24} className="mx-auto text-[#16A34A] dark:text-fintech-accent mb-2" />
                        <p className="text-sm font-semibold text-[#171326] dark:text-white">All caught up</p>
                        <p className="text-xs text-[#6B667A] dark:text-fintech-muted mt-0.5">
                          No budget limits exceeded or pending alerts.
                        </p>
                      </div>
                    ) : (
                      notifications.map((item) => {
                        const iconBg =
                          item.severity === 'danger'
                            ? 'bg-red-100 text-[#DC2626] dark:bg-red-500/20 dark:text-red-400'
                            : item.severity === 'warning'
                              ? 'bg-amber-100 text-[#D97706] dark:bg-yellow-500/20 dark:text-yellow-400'
                              : item.severity === 'success'
                                ? 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent'
                                : 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-indigo-300';

                        const renderIcon = () => {
                          if (item.severity === 'danger' && item.kind === 'budget') return <ShieldAlert size={16} />;
                          if (item.kind === 'bill') return <CalendarClock size={16} />;
                          if (item.kind === 'subscription') return <Repeat size={16} />;
                          if (item.kind === 'goal') return <Target size={16} />;
                          if (item.kind === 'summary') return <Sparkles size={16} />;
                          if (item.kind === 'transaction') return <Wallet size={16} />;
                          return <AlertTriangle size={16} />;
                        };

                        return (
                          <Link
                            key={item.id}
                            to={item.to}
                            onClick={() => {
                              markAsRead(item.id);
                              setNotificationsOpen(false);
                            }}
                            className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                              item.isRead
                                ? 'bg-white/60 border-[#E8E5F0]/70 opacity-75 hover:opacity-100 dark:bg-white/[0.02] dark:border-white/5'
                                : 'bg-[#F8F7FF] hover:bg-[#F0EBFF]/70 border-[#6D4AFF]/25 dark:bg-white/10 dark:hover:bg-white/15 dark:border-white/15'
                            }`}
                          >
                            <div className={`p-1.5 rounded-lg shrink-0 ${iconBg}`}>
                              {renderIcon()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-bold text-[#171326] dark:text-white truncate">{item.title}</p>
                                {!item.isRead && (
                                  <span className="w-2 h-2 rounded-full bg-[#6D4AFF] dark:bg-fintech-accent shrink-0" title="Unread" />
                                )}
                              </div>
                              <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted mt-0.5 truncate">{item.detail}</p>
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/profile"
              title="View profile"
              className="flex items-center gap-2.5 bg-white dark:bg-white/5 p-1.5 sm:pl-2 sm:pr-4 rounded-full shadow-sm cursor-pointer border border-[#E8E5F0] dark:border-transparent hover:border-[#6D4AFF]/40 dark:hover:border-white/15 transition-all"
            >
              <UserAvatar user={user} size="sm" />
              <span className="text-sm font-semibold text-[#171326] dark:text-slate-200 hidden sm:block max-w-[120px] truncate">
                {user?.fullName?.split(' ')[0] || user?.name?.split(' ')[0] || 'User'}
              </span>
              {(user?.isDemo || user?.accountType === 'demo') && (
                <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider rounded bg-amber-100 text-amber-800 border border-amber-300/70 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
                  DEMO
                </span>
              )}
              <ChevronDown size={16} className="text-[#6B667A] dark:text-fintech-muted hidden sm:block" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 pb-28 lg:pb-10 relative z-0">
          <div className={`${rightSidebar ? 'max-w-7xl mx-auto' : 'w-full'} h-full`}>
            {children}
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-fintech-card/80 backdrop-blur-lg border-t border-[#E8E5F0] dark:border-white/5 pb-safe z-40">
          <div className="flex justify-around items-center h-20 px-4">
            {mobileNav.map((item, idx) => {
              if (item.isCenter) {
                return (
                  <button 
                    key={idx}
                    onClick={item.action}
                    className="flex flex-col items-center justify-center w-14 h-14 bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 rounded-full text-white dark:text-fintech-dark shadow-lg shadow-[#6D4AFF]/30 dark:shadow-fintech-accent/30 hover:scale-105 transition-transform transform -translate-y-4"
                  >
                    <item.icon size={28} />
                  </button>
                );
              }
              return (
                <NavLink
                  key={idx}
                  to={item.path}
                  className={({ isActive }) => `flex flex-col items-center gap-1 p-2 ${isActive ? 'text-[#6D4AFF] dark:text-fintech-accent' : 'text-[#6B667A] dark:text-fintech-muted'} transition-colors`}
                >
                  {({ isActive }) => (
                    <>
                      <item.icon size={22} className={isActive ? 'fill-current opacity-20' : ''} />
                      <span className="text-[10px] font-medium tracking-wide">{item.name}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
        
        {/* Desktop FAB */}
        {showFab && (
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className={`hidden lg:flex fixed bottom-8 ${rightSidebar ? 'right-8 xl:right-[350px]' : 'right-8'} w-14 h-14 bg-[#6D4AFF] hover:bg-[#5B38EB] dark:bg-fintech-accent dark:hover:bg-fintech-accent/90 rounded-full text-white dark:text-fintech-dark shadow-lg shadow-[#6D4AFF]/30 dark:shadow-fintech-accent/30 items-center justify-center hover:scale-105 transition-transform z-40`}
          >
            <PlusCircle size={28} />
          </button>
        )}

      </div>

      {/* Right Sidebar */}
      {rightSidebar && (
        <div className="hidden xl:block fixed inset-y-0 right-0 z-30 w-80">
          <RightSidebar />
        </div>
      )}

      {/* Add Transaction Modal */}
      {isAddModalOpen && (
        <AddTransactionModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
      )}
    </div>
  );
}
