// FRATURA: tiro em primeira pessoa por equipes, ÁGIDE x BRASA, mata-mata em Doca Sete.
import * as THREE from 'three';
import { construirDocaSete, colideEm, raioCaixas, gradeNavegacao, PALETA } from './mapa.js';
import { PERSONAGENS, ARMAS, PRIMARIAS, ICONES, criarBoneco, armaPrimeiraPessoa } from './boneco.js';
import * as SOM from './som.js';
import { conectar, meuId } from './online.js';
import { criarToque } from './toque.js';
import { carregarModelos } from './modelos.js';

await carregarModelos(); // modelos .glb dos agentes que já foram feitos pelo design

const $ = (s) => document.querySelector(s);
const NOME_TIME = { agide: 'ÁGIDE', brasa: 'BRASA' };
const OUTRO = { agide: 'brasa', brasa: 'agide' };
const DURACAO = 10 * 60 * 1000, META = 50, RENASCER = 3.5;
const ALT_OLHO = 1.62, ALT_OLHO_AG = 1.18, RAIO = 0.32;
const NOMES_BOT = ['Ribeiro', 'Costa', 'Mota', 'Leme', 'Arantes', 'Veloso', 'Prado', 'Sales', 'Nunes', 'Brito', 'Paiva', 'Queiroz', 'Lacerda', 'Toledo', 'Dantas', 'Moura'];

// ---------------------------------------------------------------- render, cena, luz, céu
const canvas = $('#tela');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const celular = matchMedia('(pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.25 : 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
const cena = new THREE.Scene();
cena.fog = new THREE.Fog(0xb8c6d0, 55, 230);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.05, 900);
cena.add(camera);
const ceu = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { topo: { value: new THREE.Color(0x5d8fc4) }, meio: { value: new THREE.Color(0xc9d6df) }, baixo: { value: new THREE.Color(0xe8d9c0) } },
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 topo; uniform vec3 meio; uniform vec3 baixo; varying vec3 p; void main(){ float h = p.y; vec3 c = h > 0.08 ? mix(meio, topo, smoothstep(0.08, 0.6, h)) : mix(baixo, meio, smoothstep(-0.1, 0.08, h)); float sol = pow(max(0.0, dot(p, normalize(vec3(-0.5, 0.35, 0.6)))), 60.0); gl_FragColor = vec4(c + vec3(1.0,0.9,0.7) * sol, 1.0); }',
}));
cena.add(ceu);
cena.add(new THREE.HemisphereLight(0xc4d8ea, 0x7a7060, 1.7));
const sol = new THREE.DirectionalLight(0xfff0d8, 2.4);
sol.position.set(-35, 55, 40); sol.castShadow = true;
sol.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -55, right: 55, top: 45, bottom: -45, near: 5, far: 160 });
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
cena.add(sol); cena.add(sol.target);

const MAPA = construirDocaSete(cena);
const NAV = gradeNavegacao(MAPA.caixas, MAPA.limites);

// arma em primeira pessoa: cena própria por cima (não entra nas paredes)
const vmCena = new THREE.Scene(), vmCam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.01, 10);
vmCena.add(new THREE.HemisphereLight(0xdde6ee, 0x6a6058, 2.0));
const vmSol = new THREE.DirectionalLight(0xfff0d8, 2.4); vmSol.position.set(-1, 2, 1); vmCena.add(vmSol);
const vmSuporte = new THREE.Group(); vmCena.add(vmSuporte);
const clarao = new THREE.Sprite(new THREE.SpriteMaterial({ map: texClarao(), color: 0xffd28a, blending: THREE.AdditiveBlending, depthTest: false, transparent: true }));
clarao.scale.set(0.22, 0.22, 1); clarao.visible = false; vmCena.add(clarao);
const luzClarao = new THREE.PointLight(0xffc070, 0, 8, 2); cena.add(luzClarao);

function texClarao() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,230,1)'); gr.addColorStop(0.25, 'rgba(255,200,110,.8)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(255,240,200,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 32); g.lineTo(64, 32); g.moveTo(32, 6); g.lineTo(32, 58); g.stroke();
  const t = new THREE.CanvasTexture(c); return t;
}
function texFumaca() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const TEX_FUMACA = texFumaca(), TEX_CLARAO = texClarao();

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = vmCam.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); vmCam.updateProjectionMatrix();
});
renderer.setSize(innerWidth, innerHeight, false);

// ---------------------------------------------------------------- estado geral
const EU = meuId();
const ents = new Map(); // id -> agente (meus e dos outros)
let jog = null; // meu agente
let rede = null, anfitriao = true, presenca = [], online = false;
let cfg = null; // escolhas do menu
let placar = novoPlacar();
let rodando = false, pausado = false, fimTela = 0, travado = false;
let sens = Number(localStorage.getItem('fratura_sens') || 1), dalton = localStorage.getItem('fratura_dalton') === '1';
const granadas = [], efeitos = [];
function novoPlacar() { return { agide: 0, brasa: 0, fim: Date.now() + DURACAO, jog: {}, encerrada: false }; }

// ---------------------------------------------------------------- agentes
function criarAgente(op) {
  const e = {
    id: op.id, dono: op.dono, nome: op.nome, time: op.time, perso: op.perso || 0, bot: !!op.bot,
    pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, vida: 100, colete: 50, vivo: false, agach: false, noChao: false,
    inv: { prim: { id: op.prim || 'r7', pente: 0, res: 0 }, sec: { id: 'p9', pente: 0, res: 0 }, faca: { id: 'facao', pente: 0, res: 0 } },
    slot: 'prim', recargaFim: 0, proxTiro: 0, granadas: 2, protecao: 0, morteEm: 0, tiros: [], ultimoTiro: -9,
    alvo: null, visto: performance.now(), passo: 0, velVis: 0, recuoVis: 0, ia: null,
  };
  e.modelo = criarBoneco(e.time, e.perso, { arma: e.inv.prim.id });
  e.modelo.visible = false; cena.add(e.modelo);
  ents.set(e.id, e);
  return e;
}
function removerAgente(id) { const e = ents.get(id); if (!e) return; cena.remove(e.modelo); ents.delete(id); }
const armaAtual = (e) => e.inv[e.slot];
const meu = (e) => e.dono === EU;

function encherMunicao(e) {
  for (const k of ['prim', 'sec']) { const a = ARMAS[e.inv[k].id]; e.inv[k].pente = a.pente; e.inv[k].res = a.reserva; }
  e.granadas = 2;
}
function pontoNascer(time) {
  const lista = MAPA.spawns[time];
  let melhor = lista[0], md = -1;
  for (const s of lista) {
    let d = 999; for (const o of ents.values()) if (o.vivo && o.time !== time) d = Math.min(d, Math.hypot(o.pos.x - s[0], o.pos.z - s[1]));
    for (const o of ents.values()) if (o.vivo && o.time === time && Math.hypot(o.pos.x - s[0], o.pos.z - s[1]) < 1.2) d -= 30;
    d += Math.random() * 8; if (d > md) { md = d; melhor = s; }
  }
  return melhor;
}
function nascer(e) {
  const [x, z] = pontoNascer(e.time);
  e.pos.set(x + (Math.random() - 0.5), 0.05, z + (Math.random() - 0.5)); e.vel.set(0, 0, 0);
  for (let t = 0; t < 20 && colideEm(MAPA.caixas, e.pos.x, e.pos.y, e.pos.z, RAIO, 1.78); t++) e.pos.set(x + (Math.random() - 0.5) * 4, 0.05, z + (Math.random() - 0.5) * 4);
  e.yaw = e.time === 'agide' ? -Math.PI / 2 : Math.PI / 2; e.pitch = 0;
  e.vida = 100; e.colete = 50; e.vivo = true; e.agach = false; e.slot = 'prim'; e.recargaFim = 0; e.protecao = performance.now() + 2500;
  encherMunicao(e);
  e.modelo.userData.trocarArma(e.inv.prim.id);
  if (e === jog) { montarArmaVM(); SOM.somRenascer(); $('#morte').hidden = true; aviso(`Você é ${NOME_TIME[e.time]}`, 1200, e.time); }
  if (e.ia) e.ia.caminho = null;
}

// ---------------------------------------------------------------- física (mesma para jogador e bots)
function moverAgente(e, dx, dz, dt) {
  const h = e.agach ? 1.25 : 1.78, cx = MAPA.caixas;
  // horizontal, eixo por eixo, subindo degraus de até 0.5
  for (const eixo of ['x', 'z']) {
    const d = eixo === 'x' ? dx : dz; if (!d) continue;
    const nx = eixo === 'x' ? e.pos.x + d : e.pos.x, nz = eixo === 'z' ? e.pos.z + d : e.pos.z;
    const b = colideEm(cx, nx, e.pos.y, nz, RAIO, h);
    if (!b) { e.pos.x = nx; e.pos.z = nz; continue; }
    const degrau = b.y1 - e.pos.y;
    if (degrau > 0 && degrau <= 0.52 && (e.noChao || degrau < 0.2) && !colideEm(cx, nx, b.y1 + 0.01, nz, RAIO, h)) { e.pos.x = nx; e.pos.z = nz; e.pos.y = b.y1 + 0.001; e.subiu = degrau; }
    else if (eixo === 'x') e.vel.x = 0; else e.vel.z = 0;
  }
  // vertical
  e.vel.y -= 21 * dt; if (e.vel.y < -30) e.vel.y = -30;
  const ny = e.pos.y + e.vel.y * dt;
  const b = colideEm(cx, e.pos.x, ny, e.pos.z, RAIO, h);
  if (b) {
    if (e.vel.y <= 0) { e.pos.y = b.y1 + 0.001; if (!e.noChao && e.vel.y < -9 && e === jog) SOM.somPasso(0, 0); e.noChao = true; }
    else e.pos.y = b.y0 - h - 0.001;
    e.vel.y = 0;
  } else { e.pos.y = ny; e.noChao = !!colideEm(cx, e.pos.x, e.pos.y - 0.06, e.pos.z, RAIO, h); }
  if (e.pos.y < -12) { e.pos.y = 0; matar(e, null, 'queda'); }
}
const naAgua = (e) => e.pos.y < -0.3 && e.pos.x > MAPA.agua.x0 && e.pos.x < MAPA.agua.x1 && e.pos.z > MAPA.agua.z0 && e.pos.z < MAPA.agua.z1;
function velocidadeBase(e) { const a = ARMAS[armaAtual(e).id]; return 5.1 * a.vel * (e.agach ? 0.5 : 1) * (naAgua(e) ? 0.62 : 1); }

// ---------------------------------------------------------------- tiros
const vTmp = new THREE.Vector3(), vTmp2 = new THREE.Vector3();
function olho(e, out = new THREE.Vector3()) { return out.set(e.pos.x, e.pos.y + (e.agach ? ALT_OLHO_AG : ALT_OLHO), e.pos.z); }
function direcao(yaw, pitch, out = new THREE.Vector3()) { return out.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); }
function raioAgentes(o, d, max, ignorar) {
  let melhor = { t: max, e: null, cab: false };
  for (const e of ents.values()) {
    if (!e.vivo || e === ignorar) continue;
    if (ignorar && e.time === ignorar.time) continue; // sem fogo amigo
    const p = e.posVis || e.pos;
    // cabeça (esfera)
    const hc = p.y + (e.agach ? 1.3 : 1.7), rc = 0.19;
    const ox = o.x - p.x, oy = o.y - hc, oz = o.z - p.z;
    const bb = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - rc * rc, disc = bb * bb - cc;
    if (disc > 0) { const t = -bb - Math.sqrt(disc); if (t > 0 && t < melhor.t) melhor = { t, e, cab: true }; }
    // corpo (caixa)
    const r = 0.3, top = p.y + (e.agach ? 1.12 : 1.5);
    let t0 = 0, t1 = melhor.t, ok = true;
    const lo = [p.x - r, p.y, p.z - r], hi = [p.x + r, top, p.z + r], oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
    for (let k = 0; k < 3 && ok; k++) {
      if (Math.abs(dd[k]) < 1e-9) { if (oo[k] < lo[k] || oo[k] > hi[k]) ok = false; continue; }
      let a = (lo[k] - oo[k]) / dd[k], c = (hi[k] - oo[k]) / dd[k]; if (a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) ok = false;
    }
    if (ok && t0 > 0 && t0 < melhor.t) melhor = { t: t0, e, cab: false };
  }
  return melhor;
}
function temVisao(a, b) {
  const o = olho(a, new THREE.Vector3()), alvo = vTmp2.set(b.pos.x, b.pos.y + (b.agach ? 1.0 : 1.4), b.pos.z);
  const d = alvo.clone().sub(o); const dist = d.length(); d.divideScalar(dist);
  return raioCaixas(MAPA.caixas, o, d, dist).t >= dist - 0.05;
}

function podeAtirar(e, agora) {
  const s = armaAtual(e), a = ARMAS[s.id];
  if (!e.vivo || agora < e.proxTiro || agora < e.recargaFim) return false;
  if (!a.corpo && s.pente <= 0) return false;
  return true;
}
function atirar(e, agora, mirando = false, extraDisp = 0) {
  const s = armaAtual(e), a = ARMAS[s.id];
  e.proxTiro = agora + a.cad * 1000; e.ultimoTiro = agora;
  e.protecao = 0;
  if (!a.corpo) s.pente--;
  const o = olho(e, new THREE.Vector3());
  const movendo = Math.hypot(e.vel.x, e.vel.z) > 1.5 ? 1 : 0;
  const disp = (mirando ? a.dispMira : a.disp) * (1 + movendo * 0.8 + (e.noChao ? 0 : 1.5)) * (e.agach ? 0.75 : 1) + extraDisp;
  const n = a.bagos || 1, fins = [];
  const danos = new Map();
  for (let i = 0; i < n; i++) {
    const d = direcao(e.yaw + (Math.random() - 0.5) * 2 * disp, e.pitch + (Math.random() - 0.5) * 2 * disp);
    const max = a.corpo ? a.alcance : 250;
    const rc = raioCaixas(MAPA.caixas, o, d, max);
    const ra = raioAgentes(o, d, rc.t, e);
    const t = ra.e ? ra.t : rc.t;
    const fim = o.clone().addScaledVector(d, t);
    if (ra.e) {
      let dano = a.dano * (ra.cab ? a.cab : 1);
      if (!a.corpo && t > a.alcance) dano *= Math.max(0.45, 1 - (t - a.alcance) / (a.alcance * 1.5));
      const atual = danos.get(ra.e) || { d: 0, cab: false };
      atual.d += dano; atual.cab ||= ra.cab; danos.set(ra.e, atual);
      sangue(fim, d);
    } else if (rc.t < max) impacto(fim, rc.normal);
    if (!a.corpo) fins.push(fim);
  }
  for (const [alvo, info] of danos) causarDano(alvo, e, Math.round(info.d), info.cab, s.id);
  // efeitos locais
  if (!a.corpo) for (const f of fins) tracante(e === jog ? bocaMundo() : boca3p(e), f);
  if (e === jog) { coice(a); if (!a.corpo) { clarao.visible = true; claraoT = 0.05; luzClarao.intensity = 6; luzClarao.position.copy(o); } }
  const dist = jog ? e.pos.distanceTo(jog.pos) : 0;
  SOM.somTiro(a.som, e === jog ? 0 : dist, panDe(e.pos));
  e.recuoVis = 0.25; e.evento = a.corpo ? 'golpe_facao' : 'atirar';
  if (meu(e) && !a.corpo) e.tiros.push(...fins.slice(0, 3).map((f) => [+f.x.toFixed(2), +f.y.toFixed(2), +f.z.toFixed(2)]));
  if (meu(e) && a.corpo) e.tiros.push([0, -99, 0]);
  if (!a.corpo && s.pente === 0 && s.res > 0) recarregar(e, agora);
}
function recarregar(e, agora) {
  const s = armaAtual(e), a = ARMAS[s.id];
  if (a.corpo || s.pente >= a.pente || s.res <= 0 || agora < e.recargaFim) return;
  e.recargaFim = agora + a.recarga * 1000; e.recarregando = s; e.evento = 'recarregar'; e.eventoDur = a.recarga;
  if (e === jog) { SOM.somRecarga(a.recarga); vm.recarga = a.recarga; vm.recargaT = 0; }
}
function terminarRecarga(e) {
  const s = e.recarregando; if (!s) return; const a = ARMAS[s.id];
  const falta = a.pente - s.pente, pega = Math.min(falta, s.res); s.pente += pega; s.res -= pega; e.recarregando = null;
}
function trocarSlot(e, slot) {
  if (e.slot === slot || !e.vivo) return;
  e.slotAnterior = e.slot; e.slot = slot; e.recargaFim = 0; e.recarregando = null; e.proxTiro = Math.max(e.proxTiro, performance.now() + 350);
  e.modelo.userData.trocarArma(e.inv[slot].id);
  if (e === jog) montarArmaVM();
}
function bocaMundo() { const v = new THREE.Vector3(0.18, -0.12, -0.6); return v.applyMatrix4(camera.matrixWorld); }
function boca3p(e) { const p = e.posVis || e.pos; const d = direcao(e.yaw, e.pitch); const lado = new THREE.Vector3(-d.z, 0, d.x).normalize(); return new THREE.Vector3(p.x, p.y + (e.agach ? 1.0 : 1.38), p.z).addScaledVector(d, 0.7).addScaledVector(lado, 0.12); }
function panDe(p) { if (!jog) return 0; const dx = p.x - jog.pos.x, dz = p.z - jog.pos.z; const dir = direcao(jog.yaw, 0); return (-dir.z * dx + dir.x * dz) / (Math.hypot(dx, dz) + 1); }

// ---------------------------------------------------------------- dano e mortes
function causarDano(alvo, atacante, dano, cab, arma, de) {
  if (!alvo.vivo || dano <= 0) return;
  if (atacante && atacante.time === alvo.time && atacante !== alvo) return;
  if (atacante === jog && alvo !== jog) marcarAcerto(cab, alvo.vida - dano <= 0);
  const info = { a: alvo.id, d: dano, c: cab ? 1 : 0, w: arma, k: atacante ? atacante.id : '', kn: atacante ? atacante.nome : '', kt: atacante ? atacante.time : '', kx: atacante ? +atacante.pos.x.toFixed(1) : (de ? de.x : 0), kz: atacante ? +atacante.pos.z.toFixed(1) : (de ? de.z : 0) };
  if (meu(alvo)) receberDano(info);
  else if (rede) rede.enviar('dano', info);
}
function receberDano(info) {
  const alvo = ents.get(info.a); if (!alvo || !alvo.vivo || !meu(alvo)) return;
  if (performance.now() < alvo.protecao) return;
  let d = info.d;
  if (alvo.colete > 0) { const abs = Math.min(alvo.colete, d * 0.45); alvo.colete -= abs; d -= abs; }
  alvo.vida -= d; if (!alvo.evento) alvo.evento = 'dano';
  if (alvo === jog) { SOM.somDano(); indicarDano(info.kx, info.kz); flashDano(); }
  if (alvo.ia && info.k) { const at = ents.get(info.k); if (at) { alvo.ia.ultimoVisto = { x: at.pos.x, z: at.pos.z, t: performance.now() }; alvo.ia.alvo = alvo.ia.alvo || at.id; } }
  if (alvo.vida <= 0) matar(alvo, info.k ? { id: info.k, n: info.kn, t: info.kt } : null, info.w, info.c);
}
function matar(alvo, quem, arma, cab) {
  if (!alvo.vivo) return;
  alvo.vivo = false; alvo.vida = 0; alvo.morteEm = performance.now();
  const msg = { v: alvo.id, vn: alvo.nome, vt: alvo.time, k: quem ? quem.id : '', kn: quem ? quem.n : '', kt: quem ? quem.t : '', w: arma || '', c: cab ? 1 : 0 };
  aoMorte(msg);
  if (rede) rede.enviar('morte', msg);
}
function aoMorte(m) {
  const v = ents.get(m.v); if (v && !meu(v)) { v.vivo = false; v.morteEm = performance.now(); }
  // placar local (o anfitrião confirma de tempos em tempos)
  const pj = (id, n, t) => (placar.jog[id] ||= { n, t, k: 0, d: 0 });
  pj(m.v, m.vn, m.vt).d++;
  if (m.k && m.k !== m.v) { pj(m.k, m.kn, m.kt).k++; if (m.kt !== m.vt && !placar.encerrada) placar[m.kt]++; }
  feed(m);
  if (m.k === EU && m.v !== EU) { SOM.somAbate(); aviso(m.c ? 'ABATE NA CABEÇA' : 'ABATE', 900, 'abate'); }
  if (m.v === EU) mostrarMorte(m);
  if (anfitriao) verificarFim();
}

// ---------------------------------------------------------------- granadas
const geoGranada = new THREE.SphereGeometry(0.09, 10, 8), matGranada = new THREE.MeshStandardMaterial({ color: 0x2b2e33, metalness: 0.5, roughness: 0.4 });
function lancarGranada(e) {
  if (!e.vivo || e.granadas <= 0) return;
  e.granadas--;
  const o = olho(e, new THREE.Vector3()), d = direcao(e.yaw, e.pitch + 0.18);
  const msg = { k: e.id, kn: e.nome, kt: e.time, p: [o.x + d.x * 0.5, o.y + d.y * 0.5, o.z + d.z * 0.5], v: [d.x * 15 + e.vel.x * 0.5, d.y * 15 + 1.5, d.z * 15 + e.vel.z * 0.5] };
  criarGranada(msg); if (rede) rede.enviar('gr', msg);
}
function criarGranada(m) {
  const quem = ents.get(m.k); if (quem) quem.evento = 'granada';
  const mesh = new THREE.Mesh(geoGranada, matGranada); mesh.castShadow = true; cena.add(mesh);
  granadas.push({ ...m, pos: new THREE.Vector3(...m.p), vel: new THREE.Vector3(...m.v), t: 0, mesh });
}
function atualizarGranadas(dt) {
  for (let i = granadas.length - 1; i >= 0; i--) {
    const g = granadas[i]; g.t += dt;
    const passos = 3;
    for (let s = 0; s < passos; s++) {
      const h = dt / passos; g.vel.y -= 18 * h;
      for (const eixo of ['x', 'y', 'z']) {
        const ant = g.pos[eixo]; g.pos[eixo] += g.vel[eixo] * h;
        if (colideEm(MAPA.caixas, g.pos.x, g.pos.y - 0.09, g.pos.z, 0.09, 0.18)) {
          g.pos[eixo] = ant; g.vel[eixo] *= -0.38; if (eixo === 'y') { g.vel.x *= 0.7; g.vel.z *= 0.7; }
          if (Math.abs(g.vel[eixo]) > 1.5 && jog) SOM.somQuique(g.pos.distanceTo(jog.pos), panDe(g.pos));
        }
      }
    }
    g.mesh.position.copy(g.pos); g.mesh.rotation.x += dt * 8;
    if (g.t >= 2.2) { explodir(g); cena.remove(g.mesh); granadas.splice(i, 1); }
  }
}
function explodir(g) {
  const R = 6.5;
  explosaoVisual(g.pos);
  if (jog) SOM.somExplosao(g.pos.distanceTo(jog.pos), panDe(g.pos));
  if (jog && jog.vivo) { const dd = g.pos.distanceTo(jog.pos); if (dd < 14) tremor = Math.max(tremor, (14 - dd) / 14 * 0.6); }
  const quem = ents.get(g.k) || { id: g.k, nome: g.kn, time: g.kt, pos: g.pos };
  for (const e of ents.values()) {
    if (!meu(e) || !e.vivo) continue;
    if (e.time === g.kt && e.id !== g.k) continue;
    const c = vTmp.set(e.pos.x, e.pos.y + 1, e.pos.z); const d = c.distanceTo(g.pos); if (d > R) continue;
    const dir = c.clone().sub(g.pos).normalize(); const o = g.pos.clone().addScaledVector(dir, 0.15);
    if (raioCaixas(MAPA.caixas, o, dir, d).t < d - 0.2) continue;
    const dano = Math.round(125 * (1 - d / R) + 10);
    receberDano({ a: e.id, d: dano, c: 0, w: 'granada', k: g.k, kn: g.kn, kt: g.kt, kx: g.pos.x, kz: g.pos.z });
  }
}

// ---------------------------------------------------------------- efeitos visuais
const geoCx = new THREE.BoxGeometry(1, 1, 1);
const matTracante = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
function tracante(a, b) {
  const len = a.distanceTo(b); if (len < 0.5) return;
  const m = new THREE.Mesh(geoCx, matTracante.clone()); m.scale.set(0.025, 0.025, Math.min(len, 6));
  m.position.copy(a); m.lookAt(b); m.translateZ(Math.min(len, 6) / 2); cena.add(m);
  efeitos.push({ m, vida: 0.09, total: 0.09, anda: { dir: b.clone().sub(a).normalize(), vel: 260, resta: Math.max(0, len - 6) } });
}
const matFaisca = new THREE.MeshBasicMaterial({ color: 0xffd080 });
const matPoeira = new THREE.SpriteMaterial({ map: TEX_FUMACA, color: 0x9a948a, transparent: true, depthWrite: false });
const matMarca = new THREE.MeshBasicMaterial({ color: 0x151515, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const geoMarca = new THREE.CircleGeometry(0.05, 6);
const marcas = [];
function impacto(p, normal) {
  const s = new THREE.Sprite(matPoeira.clone()); s.position.copy(p); s.scale.setScalar(0.25); cena.add(s);
  efeitos.push({ m: s, vida: 0.5, total: 0.5, cresce: 1.4, sobe: 0.4 });
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(geoCx, matFaisca); f.scale.setScalar(0.03); f.position.copy(p); cena.add(f); efeitos.push({ m: f, vida: 0.18, total: 0.18, v: new THREE.Vector3((Math.random() - 0.5) * 5, Math.random() * 4, (Math.random() - 0.5) * 5).add(new THREE.Vector3(...(normal || [0, 1, 0])).multiplyScalar(3)) }); }
  if (normal) {
    const mk = new THREE.Mesh(geoMarca, matMarca); mk.position.copy(p).addScaledVector(new THREE.Vector3(...normal), 0.01);
    mk.lookAt(mk.position.clone().add(new THREE.Vector3(...normal))); cena.add(mk); marcas.push(mk);
    if (marcas.length > 60) cena.remove(marcas.shift());
  }
}
const matSangue = new THREE.SpriteMaterial({ map: TEX_FUMACA, color: 0x7a1010, transparent: true, depthWrite: false });
function sangue(p) { const s = new THREE.Sprite(matSangue.clone()); s.position.copy(p); s.scale.setScalar(0.3); cena.add(s); efeitos.push({ m: s, vida: 0.35, total: 0.35, cresce: 1.2 }); }
function explosaoVisual(p) {
  const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_CLARAO, color: 0xffc070, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  c.position.copy(p); c.scale.setScalar(3); cena.add(c); efeitos.push({ m: c, vida: 0.25, total: 0.25, cresce: 8 });
  const l = new THREE.PointLight(0xffa040, 30, 18, 2); l.position.copy(p).y += 0.5; cena.add(l); efeitos.push({ m: l, vida: 0.3, total: 0.3, luz: 30 });
  for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(matPoeira.clone()); s.material.color.set(0x5a5650); s.position.copy(p).add(new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.2, (Math.random() - 0.5) * 2)); s.scale.setScalar(1.5); cena.add(s); efeitos.push({ m: s, vida: 1.8, total: 1.8, cresce: 2.2, sobe: 0.8 }); }
}
function atualizarEfeitos(dt) {
  for (let i = efeitos.length - 1; i >= 0; i--) {
    const f = efeitos[i]; f.vida -= dt; const k = Math.max(0, f.vida / f.total);
    if (f.anda && f.anda.resta > 0) { const d = Math.min(f.anda.resta, f.anda.vel * dt); f.m.position.addScaledVector(f.anda.dir, d); f.anda.resta -= d; f.vida = Math.max(f.vida, 0.02); }
    if (f.v) { f.m.position.addScaledVector(f.v, dt); f.v.y -= 15 * dt; }
    if (f.cresce) f.m.scale.multiplyScalar(1 + f.cresce * dt);
    if (f.sobe) f.m.position.y += f.sobe * dt;
    if (f.luz) f.m.intensity = f.luz * k;
    else if (f.m.material && f.m.material.transparent) f.m.material.opacity = (f.m.material.userData.op ??= f.m.material.opacity) * k;
    if (f.vida <= 0) { cena.remove(f.m); if (f.m.material && f.m.material !== matFaisca) f.m.material.dispose?.(); efeitos.splice(i, 1); }
  }
}

// ---------------------------------------------------------------- arma na tela (primeira pessoa)
const vm = { obj: null, bob: 0, coice: 0, recarga: 0, recargaT: 1, mira: 0, troca: 0, golpe: 0 };
let claraoT = 0, tremor = 0;
function montarArmaVM() {
  if (vm.obj) vmSuporte.remove(vm.obj);
  const s = armaAtual(jog); vm.obj = armaPrimeiraPessoa(s.id, jog.time); vmSuporte.add(vm.obj);
  vm.base = vm.obj.position.clone(); vm.baseRot = vm.obj.rotation.clone(); vm.troca = 1; vm.recargaT = 1;
  atualizarHudArma();
}
function coice(a) {
  vm.coice = Math.min(1, vm.coice + (a.corpo ? 0 : 0.5 + a.recuo * 8)); if (a.corpo) vm.golpe = 1;
  const rec = a.recuo * (mirando() ? 0.6 : 1);
  jog.pitch += rec * (0.7 + Math.random() * 0.6); jog.yaw += (Math.random() - 0.5) * rec * 0.8;
}
function atualizarVM(dt, movendo) {
  if (!vm.obj) return;
  const a = ARMAS[armaAtual(jog).id];
  vm.mira += ((mirando() ? 1 : 0) - vm.mira) * Math.min(1, dt * 14);
  vm.bob += dt * (movendo ? (correndo ? 13 : 9) : 1.5);
  const ampB = movendo ? (correndo ? 0.028 : 0.014) * (1 - vm.mira * 0.85) : 0.003;
  vm.coice = Math.max(0, vm.coice - dt * 9); vm.troca = Math.max(0, vm.troca - dt * 4); vm.golpe = Math.max(0, vm.golpe - dt * 3.5);
  if (vm.recargaT < 1) vm.recargaT = Math.min(1, vm.recargaT + dt / vm.recarga);
  const rk = vm.recargaT < 1 ? Math.sin(vm.recargaT * Math.PI) : 0;
  const b = vm.base, mx = a.corpo ? 0 : vm.mira;
  vm.obj.position.set(
    b.x * (1 - mx) + Math.sin(vm.bob) * ampB,
    b.y * (1 - mx) + (-0.12 * mx) - Math.abs(Math.cos(vm.bob)) * ampB - rk * 0.12 - vm.troca * 0.3 + (correndo && movendo ? -0.03 : 0),
    b.z + vm.coice * 0.06 + mx * 0.08,
  );
  vm.obj.rotation.set(vm.baseRot.x + vm.coice * 0.12 + rk * 0.5 - vm.golpe * 0.9 * Math.sin(vm.golpe * Math.PI), vm.baseRot.y + rk * 0.3 + (correndo && movendo ? 0.5 : 0) * (1 - mx), vm.baseRot.z + rk * 0.4 + vm.golpe * 0.6);
  vm.obj.visible = !(a.luneta && vm.mira > 0.8);
  const bocaLocal = vm.obj.userData.boca.clone().multiplyScalar(vm.obj.scale.x).applyEuler(vm.obj.rotation).add(vm.obj.position);
  clarao.position.copy(bocaLocal); clarao.material.rotation = Math.random() * 6;
  if (claraoT > 0) { claraoT -= dt; if (claraoT <= 0) { clarao.visible = false; luzClarao.intensity = 0; } }
}

// ---------------------------------------------------------------- entrada
const teclas = new Set();
let mouseDown = false, mouseDir = false, correndo = false;
const toque = criarToque({
  olhar: (dx, dy) => { if (jog) { jog.yaw -= dx * 0.0055 * sens; jog.pitch = THREE.MathUtils.clamp(jog.pitch - dy * 0.0055 * sens, -1.45, 1.45); } },
  acao: (a, ligado) => {
    if (a === 'atirar') mouseDown = ligado; else if (a === 'mirar' && ligado) mouseDir = !mouseDir;
    else if (ligado && jog) ({ pular: () => pular(), agachar: () => { jog.agach = !jog.agach; }, recarregar: () => recarregar(jog, performance.now()), trocar: () => trocarSlot(jog, jog.slot === 'prim' ? 'sec' : 'prim'), granada: () => lancarGranada(jog), faca: () => trocarSlot(jog, 'faca'), placar: () => { $('#tabela').hidden = !$('#tabela').hidden; desenharTabela(); }, pausa: () => abrirPausa() })[a]?.();
  },
});
function mirando() { return mouseDir && jog && jog.vivo && !ARMAS[armaAtual(jog).id].corpo && performance.now() >= jog.recargaFim; }
function pular() { if (jog && jog.vivo && jog.noChao) { jog.vel.y = naAgua(jog) ? 5 : 7.4; jog.noChao = false; } }
addEventListener('keydown', (ev) => {
  if (!rodando) return;
  if (document.activeElement === $('#chatInput')) { if (ev.code === 'Enter') enviarChat(); if (ev.code === 'Escape') fecharChat(); return; }
  if (ev.code === 'Tab') { ev.preventDefault(); $('#tabela').hidden = false; desenharTabela(); return; }
  if (ev.code === 'Enter' || ev.code === 'KeyT') { if (online) { ev.preventDefault(); abrirChat(); } return; }
  teclas.add(ev.code);
  if (!jog) return;
  const agora = performance.now();
  switch (ev.code) {
    case 'Space': pular(); break;
    case 'KeyR': recarregar(jog, agora); break;
    case 'Digit1': trocarSlot(jog, 'prim'); break;
    case 'Digit2': trocarSlot(jog, 'sec'); break;
    case 'Digit3': case 'KeyV': trocarSlot(jog, 'faca'); break;
    case 'KeyQ': trocarSlot(jog, jog.slotAnterior && jog.slotAnterior !== jog.slot ? jog.slotAnterior : (jog.slot === 'prim' ? 'sec' : 'prim')); break;
    case 'KeyG': case 'Digit4': lancarGranada(jog); atualizarHudArma(); break;
    case 'KeyC': case 'ControlLeft': jog.agach = true; break;
  }
});
addEventListener('keyup', (ev) => {
  teclas.delete(ev.code);
  if (ev.code === 'Tab') $('#tabela').hidden = true;
  if (jog && (ev.code === 'KeyC' || ev.code === 'ControlLeft')) jog.agach = false;
});
canvas.addEventListener('mousedown', (ev) => {
  if (!rodando) return;
  if (!travado && !celular) { travar(); return; }
  if (ev.button === 0) mouseDown = true; if (ev.button === 2) mouseDir = true;
});
addEventListener('mouseup', (ev) => { if (ev.button === 0) mouseDown = false; if (ev.button === 2) mouseDir = false; });
addEventListener('contextmenu', (ev) => { if (rodando) ev.preventDefault(); });
addEventListener('wheel', (ev) => { if (!travado || !jog) return; const ordem = ['prim', 'sec', 'faca']; const i = ordem.indexOf(jog.slot); trocarSlot(jog, ordem[(i + (ev.deltaY > 0 ? 1 : 2)) % 3]); });
addEventListener('mousemove', (ev) => {
  if (!travado || !jog) return;
  const z = mirando() ? 1 / ARMAS[armaAtual(jog).id].zoom : 1;
  jog.yaw -= ev.movementX * 0.0022 * sens * z;
  jog.pitch = THREE.MathUtils.clamp(jog.pitch - ev.movementY * 0.0022 * sens * z, -1.45, 1.45);
});
document.addEventListener('pointerlockchange', () => {
  travado = document.pointerLockElement === canvas;
  if (!travado && rodando && !celular && document.activeElement !== $('#chatInput') && !fimTela) abrirPausa();
});

// ---------------------------------------------------------------- jogador: controle por quadro
function controlarJogador(dt, agora) {
  const e = jog;
  if (!e.vivo) return;
  if (e.recarregando && agora >= e.recargaFim) { terminarRecarga(e); atualizarHudArma(); }
  let fx = 0, fz = 0;
  if (teclas.has('KeyW') || teclas.has('ArrowUp')) fz += 1; if (teclas.has('KeyS') || teclas.has('ArrowDown')) fz -= 1;
  if (teclas.has('KeyD') || teclas.has('ArrowRight')) fx += 1; if (teclas.has('KeyA') || teclas.has('ArrowLeft')) fx -= 1;
  if (toque.ativo) { fx += toque.mov.x; fz += toque.mov.y; }
  const len = Math.hypot(fx, fz); if (len > 1) { fx /= len; fz /= len; }
  correndo = (teclas.has('ShiftLeft') || (toque.ativo && toque.mov.correr)) && fz > 0.5 && !e.agach && !mirando() && !mouseDown;
  if (correndo && agora < e.recargaFim && !celular) { /* corre recarregando: ok */ }
  const vmax = velocidadeBase(e) * (correndo ? 1.38 : 1) * (mirando() ? 0.6 : 1);
  const sy = Math.sin(e.yaw), cy = Math.cos(e.yaw);
  const alvoX = (-sy * fz + cy * fx) * vmax, alvoZ = (-cy * fz - sy * fx) * vmax;
  const acel = e.noChao ? 14 : 3;
  e.vel.x += (alvoX - e.vel.x) * Math.min(1, acel * dt); e.vel.z += (alvoZ - e.vel.z) * Math.min(1, acel * dt);
  moverAgente(e, e.vel.x * dt, e.vel.z * dt, dt);
  // passos
  const v = Math.hypot(e.vel.x, e.vel.z);
  if (e.noChao && v > 2.2 && !e.agach) { e.passo += dt * v; if (e.passo > 2.3) { e.passo = 0; SOM.somPasso(0, 0, naAgua(e)); } }
  // tiro
  const a = ARMAS[armaAtual(e).id];
  if (mouseDown && podeAtirar(e, agora) && !correndoBloqueia()) {
    atirar(e, agora, mirando());
    if (!a.auto) mouseDown = false;
    atualizarHudArma();
  } else if (mouseDown && !a.corpo && armaAtual(e).pente <= 0 && agora >= e.recargaFim && agora > e.proxTiro) { SOM.somVazio(); e.proxTiro = agora + 250; if (armaAtual(e).res > 0) recarregar(e, agora); }
  e.pitch = THREE.MathUtils.clamp(e.pitch, -1.45, 1.45);
}
const correndoBloqueia = () => false;

// ---------------------------------------------------------------- bots (só o anfitrião controla)
function criarIA() { return { caminho: null, i: 0, repath: 0, alvo: null, reacao: 0, ultimoVisto: null, objetivo: null, preso: 0, ultimaPos: new THREE.Vector3(), lado: 1, ladoT: 0, olhar: 0, rajada: 0, mira: 0.7 + Math.random() * 0.3 }; }
function controlarBot(e, dt, agora) {
  const ia = e.ia; if (!e.vivo) return;
  if (e.recarregando && agora >= e.recargaFim) terminarRecarga(e);
  // percepção
  ia.olhar -= dt;
  if (ia.olhar <= 0) {
    ia.olhar = 0.2;
    let melhor = null, md = 60;
    for (const o of ents.values()) {
      if (!o.vivo || o.time === e.time) continue;
      const d = Math.hypot(o.pos.x - e.pos.x, o.pos.z - e.pos.z); if (d > md) continue;
      const ang = Math.atan2(-(o.pos.x - e.pos.x), -(o.pos.z - e.pos.z));
      let da = Math.abs(Math.atan2(Math.sin(ang - e.yaw), Math.cos(ang - e.yaw)));
      const ouviu = agora - o.ultimoTiro < 600 && d < 30;
      if (da > 1.2 && d > 9 && !ouviu && ia.alvo !== o.id) continue;
      if (!temVisao(e, o)) { if (ouviu) ia.ultimoVisto = { x: o.pos.x, z: o.pos.z, t: agora }; continue; }
      md = d; melhor = o;
    }
    if (melhor) { if (ia.alvo !== melhor.id) { ia.alvo = melhor.id; ia.reacao = agora + 280 + Math.random() * 380; } ia.ultimoVisto = { x: melhor.pos.x, z: melhor.pos.z, t: agora }; }
    else ia.alvo = null;
  }
  const alvo = ia.alvo && ents.get(ia.alvo);
  let fx = 0, fz = 0, olharYaw = null, olharPitch = 0;
  const s = armaAtual(e), a = ARMAS[s.id];
  if (alvo && alvo.vivo) {
    // combate: mira com atraso, atira em rajadas, anda de lado
    const p = alvo.posVis || alvo.pos;
    const ox = p.x - e.pos.x, oz = p.z - e.pos.z, dist = Math.hypot(ox, oz);
    const alvoY = p.y + (alvo.agach ? 1.0 : 1.35) + (Math.random() < 0.15 ? 0.3 : 0);
    olharYaw = Math.atan2(-ox, -oz); olharPitch = Math.atan2(alvoY - (e.pos.y + ALT_OLHO), dist);
    ia.ladoT -= dt; if (ia.ladoT <= 0) { ia.lado = Math.random() < 0.5 ? -1 : 1; ia.ladoT = 0.6 + Math.random() * 1.2; e.agach = Math.random() < 0.15 && dist > 12; }
    fx = ia.lado * 0.8; fz = dist > (a.alcance * 0.8) ? 0.8 : dist < 6 ? -0.5 : 0;
    if (s.pente <= 0 && a.pente) { recarregar(e, agora); if (s.res <= 0) trocarSlot(e, 'sec'); }
    const erroYaw = Math.abs(Math.atan2(Math.sin(olharYaw - e.yaw), Math.cos(olharYaw - e.yaw)));
    if (agora > ia.reacao && erroYaw < 0.09 && podeAtirar(e, agora)) {
      if (ia.rajada > 0 || Math.random() < 0.5) { atirar(e, agora, dist > 15, 0.022 / ia.mira); ia.rajada = ia.rajada > 0 ? ia.rajada - 1 : (a.auto ? 3 + Math.floor(Math.random() * 4) : 0); if (ia.rajada === 0) e.proxTiro = agora + 250 + Math.random() * 400; }
    }
    if (dist < 2.6 && Math.random() < 0.02) trocarSlot(e, 'faca');
    if (e.slot === 'faca' && dist > 4) trocarSlot(e, 'prim');
  } else {
    e.agach = false;
    if (e.slot !== 'prim' && e.inv.prim.pente + e.inv.prim.res > 0) trocarSlot(e, 'prim');
    if (s.pente < ARMAS[s.id].pente * 0.5) recarregar(e, agora);
    // navegação: vai até o último lugar onde viu alguém, ou a um ponto do mapa
    ia.repath -= dt;
    if (!ia.caminho || ia.repath <= 0 || ia.i >= ia.caminho.length) {
      let destino = null;
      if (ia.ultimoVisto && agora - ia.ultimoVisto.t < 9000) destino = ia.ultimoVisto;
      else {
        const lado = Math.random();
        destino = lado < 0.55 ? NAV.pontoAleatorio(-30, 30, -24, 26) : e.time === 'agide' ? NAV.pontoAleatorio(5, 38, -20, 28) : NAV.pontoAleatorio(-38, -5, -20, 28);
      }
      if (destino) { ia.caminho = NAV.caminho(e.pos.x, e.pos.z, destino.x, destino.z); ia.i = 1; }
      ia.repath = 4 + Math.random() * 3;
      if (ia.ultimoVisto && destino === ia.ultimoVisto) ia.ultimoVisto = null;
    }
    if (ia.caminho && ia.i < ia.caminho.length) {
      const n = ia.caminho[ia.i]; const dx = n.x - e.pos.x, dz = n.z - e.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.6) ia.i++;
      else { olharYaw = Math.atan2(-dx, -dz); fz = 1; }
    }
  }
  // virar suavemente
  if (olharYaw !== null) {
    const vel = alvo ? 6 * ia.mira : 7;
    let dy = Math.atan2(Math.sin(olharYaw - e.yaw), Math.cos(olharYaw - e.yaw)); e.yaw += THREE.MathUtils.clamp(dy, -vel * dt, vel * dt);
    e.pitch += (olharPitch - e.pitch) * Math.min(1, dt * 6);
  }
  // mover (relativo ao olhar quando em combate, para frente quando navegando)
  const vmax = velocidadeBase(e) * (alvo ? 0.8 : 1);
  const sy = Math.sin(e.yaw), cy = Math.cos(e.yaw);
  let tx = (-sy * fz + cy * fx) * vmax, tz = (-cy * fz - sy * fx) * vmax;
  if (!alvo && ia.caminho && ia.i < ia.caminho.length) { const n = ia.caminho[ia.i]; const dx = n.x - e.pos.x, dz = n.z - e.pos.z, d = Math.hypot(dx, dz) || 1; tx = dx / d * vmax; tz = dz / d * vmax; }
  e.vel.x += (tx - e.vel.x) * Math.min(1, 10 * dt); e.vel.z += (tz - e.vel.z) * Math.min(1, 10 * dt);
  moverAgente(e, e.vel.x * dt, e.vel.z * dt, dt);
  // preso? pula e recalcula
  ia.preso += dt;
  if (ia.preso > 1) { if (e.pos.distanceTo(ia.ultimaPos) < 0.4 && (fz || fx)) { if (e.noChao) e.vel.y = 7; ia.caminho = null; ia.lado *= -1; } ia.ultimaPos.copy(e.pos); ia.preso = 0; }
  if (!alvo && e.inv.prim.pente === 0 && e.inv.prim.res === 0) trocarSlot(e, 'sec');
}
function gerenciarBots() {
  if (!anfitriao || !cfg) return;
  const porTime = cfg.bots;
  const humanos = { agide: 0, brasa: 0 };
  if (online) for (const p of presenca) { if (p.t) humanos[p.t]++; } else humanos[jog.time]++;
  for (const t of ['agide', 'brasa']) {
    const meus = [...ents.values()].filter((e) => e.bot && e.dono === EU && e.time === t);
    const quer = Math.max(0, porTime - humanos[t]);
    if (meus.length < quer) {
      const usados = new Set([...ents.values()].map((e) => e.nome));
      const nome = NOMES_BOT.find((n) => !usados.has(n)) || 'Agente ' + Math.floor(Math.random() * 99);
      const b = criarAgente({ id: EU + 'b' + Math.random().toString(36).slice(2, 6), dono: EU, nome, time: t, perso: Math.floor(Math.random() * 4), bot: true, prim: ['r7', 'r7', 's45', 'sabre', 'martelo', 'moinho', 'agulha'][Math.floor(Math.random() * 7)] });
      b.ia = criarIA(); nascer(b);
    } else if (meus.length > quer) {
      const b = meus.find((x) => !x.vivo) || meus[0]; removerAgente(b.id);
    }
  }
}

// ---------------------------------------------------------------- rede
let envioT = 0, placarT = 0, botsT = 0;
function pacote() {
  const l = [];
  for (const e of ents.values()) {
    if (!meu(e)) continue;
    l.push({ i: e.id, n: e.nome, t: e.time, p: e.perso, b: e.bot ? 1 : 0, x: +e.pos.x.toFixed(2), y: +e.pos.y.toFixed(2), z: +e.pos.z.toFixed(2), r: +e.yaw.toFixed(2), pi: +e.pitch.toFixed(2), v: Math.ceil(e.vida), a: armaAtual(e).id, f: (e.vivo ? 1 : 0) | (e.agach ? 2 : 0) | (performance.now() < e.recargaFim ? 4 : 0) | (e.noChao ? 0 : 8), s: e.tiros.splice(0) });
  }
  return { o: EU, l };
}
function aoEvento(ev, m) {
  if (!m) return;
  if (ev === 'e') {
    for (const s of m.l || []) {
      if (typeof s.x !== 'number' || s.i === EU) continue;
      let e = ents.get(s.i);
      if (!e) { e = criarAgente({ id: s.i, dono: m.o, nome: String(s.n || '?').slice(0, 18), time: s.t === 'brasa' ? 'brasa' : 'agide', perso: s.p | 0, bot: !!s.b, prim: ARMAS[s.a] ? s.a : 'r7' }); e.pos.set(s.x, s.y, s.z); e.posVis = e.pos.clone(); }
      if (e.time !== s.t && (s.t === 'agide' || s.t === 'brasa')) { removerAgente(e.id); continue; }
      const estavaVivo = e.vivo;
      e.alvo = { x: s.x, y: s.y, z: s.z, r: s.r, pi: s.pi }; if (s.v < e.vida && e.vivo) e.evento = 'dano'; e.vida = s.v; e.agach = !!(s.f & 2); e.vivo = !!(s.f & 1); e.visto = performance.now(); e.noArRemoto = !!(s.f & 8);
      if ((s.f & 4) && !e.recVis) { e.evento = 'recarregar'; e.eventoDur = (ARMAS[s.a] || ARMAS.r7).recarga; } e.recVis = !!(s.f & 4);
      if (!estavaVivo && e.vivo) { e.pos.set(s.x, s.y, s.z); e.posVis.copy(e.pos); }
      if (ARMAS[s.a] && e.armaVista !== s.a) { e.armaVista = s.a; e.modelo.userData.trocarArma(s.a); }
      if (Array.isArray(s.s) && s.s.length) {
        e.ultimoTiro = performance.now(); e.recuoVis = 0.25; e.evento = (ARMAS[s.a] || {}).corpo ? 'golpe_facao' : 'atirar';
        const a = ARMAS[s.a] || ARMAS.r7;
        const dist = jog ? e.pos.distanceTo(jog.pos) : 0;
        SOM.somTiro(a.som, dist, panDe(e.pos));
        for (const f of s.s.slice(0, 3)) if (Array.isArray(f) && f[1] > -50) { const fim = new THREE.Vector3(+f[0], +f[1], +f[2]); tracante(boca3p(e), fim); impacto(fim, null); }
      }
    }
  } else if (ev === 'dano') receberDano({ ...m, d: Math.min(400, +m.d || 0) });
  else if (ev === 'morte') aoMorte(m);
  else if (ev === 'gr') { if (Array.isArray(m.p) && Array.isArray(m.v)) criarGranada(m); }
  else if (ev === 'placar') { if (!anfitriao && m.jog) { placar = { ...m }; } }
  else if (ev === 'fim') { if (!anfitriao) mostrarFim(m.venc, m.placar); }
  else if (ev === 'nova') { if (!anfitriao) novaPartida(m.placar); }
  else if (ev === 'chat') chatLinha(`${limpar(m.n)}: ${limpar(m.t)}`, m.tm);
}
const limpar = (t) => String(t || '').replace(/[<>&"]/g, '').slice(0, 140);
function aoPresenca(lista) {
  presenca = lista;
  const antes = anfitriao;
  anfitriao = !lista.length || lista[0].id === EU;
  if (anfitriao && !antes) aviso('Você agora é o anfitrião da sala', 1500);
  // quem saiu: some com os agentes dele
  const ids = new Set(lista.map((p) => p.id));
  for (const e of [...ents.values()]) if (!meu(e) && !ids.has(e.dono) && performance.now() - e.visto > 3000) removerAgente(e.id);
  $('#onlineTag').textContent = `● ${lista.length} na sala ${cfg ? cfg.sala : ''}`;
}

function atualizarRede(dt) {
  const agora = performance.now();
  // agentes dos outros: suaviza até o último estado
  for (const e of [...ents.values()]) {
    if (meu(e)) continue;
    if (agora - e.visto > 5000) { removerAgente(e.id); continue; }
    if (!e.alvo) continue;
    const k = 1 - Math.exp(-dt * 14), a = e.alvo;
    const ant = e.posVis.clone();
    if (e.posVis.distanceTo(vTmp.set(a.x, a.y, a.z)) > 6) e.posVis.set(a.x, a.y, a.z);
    else e.posVis.lerp(vTmp.set(a.x, a.y, a.z), k);
    e.pos.copy(e.posVis);
    e.vel.set((e.posVis.x - ant.x) / dt, 0, (e.posVis.z - ant.z) / dt);
    let dr = Math.atan2(Math.sin(a.r - e.yaw), Math.cos(a.r - e.yaw)); e.yaw += dr * k; e.pitch += (a.pi - e.pitch) * k;
    // passos dos outros
    const v = Math.hypot(e.vel.x, e.vel.z);
    if (e.vivo && jog && v > 2.5 && !e.agach) { e.passo += dt * v; if (e.passo > 2.4) { e.passo = 0; const d = e.pos.distanceTo(jog.pos); if (d < 22) SOM.somPasso(d, panDe(e.pos)); } }
  }
  if (!rede) return;
  envioT += dt; if (envioT >= 0.1) { envioT = 0; rede.enviar('e', pacote()); }
  if (anfitriao) { placarT += dt; if (placarT > 3) { placarT = 0; rede.enviar('placar', placar); } }
}

// ---------------------------------------------------------------- partida: fim e recomeço
function verificarFim() {
  if (placar.encerrada) return;
  if (placar.agide >= META || placar.brasa >= META || Date.now() >= placar.fim) {
    const venc = placar.agide === placar.brasa ? 'empate' : placar.agide > placar.brasa ? 'agide' : 'brasa';
    placar.encerrada = true;
    if (rede) rede.enviar('fim', { venc, placar });
    mostrarFim(venc, placar);
  }
}
function mostrarFim(venc, p) {
  placar = { ...p, encerrada: true }; fimTela = performance.now();
  const el = $('#fimPartida'); el.hidden = false;
  const titulo = venc === 'empate' ? 'EMPATE' : `${NOME_TIME[venc]} VENCE`;
  el.querySelector('h2').textContent = titulo; el.querySelector('h2').className = venc;
  el.querySelector('.placarFinal').innerHTML = `<span class="agide">${p.agide}</span> × <span class="brasa">${p.brasa}</span>`;
  const jogs = Object.entries(p.jog || {}).sort((a, b) => b[1].k - a[1].k);
  const mvp = jogs[0]; el.querySelector('.mvp').textContent = mvp ? `Destaque: ${limpar(mvp[1].n)} (${mvp[1].k} abates)` : '';
  SOM.somFim(jog && venc === jog.time);
  if (document.pointerLockElement) document.exitPointerLock();
  if (anfitriao) setTimeout(() => { if (!rodando) return; const np = novoPlacar(); if (rede) rede.enviar('nova', { placar: np }); novaPartida(np); }, 11000);
}
function novaPartida(p) {
  placar = p || novoPlacar(); fimTela = 0; $('#fimPartida').hidden = true;
  for (const e of ents.values()) if (meu(e)) nascer(e);
  aviso('Nova partida', 1500);
}

// ---------------------------------------------------------------- HUD
const hud = {
  pA: $('#pA'), pB: $('#pB'), tempo: $('#tempo'), vidaN: $('#vidaN'), vidaBar: $('#vidaBar'), coleteN: $('#coleteN'), coleteBar: $('#coleteBar'),
  pente: $('#pente'), reserva: $('#reserva'), armaNome: $('#armaNome'), armaIcone: $('#armaIcone'), gran: $('#granN'), mira: $('#mira'), hit: $('#hitmark'), feed: $('#killfeed'),
  dano: $('#danoInd'), flash: $('#flashDano'), luneta: $('#luneta'), aviso: $('#aviso'), mini: $('#mapaMini'), alvo: $('#alvoNome'),
};
function atualizarHudArma() {
  if (!jog) return; const s = armaAtual(jog), a = ARMAS[s.id];
  hud.armaNome.textContent = a.nome;
  hud.armaIcone.innerHTML = ICONES[s.id] || '';
  hud.pente.textContent = a.corpo ? '—' : String(s.pente).padStart(2, '0');
  hud.reserva.textContent = a.corpo ? '' : String(s.res).padStart(3, '0');
  hud.pente.classList.toggle('baixo', !a.corpo && s.pente <= a.pente * 0.25);
  hud.gran.textContent = jog.granadas;
}
function atualizarHud(agora) {
  hud.pA.textContent = placar.agide; hud.pB.textContent = placar.brasa;
  const resta = Math.max(0, placar.fim - Date.now()); const m = Math.floor(resta / 60000), s = Math.floor(resta / 1000) % 60;
  hud.tempo.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  if (!jog) return;
  hud.vidaN.textContent = Math.max(0, Math.ceil(jog.vida)); hud.vidaBar.style.width = Math.max(0, jog.vida) + '%';
  hud.vidaN.classList.toggle('baixo', jog.vida < 35);
  hud.coleteN.textContent = String(Math.ceil(jog.colete)).padStart(3, '0'); hud.coleteBar.style.width = (jog.colete * 2) + '%';
  // mira dinâmica
  const a = ARMAS[armaAtual(jog).id]; const v = Math.hypot(jog.vel.x, jog.vel.z);
  const abre = a.corpo ? 6 : (mirando() ? a.dispMira : a.disp) * (1 + (v > 1.5 ? 0.8 : 0) + (jog.noChao ? 0 : 1.5)) * 500 + 4 + vm.coice * 10;
  hud.mira.style.setProperty('--abre', abre.toFixed(1) + 'px');
  hud.mira.hidden = (mirando() && a.luneta) || !jog.vivo;
  hud.luneta.hidden = !(mirando() && a.luneta && vm.mira > 0.8);
  if (jog.recarregando) { hud.pente.textContent = '··'; }
  // avisos e acertos que somem
  if (hitT && agora > hitT) { hud.hit.className = ''; hitT = 0; }
  if (avisoT && agora > avisoT) { hud.aviso.className = ''; hud.aviso.textContent = ''; avisoT = 0; }
  for (const el of hud.feed.children) if (agora - el.dataset.t > 6000) el.remove();
  hud.dano.style.opacity = Math.max(0, (danoIndT - agora) / 900);
  if (danoIndT) hud.dano.style.transform = `translate(-50%,-50%) rotate(${danoAng - jog.yaw}rad)`;
  hud.flash.style.opacity = Math.max(0, (flashT - agora) / 400) * 0.5 + (jog.vivo && jog.vida < 30 ? 0.18 : 0);
  if (!$('#tabela').hidden && Math.random() < 0.1) desenharTabela();
  // nome de quem está na mira (vermelho = inimigo)
  const o = olho(jog, vTmp2.clone()), d = direcao(jog.yaw, jog.pitch), rc = raioCaixas(MAPA.caixas, o, d, 120), ra = raioAgentes(o, d, rc.t, null);
  const alvo = ra.e && ra.e !== jog ? ra.e : null;
  hud.alvo.textContent = alvo ? alvo.nome : ''; hud.alvo.className = alvo ? (alvo.time === jog.time ? 'aliado ' + alvo.time : 'inimigo') : '';
  hud.mira.classList.toggle('inimigo', !!alvo && alvo.time !== jog.time);
}
let hitT = 0, avisoT = 0, danoIndT = 0, danoAng = 0, flashT = 0;
function marcarAcerto(cab, abate) { hud.hit.className = abate ? 'abate' : cab ? 'cabeca' : 'on'; hitT = performance.now() + 160; SOM.somAcerto(cab); }
function aviso(t, ms, classe = '') { hud.aviso.textContent = t; hud.aviso.className = 'on ' + classe; avisoT = performance.now() + ms; }
function indicarDano(x, z) { if (!jog) return; danoAng = Math.atan2(-(x - jog.pos.x), -(z - jog.pos.z)); danoIndT = performance.now() + 900; }
function flashDano() { flashT = performance.now() + 400; }
function feed(m) {
  const li = document.createElement('div'); li.dataset.t = performance.now();
  const arma = m.w === 'granada' ? ICONES.granada : m.w === 'queda' ? '' : ICONES[m.w] || '';
  const cls = (t) => `${t}${t === jog?.time ? ' aliado' : ' inimigo'}`;
  li.innerHTML = m.k && m.k !== m.v
    ? `<b class="${cls(m.kt)}">${limpar(m.kn)}</b><svg viewBox="0 0 32 32">${arma}</svg>${m.c ? '<i class="cab">◎</i>' : ''}<b class="${cls(m.vt)}">${limpar(m.vn)}</b>`
    : `<b class="${cls(m.vt)}">${limpar(m.vn)}</b><span class="se">${m.w === 'queda' ? 'caiu' : 'se abateu'}</span>`;
  if (m.k === EU || m.v === EU) li.classList.add('eu');
  hud.feed.prepend(li); while (hud.feed.children.length > 6) hud.feed.lastChild.remove();
}
function desenharTabela() {
  const linhas = { agide: [], brasa: [] };
  const vivos = new Map([...ents.values()].map((e) => [e.id, e]));
  for (const [id, p] of Object.entries(placar.jog)) if (linhas[p.t]) linhas[p.t].push({ id, ...p });
  for (const e of vivos.values()) if (!placar.jog[e.id] && linhas[e.time]) linhas[e.time].push({ id: e.id, n: e.nome, t: e.time, k: 0, d: 0 });
  for (const t of ['agide', 'brasa']) {
    const el = $('#tab-' + t); linhas[t].sort((a, b) => b.k - a.k || a.d - b.d);
    el.innerHTML = `<h3>${NOME_TIME[t]} <span>${placar[t]}</span></h3><table><tr><th>Agente</th><th>A</th><th>M</th></tr>` +
      linhas[t].filter((p) => vivos.has(p.id) || p.k || p.d).map((p) => `<tr class="${p.id === EU ? 'eu' : ''}"><td>${limpar(p.n)}${vivos.get(p.id)?.bot ? ' <small>bot</small>' : ''}</td><td>${p.k}</td><td>${p.d}</td></tr>`).join('') + '</table>';
  }
}
// minimapa (norte para cima), desenhado a partir das caixas de colisão
const mini = hud.mini.getContext('2d'); let miniBase = null;
function desenharMiniBase() {
  const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d');
  const L = MAPA.limites, esc = 300 / (L.x1 - L.x0 + 4);
  g.fillStyle = '#2a2e33'; g.fillRect(0, 0, 300, 300);
  g.save(); g.translate(150, 150); g.scale(esc, esc); g.translate(-(L.x0 + L.x1) / 2, -(L.z0 + L.z1) / 2);
  g.fillStyle = '#4b5158'; g.fillRect(L.x0, L.z0, L.x1 - L.x0, L.z1 - L.z0);
  g.fillStyle = '#1f6f73'; g.fillRect(MAPA.agua.x0, MAPA.agua.z0, MAPA.agua.x1 - MAPA.agua.x0, MAPA.agua.z1 - MAPA.agua.z0);
  for (const b of [...MAPA.caixas].sort((a, b) => a.y1 - b.y1)) { if (b.y1 <= 0.1) continue; const h = Math.min(1, b.y1 / 6); g.fillStyle = `rgb(${120 + h * 90},${124 + h * 90},${130 + h * 90})`; g.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); }
  g.restore(); miniBase = { c, esc };
}
function desenharMini(agora) {
  if (!miniBase) desenharMiniBase();
  const W = hud.mini.width, L = MAPA.limites, esc = miniBase.esc;
  mini.clearRect(0, 0, W, W); mini.drawImage(miniBase.c, 0, 0, W, W);
  const pt = (x, z) => [(x - (L.x0 + L.x1) / 2) * esc * W / 300 + W / 2, (z - (L.z0 + L.z1) / 2) * esc * W / 300 + W / 2];
  for (const e of ents.values()) {
    if (!e.vivo || e === jog) continue;
    const aliado = jog && e.time === jog.time;
    if (!aliado && agora - e.ultimoTiro > 1800) continue;
    const [x, y] = pt(e.pos.x, e.pos.z);
    mini.fillStyle = aliado ? corTime(e.time) : (dalton ? '#E040C8' : PALETA.inimigo);
    mini.beginPath(); if (e.time === 'agide') mini.rect(x - 3, y - 3, 6, 6); else { mini.moveTo(x, y - 4); mini.lineTo(x + 4, y + 3); mini.lineTo(x - 4, y + 3); } mini.fill();
  }
  if (jog) {
    const [x, y] = pt(jog.pos.x, jog.pos.z);
    mini.save(); mini.translate(x, y); mini.rotate(-jog.yaw); mini.fillStyle = '#fff';
    mini.beginPath(); mini.moveTo(0, -6); mini.lineTo(4.5, 5); mini.lineTo(0, 2.5); mini.lineTo(-4.5, 5); mini.fill(); mini.restore();
  }
}
const corTime = (t) => t === 'agide' ? PALETA.agide : (dalton ? '#F2D22E' : PALETA.brasa);

// ---------------------------------------------------------------- tela de morte, pausa, chat
let morteInfo = null;
function mostrarMorte(m) {
  morteInfo = m; const el = $('#morte'); el.hidden = false;
  el.querySelector('.quem').innerHTML = m.k && m.k !== EU ? `Abatido por <b class="${m.kt}">${limpar(m.kn)}</b> · ${m.w === 'granada' ? 'Granada' : ARMAS[m.w]?.nome || ''}${m.c ? ' · na cabeça' : ''}` : 'Você caiu';
  pintarArmasMorte();
}
function pintarArmasMorte() {
  const box = $('#morteArmas'); box.innerHTML = '';
  for (const id of PRIMARIAS) {
    const b = document.createElement('button'); b.className = 'armaBtn' + (cfg.prim === id ? ' sel' : '');
    b.innerHTML = `<svg viewBox="0 0 32 32">${ICONES[id]}</svg><span>${ARMAS[id].nome}</span>`;
    b.onclick = () => { cfg.prim = id; localStorage.setItem('fratura_prim', id); jog.inv.prim.id = id; pintarArmasMorte(); };
    box.appendChild(b);
  }
}
function travar() { try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* sem trava do mouse */ } }
function abrirPausa() { if (!rodando || fimTela) return; pausado = true; $('#pausa').hidden = false; mouseDown = false; mouseDir = false; teclas.clear(); }
function fecharPausa() { pausado = false; $('#pausa').hidden = true; if (!celular) travar(); }
function abrirChat() { const i = $('#chatInput'); i.hidden = false; i.value = ''; document.exitPointerLock?.(); setTimeout(() => i.focus(), 0); }
function fecharChat() { const i = $('#chatInput'); i.hidden = true; i.blur(); if (!celular) travar(); }
function enviarChat() {
  const t = $('#chatInput').value.trim().slice(0, 120);
  if (t && rede) { rede.enviar('chat', { n: jog.nome, t, tm: jog.time }); chatLinha(`${jog.nome}: ${limpar(t)}`, jog.time); }
  fecharChat();
}
function chatLinha(t, time) {
  const el = document.createElement('div'); el.textContent = t; el.className = time === 'brasa' ? 'brasa' : 'agide'; const log = $('#chatLog'); log.appendChild(el);
  while (log.children.length > 7) log.firstChild.remove(); setTimeout(() => el.classList.add('some'), 9000);
}

// ---------------------------------------------------------------- laço principal
let ultimo = performance.now(), quadros = 0, fpsT = 0;
// aba escondida: o navegador para o requestAnimationFrame; a partida segue num relógio simples (importante para o anfitrião)
let lacoId = 0;
function agendar(id) { if (document.hidden) setTimeout(() => laco(id), 50); else requestAnimationFrame(() => laco(id)); }
document.addEventListener('visibilitychange', () => { lacoId++; agendar(lacoId); });
function laco(id) {
  if (id !== lacoId) return;
  agendar(id);
  const agora = performance.now(); let dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
  if (!rodando) { renderMenuFundo(dt); return; }
  if (jog && !pausado) controlarJogador(dt, agora);
  else if (jog && pausado && jog.vivo) moverAgente(jog, 0, 0, dt);
  if (anfitriao) {
    botsT -= dt; if (botsT <= 0) { botsT = 2; gerenciarBots(); }
    if (Math.random() < 0.02) verificarFim();
  }
  for (const e of ents.values()) {
    if (!meu(e)) continue;
    if (e.bot) controlarBot(e, dt, agora);
    if (!e.vivo && !fimTela && agora - e.morteEm > RENASCER * 1000 && e.morteEm) { if (e !== jog) nascer(e); }
  }
  if (jog && !jog.vivo && jog.morteEm) {
    const resta = Math.max(0, RENASCER - (agora - jog.morteEm) / 1000);
    $('#morteTempo').textContent = resta > 0 ? `Renascendo em ${resta.toFixed(1)} s` : 'Clique ou toque para renascer';
    if (resta <= 0 && (mouseDown || toque.toqueuRenascer())) { mouseDown = false; nascer(jog); }
    if (resta <= -4) nascer(jog);
  }
  atualizarRede(dt);
  atualizarGranadas(dt);
  atualizarEfeitos(dt);
  // bonecos
  for (const e of ents.values()) {
    const m = e.modelo;
    if (e === jog) { m.visible = false; continue; }
    const p = e.posVis || e.pos;
    m.visible = e.vivo || agora - e.morteEm < 3000;
    m.position.set(p.x, p.y, p.z); m.rotation.y = e.yaw + Math.PI;
    e.recuoVis = Math.max(0, e.recuoVis - dt * 2);
    e.velVis += (Math.hypot(e.vel.x, e.vel.z) - e.velVis) * Math.min(1, dt * 10);
    const cy = Math.cos(e.yaw), sy = Math.sin(e.yaw);
    const frente = -e.vel.x * sy - e.vel.z * cy, lado = e.vel.x * cy - e.vel.z * sy;
    m.userData.animar(dt, { andando: e.velVis, frente, lado, noAr: meu(e) ? !e.noChao : !!e.noArRemoto, agach: e.agach, pitch: e.pitch, morto: !e.vivo, recuo: e.recuoVis, evento: e.evento, duracao: e.eventoDur });
    e.evento = null;
    const amigo = jog && e.time === jog.time; m.userData.marca.visible = amigo && e.vivo;
  }
  // câmera
  if (jog) {
    const olhoY = jog.agach ? ALT_OLHO_AG : ALT_OLHO;
    camAltura += (olhoY - camAltura) * Math.min(1, dt * 12);
    if (jog.subiu) { camSuave -= jog.subiu; jog.subiu = 0; } camSuave *= Math.exp(-dt * 14);
    const vivoY = jog.vivo ? 0 : -1.2 * Math.min(1, (agora - jog.morteEm) / 500);
    camera.position.set(jog.pos.x, jog.pos.y + camAltura + camSuave + vivoY, jog.pos.z);
    tremor = Math.max(0, tremor - dt * 1.5);
    camera.rotation.set(jog.pitch + (Math.random() - 0.5) * tremor * 0.05, jog.yaw + (Math.random() - 0.5) * tremor * 0.05, jog.vivo ? 0 : 0.4 * Math.min(1, (agora - jog.morteEm) / 500), 'YXZ');
    const a = ARMAS[armaAtual(jog).id];
    const fovAlvo = 75 / (mirando() ? a.zoom : 1) * (correndo ? 1.05 : 1);
    camera.fov += (fovAlvo - camera.fov) * Math.min(1, dt * 14); camera.updateProjectionMatrix();
    atualizarVM(dt, Math.hypot(jog.vel.x, jog.vel.z) > 1 && jog.noChao);
    vmSuporte.visible = jog.vivo;
    atualizarHud(agora);
    desenharMini(agora);
  }
  if (!document.hidden) { renderer.clear(); renderer.render(cena, camera); renderer.clearDepth(); if (jog && jog.vivo) renderer.render(vmCena, vmCam); }
  quadros++; fpsT += dt; if (fpsT > 1) { $('#fps').textContent = quadros + ' fps'; quadros = 0; fpsT = 0; }
}
let camAltura = ALT_OLHO, camSuave = 0;
// fundo do menu: câmera passeando pela Doca
let menuT = 0;
function renderMenuFundo(dt) {
  menuT += dt * 0.05;
  camera.position.set(Math.cos(menuT) * 30, 9, Math.sin(menuT) * 22); camera.lookAt(0, 1, 0); camera.fov = 60; camera.updateProjectionMatrix();
  for (const e of ents.values()) if (e.bot && meu(e)) { /* nada no menu */ }
  renderer.clear(); renderer.render(cena, camera);
}
agendar(lacoId);

// ---------------------------------------------------------------- começar / sair (chamado pelo menu)
export async function comecar(escolhas) {
  cfg = escolhas; SOM.iniciarSom();
  $('#menu').hidden = true; $('#carregandoSala').hidden = false; $('#carregandoSala').textContent = escolhas.online ? 'Conectando à sala…' : 'Preparando o treino…';
  let time = escolhas.time;
  online = false; rede = null; anfitriao = true; presenca = [];
  if (escolhas.online) {
    try {
      rede = await conectar({ sala: escolhas.sala, eu: EU, nome: escolhas.nome, time: null, aoEvento, aoPresenca });
      await new Promise((r) => setTimeout(r, 1200)); // espera a lista de quem já está na sala
      const outros = rede.presenca().filter((p) => p.id !== EU);
      if (time === 'auto') { const c = { agide: 0, brasa: 0 }; for (const p of outros) if (c[p.t] !== undefined) c[p.t]++; time = c.agide === c.brasa ? (Math.random() < 0.5 ? 'agide' : 'brasa') : c.agide < c.brasa ? 'agide' : 'brasa'; }
      await rede.anunciar(time); online = true;
      $('#onlineTag').hidden = false;
    } catch (err) {
      console.warn('online', err); rede = null; online = false;
      aviso('Sem conexão online agora: jogando o treino com bots', 4000);
    }
  }
  if (time === 'auto') time = Math.random() < 0.5 ? 'agide' : 'brasa';
  jog = criarAgente({ id: EU, dono: EU, nome: escolhas.nome, time, perso: escolhas.perso[time], prim: escolhas.prim });
  nascer(jog);
  if (!online) placar = novoPlacar();
  for (let i = 0; i < 8; i++) gerenciarBots(); botsT = 2;
  $('#carregandoSala').hidden = true; $('#hud').hidden = false;
  document.body.classList.toggle('dalton', dalton);
  document.body.classList.toggle('celular', celular);
  rodando = true; pausado = false;
  if (!celular) travar(); else toque.mostrar(true);
}
export function sair() {
  rodando = false; pausado = false; fimTela = 0;
  if (rede) rede.sair(); rede = null; online = false;
  for (const id of [...ents.keys()]) removerAgente(id); jog = null;
  for (const g of granadas) cena.remove(g.mesh); granadas.length = 0;
  $('#hud').hidden = true; $('#pausa').hidden = true; $('#morte').hidden = true; $('#fimPartida').hidden = true; $('#onlineTag').hidden = true; $('#menu').hidden = false;
  toque.mostrar(false);
  if (document.pointerLockElement) document.exitPointerLock();
}
export function ajustes(op) {
  if (op.sens !== undefined) { sens = op.sens; localStorage.setItem('fratura_sens', sens); }
  if (op.volume !== undefined) SOM.definirVolume(op.volume);
  if (op.dalton !== undefined) { dalton = op.dalton; localStorage.setItem('fratura_dalton', dalton ? '1' : '0'); document.body.classList.toggle('dalton', dalton); }
  return { sens, volume: SOM.lerVolume(), dalton };
}
export { fecharPausa };
// para testes automáticos
window.__fratura = { get dbg() { return { anfitriao, online, presenca, hidden: document.hidden, quadros, rede: !!rede }; }, ents, get jog() { return jog; }, NAV, MAPA, get placar() { return placar; } };
