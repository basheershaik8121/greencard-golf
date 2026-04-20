'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Badge, Skeleton, EmptyState } from '@/components/ui';
import { formatDate, getStatusColor } from '@/lib/utils';
import { CreditCard, Search } from 'lucide-react';

export default function AdminSubscriptionsPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    async function fetch() {
      const res = await window.fetch('/api/admin/users');
      if (res.ok) setUsers(await res.json());
      setLoading(false);
    }
    fetch();
  }, []);

  const withSubs = users.filter((u) => u.subscriptions?.length > 0);
  const filtered = filter === 'all'
    ? withSubs
    : withSubs.filter((u) => u.subscriptions[0]?.status === filter);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">
          <span className="gradient-text">Subscriptions</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">{withSubs.length} total subscriptions</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'active', 'cancelled', 'expired', 'past_due'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              filter === f
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1).replace('_', ' ')}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((u, i) => {
            const sub = u.subscriptions[0];
            return (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card hover={false} className="!p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-white text-sm">{u.full_name || u.email}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(sub.status)}>{sub.status}</Badge>
                      <span className="text-xs text-gray-400 capitalize">{sub.plan}</span>
                      {sub.current_period_end && (
                        <span className="text-xs text-gray-600">
                          Expires: {formatDate(sub.current_period_end)}
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={CreditCard}
          title="No subscriptions"
          description={filter !== 'all' ? 'No subscriptions with this status' : 'No subscriptions yet'}
        />
      )}
    </div>
  );
}
