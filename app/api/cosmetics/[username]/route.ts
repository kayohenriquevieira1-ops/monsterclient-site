import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(
  request: Request,
  { params }: { params: { username: string } }
) {
  const username = params.username.toLowerCase().trim();

  const { data, error } = await supabase
    .from('player_cosmetics')
    .select('username, cape, wings, bandana')
    .eq('username', username)
    .single();

  if (error || !data) {
    return NextResponse.json({
      username,
      cape: 'none',
      wings: 'none',
      bandana: 'none',
    });
  }

  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
    },
  });
}
