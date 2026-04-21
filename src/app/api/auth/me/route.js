import { createClient, createServiceClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Use the regular client to verify auth
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Use the service client to bypass RLS for profile fetch
    const serviceClient = await createServiceClient();
    const { data: profile, error: profileError } = await serviceClient
      .from('users')
      .select('*, charities(id, name)')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('Profile fetch error in /api/auth/me:', JSON.stringify(profileError));
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
