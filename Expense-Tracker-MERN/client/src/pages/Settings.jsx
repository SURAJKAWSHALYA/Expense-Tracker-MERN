import DashboardLayout from '../layouts/DashboardLayout';

function Settings() {
  return (
    <DashboardLayout rightSidebar={false}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="mt-2 text-slate-500 dark:text-indigo-200">Configure your app preferences.</p>
        </div>
        
        <div className="bg-white dark:bg-[#1e1b4b] rounded-[24px] p-8 shadow-sm border border-slate-100 dark:border-white/5 flex items-center justify-center min-h-[300px]">
           <p className="text-slate-500 dark:text-indigo-200">Settings coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Settings;
