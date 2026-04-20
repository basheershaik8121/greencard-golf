import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// User selects a charity
export async function POST(request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { charity_id, contribution_pct } = await request.json();

    if (!charity_id) {
      return NextResponse.json({ error: 'Charity ID is required' }, { status: 400 });
    }

    if (contribution_pct < 10 || contribution_pct > 100) {
      return NextResponse.json({ error: 'Contribution must be between 10% and 100%' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('users')
      .update({
        selected_charity_id: charity_id,
        charity_contribution_pct: contribution_pct || 10,
      })
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
