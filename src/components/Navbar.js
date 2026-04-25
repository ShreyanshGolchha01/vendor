'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { Truck, LayoutDashboard, Package, Users, Contact, Receipt, LogOut, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'dispatcher', 'vendor', 'driver'] },
    { href: '/shipments', label: 'Shipments', icon: Package, roles: ['admin', 'dispatcher', 'vendor', 'driver'] },
    { href: '/drivers', label: 'Drivers', icon: Contact, roles: ['admin', 'dispatcher'] },
    { href: '/vendors', label: 'Vendors', icon: Users, roles: ['admin', 'dispatcher'] },
    { href: '/invoices', label: 'Invoices', icon: Receipt, roles: ['admin', 'dispatcher', 'vendor', 'driver'] },
  ];

  const visibleItems = navItems.filter((item) => user && item.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!user) return null;

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 p-3 md:p-4">
        <motion.nav 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto glass-card rounded-2xl px-4 md:px-6 py-3 flex items-center justify-between"
        >
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="p-2 bg-blue-500/20 rounded-xl group-hover:bg-blue-500/40 transition">
              <Truck className="w-5 h-5 text-blue-400" />
            </div>
            <h1 className="text-lg md:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
              Nexus Logistics
            </h1>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link 
                  key={item.href} 
                  href={item.href} 
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${isActive ? 'bg-blue-500/20 text-blue-400' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-slate-200">{user.name}</p>
              <p className="text-xs text-blue-400 capitalize">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition flex items-center"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </motion.nav>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-72 glass-card z-50 md:hidden p-6 pt-20 flex flex-col gap-2 rounded-l-3xl border-l border-white/10"
            >
              <div className="mb-4 px-2">
                <p className="text-lg font-bold text-slate-100">{user.name}</p>
                <p className="text-sm text-blue-400 capitalize">{user.role}</p>
              </div>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-blue-500/20 text-blue-400' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
              <div className="mt-auto pt-4 border-t border-slate-700/50">
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition w-full"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}