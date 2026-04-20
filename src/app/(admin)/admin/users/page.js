'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Badge, Input, Skeleton, EmptyState } from '@/components/ui';
import { formatDate, getStatusColor } from '@/lib/utils';
import { Users as UsersIcon, Search, Mail, Calendar, Shield } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetch() {
      const res = await window.fetch('/api/admin/users');
      if (res.ok) setUsers(await res.json());
      setLoading(false);
    }
    fetch();
  }, []);

  const filtered = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12" />
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading">
            Manage <span className="gradient-text">Users</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">{users.length} total users</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-emerald-500/50 transition-all"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((u, i) => {
            const sub = u.subscriptions?.[0];
            return (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card hover={false} className="!p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                        {u.full_name?.charAt(0) || u.email?.charAt(0) || '?'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-white text-sm">{u.full_name || 'No name'}</p>
                          {u.role === 'admin' && (
                            <Badge variant="gold" className="text-[10px]">
                              <Shield className="w-2.5 h-2.5 mr-0.5" /> Admin
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {u.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {sub ? (
                        <Badge className={getStatusColor(sub.status)}>
                          {sub.plan} — {sub.status}
                        </Badge>
                      ) : (
                        <Badge variant="default">No subscription</Badge>
                      )}
                      <span className="text-xs text-gray-600">
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {formatDate(u.created_at)}
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={UsersIcon}
          title="No users found"
          description={search ? 'Try a different search term' : 'No users registered yet'}
        />
      )}
    </div>
  );
}
