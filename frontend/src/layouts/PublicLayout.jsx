import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} AI Placement & Interview Preparation System. Designed for College Major Projects.</p>
          <p className="font-semibold text-slate-600">Empowering MCA & Engineering Students with AI Feedback</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
