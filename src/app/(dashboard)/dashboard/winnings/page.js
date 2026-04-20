'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Badge, Button, Skeleton, EmptyState } from '@/components/ui';
import { useUser } from '@/hooks/useUser';
import { formatDate, formatCurrency, getStatusColor, getMatchTierLabel } from '@/lib/utils';
import { Banknote, Trophy, Upload, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function WinningsPage() {
  const { user } = useUser();
  const [winnings, setWinnings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      if (!user) return;
      const res = await window.fetch('/api/winners');
      if (res.ok) {
        const data = await res.json();
        setWinnings(data);
      }
      setLoading(false);
    }
    fetch();
  }, [user]);

  const totalWon = winnings.reduce((sum, w) => sum + Number(w.prize_amount), 0);

  const verificationIcons = {
    pending: <Clock className="w-4 h-4 text-amber-400" />,
    verified: <CheckCircle className="w-4 h-4 text-emerald-400" />,
    rejected: <XCircle className="w-4 h-4 text-red-400" />,
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24" />
        {[1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">
          Your <span className="gradient-text">Winnings</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">Track your prizes and verification status.</p>
      </div>

      {/* Total */}
      <Card className="!border-emerald-500/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Total Winnings</p>
            <p className="text-3xl font-black font-heading gradient-text">
              {formatCurrency(totalWon)}
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
            <Banknote className="w-7 h-7 text-emerald-400" />
          </div>
        </div>
      </Card>

      {/* Winnings list */}
      {winnings.length > 0 ? (
        <div className="space-y-3">
          {winnings.map((win, i) => (
            <motion.div
              key={win.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm">
                          {getMatchTierLabel(win.matched_count)} — {win.matched_count} matches
                        </span>
                        <Badge variant={win.matched_count === 5 ? 'gold' : win.matched_count === 4 ? 'success' : 'info'}>
                          {getMatchTierLabel(win.matched_count)}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500">
                        Draw: {win.draws?.draw_date ? formatDate(win.draws.draw_date) : 'N/A'}
                      </p>
                      {win.matched_numbers && (
                        <div className="flex gap-1 mt-1">
                          {win.matched_numbers.map((n, j) => (
                            <span key={j} className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-[10px] font-bold text-amber-400">
                              {n}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <p className="text-xl font-bold font-heading text-emerald-400">
                      {formatCurrency(win.prize_amount)}
                    </p>
                    <div className="flex items-center gap-1.5 justify-end">
                      {verificationIcons[win.verification_status]}
                      <Badge className={getStatusColor(win.verification_status)}>
                        {win.verification_status}
                      </Badge>
                    </div>
                    <Badge className={getStatusColor(win.payment_status)}>
                      Payment: {win.payment_status}
                    </Badge>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Trophy}
          title="No winnings yet"
          description="Enter your scores and participate in monthly draws for a chance to win"
        />
      )}
    </div>
  );
}
