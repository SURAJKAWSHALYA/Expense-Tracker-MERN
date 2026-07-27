import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

function Profile() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="px-6 py-12 md:px-8 max-w-7xl mx-auto">
        <div className="mx-auto w-full max-w-3xl rounded-[32px] border border-indigo-200 bg-indigo-50/80 p-10 shadow-[0_30px_80px_rgba(79,70,229,0.08)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-slate-950">Profile</h1>
              <p className="mt-2 text-slate-700">Manage your account information and settings.</p>
            </div>
            <Link to="/dashboard" className="inline-flex items-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-900">
              Back to Dashboard
            </Link>
          </div>
          <div className="mt-10 space-y-6">
            <div className="rounded-[28px] border border-indigo-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-700">Account</p>
              <p className="mt-2 text-base text-slate-700">Username: <span className="font-semibold">User</span></p>
            </div>
            <div className="rounded-[28px] border border-indigo-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-700">Email</p>
              <p className="mt-2 text-base text-slate-700">your.email@example.com</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;

