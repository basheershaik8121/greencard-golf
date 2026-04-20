'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Badge, Skeleton, EmptyState } from '@/components/ui';
import { formatDate, formatCurrency, getStatusColor, getMatchTierLabel } from '@/lib/utils';
import { Award, CheckCircle, XCircle, Banknote } from 'lucide-react';

export default function AdminWinnersPage() {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchWinners = async () => {
    const res = await window.fetch('/api/admin/winners');
    if (res.ok) setWinners(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchWinners(); }, []);

  const handleAction = async (id, updates) => {
    setActionLoading(id);
    try {
      await window.fetch(`/api/winners/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      fetchWinners();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = filter === 'all'
    ? winners
    : winners.filter((w) => w.verification_status === filter);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">
          Verify <span className="gradient-text">Winners</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">Review, verify, and process winner payments.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'pending', 'verified', 'rejected'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              filter === f
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-gray-400 border border-white/5 hover:bg-white/10'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'pending' && winners.filter((w) => w.verification_status === 'pending').length > 0 && (
              <span className="ml-1 bg-rose-500/30 text-rose-400 rounded-full px-1.5 text-[10px]">
                {winners.filter((w) => w.verification_status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((win, i) => (
            <motion.div
              key={win.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-white text-sm">
                        {win.users?.full_name || win.users?.email || 'Unknown'}
                      </span>
                      <Badge variant={win.matched_count === 5 ? 'gold' : win.matched_count === 4 ? 'success' : 'info'}>
                        {getMatchTierLabel(win.matched_count)} ({win.matched_count} matches)
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500">
                      Draw: {win.draws?.draw_date ? formatDate(win.draws.draw_date) : 'N/A'}
                      {' · '}{win.users?.email}
                    </p>
                    {win.matched_numbers?.length > 0 && (
                      <div className="flex gap-1 mt-2">
                        {win.matched_numbers.map((n, j) => (
                          <span key={j} className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-[10px] font-bold text-amber-400">
                            {n}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <div className="text-right">
                      <p className="text-lg font-bold text-emerald-400">{formatCurrency(win.prize_amount)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={getStatusColor(win.verification_status)}>
                          {win.verification_status}
                        </Badge>
                        <Badge className={getStatusColor(win.payment_status)}>
                          {win.payment_status}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      {win.verification_status === 'pending' && (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleAction(win.id, { verification_status: 'verified' })}
                            loading={actionLoading === win.id}
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Verify
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleAction(win.id, { verification_status: 'rejected' })}
                            loading={actionLoading === win.id}
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </Button>
                        </>
                      )}
                      {win.verification_status === 'verified' && win.payment_status === 'pending' && (
                        <Button
                          variant="gold"
                          size="sm"
                          onClick={() => handleAction(win.id, { payment_status: 'paid' })}
                          loading={actionLoading === win.id}
                        >
                          <Banknote className="w-3.5 h-3.5" /> Mark Paid
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Award}
          title="No winners"
          description={filter !== 'all' ? 'No winners with this status' : 'No winners to display'}
        />
      )}
    </div>
  );
}
