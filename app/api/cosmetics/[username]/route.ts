import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const EMPTY_COSMETICS = {
  cape: '',
  wings: '',
  bandana: '',
  halo: '',
  horns: '',
  ears: '',
};

export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get('username')?.trim();

  if (!username) {
    return NextResponse.json(
      { error: 'Parâmetro username é obrigatório.' },
      { status: 400 }
    );
  }

  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) {
    return NextResponse.json(
      { error: 'Username inválido.' },
      { status: 400 }
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase environment variables are not configured.');
    return NextResponse.json(
      { error: 'Serviço indisponível.' },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase
    .from('player_cosmetics')
    .select('cape, wings, bandana, halo, horns, ears')
    .eq('username', username.toLowerCase())
    .maybeSingle();

  if (error) {
    console.error('Cosmetics query failed:', error.message);
    return NextResponse.json(
      { error: 'Falha ao buscar cosméticos.' },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      cape: data?.cape ?? EMPTY_COSMETICS.cape,
      wings: data?.wings ?? EMPTY_COSMETICS.wings,
      bandana: data?.bandana ?? EMPTY_COSMETICS.bandana,
      halo: data?.halo ?? EMPTY_COSMETICS.halo,
      horns: data?.horns ?? EMPTY_COSMETICS.horns,
      ears: data?.ears ?? EMPTY_COSMETICS.ears,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    }
  );
}
