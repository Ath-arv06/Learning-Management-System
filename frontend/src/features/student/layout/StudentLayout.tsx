import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { apiClient } from '../../../lib/api-client';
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
  User as UserIcon,
  Menu,
  X
} from 'lucide-react';

export const StudentLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    Array<{
      id: string;
      type: 'ASSIGNMENT' | 'ANNOUNCEMENT';
      courseCode: string | null;
      title: string;
      message: string;
      createdAt: string;
      unread: boolean;
    }>
  >([]);

  useEffect(() => {
    setMobileNavOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const fetchNotifications = () => {
      apiClient
        .get('/portal/student/notifications')
        .then((res) => {
          if (Array.isArray(res.data)) {
            setNotifications(res.data);
          }
        })
        .catch(() => {});
    };

    fetchNotifications();
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, []);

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
    <div className="min-h-screen bg-[#FDF8F6] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Warm Peach-Dusk Sidebar */}
      <aside
        className={`w-64 lg:w-60 bg-gradient-to-b from-[#F8B195]/30 via-[#FDF2EE] to-[#F3E7EE] text-[#355C7D] border-r border-[#F8B195]/50 flex flex-col fixed inset-y-0 left-0 z-40 shadow-sm transform transition-transform duration-200 ease-out ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="h-20 px-5 flex items-center justify-between border-b border-[#F8B195]/40">
          <img src="/logo.png" alt="Opt-Out LMS" className="h-11 w-auto object-contain" />
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-[#355C7D] hover:bg-[#F8B195]/30"
          >
            <X className="w-5 h-5" />
          </button>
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
                    ? 'bg-gradient-to-r from-[#355C7D] to-[#6C5B7B] text-white shadow-md shadow-[#355C7D]/20'
                    : 'text-[#355C7D] hover:bg-[#F8B195]/25 hover:text-[#2A4A65]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center space-x-3">
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#C06C84]'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isActive ? 'bg-[#F67280] text-white' : 'bg-[#F67280]/15 text-[#C06C84]'}`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Logout */}
        <div className="p-3 border-t border-[#F8B195]/40">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#355C7D] hover:bg-[#F67280]/15 hover:text-[#F67280] transition"
          >
            <LogOut className="w-4 h-4 text-[#C06C84]" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-60 flex-1 flex flex-col min-h-screen min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 bg-white/90 backdrop-blur-md border-b border-[#F8B195]/30 sticky top-0 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-xl text-[#355C7D] hover:bg-[#F8B195]/20 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1 max-w-xs sm:max-w-sm">
              <Search className="w-4 h-4 text-[#C06C84] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search courses..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-[#FDF8F6] border border-[#F8B195]/40 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F67280]/25 focus:border-[#C06C84] transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
            <div className="hidden sm:flex items-center space-x-2 text-xs font-semibold px-3 py-1.5 bg-[#F8B195]/20 text-[#355C7D] rounded-full border border-[#F8B195]/50">
              <span>Spring 2026 Term</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                title="Notifications & Assignment Deadlines"
                className="relative p-2 text-[#6C5B7B] hover:text-[#355C7D] hover:bg-[#F8B195]/20 rounded-xl transition-colors"
              >
                <Bell className="w-4 h-4" />
                {notifications.filter((n) => n.unread).length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#F67280] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {notifications.filter((n) => n.unread).length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      Notifications &amp; Deadlines
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/student/assignments');
                      }}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline"
                    >
                      View Assignments
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No notifications right now.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(n.type === 'ASSIGNMENT' ? '/student/assignments' : '/student/schedule');
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start space-x-3"
                        >
                          <span
                            className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                              n.type === 'ASSIGNMENT' ? 'bg-[#F67280]' : 'bg-[#355C7D]'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                              {n.courseCode && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700">
                                  {n.courseCode}
                                </span>
                              )}
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {n.title}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => navigate('/student/profile')}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-[#355C7D] to-[#C06C84] text-white flex items-center justify-center font-bold text-xs shadow-sm hover:opacity-90 transition overflow-hidden"
              title={user?.fullName || 'Profile'}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </button>
          </div>
        </header>

        {/* Nested View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
