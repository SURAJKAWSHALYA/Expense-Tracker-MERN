import { useCallback, useEffect, useState } from 'react';
import { Bell, CreditCard, ShieldAlert, Users } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { getAdminOverview, triggerExpiringReminders } from '../services/billingService';

export default function AdminBilling() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState('users');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminOverview();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Administrator access is required to view this dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSendExpiryReminders = async () => {
    setNotice('');
    try {
      const res = await triggerExpiringReminders();
      setNotice(`Sent ${res.sentCount || 0} expiring subscription reminder email(s).`);
      loadOverview();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to trigger reminders.');
    }
  };

  if (user && user.role !== 'admin') {
    return (
      <DashboardLayout rightSidebar={false} showFab={false}>
        <div className="max-w-xl mx-auto mt-12 glass-card rounded-3xl p-8 text-center space-y-3">
          <ShieldAlert className="h-10 w-10 text-[#DC2626] mx-auto" />
          <h1 className="text-xl font-black text-[#171326] dark:text-white">Administrator Access Required</h1>
          <p className="text-xs text-[#6B667A] dark:text-slate-300">
            This management panel is permission-protected on both frontend and backend APIs.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout rightSidebar={false} showFab={false}>
      <div className="flex flex-col gap-6 pb-12 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#171326] dark:text-white">
              Admin Billing &amp; Subscriptions
            </h1>
            <p className="text-sm text-[#6B667A] dark:text-fintech-muted mt-1">
              Auditable overview of registered users, plans, PayHere transactions, and failed payments.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSendExpiryReminders}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-slate-950"
          >
            <Bell size={14} /> Send Expiring Reminders
          </button>
        </div>

        {notice && (
          <div className="px-4 py-3 rounded-2xl text-xs font-semibold bg-[#F0FDF4] text-[#16A34A] border border-[#16A34A]/20">
            {notice}
          </div>
        )}

        {error && (
          <div className="px-4 py-3 rounded-2xl text-xs font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#DC2626]/20">
            {error}
          </div>
        )}

        {loading || !data ? (
          <div className="h-48 rounded-3xl bg-[#E8E5F0]/60 dark:bg-white/5 animate-pulse" />
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-card p-5 rounded-2xl">
                <p className="text-xs font-bold text-[#6B667A] uppercase">Registered Users</p>
                <p className="text-2xl font-black text-[#171326] dark:text-white mt-1">{data.summary.totalUsers}</p>
              </div>
              <div className="glass-card p-5 rounded-2xl">
                <p className="text-xs font-bold text-[#6B667A] uppercase">Active Paid Plans</p>
                <p className="text-2xl font-black text-[#16A34A] dark:text-lime-400 mt-1">{data.summary.activePaidSubscriptions}</p>
              </div>
              <div className="glass-card p-5 rounded-2xl">
                <p className="text-xs font-bold text-[#6B667A] uppercase">Total Payments</p>
                <p className="text-2xl font-black text-[#6D4AFF] dark:text-yellow-400 mt-1">{data.summary.totalPaymentTransactions}</p>
              </div>
              <div className="glass-card p-5 rounded-2xl">
                <p className="text-xs font-bold text-[#6B667A] uppercase">Failed / Chargebacks</p>
                <p className="text-2xl font-black text-[#DC2626] mt-1">{data.summary.failedPaymentCount}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'users', label: `Users (${data.users.length})`, icon: Users },
                { id: 'subscriptions', label: `Subscriptions (${data.subscriptions.length})`, icon: CreditCard },
                { id: 'payments', label: `Payments (${data.payments.length})`, icon: CreditCard },
                { id: 'failed', label: `Failed Payments (${data.failedPayments.length})`, icon: ShieldAlert },
                { id: 'audit', label: `Audit Logs (${data.auditLogs.length})`, icon: ShieldAlert },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                    tab === item.id
                      ? 'bg-[#6D4AFF] text-white dark:bg-yellow-400 dark:text-slate-950'
                      : 'bg-white dark:bg-white/5 border border-[#E8E5F0] dark:border-white/10 text-[#6B667A] dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="glass-card rounded-3xl p-6 overflow-x-auto">
              {tab === 'users' && (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E5F0] dark:border-white/10 text-[#6B667A]">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Email</th>
                      <th className="py-2 pr-4">Provider</th>
                      <th className="py-2 pr-4">Plan</th>
                      <th className="py-2 pr-4">Verified</th>
                      <th className="py-2">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E5F0]/60 dark:divide-white/5">
                    {data.users.map((u) => (
                      <tr key={u._id}>
                        <td className="py-2.5 pr-4 font-bold text-[#171326] dark:text-white">{u.fullName}</td>
                        <td className="py-2.5 pr-4">{u.email}</td>
                        <td className="py-2.5 pr-4 uppercase">{u.authProvider}</td>
                        <td className="py-2.5 pr-4 uppercase font-bold">{u.subscription?.planId || 'free'} ({u.subscription?.status || 'active'})</td>
                        <td className="py-2.5 pr-4">{u.isVerified ? 'Yes' : 'No'}</td>
                        <td className="py-2.5">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {tab === 'subscriptions' && (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E5F0] dark:border-white/10 text-[#6B667A]">
                      <th className="py-2 pr-4">Order ID</th>
                      <th className="py-2 pr-4">User</th>
                      <th className="py-2 pr-4">Plan</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Amount</th>
                      <th className="py-2">Expiry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E5F0]/60 dark:divide-white/5">
                    {data.subscriptions.map((s) => (
                      <tr key={s._id}>
                        <td className="py-2.5 pr-4 font-mono font-bold">{s.orderId}</td>
                        <td className="py-2.5 pr-4">{s.user?.email || '—'}</td>
                        <td className="py-2.5 pr-4 uppercase">{s.planId} ({s.billingCycle})</td>
                        <td className="py-2.5 pr-4 uppercase font-bold">{s.status}</td>
                        <td className="py-2.5 pr-4">{s.currency} {Number(s.amount || 0).toLocaleString()}</td>
                        <td className="py-2.5">{s.currentPeriodEnd ? new Date(s.currentPeriodEnd).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {(tab === 'payments' || tab === 'failed') && (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E5F0] dark:border-white/10 text-[#6B667A]">
                      <th className="py-2 pr-4">Order ID</th>
                      <th className="py-2 pr-4">User</th>
                      <th className="py-2 pr-4">Amount</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Reason / Ref</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E5F0]/60 dark:divide-white/5">
                    {(tab === 'failed' ? data.failedPayments : data.payments).map((p) => (
                      <tr key={p._id}>
                        <td className="py-2.5 pr-4 font-mono font-bold">{p.orderId}</td>
                        <td className="py-2.5 pr-4">{p.user?.email || '—'}</td>
                        <td className="py-2.5 pr-4">{p.currency} {Number(p.amount || 0).toLocaleString()}</td>
                        <td className="py-2.5 pr-4 uppercase font-bold">{p.status}</td>
                        <td className="py-2.5 pr-4">{p.failureReason || p.paymentId || '—'}</td>
                        <td className="py-2.5">{new Date(p.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {tab === 'audit' && (
                <div className="space-y-2">
                  {data.auditLogs.map((log) => (
                    <div key={log._id} className="text-xs border-b border-[#E8E5F0]/50 dark:border-white/5 py-2 flex justify-between gap-4">
                      <span>
                        <strong className="text-[#171326] dark:text-white">{log.action}</strong> · {log.detail} ({log.adminUser?.email})
                      </span>
                      <span className="text-[#6B667A]">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
