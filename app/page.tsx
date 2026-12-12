'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [cape, setCape] = useState('none');
  const [wings, setWings] = useState('none');
  const [bandana, setBandana] = useState('none');
  const [status, setStatus] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        loadCosmetics(data.user.id);
      }
    });
  }, []);

  async function loadCosmetics(userId: string) {
    const { data } = await supabase
      .from('player_cosmetics')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (data) {
      setUsername(data.username);
      setCape(data.cape);
      setWings(data.wings);
      setBandana(data.bandana);
    }
  }

  async function handleAuth(isSignUp: boolean) {
    setStatus('Carregando...');
    const { data, error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) return setStatus('Erro: ' + error.message);
    if (data.user) {
      setUser(data.user);
      loadCosmetics(data.user.id);
      setStatus('');
    }
  }

  async function saveCosmetics() {
    if (!username.trim()) return setStatus('Digite seu nick do Minecraft!');
    setStatus('Salvando...');

    const { error } = await supabase.from('player_cosmetics').upsert({
      username: username.toLowerCase().trim(),
      user_id: user.id,
      cape,
      wings,
      bandana,
      updated_at: new Date().toISOString(),
    });

    setStatus(error ? 'Erro ao salvar: ' + error.message : 'Cosméticos salvos! Já aparecem no jogo.');
  }

  return (
    <main className="min-h-screen bg-[#0b0714] text-white flex flex-col items-center p-8">
      <header className="w-full max-w-4xl flex justify-between items-center mb-12 border-b border-purple-900/50 pb-4">
        <h1 className="text-3xl font-extrabold text-purple-400 tracking-wider">MONSTER CLIENT</h1>
        <a href="#download" className="bg-purple-600 hover:bg-purple-500 px-5 py-2 rounded-lg font-bold">
          Baixar v1.8.9
        </a>
      </header>

      {!user ? (
        <div className="bg-[#150e26] border border-purple-800/60 p-8 rounded-2xl w-full max-w-md space-y-4">
          <h2 className="text-xl font-bold text-center">Entrar no Painel de Cosméticos</h2>
          <input
            type="email"
            placeholder="Seu e-mail"
            className="w-full p-3 rounded bg-[#0b0714] border border-purple-800"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Sua senha"
            className="w-full p-3 rounded bg-[#0b0714] border border-purple-800"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="flex gap-3">
            <button onClick={() => handleAuth(false)} className="flex-1 bg-purple-600 py-3 rounded-lg font-bold">
              Entrar
            </button>
            <button onClick={() => handleAuth(true)} className="flex-1 bg-zinc-800 py-3 rounded-lg font-bold">
              Criar Conta
            </button>
          </div>
          {status && <p className="text-sm text-center text-purple-300">{status}</p>}
        </div>
      ) : (
        <div className="bg-[#150e26] border border-purple-800/60 p-8 rounded-2xl w-full max-w-lg space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-purple-300">Seus Cosméticos</h2>
            <button
              onClick={() => { supabase.auth.signOut(); setUser(null); }}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Sair
            </button>
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-1">Nick no Minecraft (Original ou Pirata)</label>
            <input
              type="text"
              placeholder="Ex: MonsterPlayer"
              className="w-full p-3 rounded bg-[#0b0714] border border-purple-700"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Capa</label>
              <select
                value={cape}
                onChange={(e) => setCape(e.target.value)}
                className="w-full p-2.5 rounded bg-[#0b0714] border border-purple-700"
              >
                <option value="none">Nenhuma</option>
                <option value="neon_purple">Neon Purple</option>
                <option value="dark_monster">Dark Monster</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1">Asas</label>
              <select
                value={wings}
                onChange={(e) => setWings(e.target.value)}
                className="w-full p-2.5 rounded bg-[#0b0714] border border-purple-700"
              >
                <option value="none">Nenhuma</option>
                <option value="dragon_purple">Asa Dragão</option>
                <option value="angel_white">Asa Anjo</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1">Bandana</label>
              <select
                value={bandana}
                onChange={(e) => setBandana(e.target.value)}
                className="w-full p-2.5 rounded bg-[#0b0714] border border-purple-700"
              >
                <option value="none">Nenhuma</option>
                <option value="purple_band">Bandana Roxa</option>
                <option value="black_band">Bandana Preta</option>
              </select>
            </div>
          </div>

          <button
            onClick={saveCosmetics}
            className="w-full bg-purple-600 hover:bg-purple-500 py-3 rounded-lg font-bold transition"
          >
            Equipar no Client
          </button>

          {status && <p className="text-sm text-center text-green-400">{status}</p>}
        </div>
      )}
    </main>
  );
}
