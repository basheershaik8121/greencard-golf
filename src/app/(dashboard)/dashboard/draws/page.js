'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Badge, Skeleton, EmptyState } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/hooks/useUser';
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils';
import { Trophy, Calendar, Hash, Users as UsersIcon } from 'lucide-react';

export default function DrawsPage() {
  const { user } = useUser();
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('draws')
        .select('*')
        .in('status', ['published', 'completed'])
        .order('draw_date', { ascending: false });
      setDraws(data || []);
      setLoading(false);
    }
    fetch();
  }, [supabase]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">
          Monthly <span className="text-amber-400">Draws</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">View past draw results and your match history.</p>
      </div>

      {draws.length > 0 ? (
        <div className="space-y-4">
          {draws.map((draw, i) => (
            <motion.div
              key={draw.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Trophy className="w-5 h-5 text-amber-400" />
                      <h3 className="font-semibold text-white">
                        Draw — {formatDate(draw.draw_date)}
                      </h3>
                      <Badge className={getStatusColor(draw.status)}>
                        {draw.status}
                      </Badge>
                    </div>

                    {draw.winning_numbers && draw.winning_numbers.length > 0 && (
                      <div className="flex items-center gap-2 mt-3">
                        <span className="text-xs text-gray-500 mr-1">Winning:</span>
                        {draw.winning_numbers.map((num, j) => (
                          <motion.div
                            key={j}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.3 + j * 0.1, type: 'spring' }}
                            className="score-ball matched !w-10 !h-10 !text-sm"
                          >
                            {num}
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="text-right space-y-1">
                    <div className="flex items-center gap-2 text-sm text-gray-400 justify-end">
                      <UsersIcon className="w-3.5 h-3.5" />
                      {draw.total_entries || 0} entries
                    </div>
                    <p className="text-sm font-semibold text-emerald-400">
                      Pool: {formatCurrency(draw.pool_amount)}
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Trophy}
          title="No draws yet"
          description="Check back soon for upcoming draw results"
        />
      )}
    </div>
  );
}
