// Sons sintetizados na hora (Web Audio): tiros, recarga, passos, acerto, abate, explosão. Nada para baixar.
let ctx = null, mestre = null, ruidoBuf = null;
let volume = Number(localStorage.getItem('fratura_volume') ?? 0.7);

export function iniciarSom() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  mestre = ctx.createGain(); mestre.gain.value = volume; mestre.connect(ctx.destination);
  ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function definirVolume(v) { volume = v; localStorage.setItem('fratura_volume', v); if (mestre) mestre.gain.value = v; }
export const lerVolume = () => volume;

function saida(dist, pan) {
  const g = ctx.createGain(); g.gain.value = Math.max(0.04, 1 / (1 + (dist || 0) * 0.06));
  let no = g;
  if (ctx.createStereoPanner && pan) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(mestre); } else g.connect(mestre);
  return no;
}
function ruido(dest, dur, f0, f1, q, vol, tipo = 'lowpass', atraso = 0) {
  const t = ctx.currentTime + atraso;
  const s = ctx.createBufferSource(); s.buffer = ruidoBuf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ctx.createBiquadFilter(); f.type = tipo; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function tom(dest, f0, f1, dur, vol, tipo = 'sine', atraso = 0) {
  const t = ctx.currentTime + atraso;
  const o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}

const PERFIS = {
  pistola: [0.12, 3500, 300, 0.9, 150, 0.5],
  smg: [0.1, 4200, 500, 0.7, 180, 0.4],
  fuzil: [0.16, 3000, 250, 1.0, 110, 0.6],
  carabina: [0.2, 2600, 200, 1.0, 95, 0.7],
  escopeta: [0.3, 2200, 120, 1.0, 70, 0.9],
  precisao: [0.45, 2400, 90, 1.0, 60, 1.0],
  pesada: [0.14, 2800, 220, 1.0, 90, 0.65],
};
export function somTiro(tipo, dist = 0, pan = 0) {
  if (!ctx) return; const p = PERFIS[tipo]; if (!p) return somFacao(dist, pan);
  const o = saida(dist, pan); const longe = Math.min(1, dist / 40);
  ruido(o, p[0], p[1] * (1 - longe * 0.6), p[2], 0.8, p[3]);
  tom(o, p[4], 35, p[0] * 0.9, p[5]);
  if (dist > 20) ruido(o, 0.5, 800, 100, 0.5, 0.15, 'lowpass', 0.05);
}
export function somFacao(dist = 0, pan = 0) { if (!ctx) return; const o = saida(dist, pan); ruido(o, 0.16, 6000, 900, 2, 0.35, 'bandpass'); }
export function somVazio() { if (!ctx) return; tom(saida(0), 1800, 1200, 0.04, 0.2, 'square'); }
export function somRecarga(dur) {
  if (!ctx) return; const o = saida(0);
  ruido(o, 0.06, 3000, 1500, 4, 0.4, 'bandpass', 0.1); ruido(o, 0.08, 2000, 800, 4, 0.45, 'bandpass', dur * 0.55); ruido(o, 0.05, 4000, 2500, 6, 0.4, 'bandpass', dur * 0.85);
}
export function somPasso(dist = 0, pan = 0, agua = false) { if (!ctx) return; const o = saida(dist, pan); ruido(o, agua ? 0.18 : 0.07, agua ? 1400 : 900, 200, 1, agua ? 0.18 : 0.12); }
export function somAcerto(cabeca) { if (!ctx) return; const o = saida(0); tom(o, cabeca ? 1900 : 1300, cabeca ? 1700 : 1100, 0.06, 0.25, 'triangle'); if (cabeca) ruido(o, 0.08, 7000, 3000, 6, 0.2, 'bandpass'); }
export function somAbate() { if (!ctx) return; const o = saida(0); tom(o, 660, 660, 0.1, 0.25, 'triangle'); tom(o, 990, 990, 0.18, 0.22, 'triangle', 0.08); }
export function somDano() { if (!ctx) return; const o = saida(0); ruido(o, 0.15, 500, 80, 1, 0.5); tom(o, 120, 60, 0.15, 0.3); }
export function somExplosao(dist = 0, pan = 0) { if (!ctx) return; const o = saida(dist * 0.5, pan); ruido(o, 1.1, 2000, 60, 0.6, 1.2); tom(o, 80, 25, 0.9, 1.0); }
export function somQuique(dist = 0, pan = 0) { if (!ctx) return; tom(saida(dist, pan), 900, 500, 0.05, 0.15, 'square'); }
export function somRenascer() { if (!ctx) return; const o = saida(0); tom(o, 300, 600, 0.25, 0.15, 'sine'); tom(o, 450, 900, 0.3, 0.12, 'sine', 0.1); }
export function somFim(venceu) { if (!ctx) return; const o = saida(0); const n = venceu ? [523, 659, 784, 1046] : [392, 349, 311, 262]; n.forEach((f, i) => tom(o, f, f, 0.35, 0.22, 'triangle', i * 0.16)); }
