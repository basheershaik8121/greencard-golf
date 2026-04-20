import { createClient, createServiceClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { generateDrawNumbers, countMatches, calculatePrizes } from '@/lib/utils';

export async function POST(request, { params }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const admin = await createServiceClient();

    const { data: draw } = await admin.from('draws').select('*').eq('id', id).single();
    if (!draw) return NextResponse.json({ error: 'Draw not found' }, { status: 404 });

    // Simulate without saving
    const winningNumbers = generateDrawNumbers(5, 45);

    const { data: allScores } = await admin.from('scores').select('user_id, score');
    const userScoresMap = {};
    (allScores || []).forEach((s) => {
      if (!userScoresMap[s.user_id]) userScoresMap[s.user_id] = [];
      userScoresMap[s.user_id].push(s.score);
    });

    const prizes = calculatePrizes(draw.pool_amount, draw.jackpot_rollover);
    let tier5 = 0, tier4 = 0, tier3 = 0;
    let totalEntries = Object.keys(userScoresMap).length;

    for (const scores of Object.values(userScoresMap)) {
      const matched = countMatches(scores, winningNumbers);
      if (matched === 5) tier5++;
      else if (matched === 4) tier4++;
      else if (matched === 3) tier3++;
    }

    return NextResponse.json({
      simulation: true,
      winning_numbers: winningNumbers,
      total_entries: totalEntries,
      pool_amount: draw.pool_amount,
      jackpot_rollover: draw.jackpot_rollover,
      tier5: { count: tier5, prize_each: tier5 > 0 ? Math.round(prizes.tier5 / tier5 * 100) / 100 : 0, total: prizes.tier5 },
      tier4: { count: tier4, prize_each: tier4 > 0 ? Math.round(prizes.tier4 / tier4 * 100) / 100 : 0, total: prizes.tier4 },
      tier3: { count: tier3, prize_each: tier3 > 0 ? Math.round(prizes.tier3 / tier3 * 100) / 100 : 0, total: prizes.tier3 },
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
