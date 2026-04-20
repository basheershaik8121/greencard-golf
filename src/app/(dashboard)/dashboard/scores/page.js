'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, Button, Input, Badge, EmptyState } from '@/components/ui';
import { useUser } from '@/hooks/useUser';
import { useScores } from '@/hooks/useScores';
import { formatDate } from '@/lib/utils';
import { SCORE_MIN, SCORE_MAX, MAX_SCORES } from '@/lib/constants';
import { Target, Plus, Trash2, Calendar, Hash, AlertCircle } from 'lucide-react';

export default function ScoresPage() {
  const { user } = useUser();
  const { scores, loading, addScore, deleteScore } = useScores(user?.id);
  const [newScore, setNewScore] = useState('');
  const [scoreDate, setScoreDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    const val = parseInt(newScore);

    if (isNaN(val) || val < SCORE_MIN || val > SCORE_MAX) {
      setError(`Score must be between ${SCORE_MIN} and ${SCORE_MAX}`);
      return;
    }

    setSubmitting(true);
    try {
      await addScore(val, scoreDate);
      setNewScore('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await deleteScore(id);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-heading">Your <span className="gradient-text">Scores</span></h1>
        <p className="text-gray-400 text-sm mt-1">
          Enter up to {MAX_SCORES} scores ({SCORE_MIN}-{SCORE_MAX}). Oldest scores are replaced automatically.
        </p>
      </div>

      {/* Add Score Form */}
      <Card>
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-400" />
          Add New Score
        </h3>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="number"
                min={SCORE_MIN}
                max={SCORE_MAX}
                value={newScore}
                onChange={(e) => setNewScore(e.target.value)}
                placeholder={`Score (${SCORE_MIN}-${SCORE_MAX})`}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:border-emerald-500/50 transition-all"
                required
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="date"
                value={scoreDate}
                onChange={(e) => setScoreDate(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-emerald-500/50 transition-all"
                required
              />
            </div>
          </div>
          <Button type="submit" loading={submitting} className="sm:w-auto">
            <Plus className="w-4 h-4" />
            Add Score
          </Button>
        </form>

        {error && (
          <div className="mt-3 bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-sm text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}
      </Card>

      {/* Score Display */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-300">
            Current Scores ({scores.length}/{MAX_SCORES})
          </h3>
          {scores.length >= MAX_SCORES && (
            <Badge variant="warning">Max reached — oldest will be replaced</Badge>
          )}
        </div>

        {/* Visual balls */}
        {scores.length > 0 && (
          <Card className="mb-4">
            <div className="flex items-center justify-center gap-3 py-4 flex-wrap">
              <AnimatePresence>
                {scores.map((s, i) => (
                  <motion.div
                    key={s.id}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ delay: i * 0.1, type: 'spring' }}
                    className="score-ball"
                  >
                    {s.score}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <p className="text-center text-xs text-gray-500 mt-2">
              These numbers are your draw entries
            </p>
          </Card>
        )}

        {/* Score list */}
        {scores.length > 0 ? (
          <div className="space-y-2">
            {scores.map((score, i) => (
              <motion.div
                key={score.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card hover={false} className="!p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-lg font-bold font-heading text-white border-2 border-emerald-500/30">
                        {score.score}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">Score #{scores.length - i}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(score.score_date)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(score.id)}
                      loading={deleting === score.id}
                      className="text-gray-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Target}
            title="No scores yet"
            description="Add your first score to start entering draws"
          />
        )}
      </div>
    </div>
  );
}
