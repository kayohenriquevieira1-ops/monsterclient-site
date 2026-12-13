
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const username = new URL(request.url).searchParams
    .get('username')?.trim();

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
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { error: 'Serviço indisponível.' },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await supabase
    .from('player_cosmetics')
    .select('cape, wings, bandana')
    .eq('username', username.toLowerCase())
    .maybeSingle();

  if (error) {
    console.error('Cosmetics query failed:', error);

    return NextResponse.json(
      {
        error: 'Falha ao buscar cosméticos.',
        details: error.message,
        code: error.code,
        hint: error.hint,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    cape: data?.cape ?? '',
    wings: data?.wings ?? '',
    bandana: data?.bandana ?? '',
    halo: '',
    horns: '',
    ears: '',
  });
}
