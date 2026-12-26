import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import RightSidebar from '../components/RightSidebar';
import BrandLogo from '../components/ui/BrandLogo';
import UserAvatar from '../components/ui/UserAvatar';
import { Menu, Search, ChevronDown, Bell, Home, Receipt, PlusCircle, PieChart, User, Sun, Moon, AlertTriangle, ShieldAlert, CheckCircle2, Target, ArrowUpRight, ShieldCheck, CheckCheck, Trash2, Settings as SettingsIcon, HelpCircle, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import authService from '../services/authService';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../services/notificationService';
import { formatCurrency } from '../utils/currency';
import { BRAND } from '../config/brand';
import AddTransactionModal from '../components/AddTransactionModal';
import MobileOfflineBanner from '../components/mobile/MobileOfflineBanner';
import { syncUnreadToLocalAlerts } from '../native/notifications';

function formatNotifTimestamp(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DashboardLayout({ children, rightSidebar = true, showFab = true }) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Global search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchRef = useRef(null);

  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const currency = user?.currency || 'LKR';

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await getNotifications({ limit: 8 });
      const list = Array.isArray(res?.data) ? res.data : [];
      setNotifications(list);
      setUnreadCount(typeof res?.unreadCount === 'number' ? res.unreadCount : 0);
      syncUnreadToLocalAlerts(list).catch(() => {});
    } catch {
      // Ignore background fetch failures gracefully
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    if (!user) return undefined;

    const intervalId = setInterval(fetchNotifications, 30000);
    const handleRefresh = () => fetchNotifications();

    window.addEventListener('coinkeeper:notifications-updated', handleRefresh);
    window.addEventListener('focus', handleRefresh);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('coinkeeper:notifications-updated', handleRefresh);
      window.removeEventListener('focus', handleRefresh);
    };
  }, [user, fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      const res = await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isRead: true } : item))
      );
      if (typeof res?.unreadCount === 'number') {
        setUnreadCount(res.unreadCount);
      } else {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch {
      // Ignore errors gracefully
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore errors gracefully
    }
  };

  const handleDeleteNotification = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await deleteNotification(id);
      setNotifications((prev) => prev.filter((item) => item._id !== id));
      if (typeof res?.unreadCount === 'number') {
        setUnreadCount(res.unreadCount);
      }
    } catch {
      // Ignore errors gracefully
    }
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearchLoading(false);
      return undefined;
    }

    let active = true;
    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await authService.globalSearch(trimmed);
        if (active) {
          setSearchResults(res?.results || null);
          setSearchOpen(true);
        }
      } catch {
        if (active) setSearchResults(null);
      } finally {
        if (active) setSearchLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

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
        <header className="min-h-[5rem] pt-safe px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 bg-white border-b border-[#E8E5F0] dark:bg-transparent dark:border-transparent transition-colors duration-300 relative z-30">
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

            {/* Global Search Bar */}
            <div className="relative max-w-md w-full hidden sm:block group min-w-0" ref={searchRef}>
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#9691A3] dark:text-slate-400 group-focus-within:text-[#6D4AFF] dark:group-focus-within:text-fintech-accent transition-colors">
                <Search size={18} />
              </div>
              <input 
                type="text" 
                value={searchQuery}
                onFocus={() => { if (searchQuery.trim()) setSearchOpen(true); }}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchOpen(false);
                  }
                }}
                placeholder="Search transactions, expenses, income, categories, budgets..." 
                className="w-full bg-[#F5F6FA] dark:bg-white/5 border border-[#E8E5F0] dark:border-transparent rounded-full py-3 pl-11 pr-9 text-sm text-[#171326] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/20 dark:focus:ring-fintech-accent/20 transition-all placeholder:text-[#9691A3] dark:placeholder:text-fintech-muted/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults(null);
                    setSearchOpen(false);
                  }}
                  className="absolute inset-y-0 right-3 flex items-center text-[#9691A3] hover:text-[#171326] dark:hover:text-white"
                >
                  <X size={15} />
                </button>
              )}

              {searchOpen && searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 shadow-xl shadow-[#171326]/10 dark:shadow-black/50 p-3 z-50 max-h-96 overflow-y-auto custom-scrollbar">
                  {searchLoading ? (
                    <p className="text-xs text-[#6B667A] dark:text-fintech-muted py-4 text-center">Searching...</p>
                  ) : !searchResults || (
                    searchResults.transactions.length === 0 &&
                    searchResults.expenses.length === 0 &&
                    searchResults.income.length === 0 &&
                    searchResults.categories.length === 0 &&
                    searchResults.budgets.length === 0
                  ) ? (
                    <p className="text-xs text-[#6B667A] dark:text-fintech-muted py-4 text-center">
                      No matching transactions, categories, or budgets found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {[
                        { label: 'Transactions', items: searchResults.transactions, route: '/transactions', kind: 'tx' },
                        { label: 'Expenses', items: searchResults.expenses, route: '/expenses', kind: 'tx' },
                        { label: 'Income', items: searchResults.income, route: '/income', kind: 'tx' },
                        { label: 'Categories', items: searchResults.categories, route: '/categories', kind: 'cat' },
                        { label: 'Budgets', items: searchResults.budgets, route: '/budgets', kind: 'budget' },
                      ].map((group) => {
                        if (!group.items || group.items.length === 0) return null;
                        return (
                          <div key={group.label}>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9691A3] dark:text-fintech-muted px-2 mb-1">
                              {group.label}
                            </p>
                            <div className="space-y-1">
                              {group.items.map((item) => (
                                <button
                                  key={`${group.label}-${item._id}`}
                                  type="button"
                                  onClick={() => {
                                    setSearchOpen(false);
                                    navigate(group.route);
                                  }}
                                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left hover:bg-[#F8F7FF] dark:hover:bg-white/10 transition-colors"
                                >
                                  <span className="text-xs font-semibold text-[#171326] dark:text-white truncate">
                                    {item.title || item.name}
                                  </span>
                                  {group.kind === 'tx' && (
                                    <span className={`text-[11px] font-bold shrink-0 ${item.type === 'income' ? 'text-[#16A34A] dark:text-fintech-accent' : 'text-[#6B667A] dark:text-slate-300'}`}>
                                      {formatCurrency(item.amount, currency)}
                                    </span>
                                  )}
                                  {group.kind === 'budget' && (
                                    <span className="text-[11px] font-bold text-[#6D4AFF] dark:text-fintech-accent shrink-0">
                                      {formatCurrency(item.limitAmount, currency)}
                                    </span>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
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
                          if (item.category === 'budget') {
                            return item.severity === 'danger' ? <ShieldAlert size={16} /> : <AlertTriangle size={16} />;
                          }
                          if (item.category === 'goal') return <Target size={16} />;
                          if (item.category === 'income') return <ArrowUpRight size={16} />;
                          if (item.category === 'account') return <ShieldCheck size={16} />;
                          return <Receipt size={16} />;
                        };

                        return (
                          <Link
                            key={item._id}
                            to={item.link || '/notifications'}
                            onClick={() => {
                              if (!item.isRead) markAsRead(item._id);
                              setNotificationsOpen(false);
                            }}
                            className={`flex items-start gap-3 p-3 rounded-xl border transition-colors group ${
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
                              <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted mt-0.5 line-clamp-2">{item.message}</p>
                              <p className="text-[10px] text-[#9691A3] dark:text-fintech-muted/70 mt-1">{formatNotifTimestamp(item.createdAt)}</p>
                            </div>
                            <button
                              type="button"
                              aria-label="Delete notification"
                              onClick={(e) => handleDeleteNotification(e, item._id)}
                              className="p-1 rounded-lg text-[#9691A3] hover:text-[#DC2626] hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                            >
                              <Trash2 size={13} />
                            </button>
                          </Link>
                        );
                      })
                    )}
                  </div>
                  <div className="mt-3 pt-3 border-t border-[#E8E5F0] dark:border-white/10">
                    <Link
                      to="/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="block w-full text-center py-2 rounded-xl text-xs font-bold bg-[#F8F7FF] text-[#6D4AFF] hover:bg-[#F0EBFF] dark:bg-white/5 dark:text-fintech-accent dark:hover:bg-white/10 transition-colors"
                    >
                      View All Notifications
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((prev) => !prev)}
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
                <ChevronDown size={16} className={`text-[#6B667A] dark:text-fintech-muted hidden sm:block transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 shadow-xl shadow-[#171326]/10 dark:shadow-black/50 p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-[#E8E5F0] dark:border-white/10 mb-1">
                    <p className="text-xs font-bold text-[#171326] dark:text-white truncate">
                      {user?.fullName || user?.name || 'User'}
                    </p>
                    <p className="text-[11px] text-[#6B667A] dark:text-fintech-muted truncate">
                      {user?.email || ''}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#171326] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-slate-200 dark:hover:bg-white/10 transition-colors"
                  >
                    <User size={15} />
                    My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#171326] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-slate-200 dark:hover:bg-white/10 transition-colors"
                  >
                    <SettingsIcon size={15} />
                    Account Settings
                  </Link>
                  <Link
                    to="/billing"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#171326] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-slate-200 dark:hover:bg-white/10 transition-colors"
                  >
                    <Receipt size={15} />
                    Billing &amp; Subscription
                  </Link>
                  <Link
                    to="/notifications"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#171326] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-slate-200 dark:hover:bg-white/10 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bell size={15} />
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setHelpOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#171326] hover:bg-[#F8F7FF] hover:text-[#6D4AFF] dark:text-slate-200 dark:hover:bg-white/10 transition-colors text-left"
                  >
                    <HelpCircle size={15} />
                    Help &amp; Support
                  </button>

                  <div className="my-1 border-t border-[#E8E5F0] dark:border-white/10" />

                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#DC2626] hover:bg-[#FEF2F2] dark:text-red-400 dark:hover:bg-red-500/10 transition-colors text-left"
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 pb-28 lg:pb-10 relative z-0">
          <div className={`${rightSidebar ? 'max-w-7xl mx-auto' : 'w-full'} h-full`}>
            <MobileOfflineBanner />
            {children}
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden mobile-bottom-nav fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-fintech-card/80 backdrop-blur-lg border-t border-[#E8E5F0] dark:border-white/5 pb-safe z-40">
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

      {/* Help & Support Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#171326]/40 dark:bg-black/65 backdrop-blur-sm"
            onClick={() => setHelpOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                  <HelpCircle size={20} />
                </div>
                <h3 className="text-lg font-bold text-[#171326] dark:text-white">Help &amp; Support</h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1.5 rounded-lg text-[#9691A3] hover:text-[#171326] dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#6B667A] dark:text-slate-300 leading-relaxed">
              <p>
                <strong className="text-[#171326] dark:text-white">Global Search:</strong> Search across transactions, expenses, income, categories, and budgets from the top navigation bar.
              </p>
              <p>
                <strong className="text-[#171326] dark:text-white">Preferences &amp; Exports:</strong> Manage appearance, currency display, regional formats, notification alerts, and CSV/JSON exports in <Link to="/settings" onClick={() => setHelpOpen(false)} className="font-bold text-[#6D4AFF] dark:text-fintech-accent underline">Account Settings</Link>.
              </p>
              <p>
                <strong className="text-[#171326] dark:text-white">Support Contact:</strong> Reach the CoinKeeper LK team at <span className="font-semibold text-[#171326] dark:text-white">{BRAND.supportEmail}</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#6D4AFF] hover:bg-[#5B38EB] text-white dark:bg-fintech-accent dark:text-fintech-dark transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
