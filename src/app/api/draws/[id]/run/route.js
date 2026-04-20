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

    // Get draw
    const { data: draw, error: drawError } = await admin
      .from('draws')
      .select('*')
      .eq('id', id)
      .single();

    if (drawError || !draw) return NextResponse.json({ error: 'Draw not found' }, { status: 404 });
    if (draw.status === 'published') return NextResponse.json({ error: 'Draw already published' }, { status: 400 });

    // Generate winning numbers
    const winningNumbers = generateDrawNumbers(5, 45);

    // Get all active subscribers with scores
    const { data: allScores } = await admin
      .from('scores')
      .select('user_id, score');

    // Group scores by user
    const userScoresMap = {};
    (allScores || []).forEach((s) => {
      if (!userScoresMap[s.user_id]) userScoresMap[s.user_id] = [];
      userScoresMap[s.user_id].push(s.score);
    });

    // Calculate matches
    const prizes = calculatePrizes(draw.pool_amount, draw.jackpot_rollover);
    const winners = [];
    const entries = [];
    let totalEntries = 0;

    for (const [userId, scores] of Object.entries(userScoresMap)) {
      const matched = countMatches(scores, winningNumbers);
      const matchedNumbers = scores.filter((s) => winningNumbers.includes(s));
      totalEntries++;

      entries.push({
        draw_id: id,
        user_id: userId,
        scores,
        matched_count: matched,
      });

      if (matched >= 3) {
        winners.push({
          draw_id: id,
          user_id: userId,
          matched_count: matched,
          matched_numbers: matchedNumbers,
          prize_amount: 0, // calculated below
        });
      }
    }

    // Calculate prize amounts per tier
    const tier5Winners = winners.filter((w) => w.matched_count === 5);
    const tier4Winners = winners.filter((w) => w.matched_count === 4);
    const tier3Winners = winners.filter((w) => w.matched_count === 3);

    let newJackpotRollover = 0;

    if (tier5Winners.length > 0) {
      const prizeEach = prizes.tier5 / tier5Winners.length;
      tier5Winners.forEach((w) => (w.prize_amount = Math.round(prizeEach * 100) / 100));
    } else {
      newJackpotRollover = prizes.tier5;
    }

    if (tier4Winners.length > 0) {
      const prizeEach = prizes.tier4 / tier4Winners.length;
      tier4Winners.forEach((w) => (w.prize_amount = Math.round(prizeEach * 100) / 100));
    }

    if (tier3Winners.length > 0) {
      const prizeEach = prizes.tier3 / tier3Winners.length;
      tier3Winners.forEach((w) => (w.prize_amount = Math.round(prizeEach * 100) / 100));
    }

    // Update draw
    await admin
      .from('draws')
      .update({
        winning_numbers: winningNumbers,
        status: 'completed',
        total_entries: totalEntries,
        jackpot_rollover: newJackpotRollover,
      })
      .eq('id', id);

    // Insert entries
    if (entries.length > 0) {
      await admin.from('draw_entries').upsert(entries, { onConflict: 'draw_id,user_id' });
    }

    // Insert winnings
    if (winners.length > 0) {
      await admin.from('winnings').insert(winners);
    }

    return NextResponse.json({
      winning_numbers: winningNumbers,
      total_entries: totalEntries,
      winners: winners.length,
      tier5: tier5Winners.length,
      tier4: tier4Winners.length,
      tier3: tier3Winners.length,
      jackpot_rollover: newJackpotRollover,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
