'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { NAV_ITEMS, ADMIN_NAV_ITEMS } from '@/lib/constants';
import {
  LayoutDashboard, Target, Heart, Trophy, Banknote, Settings,
  Users, CreditCard, Award
} from 'lucide-react';

const iconMap = {
  LayoutDashboard, Target, Heart, Trophy, Banknote, Settings,
  Users, CreditCard, Award
};

export default function MobileNav({ isAdmin = false }) {
  const pathname = usePathname();
  const items = (isAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS).slice(0, 5);

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/5">
      <div className="flex items-center justify-around py-2 px-1">
        {items.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-medium transition-all',
                isActive
                  ? 'text-emerald-400'
                  : 'text-gray-500 hover:text-gray-300'
              )}
            >
              {Icon && <Icon className={cn('w-5 h-5', isActive && 'drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]')} />}
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
