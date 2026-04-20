'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { NAV_ITEMS, ADMIN_NAV_ITEMS, APP_NAME } from '@/lib/constants';
import { useUser } from '@/hooks/useUser';
import {
  LayoutDashboard, Target, Heart, Trophy, Banknote, Settings,
  Users, CreditCard, Award, LogOut, Shield
} from 'lucide-react';

const iconMap = {
  LayoutDashboard, Target, Heart, Trophy, Banknote, Settings,
  Users, CreditCard, Award, Shield
};

export default function Sidebar({ isAdmin = false }) {
  const pathname = usePathname();
  const { profile, signOut } = useUser();
  const items = isAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS;

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-screen glass border-r border-white/5 p-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8 px-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <span className="text-white font-bold text-sm font-heading">G</span>
        </div>
        <div>
          <span className="text-lg font-bold font-heading gradient-text">{APP_NAME}</span>
          {isAdmin && <span className="block text-[10px] text-amber-400 font-medium -mt-1">ADMIN</span>}
        </div>
      </Link>

      {/* Nav items */}
      <nav className="flex-1 space-y-1">
        {items.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href;

          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                )}
              >
                {Icon && <Icon className="w-4.5 h-4.5" />}
                {item.label}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Switch to admin / user */}
      {profile?.role === 'admin' && !isAdmin && (
        <Link href="/admin" className="flex items-center gap-2 px-3 py-2 text-sm text-amber-400 hover:bg-amber-500/10 rounded-xl transition-colors mb-2">
          <Shield className="w-4 h-4" />
          Admin Panel
        </Link>
      )}
      {isAdmin && (
        <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-colors mb-2">
          <LayoutDashboard className="w-4 h-4" />
          User Dashboard
        </Link>
      )}

      {/* User info & logout */}
      <div className="border-t border-white/5 pt-4 mt-4">
        <div className="flex items-center gap-3 px-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-xs font-bold text-white">
            {profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{profile?.full_name || 'User'}</p>
            <p className="text-xs text-gray-500 truncate">{profile?.email}</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors w-full cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
