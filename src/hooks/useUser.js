'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useCallback, useMemo } from 'react';

export function useUser() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const supabase = useMemo(() => createClient(), []);

  const fetchProfile = useCallback(async () => {
    try {
      // Use API route which uses service role to bypass RLS
      const res = await window.fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      } else {
        console.error('Profile fetch failed:', res.status, await res.text());
      }
    } catch (err) {
      console.error('Profile fetch exception:', err);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!mounted) return;
      setUser(user);
      if (user) await fetchProfile();
      setLoading(false);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        setUser(session?.user ?? null);
        if (session?.user) await fetchProfile();
        else setProfile(null);
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, fetchProfile]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    window.location.href = '/login';
  };

  return { user, profile, loading, signOut, refetchProfile: fetchProfile };
}
