import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  Award,
  Clock,
  Sparkles,
  LogOut,
  Bell,
  Search,
  CheckCircle,
  MessageSquare,
  User as UserIcon
} from 'lucide-react';

export const StudentLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/student', icon: LayoutDashboard, end: true },
    { name: 'My Courses', path: '/student/courses', icon: BookOpen },
    { name: 'Assignments', path: '/student/assignments', icon: Clock },
    { name: 'Calendar', path: '/student/schedule', icon: Calendar },
    { name: 'Grades', path: '/student/grades', icon: Award },
    { name: 'Certificates', path: '/student/certificates', icon: CheckCircle },
    { name: 'Discussion Forum', path: '/student/discussions', icon: MessageSquare },
    { name: 'AI Tutor', path: '/student/ai-assistant', icon: Sparkles, badge: 'AI' },
    { name: 'Profile', path: '/student/profile', icon: UserIcon },
  ];

  const initials = `${user?.firstName?.[0] || 'S'}${user?.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex">
      {/* Cool Ice-Blue Sidebar */}
      <aside className="w-60 bg-gradient-to-b from-[#E8F0FE] to-[#F1F5FD] text-[#0F1D42] border-r border-blue-200/70 flex flex-col fixed inset-y-0 z-30 shadow-sm">
        {/* Brand */}
        <div className="h-20 px-5 flex items-center border-b border-blue-200/60">
          <img src="/logo.png" alt="Opt-Out LMS" className="h-11 w-auto object-contain" />
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-[#1E293B] hover:bg-blue-100/70 hover:text-[#0F1D42]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center space-x-3">
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-blue-700'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-blue-600/15 text-blue-700'}`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Logout */}
        <div className="p-3 border-t border-blue-200/60">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#1E293B] hover:bg-rose-100/70 hover:text-rose-700 transition"
          >
            <LogOut className="w-4 h-4 text-slate-600" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="pl-60 flex-1 flex flex-col min-h-screen">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-20 px-8 flex items-center justify-between">
          <div className="relative w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full border border-blue-200/60">
              <span>Spring 2026 Term</span>
            </div>

            <button
              onClick={() => navigate('/student/schedule')}
              title="Notifications & Notices"
              className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full"></span>
            </button>

            <button
              onClick={() => navigate('/student/profile')}
              className="w-9 h-9 rounded-full bg-[#0F1D42] text-white flex items-center justify-center font-bold text-xs shadow-sm hover:bg-blue-600 transition"
              title={user?.fullName || 'Profile'}
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Nested View Content */}
        <main className="flex-1 p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
