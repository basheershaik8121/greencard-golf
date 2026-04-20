'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui';
import { useUser } from '@/hooks/useUser';
import { APP_NAME } from '@/lib/constants';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Header() {
  const { user, loading } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5"
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-shadow">
              <span className="text-white font-bold text-sm font-heading">G</span>
            </div>
            <span className="text-xl font-bold font-heading gradient-text">{APP_NAME}</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/#how-it-works" className="text-sm text-gray-300 hover:text-emerald-400 transition-colors">
              How It Works
            </Link>
            <Link href="/#pricing" className="text-sm text-gray-300 hover:text-emerald-400 transition-colors">
              Pricing
            </Link>
            <Link href="/#charities" className="text-sm text-gray-300 hover:text-emerald-400 transition-colors">
              Charities
            </Link>
            {!loading && (
              user ? (
                <Link href="/dashboard">
                  <Button size="sm">Dashboard</Button>
                </Link>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/login">
                    <Button variant="ghost" size="sm">Log In</Button>
                  </Link>
                  <Link href="/signup">
                    <Button size="sm">Get Started</Button>
                  </Link>
                </div>
              )
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-gray-300 hover:text-white cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="md:hidden py-4 border-t border-white/5"
          >
            <div className="flex flex-col gap-3">
              <Link href="/#how-it-works" onClick={() => setMobileOpen(false)} className="text-sm text-gray-300 hover:text-emerald-400 py-2">
                How It Works
              </Link>
              <Link href="/#pricing" onClick={() => setMobileOpen(false)} className="text-sm text-gray-300 hover:text-emerald-400 py-2">
                Pricing
              </Link>
              <Link href="/#charities" onClick={() => setMobileOpen(false)} className="text-sm text-gray-300 hover:text-emerald-400 py-2">
                Charities
              </Link>
              {!loading && (
                user ? (
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <Button size="sm" className="w-full">Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" size="sm" className="w-full">Log In</Button>
                    </Link>
                    <Link href="/signup" onClick={() => setMobileOpen(false)}>
                      <Button size="sm" className="w-full">Get Started</Button>
                    </Link>
                  </>
                )
              )}
            </div>
          </motion.div>
        )}
      </nav>
    </motion.header>
  );
}
