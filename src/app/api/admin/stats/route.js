import { createClient, createServiceClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET admin stats
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const admin = await createServiceClient();

    const [usersRes, subsRes, drawsRes, winningsRes, charitiesRes] = await Promise.all([
      admin.from('users').select('id', { count: 'exact', head: true }),
      admin.from('subscriptions').select('id, status, plan'),
      admin.from('draws').select('id, pool_amount, status'),
      admin.from('winnings').select('id, prize_amount, payment_status, verification_status'),
      admin.from('charities').select('id, total_contributions').eq('is_active', true),
    ]);

    const totalUsers = usersRes.count || 0;
    const subs = subsRes.data || [];
    const activeSubs = subs.filter((s) => s.status === 'active').length;
    const draws = drawsRes.data || [];
    const wins = winningsRes.data || [];
    const totalPrizes = wins.reduce((sum, w) => sum + Number(w.prize_amount), 0);
    const pendingVerifications = wins.filter((w) => w.verification_status === 'pending').length;
    const totalPool = draws.reduce((sum, d) => sum + Number(d.pool_amount), 0);

    return NextResponse.json({
      totalUsers,
      activeSubs,
      totalSubs: subs.length,
      monthlySubs: subs.filter((s) => s.plan === 'monthly' && s.status === 'active').length,
      yearlySubs: subs.filter((s) => s.plan === 'yearly' && s.status === 'active').length,
      totalDraws: draws.length,
      totalPool,
      totalPrizes,
      pendingVerifications,
      totalCharities: charitiesRes.data?.length || 0,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
