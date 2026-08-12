import DashboardLayout from '../layouts/DashboardLayout';

function Profile() {
  return (
    <DashboardLayout rightSidebar={false}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>
          <p className="mt-2 text-slate-500 dark:text-indigo-200">Manage your account information and settings.</p>
        </div>
        
        <div className="bg-white dark:bg-[#1e1b4b] rounded-[24px] p-8 shadow-sm border border-slate-100 dark:border-white/5 space-y-6">
          <div className="rounded-[20px] border border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
            <p className="text-xs uppercase tracking-widest font-semibold text-slate-500 dark:text-indigo-200">Account</p>
            <p className="mt-2 text-base text-slate-800 dark:text-white font-medium">User</p>
          </div>
          <div className="rounded-[20px] border border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-6">
            <p className="text-xs uppercase tracking-widest font-semibold text-slate-500 dark:text-indigo-200">Email</p>
            <p className="mt-2 text-base text-slate-800 dark:text-white font-medium">your.email@example.com</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Profile;
