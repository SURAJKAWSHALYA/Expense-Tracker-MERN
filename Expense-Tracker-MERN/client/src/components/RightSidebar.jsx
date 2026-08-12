import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function RightSidebar() {
  return (
    <div className="h-full w-full bg-slate-100 dark:bg-[#0f172a] border-l border-slate-200 dark:border-white/5 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
      
      {/* Financial Record */}
      <div className="bg-white dark:bg-[#1e1b4b] rounded-[24px] p-6 shadow-sm border border-slate-200 dark:border-white/5">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 text-center">Financial record</h3>
        
        <div className="relative flex justify-center items-center mb-6">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle cx="64" cy="64" r="56" className="stroke-slate-100 dark:stroke-indigo-950" strokeWidth="12" fill="none" />
            <circle cx="64" cy="64" r="56" className="stroke-indigo-500 dark:stroke-yellow-400" strokeWidth="12" fill="none" strokeDasharray="351.85" strokeDashoffset="70.37" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-slate-800 dark:text-white">80%</span>
            <span className="text-[10px] text-slate-500 dark:text-indigo-200">Total Count</span>
          </div>
        </div>

        <div className="flex justify-between items-center text-xs text-slate-600 dark:text-indigo-200 px-2">
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-indigo-500 dark:bg-indigo-400"></div>
              <span>Emergency</span>
            </div>
            <span className="font-bold text-slate-800 dark:text-white">60%</span>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-indigo-900/50"></div>
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-indigo-200 dark:bg-yellow-400"></div>
              <span>Spending</span>
            </div>
            <span className="font-bold text-slate-800 dark:text-white">40%</span>
          </div>
        </div>
        
        <Link to="/expenses" className="block text-center w-full mt-6 py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-yellow-400 text-xs font-semibold rounded-xl transition-colors">
          View all Record
        </Link>
      </div>

      {/* Total Savings */}
      <div className="bg-white dark:bg-[#1e1b4b] rounded-[24px] p-6 shadow-sm border border-slate-200 dark:border-white/5 flex items-center gap-4">
        <div className="relative shrink-0">
          <svg className="w-16 h-16 transform -rotate-90">
            <circle cx="32" cy="32" r="28" className="stroke-slate-100 dark:stroke-indigo-950" strokeWidth="6" fill="none" />
            <circle cx="32" cy="32" r="28" className="stroke-indigo-500 dark:stroke-white" strokeWidth="6" fill="none" strokeDasharray="175.93" strokeDashoffset="105.56" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-bold text-slate-800 dark:text-white">40%</span>
          </div>
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white">Total Savings</h4>
          <p className="text-[10px] text-slate-500 dark:text-indigo-200 mt-1">Based on our calculations</p>
          <p className="text-[10px] font-medium text-slate-600 dark:text-slate-300 mt-2 leading-tight">
            You spent $ 824,94 more then previous month
          </p>
        </div>
      </div>

      {/* Monthly Goal */}
      <div className="bg-white dark:bg-[#1e1b4b] rounded-[24px] p-6 shadow-sm border border-slate-200 dark:border-white/5">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">Monthly goal</h4>
            <p className="text-[10px] text-slate-500 dark:text-indigo-200">Your fixed limit</p>
          </div>
          <div className="relative shrink-0">
            <svg className="w-12 h-12 transform -rotate-90">
              <circle cx="24" cy="24" r="20" className="stroke-slate-100 dark:stroke-indigo-950" strokeWidth="5" fill="none" />
              <circle cx="24" cy="24" r="20" className="stroke-rose-500 dark:stroke-rose-400" strokeWidth="5" fill="none" strokeDasharray="125.66" strokeDashoffset="104.3" strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-slate-800 dark:text-white">17%</span>
            </div>
          </div>
        </div>
        <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 text-center">
          There is $ 120,20 left to your set monthly limit
        </p>
      </div>

      {/* Upgrade Banner */}
      <div className="bg-gradient-to-br from-indigo-900 to-indigo-950 dark:from-[#0f172a] dark:to-[#020617] rounded-[24px] p-6 shadow-md border border-indigo-800/50 flex flex-col items-center text-center mt-auto">
        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-4">
          <Shield className="text-yellow-400" size={24} />
        </div>
        <h4 className="text-lg font-bold text-white mb-2">Cash Back Up to<br />25%</h4>
        <p className="text-xs text-indigo-200 mb-6">Up Grade your plan and get more saving</p>
        <Link to="/settings" className="px-6 py-2 bg-yellow-400 hover:bg-yellow-500 text-slate-900 text-xs font-bold rounded-full transition-colors shadow-lg shadow-yellow-400/20 inline-block text-center">
          Up Grade
        </Link>
      </div>
      
    </div>
  );
}
