import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Code2,
  Bot,
  FileText,
  BarChart3,
  Lightbulb,
  User,
  Users,
  Database,
  MonitorPlay,
  Terminal,
  Calendar,
  Target,
  Building2,
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const studentLinks = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Mock Interview', to: '/interview', icon: Bot },
    { name: 'Company Prep', to: '/companies', icon: Building2 },
    { name: 'Study Roadmap', to: '/roadmap', icon: Calendar },
    { name: 'Practice Tests', to: '/practice', icon: Code2 },
    { name: 'Coding Lab', to: '/coding', icon: Terminal },
    { name: 'Skill Gap Analyzer', to: '/skills', icon: Target },
    { name: 'Resume & Analysis', to: '/resume', icon: FileText },
    { name: 'Performance & Weakness', to: '/performance', icon: BarChart3 },
    { name: 'Recommendations', to: '/recommendations', icon: Lightbulb },
    { name: 'My Profile', to: '/profile', icon: User },
  ];

  const adminLinks = [
    { name: 'Admin Overview', to: '/admin', icon: LayoutDashboard },
    { name: 'Student Roster', to: '/admin/students', icon: Users },
    { name: 'Question Bank', to: '/admin/questions', icon: Database },
    { name: 'Company Tracks', to: '/admin/companies', icon: Building2 },
    { name: 'Interview Monitor', to: '/admin/interviews', icon: MonitorPlay },
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] flex flex-col p-4 shrink-0">
      <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded-lg">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Workspace</p>
        <div className="flex items-center gap-2 mt-1">
          <div className={`w-2 h-2 rounded-full ${isAdmin ? 'bg-blue-600' : 'bg-emerald-500'}`} />
          <p className="text-xs font-bold text-slate-800 truncate">
            {isAdmin ? 'Placement Officer Portal' : user?.name || 'Student Portal'}
          </p>
        </div>
      </div>

      <nav className="space-y-1 flex-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/dashboard' || link.to === '/admin'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.name}</span>
              </div>
            </NavLink>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-slate-200">
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-left">
          <p className="text-xs font-semibold text-slate-800">Placement Preparation</p>
          <p className="text-[11px] text-slate-500 mt-0.5">AI Adaptive Suite</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
