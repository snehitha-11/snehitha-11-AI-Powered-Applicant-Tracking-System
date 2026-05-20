import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHome, FiSearch, FiBriefcase, FiFileText, FiBarChart2, FiUsers, FiPlusCircle, FiLogOut, FiChevronDown, FiMenu, FiX } from 'react-icons/fi';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 z-50 w-full bg-white/80 backdrop-blur-lg border-b border-blue-50 h-16 flex items-center justify-between px-8 shadow-sm">
      <Link to="/" className="flex items-center space-x-3">
        <div className="w-11 h-11 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-blue-100">
          H
        </div>
        <span className="text-2xl font-black text-slate-900 tracking-tighter">HireFlow</span>
      </Link>

      <div className="flex items-center space-x-6">
        <div className="hidden md:flex items-center space-x-2.5 px-5 py-2 bg-blue-50 rounded-full border border-blue-100">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-xs font-black text-blue-700 uppercase tracking-widest">AI Sync Enabled</span>
        </div>

        <div className="relative">
          <button 
            className="flex items-center space-x-3 p-1 rounded-xl hover:bg-slate-50 transition-all duration-300"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {user?.fullName?.charAt(0)?.toUpperCase()}
            </div>
            <FiChevronDown className={`text-slate-400 transition-transform duration-300 ${menuOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <motion.div 
                  className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-20"
                  initial={{ opacity: 0, scale: 0.95, y: 10 }} 
                  animate={{ opacity: 1, scale: 1, y: 0 }} 
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                >
                  <div className="px-5 py-4 border-b border-slate-50 mb-1">
                    <p className="text-base font-black text-slate-900">{user?.fullName}</p>
                    <p className="text-xs text-blue-700 uppercase tracking-widest font-black mt-1">{user?.role}</p>
                  </div>
                  <button onClick={handleLogout} className="w-full text-left px-5 py-3 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl flex items-center transition-all uppercase tracking-widest">
                    <FiLogOut className="mr-3 text-lg" /> Sign Out
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
}

const sidebarLinks = {
  candidate: [
    { to: '/candidate/dashboard', icon: <FiHome />, label: 'Dashboard' },
    { to: '/candidate/jobs', icon: <FiSearch />, label: 'Find Jobs' },
    { to: '/candidate/applications', icon: <FiBriefcase />, label: 'Applications' },
    { to: '/candidate/resume', icon: <FiFileText />, label: 'My Resume' },
  ],
  recruiter: [
    { to: '/recruiter/dashboard', icon: <FiBarChart2 />, label: 'Overview' },
    { to: '/recruiter/jobs', icon: <FiBriefcase />, label: 'Job Manager' },
    { to: '/recruiter/jobs/create', icon: <FiPlusCircle />, label: 'Create Job' },
  ],
  admin: [
    { to: '/admin/dashboard', icon: <FiBarChart2 />, label: 'Metrics' },
    { to: '/admin/users', icon: <FiUsers />, label: 'User Directory' },
  ],
};

export function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const links = sidebarLinks[user?.role] || [];

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-64px)] w-64 bg-white border-r border-slate-100 hidden lg:flex flex-col py-8">
      <nav className="flex-1 px-4 space-y-2">
        {links.map(link => {
          const isActive = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center space-x-3.5 px-5 py-3.5 rounded-2xl transition-all group relative ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                  : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              <span className={`text-2xl ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-blue-600'}`}>
                {link.icon}
              </span>
              <span className="text-base font-black uppercase tracking-wider">{link.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute left-1 w-1 h-5 bg-white rounded-full"
                />
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex pt-16">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-8 lg:p-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-6xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
