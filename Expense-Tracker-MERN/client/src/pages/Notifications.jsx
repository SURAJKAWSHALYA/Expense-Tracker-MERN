import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
} from '../services/notificationService';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
  Receipt,
  AlertTriangle,
  ShieldAlert,
  Target,
  ArrowUpRight,
  ShieldCheck,
  Inbox,
} from 'lucide-react';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
];

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Categories' },
  { id: 'expense', label: 'Expenses' },
  { id: 'budget', label: 'Budgets' },
  { id: 'goal', label: 'Goals' },
  { id: 'income', label: 'Income' },
  { id: 'account', label: 'Account' },
];

function formatDateTime(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getNotificationIcon(item) {
  if (item.category === 'budget') {
    return item.severity === 'danger' ? <ShieldAlert size={18} /> : <AlertTriangle size={18} />;
  }
  if (item.category === 'goal') return <Target size={18} />;
  if (item.category === 'income') return <ArrowUpRight size={18} />;
  if (item.category === 'account') return <ShieldCheck size={18} />;
  return <Receipt size={18} />;
}

function getSeverityStyles(severity) {
  switch (severity) {
    case 'danger':
      return 'bg-red-100 text-[#DC2626] dark:bg-red-500/20 dark:text-red-400';
    case 'warning':
      return 'bg-amber-100 text-[#D97706] dark:bg-yellow-500/20 dark:text-yellow-400';
    case 'success':
      return 'bg-[#ECFCCB] text-[#16A34A] dark:bg-fintech-accent/20 dark:text-fintech-accent';
    default:
      return 'bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-indigo-300';
  }
}

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNotifications({
        status: statusFilter,
        category: categoryFilter,
        limit: 100,
      });
      setNotifications(Array.isArray(res?.data) ? res.data : []);
      setUnreadCount(res?.unreadCount || 0);
      setCategoryCounts(res?.categoryCounts || {});
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const onUpdated = () => {
      loadNotifications();
    };
    window.addEventListener('coinkeeper:notifications-updated', onUpdated);
    return () => window.removeEventListener('coinkeeper:notifications-updated', onUpdated);
  }, [loadNotifications]);

  const handleMarkRead = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      if (typeof res?.unreadCount === 'number') {
        setUnreadCount(res.unreadCount);
      }
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    if (busyAction || unreadCount === 0) return;
    setBusyAction(true);
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all notifications read:', err);
    } finally {
      setBusyAction(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      if (typeof res?.unreadCount === 'number') {
        setUnreadCount(res.unreadCount);
      }
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const handleClearAll = async () => {
    if (busyAction) return;
    setBusyAction(true);
    try {
      await clearAllNotifications();
      setNotifications([]);
      setUnreadCount(0);
      setCategoryCounts({ all: 0, expense: 0, budget: 0, goal: 0, income: 0, account: 0 });
      setConfirmClear(false);
    } catch (err) {
      console.error('Failed to clear notifications:', err);
    } finally {
      setBusyAction(false);
    }
  };

  const handleCardClick = async (item) => {
    if (!item.isRead) {
      try {
        await markNotificationAsRead(item._id);
      } catch {
        // Proceed with navigation cleanly
      }
    }
    navigate(item.link || '/dashboard');
  };

  return (
    <DashboardLayout rightSidebar={false}>
      <div className="flex flex-col gap-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">
                Notifications
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F0EBFF] text-[#6D4AFF] dark:bg-fintech-primary/20 dark:text-fintech-accent">
                {unreadCount} unread
              </span>
            </div>
            <p className="text-[#6B667A] dark:text-fintech-muted mt-1">
              Stay updated on expenses, budget thresholds, savings goals, income, and account security.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={loadNotifications}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-[#E8E5F0] text-[#6B667A] hover:text-[#6D4AFF] dark:bg-white/5 dark:border-white/10 dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={busyAction || unreadCount === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#F0EBFF] text-[#6D4AFF] hover:bg-[#6D4AFF] hover:text-white dark:bg-fintech-primary/20 dark:text-fintech-accent dark:hover:bg-fintech-accent dark:hover:text-fintech-dark transition-all disabled:opacity-50"
            >
              <CheckCheck size={14} />
              Mark All Read
            </button>

            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={busyAction || (categoryCounts.all || notifications.length) === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FEF2F2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white dark:bg-red-500/15 dark:text-red-400 dark:hover:bg-red-500 dark:hover:text-white transition-all disabled:opacity-50"
            >
              <Trash2 size={14} />
              Clear All
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex bg-[#F5F6FA] dark:bg-white/5 p-1 rounded-xl w-fit">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  statusFilter === tab.id
                    ? 'bg-[#6D4AFF] text-white dark:bg-fintech-primary shadow-sm'
                    : 'text-[#6B667A] hover:text-[#171326] dark:text-fintech-muted dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((cat) => {
              const count = categoryCounts[cat.id];
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? 'bg-[#6D4AFF] text-white border-[#6D4AFF] dark:bg-fintech-accent dark:text-fintech-dark dark:border-fintech-accent'
                      : 'bg-white border-[#E8E5F0] text-[#6B667A] hover:border-[#6D4AFF]/40 hover:text-[#6D4AFF] dark:bg-white/5 dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  <span>{cat.label}</span>
                  {typeof count === 'number' && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${active ? 'bg-white/20 text-current' : 'bg-[#F5F6FA] dark:bg-white/10'}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-[#E8E5F0]/70 dark:bg-white/5 animate-pulse"
              />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="glass-card rounded-2xl py-16 px-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#F0EBFF] text-[#6D4AFF] dark:bg-white/5 dark:text-fintech-accent flex items-center justify-center">
              {statusFilter === 'unread' ? <Bell size={28} /> : <Inbox size={28} />}
            </div>
            <h3 className="text-lg font-bold text-[#171326] dark:text-white">
              {statusFilter === 'unread' ? 'No unread notifications' : 'No notifications found'}
            </h3>
            <p className="text-sm text-[#6B667A] dark:text-fintech-muted mt-1 max-w-md mx-auto">
              {statusFilter !== 'all' || categoryFilter !== 'all'
                ? 'Try changing your status or category filters to view older notification history.'
                : 'Notifications for new expenses, budget alerts, savings goals, income, and security updates will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item) => (
              <div
                key={item._id}
                onClick={() => handleCardClick(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(item);
                  }
                }}
                className={`glass-card p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-all border ${
                  item.isRead
                    ? 'opacity-80 hover:opacity-100 border-[#E8E5F0] dark:border-white/5'
                    : 'border-[#6D4AFF]/35 bg-[#F8F7FF] dark:bg-white/[0.06] dark:border-fintech-primary/40 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className={`p-3 rounded-xl shrink-0 ${getSeverityStyles(item.severity)}`}>
                    {getNotificationIcon(item)}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#6D4AFF] dark:bg-fintech-accent shrink-0" />
                      )}
                      <h3 className="text-sm sm:text-base font-bold text-[#171326] dark:text-white">
                        {item.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F5F6FA] text-[#6B667A] dark:bg-white/10 dark:text-slate-300">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#6B667A] dark:text-slate-300">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-[#9691A3] dark:text-fintech-muted">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {!item.isRead && (
                    <button
                      type="button"
                      onClick={(e) => handleMarkRead(e, item._id)}
                      title="Mark as read"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F0EBFF] text-[#6D4AFF] hover:bg-[#6D4AFF] hover:text-white dark:bg-fintech-primary/20 dark:text-fintech-accent dark:hover:bg-fintech-accent dark:hover:text-fintech-dark transition-colors"
                    >
                      <Check size={13} />
                      Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, item._id)}
                    title="Delete notification"
                    className="p-2 rounded-xl bg-[#F5F6FA] text-[#6B667A] hover:text-[#DC2626] hover:bg-[#FEF2F2] dark:bg-white/5 dark:text-fintech-muted dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clear All Confirmation Modal */}
      {confirmClear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#171326]/35 dark:bg-black/60 backdrop-blur-sm"
            onClick={() => setConfirmClear(false)}
          />
          <div className="relative bg-white dark:bg-fintech-card border border-[#E8E5F0] dark:border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-bold text-[#171326] dark:text-white mb-2">
              Clear All Notifications?
            </h3>
            <p className="text-sm text-[#6B667A] dark:text-fintech-muted mb-6">
              This will permanently remove all notifications from your history.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#F5F6FA] hover:bg-[#E8E5F0] text-[#171326] dark:bg-white/5 dark:hover:bg-white/10 dark:text-white font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={busyAction}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-colors disabled:opacity-60"
              >
                {busyAction ? 'Clearing...' : 'Clear All'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
