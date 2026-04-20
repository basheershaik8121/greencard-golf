import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Upload verification proof
export async function POST(request, { params }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const { proof_image_url } = await request.json();

    const { data, error } = await supabase
      .from('winnings')
      .update({ proof_image_url, verification_status: 'pending' })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Admin approve/reject
export async function PUT(request, { params }) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const { verification_status, payment_status, admin_notes } = await request.json();

    const updates = {};
    if (verification_status) {
      updates.verification_status = verification_status;
      updates.verified_at = new Date().toISOString();
    }
    if (payment_status) {
      updates.payment_status = payment_status;
      if (payment_status === 'paid') updates.paid_at = new Date().toISOString();
    }
    if (admin_notes) updates.admin_notes = admin_notes;

    const { data, error } = await supabase
      .from('winnings')
      .update(updates)
      .eq('id', id)
      .select('*, users(full_name, email)')
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
