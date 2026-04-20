'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useCallback } from 'react';

export function useScores(userId) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetch = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', userId)
      .order('score_date', { ascending: false })
      .limit(5);
    setScores(data || []);
    setLoading(false);
  }, [userId, supabase]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const addScore = async (score, scoreDate) => {
    const { error } = await supabase
      .from('scores')
      .insert({ user_id: userId, score, score_date: scoreDate });
    if (error) throw error;
    await fetch();
  };

  const deleteScore = async (id) => {
    const { error } = await supabase.from('scores').delete().eq('id', id);
    if (error) throw error;
    await fetch();
  };

  return { scores, loading, addScore, deleteScore, refetch: fetch };
}
