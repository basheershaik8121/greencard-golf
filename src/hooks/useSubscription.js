'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useCallback } from 'react';

export function useSubscription(userId) {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetch = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    setSubscription(data);
    setLoading(false);
  }, [userId, supabase]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const isActive = subscription?.status === 'active' || subscription?.status === 'trialing';

  return { subscription, loading, isActive, refetch: fetch };
}
