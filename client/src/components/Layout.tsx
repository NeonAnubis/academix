import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  HiOutlineHome, HiOutlineAcademicCap, HiOutlineUsers, HiOutlineChartBar,
  HiOutlineCreditCard, HiOutlineCog, HiOutlineBell, HiOutlineLogout,
  HiOutlineMenu, HiOutlineChatAlt2, HiOutlineClipboardList,
  HiOutlineSpeakerphone, HiOutlineCalendar, HiOutlineLightningBolt,
  HiOutlineBadgeCheck, HiOutlineChatAlt, HiOutlineQuestionMarkCircle,
  HiOutlineTrendingUp, HiOutlineColorSwatch,
} from 'react-icons/hi';

const Layout = () => {
  const { user, tenant, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const adminLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { path: '/courses', label: 'Courses', icon: HiOutlineAcademicCap },
    { path: '/users', label: 'Users', icon: HiOutlineUsers },
    { path: '/assignments', label: 'Assignments', icon: HiOutlineClipboardList },
    { path: '/grades', label: 'Grades', icon: HiOutlineChartBar },
    { path: '/analytics', label: 'Analytics', icon: HiOutlineTrendingUp },
    { path: '/calendar', label: 'Calendar', icon: HiOutlineCalendar },
    { path: '/discussions', label: 'Discussions', icon: HiOutlineChatAlt },
    { path: '/announcements', label: 'Announcements', icon: HiOutlineSpeakerphone },
    { path: '/certificates', label: 'Certificates', icon: HiOutlineBadgeCheck },
    { path: '/leaderboard', label: 'Leaderboard', icon: HiOutlineLightningBolt },
    { path: '/billing', label: 'Billing', icon: HiOutlineCreditCard },
    { path: '/ai-tutor', label: 'AI Tutor', icon: HiOutlineChatAlt2 },
    { path: '/tenant-settings', label: 'Institution', icon: HiOutlineColorSwatch },
    { path: '/help', label: 'Help Center', icon: HiOutlineQuestionMarkCircle },
    { path: '/settings', label: 'Settings', icon: HiOutlineCog },
  ];

  const instructorLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { path: '/courses', label: 'My Courses', icon: HiOutlineAcademicCap },
    { path: '/assignments', label: 'Assignments', icon: HiOutlineClipboardList },
    { path: '/grades', label: 'Grades', icon: HiOutlineChartBar },
    { path: '/calendar', label: 'Calendar', icon: HiOutlineCalendar },
    { path: '/discussions', label: 'Discussions', icon: HiOutlineChatAlt },
    { path: '/announcements', label: 'Announcements', icon: HiOutlineSpeakerphone },
    { path: '/certificates', label: 'Certificates', icon: HiOutlineBadgeCheck },
    { path: '/ai-tutor', label: 'AI Assistant', icon: HiOutlineChatAlt2 },
    { path: '/help', label: 'Help Center', icon: HiOutlineQuestionMarkCircle },
    { path: '/settings', label: 'Settings', icon: HiOutlineCog },
  ];

  const studentLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { path: '/courses', label: 'Courses', icon: HiOutlineAcademicCap },
    { path: '/my-courses', label: 'My Courses', icon: HiOutlineClipboardList },
    { path: '/calendar', label: 'Calendar', icon: HiOutlineCalendar },
    { path: '/assignments', label: 'Assignments', icon: HiOutlineClipboardList },
    { path: '/grades', label: 'My Grades', icon: HiOutlineChartBar },
    { path: '/discussions', label: 'Discussions', icon: HiOutlineChatAlt },
    { path: '/leaderboard', label: 'Leaderboard', icon: HiOutlineLightningBolt },
    { path: '/certificates', label: 'Certificates', icon: HiOutlineBadgeCheck },
    { path: '/announcements', label: 'Announcements', icon: HiOutlineSpeakerphone },
    { path: '/ai-tutor', label: 'AI Tutor', icon: HiOutlineChatAlt2 },
    { path: '/help', label: 'Help Center', icon: HiOutlineQuestionMarkCircle },
    { path: '/settings', label: 'Settings', icon: HiOutlineCog },
  ];

  const links = user?.role === 'admin' || user?.role === 'super_admin'
    ? adminLinks : user?.role === 'instructor' ? instructorLinks : studentLinks;

  return (
    <div className="min-h-screen bg-dark-50 flex">
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-dark-900 text-white transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-dark-700">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-300 flex items-center justify-center">
                <HiOutlineAcademicCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Academix</h1>
                <p className="text-xs text-dark-400">{tenant?.name}</p>
              </div>
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
            {links.map((link) => {
              const isActive = location.pathname === link.path || (link.path !== '/dashboard' && location.pathname.startsWith(link.path));
              return (
                <Link key={link.path} to={link.path} onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                    isActive ? 'bg-primary-300/10 text-primary-300' : 'text-dark-300 hover:bg-dark-800 hover:text-white'
                  }`}>
                  <link.icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-dark-700">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-10 h-10 rounded-full bg-primary-300/20 flex items-center justify-center">
                <span className="text-primary-300 font-semibold">{user?.first_name?.[0]}{user?.last_name?.[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.first_name} {user?.last_name}</p>
                <p className="text-xs text-dark-400 capitalize">{user?.role?.replace('_', ' ')}</p>
              </div>
              <button onClick={handleLogout} className="text-dark-400 hover:text-red-400 transition-colors">
                <HiOutlineLogout className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen">
        <header className="bg-white border-b border-dark-100 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-dark-500 hover:text-dark-900">
            <HiOutlineMenu className="w-6 h-6" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <Link to="/notifications" className="relative text-dark-400 hover:text-dark-900 transition-colors">
              <HiOutlineBell className="w-6 h-6" />
            </Link>
            <div className="w-9 h-9 rounded-full bg-primary-300/20 flex items-center justify-center">
              <span className="text-primary-300 font-semibold text-sm">{user?.first_name?.[0]}{user?.last_name?.[0]}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6"><Outlet /></main>
      </div>
    </div>
  );
};

export default Layout;
