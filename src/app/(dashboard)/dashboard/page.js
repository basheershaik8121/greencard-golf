'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, Badge, Button, Skeleton } from '@/components/ui';
import { useUser } from '@/hooks/useUser';
import { useSubscription } from '@/hooks/useSubscription';
import { useScores } from '@/hooks/useScores';
import { getTimeUntilNextDraw, formatCurrency } from '@/lib/utils';
import { SCORE_MAX, MAX_SCORES } from '@/lib/constants';
import Link from 'next/link';
import {
  Target, Trophy, Heart, CreditCard, ArrowRight,
  TrendingUp, Clock, Zap
} from 'lucide-react';

function CountdownTimer() {
  const [time, setTime] = useState(getTimeUntilNextDraw());

  useEffect(() => {
    const timer = setInterval(() => setTime(getTimeUntilNextDraw()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-4">
      {[
        { value: time.days, label: 'Days' },
        { value: time.hours, label: 'Hours' },
        { value: time.minutes, label: 'Mins' },
      ].map((t) => (
        <div key={t.label} className="text-center">
          <div className="text-2xl font-bold font-heading text-white">{t.value}</div>
          <div className="text-[10px] text-gray-500 uppercase tracking-wider">{t.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user, profile, loading: userLoading } = useUser();
  const { subscription, loading: subLoading, isActive } = useSubscription(user?.id);
  const { scores, loading: scoresLoading } = useScores(user?.id);

  if (userLoading || subLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-36" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-heading">
          Welcome back, <span className="gradient-text">{profile?.full_name || 'Player'}</span>
        </h1>
        <p className="text-gray-400 text-sm mt-1">Here&apos;s your overview for this month</p>
      </div>

      {/* Quick stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Subscription */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            <Badge variant={isActive ? 'success' : 'warning'}>
              {subscription?.status || 'None'}
            </Badge>
          </div>
          <p className="text-sm text-gray-400">Subscription</p>
          <p className="text-lg font-bold font-heading text-white">
            {isActive ? (subscription?.plan === 'yearly' ? 'Yearly' : 'Monthly') : 'Inactive'}
          </p>
          {!isActive && (
            <Link href="/#pricing" className="text-xs text-emerald-400 hover:text-emerald-300 mt-2 inline-block">
              Subscribe now →
            </Link>
          )}
        </Card>

        {/* Scores */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <Target className="w-5 h-5 text-blue-400" />
            <span className="text-xs text-gray-500">{scores.length}/{MAX_SCORES}</span>
          </div>
          <p className="text-sm text-gray-400">Your Scores</p>
          <div className="flex items-center gap-2 mt-1">
            {scores.length > 0 ? (
              <div className="flex gap-1.5">
                {scores.slice(0, 5).map((s) => (
                  <div
                    key={s.id}
                    className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400"
                  >
                    {s.score}
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-sm text-gray-500">No scores yet</span>
            )}
          </div>
        </Card>

        {/* Next Draw */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <Trophy className="w-5 h-5 text-amber-400" />
            <Clock className="w-4 h-4 text-gray-500" />
          </div>
          <p className="text-sm text-gray-400 mb-2">Next Draw</p>
          <CountdownTimer />
        </Card>

        {/* Charity */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <Heart className="w-5 h-5 text-rose-400" />
            <span className="text-xs text-gray-500">{profile?.charity_contribution_pct || 10}%</span>
          </div>
          <p className="text-sm text-gray-400">Your Charity</p>
          <p className="text-sm font-semibold text-white mt-1 truncate">
            {profile?.charities?.name || 'Not selected'}
          </p>
          {!profile?.selected_charity_id && (
            <Link href="/dashboard/charity" className="text-xs text-emerald-400 hover:text-emerald-300 mt-2 inline-block">
              Choose charity →
            </Link>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/dashboard/scores">
          <Card className="group cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">Add Score</p>
                  <p className="text-xs text-gray-500">Enter your latest score</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-emerald-400 transition-colors" />
            </div>
          </Card>
        </Link>

        <Link href="/dashboard/draws">
          <Card className="group cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">View Draws</p>
                  <p className="text-xs text-gray-500">Check results & history</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-emerald-400 transition-colors" />
            </div>
          </Card>
        </Link>

        <Link href="/dashboard/winnings">
          <Card className="group cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">Winnings</p>
                  <p className="text-xs text-gray-500">Track your prizes</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-emerald-400 transition-colors" />
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
