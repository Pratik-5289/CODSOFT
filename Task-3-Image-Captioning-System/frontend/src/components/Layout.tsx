import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard,
  Sparkles,
  History,
  User,
  ShieldAlert,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Generate AI', path: '/caption', icon: Sparkles },
    { name: 'History Logs', path: '/history', icon: History },
    { name: 'My Profile', path: '/profile', icon: User },
  ];

  // If user is admin, append Admin Panel
  if (user?.role === 'admin') {
    menuItems.push({ name: 'Admin Control', path: '/admin', icon: ShieldAlert });
  }

  const handleLogout = () => {
    logout();
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0B132B] text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* 1. Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col w-64 border-r transition-colors duration-300 ${theme === 'dark' ? 'bg-[#1C2541] border-slate-800' : 'bg-white border-slate-200'}`}>
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 gap-3 border-b dark:border-slate-800 border-slate-100">
          <Compass className="h-8 w-8 text-brand-cyan animate-pulse" />
          <span className="font-bold text-lg tracking-wider bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">
            CAPTION.AI
          </span>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 py-6 px-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = router.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path} className="block">
                <span
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-blue to-brand-cyan text-white shadow-lg shadow-brand-blue/15 scale-[1.02]'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Theme and Account Footer */}
        <div className="p-4 border-t dark:border-slate-800 border-slate-100 space-y-4">
          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl border dark:border-slate-800 border-slate-200 dark:hover:bg-slate-800 hover:bg-slate-100 transition-colors"
          >
            <span className="text-sm font-medium">Toggle Appearance</span>
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-yellow-400" />
            ) : (
              <Moon className="h-5 w-5 text-brand-navy" />
            )}
          </button>

          {/* User Sign out */}
          <div className="flex items-center justify-between px-2">
            <div className="truncate pr-2">
              <p className="text-sm font-semibold truncate">{user?.username}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{user?.role} account</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl dark:bg-slate-800 bg-slate-100 hover:bg-red-500 hover:text-white dark:hover:bg-red-500 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Mobile Nav Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
            />
            {/* Nav Drawer body */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className={`fixed top-0 bottom-0 left-0 w-64 z-50 flex flex-col md:hidden transition-colors duration-300 ${
                theme === 'dark' ? 'bg-[#1C2541] border-r border-slate-800' : 'bg-white border-r border-slate-200'
              }`}
            >
              <div className="h-16 flex items-center justify-between px-6 border-b dark:border-slate-800 border-slate-100">
                <div className="flex items-center gap-3">
                  <Compass className="h-7 w-7 text-brand-cyan" />
                  <span className="font-bold text-lg tracking-wider bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">
                    CAPTION.AI
                  </span>
                </div>
                <button onClick={() => setIsMobileOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Links */}
              <nav className="flex-1 py-6 px-4 space-y-1">
                {menuItems.map((item) => {
                  const isActive = router.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link key={item.path} href={item.path} onClick={() => setIsMobileOpen(false)} className="block">
                      <span
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                          isActive
                            ? 'bg-gradient-to-r from-brand-blue to-brand-cyan text-white shadow-lg'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {item.name}
                      </span>
                    </Link>
                  );
                })}
              </nav>

              {/* Drawer Footer */}
              <div className="p-4 border-t dark:border-slate-800 border-slate-100 space-y-4">
                <button
                  onClick={() => {
                    toggleTheme();
                    setIsMobileOpen(false);
                  }}
                  className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl border dark:border-slate-800 border-slate-200 transition-colors"
                >
                  <span className="text-sm font-medium">Appearance</span>
                  {theme === 'dark' ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5" />}
                </button>

                <div className="flex items-center justify-between px-2">
                  <div className="truncate">
                    <p className="text-sm font-semibold truncate">{user?.username}</p>
                    <p className="text-xs text-slate-400 capitalize">{user?.role} level</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-xl dark:bg-slate-800 bg-slate-100 hover:bg-red-500 hover:text-white transition-colors"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 3. Main Workspace Area */}
      <div className="flex-1 flex flex-col overflow-x-hidden">
        {/* Mobile Header Bar */}
        <header className={`h-16 flex md:hidden items-center justify-between px-6 border-b transition-colors duration-300 ${
          theme === 'dark' ? 'bg-[#1C2541]/90 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}>
          <button onClick={() => setIsMobileOpen(true)} className="p-2 rounded-xl border dark:border-slate-800 border-slate-200">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1.5">
            <Compass className="h-6 w-6 text-brand-cyan" />
            <span className="font-bold text-sm tracking-wider bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">CAPTION.AI</span>
          </div>
          <div className="w-9" /> {/* Spacer spacer */}
        </header>

        {/* Desktop Header Title */}
        <header className="hidden md:flex h-16 items-center justify-between px-8 border-b dark:border-slate-800/50 border-slate-200/50">
          <h1 className="text-xl font-bold tracking-tight">{title}</h1>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 text-xs rounded-full border border-brand-cyan/30 text-brand-cyan font-semibold dark:bg-brand-cyan/5 bg-brand-cyan/10">
              Model Online: ViT-GPT2/BLIP
            </span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
};
