// Agentes humanos das duas facções e as armas, feitos de caixas (estilo blocagem estilizada).
// ÁGIDE: formas retangulares, capacete com visor azul, braçadeira azul, camuflagem angular areia.
// BRASA: formas assimétricas e triangulares, capuz/lenço, faixas laranja, roupas remendadas escuras.
import * as THREE from 'three';
import { temModelo, criarBonecoGlb } from './modelos.js';

export const PERSONAGENS = {
  agide: [
    { id: 'bastiao', nome: 'Bastião', papel: 'Escudo nas costas', pele: 0x6b4630, porte: 1.12 },
    { id: 'sonda', nome: 'Sonda', papel: 'Rádio e antena', pele: 0xb07a55, porte: 0.95 },
    { id: 'lince', nome: 'Lince', papel: 'Visor de precisão', pele: 0xa06a48, porte: 1.0 },
    { id: 'prumo', nome: 'Prumo', papel: 'Sobretudo de comando', pele: 0x8a5a3c, porte: 0.97 },
  ],
  brasa: [
    { id: 'faisca', nome: 'Faísca', papel: 'Capuz e lenço', pele: 0xa8704a, porte: 0.94 },
    { id: 'rebite', nome: 'Rebite', papel: 'Ombreira rebitada', pele: 0x9a6a4a, porte: 1.02 },
    { id: 'garoa', nome: 'Garoa', papel: 'Poncho de chuva', pele: 0xb98260, porte: 0.95 },
    { id: 'toco', nome: 'Toco', papel: 'Pesado, colete de lona', pele: 0x6e4630, porte: 1.15 },
  ],
};

export const ARMAS = {
  p9: { nome: 'Ponteiro P9', classe: 'Pistola', dano: 27, cab: 2.2, cad: 0.16, auto: false, pente: 12, reserva: 60, recarga: 1.3, disp: 0.014, dispMira: 0.004, zoom: 1.15, alcance: 45, vel: 1.0, som: 'pistola', recuo: 0.012 },
  s45: { nome: 'Vespa S45', classe: 'Submetralhadora', dano: 21, cab: 1.8, cad: 0.068, auto: true, pente: 32, reserva: 128, recarga: 1.9, disp: 0.03, dispMira: 0.014, zoom: 1.2, alcance: 28, vel: 1.04, som: 'smg', recuo: 0.008 },
  r7: { nome: 'Aurora R7', classe: 'Fuzil', dano: 29, cab: 2.4, cad: 0.1, auto: true, pente: 30, reserva: 120, recarga: 2.2, disp: 0.024, dispMira: 0.005, zoom: 1.3, alcance: 70, vel: 0.97, som: 'fuzil', recuo: 0.011 },
  sabre: { nome: 'Sabre K', classe: 'Carabina', dano: 36, cab: 2.3, cad: 0.15, auto: true, pente: 24, reserva: 96, recarga: 2.0, disp: 0.02, dispMira: 0.004, zoom: 1.45, alcance: 80, vel: 0.96, som: 'carabina', recuo: 0.016 },
  martelo: { nome: 'Martelo 12', classe: 'Escopeta', dano: 14, bagos: 9, cab: 1.5, cad: 0.85, auto: false, pente: 6, reserva: 30, recarga: 2.6, disp: 0.075, dispMira: 0.06, zoom: 1.1, alcance: 18, vel: 0.98, som: 'escopeta', recuo: 0.05 },
  agulha: { nome: 'Agulha L50', classe: 'Precisão', dano: 95, cab: 2.5, cad: 1.25, auto: false, pente: 5, reserva: 25, recarga: 3.0, disp: 0.09, dispMira: 0.0, zoom: 4.5, luneta: true, alcance: 200, vel: 0.92, som: 'precisao', recuo: 0.06 },
  moinho: { nome: 'Moinho M3', classe: 'Pesada', dano: 25, cab: 2.0, cad: 0.078, auto: true, pente: 80, reserva: 160, recarga: 4.4, disp: 0.038, dispMira: 0.016, zoom: 1.2, alcance: 55, vel: 0.84, som: 'pesada', recuo: 0.01 },
  facao: { nome: 'Facão de Contenção', classe: 'Corpo a corpo', dano: 55, cab: 1.4, cad: 0.55, auto: false, pente: 0, reserva: 0, recarga: 0, disp: 0, dispMira: 0, zoom: 1, alcance: 2.4, vel: 1.08, som: 'facao', corpo: true, recuo: 0 },
};
export const PRIMARIAS = ['r7', 's45', 'sabre', 'martelo', 'agulha', 'moinho'];
// ícones do arsenal (caminhos do pacote de arte 07)
export const ICONES = {
  p9: '<path d="M16 3 29 16 16 29 3 16Z"/><circle cx="16" cy="16" r="4"/>',
  s45: '<path d="M5 6l7 10-7 10M13 6l7 10-7 10M21 6l7 10-7 10"/>',
  r7: '<path d="M4 11h24M4 21h24M11 4v24M21 4v24"/>',
  sabre: '<path d="M4 16h24M10 9l-6 7 6 7M22 9l6 7-6 7"/>',
  martelo: '<path d="M4 22a12 12 0 0 1 24 0"/><path d="M9 24a7 7 0 0 1 14 0"/><path d="M14 28a2 2 0 0 1 4 0"/>',
  agulha: '<circle cx="16" cy="16" r="9"/><circle cx="16" cy="16" r="2" fill="currentColor"/><path d="M16 2v6M16 24v6M2 16h6M24 16h6"/>',
  moinho: '<path d="M16 3 28 10v12L16 29 4 22V10Z"/><path d="M10 12h12M10 16h12M10 20h12"/>',
  facao: '<path d="M4 22 22 6l6 2-18 18Z"/><path d="M4 22l-1 5 5-1"/>',
  granada: '<circle cx="16" cy="18" r="9"/><path d="M13 9V5h6v4"/>',
};

const geo = new THREE.BoxGeometry(1, 1, 1);
const cacheMat = new Map();
function mat(cor, op = {}) {
  const k = cor + JSON.stringify(op);
  if (!cacheMat.has(k)) cacheMat.set(k, new THREE.MeshStandardMaterial({ color: cor, roughness: op.r ?? 0.85, metalness: op.m ?? 0.05, emissive: op.e ?? 0x000000, map: op.map || null }));
  return cacheMat.get(k);
}
function camuflagem(cores, angular) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = cores[0]; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = cores[1 + (i % (cores.length - 1))]; g.beginPath();
    const x = Math.random() * 128, y = Math.random() * 128; g.moveTo(x, y);
    const n = angular ? 3 + (i % 2) : 5;
    for (let k = 0; k < n; k++) g.lineTo(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 50);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
let camoA = null, camoB = null;
const texCamo = (time) => time === 'agide' ? (camoA ||= camuflagem(['#7b6f58', '#5f5544', '#8f8468', '#4a4438'], true)) : (camoB ||= camuflagem(['#3d3a36', '#4c473f', '#2e2c2a', '#5a5246'], false));

function peca(pai, cor, sx, sy, sz, x, y, z, op) {
  const m = new THREE.Mesh(geo, typeof cor === 'object' && cor.isMaterial ? cor : mat(cor, op));
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; pai.add(m); return m;
}

// arma na mão do boneco (terceira pessoa), bem simples
export function armaMini(id) {
  const g = new THREE.Group(); const cinza = 0x2a2d31, claro = 0x45494e;
  const a = ARMAS[id] || ARMAS.r7;
  if (a.corpo) { peca(g, 0x55585c, 0.05, 0.06, 0.5, 0, 0, -0.2, { m: 0.6, r: 0.4 }); peca(g, 0x222222, 0.05, 0.08, 0.14, 0, 0, 0.05); return g; }
  const L = { p9: 0.24, s45: 0.48, r7: 0.72, sabre: 0.68, martelo: 0.78, agulha: 0.95, moinho: 0.85 }[id] || 0.7;
  peca(g, cinza, 0.08, 0.11, L * 0.6, 0, 0, -L * 0.15, { m: 0.4 });
  peca(g, claro, 0.04, 0.04, L * 0.45, 0, 0.02, -L * 0.6, { m: 0.5 });
  if (id !== 'p9') { peca(g, cinza, 0.06, 0.09, 0.22, 0, -0.01, L * 0.22); peca(g, cinza, 0.05, 0.15, 0.06, 0, -0.1, -L * 0.05); }
  if (id === 'agulha') peca(g, 0x111111, 0.05, 0.05, 0.25, 0, 0.09, -L * 0.15);
  if (id === 'moinho') peca(g, 0x3a3a3a, 0.12, 0.12, 0.14, 0, -0.1, -L * 0.15);
  return g;
}

// ---------------------------------------------------------------- boneco de terceira pessoa
export function criarBoneco(time, idx, op = {}) {
  const p = PERSONAGENS[time][idx] || PERSONAGENS[time][0];
  const cor = time === 'agide' ? 0x3d7bd9 : 0xf27b2b;
  const novaMarca = () => { const mk = new THREE.Mesh(time === 'agide' ? new THREE.PlaneGeometry(0.22, 0.22) : new THREE.CircleGeometry(0.15, 3), new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true, opacity: 0.9 })); mk.position.y = 2.15; mk.renderOrder = 10; if (time === 'brasa') mk.rotation.z = Math.PI / 2; return mk; };
  // agente com modelo do design (.glb): usa ele; senão, o boneco de caixas abaixo
  if (temModelo(p.id)) return criarBonecoGlb(p.id, { armaMini, marca: novaMarca(), arma: op.arma || 'r7', time });
  const raiz = new THREE.Group(), corpo = new THREE.Group(); raiz.add(corpo);
  const roupa = new THREE.MeshStandardMaterial({ map: texCamo(time), roughness: 0.9 });
  const escuro = mat(time === 'agide' ? 0x34363a : 0x2c2a28), bota = mat(0x1d1c1b);
  const pele = mat(p.pele, { r: 0.7 });
  const faixa = mat(cor, { e: cor, r: 0.5 });
  const s = p.porte;
  // quadril e tronco
  const quadril = new THREE.Group(); quadril.position.y = 0.95; corpo.add(quadril);
  peca(quadril, roupa, 0.36 * s, 0.2, 0.22, 0, 0, 0);
  const tronco = new THREE.Group(); tronco.position.y = 0.1; quadril.add(tronco);
  peca(tronco, roupa, 0.42 * s, 0.5, 0.24, 0, 0.27, 0);
  if (time === 'agide') {
    peca(tronco, escuro, 0.46 * s, 0.36, 0.3, 0, 0.3, 0); // colete retangular
    for (let i = -1; i <= 1; i++) peca(tronco, escuro, 0.1, 0.1, 0.06, i * 0.12, 0.17, 0.17); // bolsos
  } else {
    const c = peca(tronco, escuro, 0.44 * s, 0.32, 0.28, 0.02, 0.28, 0); c.rotation.z = 0.08;
    const alca = peca(tronco, faixa, 0.07, 0.62, 0.3, 0, 0.28, 0); alca.rotation.z = 0.7; // alça laranja diagonal
  }
  // cabeça
  const cabeca = new THREE.Group(); cabeca.position.y = 0.6; tronco.add(cabeca);
  peca(cabeca, pele, 0.2, 0.24, 0.22, 0, 0.12, 0);
  if (time === 'agide') {
    peca(cabeca, mat(0x3a3c3f), 0.27, 0.15, 0.28, 0, 0.27, 0); // capacete
    peca(cabeca, mat(0x3d7bd9, { e: 0x2a5bb0, r: 0.2, m: 0.6 }), 0.25, 0.06, 0.05, 0, 0.18, 0.12); // visor azul
  } else {
    peca(cabeca, mat(0x1a1612), 0.22, 0.07, 0.23, 0, 0.26, 0); // cabelo
    if (p.id === 'faisca' || p.id === 'garoa') { const cp = peca(cabeca, p.id === 'faisca' ? mat(0x4a4038) : mat(0x2a2c2e, { r: 0.3 }), 0.28, 0.3, 0.3, 0, 0.2, -0.03); cp.rotation.x = -0.15; }
    peca(cabeca, faixa, 0.23, 0.05, 0.24, 0, 0.21, 0); // faixa na testa / lenço
  }
  // braços (segurando a arma à frente)
  const braco = (lado) => {
    const om = new THREE.Group(); om.position.set(lado * 0.27 * s, 0.47, 0); tronco.add(om);
    peca(om, roupa, 0.12, 0.32, 0.12, 0, -0.14, 0);
    if (lado > 0 || time === 'agide') peca(om, faixa, 0.13, 0.05, 0.13, 0, -0.06, 0); // braçadeira
    const cot = new THREE.Group(); cot.position.y = -0.3; om.add(cot);
    peca(cot, roupa, 0.1, 0.28, 0.1, 0, -0.13, 0); peca(cot, mat(0x222222), 0.1, 0.09, 0.1, 0, -0.3, 0);
    return { om, cot };
  };
  const bE = braco(-1), bD = braco(1);
  // pernas
  const perna = (lado) => {
    const co = new THREE.Group(); co.position.set(lado * 0.1 * s, -0.08, 0); quadril.add(co);
    peca(co, roupa, 0.15 * s, 0.42, 0.16, 0, -0.21, 0);
    if (time === 'agide') peca(co, escuro, 0.16, 0.12, 0.06, 0, -0.42, 0.07); // joelheira
    const jo = new THREE.Group(); jo.position.y = -0.42; co.add(jo);
    peca(jo, roupa, 0.14 * s, 0.4, 0.15, 0, -0.2, 0);
    peca(jo, bota, 0.15, 0.12, 0.24, 0, -0.42, 0.04);
    return { co, jo };
  };
  const pE = perna(-1), pD = perna(1);
  // detalhes de cada agente (silhuetas da folha 01)
  if (p.id === 'bastiao') peca(tronco, mat(0x3c3f42, { m: 0.4 }), 0.5, 0.75, 0.08, 0, 0.32, -0.2);
  if (p.id === 'sonda') { peca(tronco, escuro, 0.22, 0.28, 0.12, 0.1, 0.36, -0.17); peca(tronco, mat(0x111111), 0.02, 0.5, 0.02, 0.15, 0.75, -0.17); }
  if (p.id === 'lince') peca(cabeca, mat(0x2fe0e0, { e: 0x157a7a }), 0.06, 0.06, 0.06, 0.12, 0.22, 0.1);
  if (p.id === 'prumo') { peca(tronco, mat(0x45433f), 0.46, 0.9, 0.3, 0, 0.05, -0.01); peca(tronco, mat(0x45433f), 0.2, 0.14, 0.26, 0, 0.6, 0); }
  if (p.id === 'faisca') { const l = peca(tronco, faixa, 0.3, 0.12, 0.28, 0, 0.5, 0.02); l.rotation.z = -0.2; peca(tronco, faixa, 0.06, 0.3, 0.04, -0.12, 0.3, 0.15); }
  if (p.id === 'rebite') { const o = peca(tronco, mat(0x6a6058, { m: 0.6, r: 0.5 }), 0.22, 0.12, 0.3, -0.26, 0.52, 0); o.rotation.z = 0.35; }
  if (p.id === 'garoa') { const po = peca(tronco, mat(0x2e3033, { r: 0.35 }), 0.56, 0.4, 0.34, 0, 0.32, 0); po.rotation.z = -0.06; }
  if (p.id === 'toco') { peca(tronco, mat(0x8a7d64), 0.5, 0.4, 0.32, 0, 0.3, 0); peca(tronco, faixa, 0.5, 0.06, 0.33, 0, 0.42, 0); }
  // arma
  const arma = new THREE.Group(); arma.position.set(0.06, 0.32, 0.3); tronco.add(arma);
  let armaId = op.arma || 'r7'; arma.add(armaMini(armaId));
  corpo.scale.setScalar(op.escala || 1);
  // marcador da facção em cima da cabeça (só para aliados) e nome
  const marca = new THREE.Mesh(time === 'agide' ? new THREE.PlaneGeometry(0.22, 0.22) : new THREE.CircleGeometry(0.15, 3), new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true, opacity: 0.9 }));
  marca.position.y = 2.15; marca.renderOrder = 10; if (time === 'brasa') marca.rotation.z = Math.PI / 2; raiz.add(marca);

  let fase = 0, morto = 0;
  const estado = { andando: 0, agach: false, pitch: 0, morto: false, recuo: 0 };
  function animar(dt, e) {
    Object.assign(estado, e);
    if (estado.morto) { morto = Math.min(1, morto + dt * 3); corpo.rotation.x = -morto * Math.PI / 2; corpo.position.y = morto * 0.15; return; }
    morto = 0; corpo.rotation.x = 0; corpo.position.y = 0;
    const v = estado.andando; fase += dt * (4 + v * 1.4);
    const amp = Math.min(1, v / 4) * 0.7;
    pE.co.rotation.x = Math.sin(fase) * amp; pD.co.rotation.x = -Math.sin(fase) * amp;
    pE.jo.rotation.x = Math.max(0, -Math.sin(fase)) * amp * 1.2; pD.jo.rotation.x = Math.max(0, Math.sin(fase)) * amp * 1.2;
    const ag = estado.agach ? 1 : 0;
    quadril.position.y = 0.95 - ag * 0.38 + Math.abs(Math.sin(fase)) * amp * 0.04;
    if (ag) { pE.co.rotation.x -= 1.2; pD.co.rotation.x -= 0.4; pE.jo.rotation.x += 1.6; pD.jo.rotation.x += 0.9; }
    const pit = estado.pitch;
    tronco.rotation.x = -pit * 0.35; cabeca.rotation.x = -pit * 0.5;
    // braços apontando a arma
    const rec = estado.recuo;
    bD.om.rotation.set(-1.25 - pit * 0.6 + rec, 0, -0.12); bD.cot.rotation.x = -0.5;
    bE.om.rotation.set(-1.4 - pit * 0.6 + rec, 0, 0.6); bE.cot.rotation.x = -0.4;
    arma.rotation.x = -pit * 0.6 + rec * 0.5; arma.position.z = 0.3 - rec * 0.1;
  }
  function trocarArma(id) { if (id === armaId) return; armaId = id; arma.clear(); arma.add(armaMini(id)); }
  raiz.userData = { animar, trocarArma, marca, time };
  return raiz;
}

// ---------------------------------------------------------------- arma em primeira pessoa (com as mãos)
export function armaPrimeiraPessoa(id, time) {
  const g = new THREE.Group();
  const a = ARMAS[id];
  const grafite = mat(0x4a4f57, { m: 0.35, r: 0.5 }), metal = mat(0x5c626a, { m: 0.5, r: 0.4 }), cal = mat(0xd9d6cf, { r: 0.6 });
  const luva = mat(0x1e1e1e, { r: 0.8 }), manga = new THREE.MeshStandardMaterial({ map: texCamo(time), roughness: 0.9 });
  const faixa = mat(time === 'agide' ? 0x3d7bd9 : 0xf27b2b, { e: time === 'agide' ? 0x1d3b70 : 0x6a3010 });
  const P = (m, sx, sy, sz, x, y, z) => { const q = new THREE.Mesh(geo, m); q.scale.set(sx, sy, sz); q.position.set(x, y, z); g.add(q); return q; };
  let boca = new THREE.Vector3(0, 0.03, -0.7);
  if (a.corpo) {
    const lam = P(metal, 0.02, 0.08, 0.55, 0, 0.05, -0.35); P(cal, 0.021, 0.02, 0.4, 0, 0.08, -0.38);
    P(grafite, 0.05, 0.1, 0.16, 0, 0, -0.02); lam.rotation.x = 0.1;
    P(luva, 0.09, 0.11, 0.12, 0, -0.02, 0.02); P(manga, 0.11, 0.12, 0.4, 0.02, -0.05, 0.28); P(faixa, 0.115, 0.04, 0.05, 0.02, -0.05, 0.14);
    g.position.set(0.28, -0.25, -0.45); g.rotation.set(0.1, 0.25, -0.35);
    g.userData = { boca: new THREE.Vector3(0, 0.05, -0.6), id };
    return g;
  }
  const L = { p9: 0.26, s45: 0.46, r7: 0.62, sabre: 0.6, martelo: 0.68, agulha: 0.82, moinho: 0.72 }[id];
  // corpo da arma
  P(grafite, 0.075, 0.1, L * 0.62, 0, 0, -L * 0.25);
  P(metal, 0.036, 0.036, L * 0.5, 0, 0.022, -L * 0.75);
  P(grafite, 0.07, 0.03, L * 0.55, 0, 0.065, -L * 0.28); // trilho
  P(cal, 0.077, 0.02, 0.06, 0, 0.02, -L * 0.18); P(cal, 0.077, 0.02, 0.06, 0, 0.02, -L * 0.3); // listras "//" do Vaz Aurora
  if (id !== 'p9') {
    P(grafite, 0.06, 0.09, 0.24, 0, -0.01, 0.15); // coronha
    const pente = P(metal, 0.05, id === 'moinho' ? 0.13 : 0.16, id === 'moinho' ? 0.16 : 0.07, 0, -0.12, -L * 0.3); pente.rotation.x = id === 'moinho' ? 0 : 0.2;
    P(grafite, 0.05, 0.03, 0.03, 0, 0.1, -L * 0.75 + 0.05); // massa de mira
  }
  if (id === 'agulha' || id === 'sabre' || id === 'r7') {
    const sc = id === 'agulha' ? [0.05, 0.05, 0.26] : [0.04, 0.045, 0.12];
    P(mat(0x111111, { m: 0.6 }), sc[0], sc[1], sc[2], 0, 0.11, -L * 0.25);
    P(mat(0x2fe0e0, { e: 0x2fe0e0 }), sc[0] * 0.6, sc[1] * 0.6, 0.005, 0, 0.11, -L * 0.25 + sc[2] / 2 + 0.003);
  }
  if (id === 'martelo') { P(metal, 0.04, 0.04, L * 0.6, 0, -0.03, -L * 0.6); P(grafite, 0.07, 0.07, 0.14, 0, -0.03, -L * 0.55); }
  P(grafite, 0.045, 0.12, 0.06, 0, -0.1, -0.02); // empunhadura
  // mãos e mangas
  P(luva, 0.08, 0.09, 0.1, 0, -0.1, 0.02); P(manga, 0.1, 0.11, 0.42, 0.04, -0.16, 0.28); P(faixa, 0.105, 0.04, 0.05, 0.04, -0.13, 0.16);
  if (id !== 'p9') { P(luva, 0.08, 0.07, 0.1, -0.01, -0.06, -L * 0.52); const mE = P(manga, 0.1, 0.1, 0.42, -0.14, -0.14, -L * 0.3 + 0.12); mE.rotation.y = -0.5; }
  else { P(luva, 0.08, 0.08, 0.09, -0.03, -0.11, 0.0); const mE = P(manga, 0.1, 0.1, 0.4, -0.12, -0.16, 0.24); mE.rotation.y = -0.35; }
  boca = new THREE.Vector3(0, 0.022, -L - 0.02);
  g.position.set(0.2, -0.22, -0.5);
  g.scale.setScalar(0.85);
  g.userData = { boca, id };
  return g;
}
