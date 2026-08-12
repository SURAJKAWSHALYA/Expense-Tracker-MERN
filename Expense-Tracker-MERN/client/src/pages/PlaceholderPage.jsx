import React from 'react';
import DashboardLayout from '../layouts/DashboardLayout';

export default function PlaceholderPage({ title }) {
  return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center h-[70vh] text-center">
        <div className="w-20 h-20 bg-fintech-card rounded-full flex items-center justify-center mb-6 shadow-glow">
          <span className="text-3xl">🚧</span>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
        <p className="text-fintech-muted">This page is under construction and will be available soon.</p>
      </div>
    </DashboardLayout>
  );
}
