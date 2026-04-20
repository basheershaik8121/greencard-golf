'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Badge, Skeleton } from '@/components/ui';
import { formatCurrency } from '@/lib/utils';
import {
  Users, CreditCard, Trophy, Banknote, Heart,
  TrendingUp, AlertCircle, BarChart3
} from 'lucide-react';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      const res = await window.fetch('/api/admin/stats');
      if (res.ok) setStats(await res.json());
      setLoading(false);
    }
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-500/20',
    },
    {
      title: 'Active Subscriptions',
      value: stats?.activeSubs || 0,
      subtitle: `${stats?.monthlySubs || 0} monthly · ${stats?.yearlySubs || 0} yearly`,
      icon: CreditCard,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/20',
    },
    {
      title: 'Total Draws',
      value: stats?.totalDraws || 0,
      icon: Trophy,
      color: 'text-amber-400',
      bg: 'bg-amber-500/20',
    },
    {
      title: 'Total Prize Pool',
      value: formatCurrency(stats?.totalPool || 0),
      icon: Banknote,
      color: 'text-green-400',
      bg: 'bg-green-500/20',
      isFormatted: true,
    },
    {
      title: 'Total Prizes Awarded',
      value: formatCurrency(stats?.totalPrizes || 0),
      icon: TrendingUp,
      color: 'text-purple-400',
      bg: 'bg-purple-500/20',
      isFormatted: true,
    },
    {
      title: 'Pending Verifications',
      value: stats?.pendingVerifications || 0,
      icon: AlertCircle,
      color: 'text-rose-400',
      bg: 'bg-rose-500/20',
      highlight: (stats?.pendingVerifications || 0) > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">
          Admin <span className="gradient-text">Dashboard</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">Platform overview and key metrics.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className={card.highlight ? '!border-rose-500/30' : ''}>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
                {card.highlight && <Badge variant="danger">Action needed</Badge>}
              </div>
              <p className="text-sm text-gray-400">{card.title}</p>
              <p className="text-2xl font-bold font-heading text-white mt-1">
                {card.isFormatted ? card.value : card.value.toLocaleString()}
              </p>
              {card.subtitle && (
                <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
              )}
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
