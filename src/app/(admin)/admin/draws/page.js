'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Button, Badge, Modal, Skeleton, EmptyState } from '@/components/ui';
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils';
import { Trophy, Plus, Play, Eye, Send, Zap } from 'lucide-react';

export default function AdminDrawsPage() {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newPool, setNewPool] = useState('1000');
  const [creating, setCreating] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [showSim, setShowSim] = useState(false);

  const fetchDraws = async () => {
    const res = await window.fetch('/api/draws');
    if (res.ok) setDraws(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchDraws(); }, []);

  const handleCreate = async () => {
    setCreating(true);
    try {
      await window.fetch('/api/draws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draw_date: newDate, pool_amount: parseFloat(newPool) }),
      });
      setShowCreate(false);
      fetchDraws();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const handleAction = async (drawId, action) => {
    setActionLoading(`${drawId}-${action}`);
    try {
      const res = await window.fetch(`/api/draws/${drawId}/${action}`, { method: 'POST' });
      const data = await res.json();
      if (action === 'simulate') {
        setSimResult(data);
        setShowSim(true);
      }
      fetchDraws();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-heading">
            Manage <span className="text-amber-400">Draws</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">Create, simulate, run, and publish draws.</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" /> New Draw
        </Button>
      </div>

      {/* Create modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Draw">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Draw Date</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Pool Amount (£)</label>
            <input
              type="number"
              value={newPool}
              onChange={(e) => setNewPool(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500/50 transition-all"
            />
          </div>
          <Button onClick={handleCreate} loading={creating} className="w-full">
            Create Draw
          </Button>
        </div>
      </Modal>

      {/* Simulation modal */}
      <Modal isOpen={showSim} onClose={() => setShowSim(false)} title="Simulation Results">
        {simResult && (
          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-500 mb-2">Simulated Winning Numbers</p>
              <div className="flex gap-2">
                {simResult.winning_numbers?.map((n, i) => (
                  <div key={i} className="score-ball matched !w-10 !h-10 !text-sm">{n}</div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Card hover={false} className="!p-3 text-center">
                <p className="text-xs text-gray-500">5 Match</p>
                <p className="text-lg font-bold text-amber-400">{simResult.tier5?.count || 0}</p>
                <p className="text-xs text-gray-500">{formatCurrency(simResult.tier5?.total || 0)}</p>
              </Card>
              <Card hover={false} className="!p-3 text-center">
                <p className="text-xs text-gray-500">4 Match</p>
                <p className="text-lg font-bold text-emerald-400">{simResult.tier4?.count || 0}</p>
                <p className="text-xs text-gray-500">{formatCurrency(simResult.tier4?.total || 0)}</p>
              </Card>
              <Card hover={false} className="!p-3 text-center">
                <p className="text-xs text-gray-500">3 Match</p>
                <p className="text-lg font-bold text-blue-400">{simResult.tier3?.count || 0}</p>
                <p className="text-xs text-gray-500">{formatCurrency(simResult.tier3?.total || 0)}</p>
              </Card>
            </div>
            <p className="text-xs text-gray-500 text-center">
              {simResult.total_entries} total entries · This is a simulation only — no results saved.
            </p>
          </div>
        )}
      </Modal>

      {/* Draw list */}
      {draws.length > 0 ? (
        <div className="space-y-3">
          {draws.map((draw, i) => (
            <motion.div
              key={draw.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Trophy className="w-5 h-5 text-amber-400" />
                      <span className="font-semibold text-white">
                        Draw — {formatDate(draw.draw_date)}
                      </span>
                      <Badge className={getStatusColor(draw.status)}>{draw.status}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span>Pool: <strong className="text-emerald-400">{formatCurrency(draw.pool_amount)}</strong></span>
                      <span>Entries: {draw.total_entries || 0}</span>
                      {draw.jackpot_rollover > 0 && (
                        <span>Rollover: <strong className="text-amber-400">{formatCurrency(draw.jackpot_rollover)}</strong></span>
                      )}
                    </div>
                    {draw.winning_numbers?.length > 0 && (
                      <div className="flex gap-1.5 mt-2">
                        {draw.winning_numbers.map((n, j) => (
                          <div key={j} className="score-ball matched !w-8 !h-8 !text-xs">{n}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {draw.status === 'pending' && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleAction(draw.id, 'simulate')}
                          loading={actionLoading === `${draw.id}-simulate`}
                        >
                          <Eye className="w-3.5 h-3.5" /> Simulate
                        </Button>
                        <Button
                          variant="gold"
                          size="sm"
                          onClick={() => handleAction(draw.id, 'run')}
                          loading={actionLoading === `${draw.id}-run`}
                        >
                          <Play className="w-3.5 h-3.5" /> Run
                        </Button>
                      </>
                    )}
                    {(draw.status === 'completed' || draw.status === 'simulated') && (
                      <Button
                        size="sm"
                        onClick={() => handleAction(draw.id, 'publish')}
                        loading={actionLoading === `${draw.id}-publish`}
                      >
                        <Send className="w-3.5 h-3.5" /> Publish
                      </Button>
                    )}
                    {draw.status === 'published' && (
                      <Badge variant="success">Published</Badge>
                    )}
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
          description="Create your first monthly draw to get started"
          action={
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="w-4 h-4" /> Create Draw
            </Button>
          }
        />
      )}
    </div>
  );
}
