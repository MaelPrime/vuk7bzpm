// Partida online pelo Supabase Realtime (Broadcast + Presence), sem banco e sem servidor próprio.
// Cada navegador é dono dos seus agentes (o jogador e, se for o anfitrião, os bots) e manda o estado ~10x por segundo.
// Tiros acertados viram "dano" endereçado ao dono do alvo; quem morre avisa todo mundo ("morte").
// O anfitrião (quem está há mais tempo na sala) cuida do placar, do relógio e dos bots.
export const SUPABASE = { url: 'https://iikniihfvturlatyoewg.supabase.co', chave: 'sb_publishable_5u0Dmdysyl-Itu1SJ0LTdw_hYZq0lh1' };

export function meuId() {
  let id = sessionStorage.getItem('fratura_id');
  if (!id) { id = 'f' + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6); sessionStorage.setItem('fratura_id', id); }
  return id;
}

export async function conectar(op) {
  if (new URLSearchParams(location.search).has('local')) return conectarLocal(op);
  return conectarSupabase(op);
}

// modo de teste: várias abas do mesmo navegador conversam por BroadcastChannel (endereço com ?local)
function conectarLocal({ sala, eu, nome, aoEvento, aoPresenca }) {
  const bc = new BroadcastChannel('fratura-' + sala); const desde = Date.now(); let meu = { n: nome, t: null, desde };
  const outros = new Map();
  const lista = () => { const l = [{ id: eu, ...meu }, ...[...outros.entries()].map(([id, p]) => ({ id, ...p }))].filter((p) => p.t !== undefined); l.sort((a, b) => a.desde - b.desde || (a.id < b.id ? -1 : 1)); return l; };
  bc.onmessage = ({ data }) => {
    if (data.k === 'pres') { const novo = !outros.has(data.id); outros.set(data.id, { ...data.p, visto: Date.now() }); if (novo) bc.postMessage({ k: 'pres', id: eu, p: meu }); aoPresenca(lista()); }
    else if (data.k === 'sai') { outros.delete(data.id); aoPresenca(lista()); }
    else aoEvento(data.k, data.p);
  };
  const vivo = setInterval(() => { bc.postMessage({ k: 'pres', id: eu, p: meu }); for (const [id, p] of outros) if (Date.now() - p.visto > 4000) outros.delete(id); aoPresenca(lista()); }, 1000);
  bc.postMessage({ k: 'pres', id: eu, p: meu });
  return Promise.resolve({
    enviar: (ev, payload) => bc.postMessage({ k: ev, p: JSON.parse(JSON.stringify(payload)) }),
    anunciar: async (t) => { meu = { ...meu, t }; bc.postMessage({ k: 'pres', id: eu, p: meu }); aoPresenca(lista()); },
    presenca: lista, sair: () => { bc.postMessage({ k: 'sai', id: eu }); clearInterval(vivo); bc.close(); }, conectado: true,
  });
}

async function conectarSupabase({ sala, eu, nome, time, aoEvento, aoPresenca, aoEstado }) {
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.45.4');
  const sb = createClient(SUPABASE.url, SUPABASE.chave, { realtime: { params: { eventsPerSecond: 30 } } });
  const canal = sb.channel('fratura-' + sala, { config: { broadcast: { self: false, ack: false }, presence: { key: eu } } });
  const desde = Date.now();
  let meuTime = time, conectado = false;
  for (const ev of ['e', 'tiro', 'dano', 'morte', 'placar', 'fim', 'nova', 'gr', 'chat'])
    canal.on('broadcast', { event: ev }, ({ payload }) => aoEvento(ev, payload));
  const lerPresenca = () => {
    const st = canal.presenceState(); const lista = [];
    for (const k in st) { const p = st[k][0]; if (p) lista.push({ id: k, n: String(p.n || '').slice(0, 18), t: p.t, desde: p.desde || 0 }); }
    lista.sort((a, b) => a.desde - b.desde || (a.id < b.id ? -1 : 1));
    return lista;
  };
  canal.on('presence', { event: 'sync' }, () => aoPresenca(lerPresenca()));
  await new Promise((ok, falha) => {
    const t = setTimeout(() => falha(new Error('tempo esgotado')), 9000);
    canal.subscribe(async (st) => {
      if (st === 'SUBSCRIBED') { clearTimeout(t); conectado = true; aoEstado && aoEstado(true); ok(); }
      else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { conectado = false; aoEstado && aoEstado(false); clearTimeout(t); falha(new Error(st)); }
    });
  });
  async function anunciar(t) { meuTime = t; await canal.track({ n: nome, t: meuTime, desde }); }
  return {
    enviar: (ev, payload) => { if (conectado) canal.send({ type: 'broadcast', event: ev, payload }); },
    anunciar, presenca: lerPresenca,
    sair: () => { try { canal.unsubscribe(); sb.removeAllChannels(); } catch (e) { /* nada */ } },
    get conectado() { return conectado; },
  };
}
