// Doca Sete: porto rachado pela Fratura. Feito só de caixas (blocagem com materiais), cada caixa sólida também é colisão.
// Eixos: x vai de oeste (-) a leste (+, o mar); z vai de norte (-) a sul (+). y é a altura, chão em 0.
import * as THREE from 'three';

export const PALETA = {
  agide: '#3D7BD9', brasa: '#F27B2B', inimigo: '#E5383B', veio: '#2FE0E0', ressonante: '#9BE22D',
  grafite: '#1F2226', concreto: '#6E7378', cal: '#D9D6CF', ferrugem: '#8C4A2F',
};

// ---------------------------------------------------------------- texturas feitas no canvas (nada para baixar)
function canvasTex(w, h, pintar, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); pintar(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4;
  return t;
}
function ruido(g, w, h, base, var_, n = 4000, tam = 3) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const v = (Math.random() - 0.5) * var_;
    g.fillStyle = `rgba(${v > 0 ? '255,255,255' : '0,0,0'},${Math.abs(v)})`;
    g.fillRect(Math.random() * w, Math.random() * h, Math.random() * tam + 1, Math.random() * tam + 1);
  }
}
const TEX = {};
function texturas() {
  if (TEX.concreto) return TEX;
  TEX.concreto = () => canvasTex(256, 256, (g, w, h) => {
    ruido(g, w, h, '#8a8d8f', 0.16, 5000);
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(60,50,40,${Math.random() * 0.08})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 10 + Math.random() * 30, Math.random() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,30,30,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  });
  TEX.chao = canvasTex(512, 512, (g, w, h) => {
    ruido(g, w, h, '#7d8083', 0.14, 9000);
    for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(40,45,50,${0.05 + Math.random() * 0.1})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 80, 15 + Math.random() * 40, Math.random() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(25,25,25,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = 'rgba(20,20,20,.45)'; g.lineWidth = 1; g.beginPath(); let x = Math.random() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (Math.random() - 0.5) * 30; y += 12 + Math.random() * 20; g.lineTo(x, y); } g.stroke();
  }, [24, 18]);
  TEX.container = (cor) => canvasTex(256, 128, (g, w, h) => {
    ruido(g, w, h, cor, 0.12, 1500, 2);
    for (let x = 0; x < w; x += 10) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 4, 0, 2, h); }
    for (let i = 0; i < 25; i++) { g.fillStyle = `rgba(120,60,30,${Math.random() * 0.35})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 8, 1 + Math.random() * 14); }
    g.fillStyle = 'rgba(235,230,220,.55)'; g.save(); g.translate(w * 0.72, h * 0.3); g.transform(1, 0, -0.5, 1, 0, 0); g.fillRect(0, 0, 9, 34); g.fillRect(16, 0, 9, 34); g.restore();
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 4; g.strokeRect(0, 0, w, h);
  });
  TEX.listra = canvasTex(128, 64, (g, w, h) => {
    ruido(g, w, h, '#a9a69e', 0.12, 800);
    g.fillStyle = '#d8b02a'; for (let x = -64; x < w; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 48, h * 0.45); g.lineTo(x + 32, h * 0.45); g.fill(); }
    g.fillStyle = '#2a2a2a'; for (let x = -48; x < w; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 48, h * 0.45); g.lineTo(x + 32, h * 0.45); g.fill(); }
  });
  TEX.caixote = canvasTex(128, 128, (g, w, h) => {
    ruido(g, w, h, '#7a6243', 0.18, 1200, 2);
    g.strokeStyle = '#4a3a26'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, h - 8); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < h; y += 21) g.fillRect(0, y, w, 2);
  });
  TEX.janela = canvasTex(256, 256, (g, w, h) => {
    ruido(g, w, h, '#8f9294', 0.14, 3000);
    for (let y = 30; y < h; y += 64) for (let x = 20; x < w; x += 58) { g.fillStyle = '#2b3138'; g.fillRect(x, y, 34, 22); g.fillStyle = 'rgba(160,190,210,.25)'; g.fillRect(x + 2, y + 2, 14, 8); }
    g.fillStyle = 'rgba(60,40,30,.2)'; for (let i = 0; i < 12; i++) g.fillRect(Math.random() * w, 0, 3, h * Math.random());
  }, [2, 1]);
  TEX.amarelo = canvasTex(128, 128, (g, w, h) => {
    ruido(g, w, h, '#c9a227', 0.2, 1500, 2);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(110,55,25,${Math.random() * 0.5})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 2 + Math.random() * 6); }
  });
  return TEX;
}

function letreiro(texto, sub, cor = '#2a2d31') {
  return canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = cor; g.font = '900 120px "Arial Black", Impact, sans-serif'; g.textAlign = 'left';
    g.globalAlpha = 0.85; g.fillText(texto, 20, 150); g.font = '900 300px "Arial Black", Impact, sans-serif'; g.fillText(sub, 40, 440);
    g.fillRect(300, 330, 40, 120); g.globalAlpha = 1;
  });
}

// ---------------------------------------------------------------- construção
export function construirDocaSete(cena) {
  const T = texturas();
  const caixas = []; // colisão: {x0,x1,y0,y1,z0,z1}
  const sombras = true;
  const mats = {
    concreto: new THREE.MeshStandardMaterial({ map: T.concreto(), roughness: 0.92 }),
    muro: new THREE.MeshStandardMaterial({ map: T.concreto(), color: 0xb8b4ac, roughness: 0.95 }),
    escuro: new THREE.MeshStandardMaterial({ color: 0x4a4f55, roughness: 0.9 }),
    predio: new THREE.MeshStandardMaterial({ map: T.janela, roughness: 0.9 }),
    ferrugem: new THREE.MeshStandardMaterial({ color: 0x8c4a2f, roughness: 0.85, metalness: 0.2 }),
    amarelo: new THREE.MeshStandardMaterial({ map: T.amarelo, roughness: 0.6, metalness: 0.35 }),
    caixote: new THREE.MeshStandardMaterial({ map: T.caixote, roughness: 0.9 }),
    barreira: new THREE.MeshStandardMaterial({ map: T.listra, roughness: 0.9 }),
    grafite: new THREE.MeshStandardMaterial({ color: 0x1f2226, roughness: 0.7, metalness: 0.4 }),
    veio: new THREE.MeshBasicMaterial({ color: 0x2fe0e0 }),
    agua: new THREE.MeshStandardMaterial({ color: 0x2aa8b0, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.78, emissive: 0x0c4b52 }),
    mar: new THREE.MeshStandardMaterial({ color: 0x3f6f86, roughness: 0.25, metalness: 0.4 }),
  };
  const coresContainer = ['#a8503a', '#b8623a', '#5f8470', '#4f6d86', '#bf8c38', '#8a4040', '#6c7a86'];
  const matContainer = coresContainer.map((c) => new THREE.MeshStandardMaterial({ map: T.container(c), roughness: 0.75, metalness: 0.3 }));
  const geoCaixa = new THREE.BoxGeometry(1, 1, 1);

  function B(x0, x1, y0, y1, z0, z1, mat, op = {}) {
    const m = new THREE.Mesh(geoCaixa, mat);
    m.scale.set(x1 - x0, y1 - y0, z1 - z0); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    if (op.uv !== false && mat.map) ajustarUV(m, x1 - x0, y1 - y0, z1 - z0, op.escalaUV || 0.25);
    m.castShadow = op.sombra !== false && sombras; m.receiveShadow = true;
    cena.add(m);
    if (op.colide !== false) caixas.push({ x0, x1, y0, y1, z0, z1 });
    return m;
  }
  // UV por face proporcional ao tamanho, para a textura não esticar
  function ajustarUV(m, sx, sy, sz, k) {
    const g = geoCaixa.clone(); const uv = g.attributes.uv;
    const faces = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * faces[f][0] * k, uv.getY(i) * faces[f][1] * k); }
    m.geometry = g;
  }
  const container = (x, z, ao_longo_x, altura = 0, cor) => {
    const L = 6.1, Lg = 2.44, H = 2.6;
    const mat = matContainer[cor ?? Math.floor(Math.random() * matContainer.length)];
    const [x0, x1, z0, z1] = ao_longo_x ? [x - L / 2, x + L / 2, z - Lg / 2, z + Lg / 2] : [x - Lg / 2, x + Lg / 2, z - L / 2, z + L / 2];
    const m = B(x0, x1, altura, altura + H, z0, z1, mat, { escalaUV: 0.17 });
    return m;
  };
  const barreira = (x, z, rot) => rot ? B(x - 0.3, x + 0.3, 0, 0.95, z - 1.2, z + 1.2, mats.barreira, { escalaUV: 0.42 }) : B(x - 1.2, x + 1.2, 0, 0.95, z - 0.3, z + 0.3, mats.barreira, { escalaUV: 0.42 });
  const caixote = (x, z, y = 0, s = 1.2) => B(x - s / 2, x + s / 2, y, y + s, z - s / 2, z + s / 2, mats.caixote, { escalaUV: 0.8 });

  // ---------- chão (placas em volta do canal do meio) e canal com água rasa
  const CX0 = -6, CX1 = 8, CZ0 = -5, CZ1 = 7, FUNDO = -0.9;
  const chao = new THREE.MeshStandardMaterial({ map: T.chao, roughness: 0.9 });
  const placa = (x0, x1, z0, z1) => { const m = B(x0, x1, -1, 0, z0, z1, chao, { uv: false, sombra: false }); m.material = chao.clone(); m.material.map = T.chao.clone(); m.material.map.repeat.set((x1 - x0) / 6, (z1 - z0) / 6); m.material.map.needsUpdate = true; };
  placa(-44, CX0, -32, 32); placa(CX1, 46, -32, 32); placa(CX0, CX1, -32, CZ0); placa(CX0, CX1, CZ1, 32);
  B(CX0, CX1, -2, FUNDO, CZ0, CZ1, mats.escuro, { sombra: false });
  // degraus para sair do canal (oeste e leste)
  B(CX0, CX0 + 1.2, FUNDO, -0.45, CZ0 + 3, CZ1 - 3, mats.concreto); B(CX1 - 1.2, CX1, FUNDO, -0.45, CZ0 + 3, CZ1 - 3, mats.concreto);
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(CX1 - CX0, CZ1 - CZ0), mats.agua);
  agua.rotation.x = -Math.PI / 2; agua.position.set((CX0 + CX1) / 2, -0.5, (CZ0 + CZ1) / 2); cena.add(agua);
  const luzAgua = new THREE.PointLight(0x2fe0e0, 6, 14, 1.6); luzAgua.position.set(1, 0.2, 1); cena.add(luzAgua);
  // bordas do canal com faixa amarela
  B(CX0 - 0.15, CX1 + 0.15, -0.02, 0.06, CZ0 - 0.25, CZ0, mats.amarelo, { colide: false, sombra: false });
  B(CX0 - 0.15, CX1 + 0.15, -0.02, 0.06, CZ1, CZ1 + 0.25, mats.amarelo, { colide: false, sombra: false });

  // ---------- rachaduras do Veio (brilho ciano no chão), saindo do canal
  const rachar = (x, z, ang, n) => { let a = ang; for (let i = 0; i < n; i++) { const len = 0.8 + Math.random() * 1.4; const nx = x + Math.cos(a) * len, nz = z + Math.sin(a) * len; const m = new THREE.Mesh(geoCaixa, mats.veio); m.scale.set(len, 0.03, 0.07 + Math.random() * 0.08); m.position.set((x + nx) / 2, 0.015, (z + nz) / 2); m.rotation.y = -a; cena.add(m); x = nx; z = nz; a += (Math.random() - 0.5) * 0.9; } };
  rachar(CX1, 4, 0.5, 9); rachar(CX1, -2, -0.4, 8); rachar(CX0, 3, Math.PI + 0.3, 8); rachar(2, CZ1, 1.6, 7); rachar(-1, CZ0, -1.4, 6);

  // ---------- muros do perímetro (norte, oeste, sul) e borda do cais a leste (mar)
  B(-44, 40, 0, 5, -32, -30, mats.muro, { escalaUV: 0.2 });
  B(-44, -42, 0, 5, -32, 32, mats.muro, { escalaUV: 0.2 });
  B(-44, 40, 0, 4, 30, 32, mats.muro, { escalaUV: 0.2 });
  for (let x = -40; x < 40; x += 8) B(x, x + 0.6, 4, 5.4, 30, 32, mats.muro); // pilaretes no muro sul
  B(40, 41, 0, 0.45, -30, 30, mats.amarelo, { escalaUV: 0.5 }); // meio-fio do cais
  B(41, 42, -1, 6, -32, 32, mats.muro, { colide: true, uv: false, sombra: false }).visible = false; // parede invisível na beira
  caixas.push({ x0: 40, x1: 41, y0: 0.45, y1: 6, z0: -30, z1: 30 }); // ninguém pula no mar
  for (let z = -27; z <= 27; z += 6) B(39.2, 39.8, 0, 0.7, z - 0.3, z + 0.3, mats.grafite); // cabeços de amarração
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mats.mar); mar.rotation.x = -Math.PI / 2; mar.position.set(341, -1.5, 0); cena.add(mar);
  B(41, 42, -6, -1, -32, 32, mats.muro, { colide: false, sombra: false });

  // ---------- Armazém 7 (noroeste): telhado em pilares, aberto para o sul e o leste
  B(-42, -40, 0, 5, -30, -10, mats.muro); // parede oeste (dentro)
  B(-42, -17, 5, 5.5, -30, -11, mats.concreto, { escalaUV: 0.15 }); // telhado
  for (const x of [-34, -26, -18]) B(x - 0.4, x + 0.4, 0, 5, -11.8, -11, mats.concreto);
  B(-18.4, -17.6, 0, 5, -20, -19.2, mats.concreto);
  B(-18, -17, 0, 5, -30, -24, mats.muro, { escalaUV: 0.2 }); // parede leste parcial
  const letr = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: letreiro('DOCA SETE', '7'), transparent: true, depthWrite: false }));
  letr.position.set(-16.95, 2.6, -27); letr.rotation.y = Math.PI / 2; cena.add(letr);
  // dentro do armazém: caixotes e um container
  caixote(-37, -26); caixote(-37, -24.8); caixote(-37, -26, 1.2); caixote(-35.6, -26);
  caixote(-30, -21); caixote(-28.8, -21); caixote(-29.4, -21, 1.2);
  container(-25, -27, true, 0, 0); caixote(-22, -15.5); caixote(-22, -15.5, 1.2); caixote(-23.2, -15.5);
  caixote(-38, -15); caixote(-36.8, -15);

  // ---------- prédio do escritório (norte, centro) e anexo
  B(-10, 6, 0, 10, -30, -22, mats.predio, { escalaUV: 0.12 });
  B(-9, 5, 10, 11.5, -29, -23, mats.concreto);
  B(-6.4, -6, 11.5, 13.5, -26, -25.6, mats.grafite); B(-4.4, -4.1, 11.5, 14, -26, -25.7, mats.grafite); // antenas
  B(6, 14, 0, 6, -30, -24, mats.predio, { escalaUV: 0.16 });
  B(-10, 6, 3, 3.4, -22, -20.5, mats.concreto); // marquise
  barreira(-2, -18); barreira(2.8, -18);

  // ---------- guindaste tombado (nordeste): base de pé, lança caída sobre o canal
  for (const [x, z] of [[22, -25], [30, -25], [22, -16], [30, -16]]) B(x - 0.6, x + 0.6, 0, 7, z - 0.6, z + 0.6, mats.amarelo);
  B(21, 31, 7, 8, -26, -15, mats.amarelo, { colide: false });
  B(23, 29, 8, 11.5, -24, -17, mats.amarelo, { colide: false });
  B(23.5, 28.5, 9.6, 10.8, -24.05, -23.95, mats.grafite, { colide: false });
  B(20.5, 31.5, 8, 9, -15.3, -15, mats.grafite, { colide: false }); // corrimão
  B(21.4, 30.6, 0, 1.2, -16.6, -15.4, mats.concreto); B(21.4, 30.6, 0, 1.2, -25.6, -24.4, mats.concreto);
  // lança: treliça inclinada do alto do guindaste até o canal
  const lanca = new THREE.Group();
  const comp = Math.hypot(26 - 3, 9 - 0.6, -20 - 0.5);
  for (const dz of [-0.7, 0.7]) for (const dy of [-0.5, 0.5]) { const t = new THREE.Mesh(geoCaixa, mats.amarelo); t.scale.set(comp, 0.25, 0.25); t.position.set(0, dy, dz); t.castShadow = true; lanca.add(t); }
  for (let i = -comp / 2 + 1; i < comp / 2; i += 1.6) { const t = new THREE.Mesh(geoCaixa, mats.amarelo); t.scale.set(0.15, 1.2, 0.15); t.position.set(i, 0, -0.7); t.rotation.z = 0.6; lanca.add(t); const t2 = t.clone(); t2.position.z = 0.7; lanca.add(t2); }
  const ini = new THREE.Vector3(26, 9.5, -20), fim = new THREE.Vector3(3, 0.6, 0.5);
  lanca.position.copy(ini).add(fim).multiplyScalar(0.5);
  const dir = fim.clone().sub(ini); lanca.rotation.y = Math.atan2(-dir.z, dir.x); lanca.rotation.z = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
  lanca.traverse((q) => { q.castShadow = true; }); cena.add(lanca);
  // cabine caída na ponta e escombros (servem de cobertura)
  B(1, 5, 0, 2.2, -1.5, 2, mats.amarelo); B(1.4, 4.6, 1.2, 2.0, -1.55, -1.45, mats.grafite, { colide: false });
  B(-3, 0, FUNDO, 0.5, 3, 5, mats.concreto); // placa de concreto caída no canal
  for (const [x, z, s] of [[6, -3, 0.9], [7, -1.8, 0.6], [-1, -3.5, 0.7], [13, -4, 0.8], [12, 9, 0.7]]) B(x - s, x + s, 0, s * 1.1, z - s, z + s, mats.concreto);

  // ---------- containers (pilhas de cobertura)
  container(-34, 5, true, 0, 0); container(-34, 7.6, true, 0, 3); container(-34, 7.6, true, 2.6, 4);
  container(-24, -3, true, 0, 2); container(-19, 2, false, 0, 1);
  container(-12, -12, true, 0, 5); container(-12, -12, true, 2.6, 6);
  container(13, -12, true, 0, 3);
  container(18, 5, true, 0, 0); container(18, 7.6, true, 0, 4);
  container(26, -5, false, 0, 1); container(26, -5, false, 2.6, 2);
  container(33, 10, true, 0, 5); container(33, 12.6, true, 0, 0); container(33, 12.6, true, 2.6, 3);
  container(-1, 21, true, 0, 6); container(11, 16, false, 0, 2);
  container(31, 24, true, 0, 4);
  container(-40.7, -6, false, 0, 1);

  // ---------- plataforma de carga (sudoeste), com escadas
  const PY = 1.2;
  B(-24, -8, 0, PY, 14, 24, mats.concreto, { escalaUV: 0.2 });
  B(-24, -8, PY, PY + 0.06, 13.8, 14, mats.amarelo, { colide: false, sombra: false });
  for (let i = 0; i < 3; i++) B(-19, -15, 0, 0.3 * (i + 1), 14 - 0.6 * (3 - i), 14 - 0.6 * (2 - i), mats.concreto); // escada norte
  for (let i = 0; i < 3; i++) B(-8 + 0.6 * (2 - i), -8 + 0.6 * (3 - i), 0, 0.3 * (i + 1), 19.5, 23, mats.concreto); // escada leste
  B(-23.5, -21.5, PY, PY + 1.0, 16, 16.4, mats.concreto); B(-14, -11, PY, PY + 1.0, 18, 18.4, mats.concreto); // muretas em cima
  caixote(-20, 21, PY); caixote(-20, 22.2, PY); caixote(-20, 21, PY + 1.2); caixote(-11, 22.5, PY);
  B(-24, -8, 4.6, 5, 22, 24.5, mats.ferrugem, { colide: false }); // toldo
  for (const x of [-23.6, -16, -8.4]) B(x - 0.2, x + 0.2, PY, 4.6, 23.8, 24.2, mats.grafite);

  // ---------- barreiras e caixotes no chão
  barreira(-28, -6, true); barreira(-14, 4); barreira(-10, 10, true); barreira(-28, 12);
  barreira(12, 1, true); barreira(16, -18); barreira(22, 14); barreira(28, 4, true); barreira(36, 0);
  barreira(4, 12); barreira(-4, 12); barreira(5, -9); barreira(-6, -9);
  barreira(30, 20, true); barreira(-34, 18);
  caixote(9, 12); caixote(10.2, 12); caixote(9.6, 12, 1.2);
  caixote(-15, -6); caixote(20, -10); caixote(20, -11.2); caixote(36, -12); caixote(36, -13.2); caixote(36, -12.6, 1.2);
  caixote(-38, 26); caixote(-38, 24.8); caixote(36.5, 27); caixote(35.3, 27);

  // ---------- fundo: morro com a cidade e guindastes distantes (sem colisão)
  const fundo = new THREE.MeshStandardMaterial({ color: 0x7d8a98, roughness: 1 });
  const morro = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x55665a, roughness: 1 }));
  morro.scale.set(1.6, 0.45, 0.7); morro.position.set(20, -4, -150); cena.add(morro);
  for (let i = 0; i < 70; i++) {
    const a = Math.random(), x = -120 + a * 260, z = -95 - Math.random() * 60, h = 6 + Math.random() * 22;
    const m = new THREE.Mesh(geoCaixa, fundo); m.scale.set(4 + Math.random() * 7, h, 4 + Math.random() * 6); m.position.set(x, h / 2 + Math.max(0, 22 - Math.abs(x - 20) * 0.2) * Math.random(), z); cena.add(m);
  }
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(geoCaixa, fundo); const h = 4 + Math.random() * 14; m.scale.set(5 + Math.random() * 6, h, 5); m.position.set(-60 - Math.random() * 50, h / 2, -40 + Math.random() * 90); cena.add(m); }
  for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(geoCaixa, fundo); const h = 4 + Math.random() * 12; m.scale.set(5 + Math.random() * 6, h, 5); m.position.set(-40 + Math.random() * 90, h / 2, 48 + Math.random() * 40); cena.add(m); }
  const guindasteLonge = (x, z) => { const g = new THREE.Group(); const am = new THREE.MeshStandardMaterial({ color: 0x9a8a5a, roughness: 1 }); for (const dx of [-2, 2]) { const p = new THREE.Mesh(geoCaixa, am); p.scale.set(0.6, 22, 0.6); p.position.set(dx, 11, 0); g.add(p); } const b = new THREE.Mesh(geoCaixa, am); b.scale.set(30, 1, 1); b.position.set(4, 22, 0); g.add(b); g.position.set(x, 0, z); cena.add(g); };
  guindasteLonge(70, -50); guindasteLonge(85, -30); guindasteLonge(110, 40);
  const navio = new THREE.Mesh(geoCaixa, new THREE.MeshStandardMaterial({ color: 0x3a3f46 })); navio.scale.set(18, 6, 70); navio.position.set(130, 1.5, -10); cena.add(navio);

  // ---------- pontos de nascimento (ÁGIDE a oeste, BRASA a leste)
  const spawns = {
    agide: [[-38, 14], [-36, 20], [-39, 28], [-31, 26], [-30, 18], [-27, 28], [-38, -2], [-33, 0]],
    brasa: [[36, 16], [36, 22], [38.5, 24], [28, 28], [26, 18], [38, 6], [37, -4], [33, -8]],
  };
  const limites = { x0: -42, x1: 41, z0: -30, z1: 30 };
  return { caixas, spawns, limites, agua: { x0: CX0, x1: CX1, z0: CZ0, z1: CZ1, y: -0.5 }, nome: 'Doca Sete' };
}

// ---------------------------------------------------------------- consultas de colisão
export function colideEm(caixas, x, y, z, r, h) {
  for (let i = 0; i < caixas.length; i++) {
    const b = caixas[i];
    if (x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && y + h > b.y0 && y < b.y1) return b;
  }
  return null;
}
// raio contra as caixas: devolve a distância até o primeiro choque (ou Infinity)
export function raioCaixas(caixas, o, d, max) {
  let melhor = max, normal = null;
  for (let i = 0; i < caixas.length; i++) {
    const b = caixas[i];
    let t0 = 0, t1 = melhor, eixo = -1;
    const lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1], oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
    let ok = true;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(dd[k]) < 1e-9) { if (oo[k] < lo[k] || oo[k] > hi[k]) { ok = false; break; } continue; }
      let a = (lo[k] - oo[k]) / dd[k], c = (hi[k] - oo[k]) / dd[k];
      if (a > c) { const t = a; a = c; c = t; }
      if (a > t0) { t0 = a; eixo = k; }
      if (c < t1) t1 = c;
      if (t0 > t1) { ok = false; break; }
    }
    if (ok && t0 < melhor && t0 > 0) { melhor = t0; normal = [0, 0, 0]; if (eixo >= 0) normal[eixo] = dd[eixo] > 0 ? -1 : 1; }
  }
  return { t: melhor, normal };
}

// ---------------------------------------------------------------- grade de navegação para os bots
export function gradeNavegacao(caixas, lim) {
  const W = Math.ceil(lim.x1 - lim.x0), H = Math.ceil(lim.z1 - lim.z0);
  const alt = new Float32Array(W * H), ok = new Uint8Array(W * H);
  const r = 0.42;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = lim.x0 + i + 0.5, z = lim.z0 + j + 0.5;
    const sob = caixas.filter((b) => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1).sort((a, b) => a.y1 - b.y1);
    // altura = topo mais alto embaixo do centro (até 3.5 m); bloqueado se algo alto demais encosta no corpo
    let h = -50;
    for (const b of sob) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 < 3.5 && b.y1 > h) h = b.y1;
    const base = h > -5;
    const bloqueia = sob.some((b) => b.y0 < h + 1.8 && b.y1 > h + 0.5);
    alt[j * W + i] = h; ok[j * W + i] = !bloqueia && base ? 1 : 0;
  }
  const idx = (x, z) => { const i = Math.floor(x - lim.x0), j = Math.floor(z - lim.z0); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  const centro = (k) => ({ x: lim.x0 + (k % W) + 0.5, z: lim.z0 + Math.floor(k / W) + 0.5, y: alt[k] });
  function vizinhos(k, fn) {
    const i = k % W, j = Math.floor(k / W);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const n = nj * W + ni; if (!ok[n] || Math.abs(alt[n] - alt[k]) > 0.65) continue;
      if (di && dj && (!ok[j * W + ni] || !ok[nj * W + i] || Math.abs(alt[j * W + ni] - alt[k]) > 0.65 || Math.abs(alt[nj * W + i] - alt[k]) > 0.65)) continue;
      fn(n, di && dj ? 1.414 : 1);
    }
  }
  function caminho(ax, az, bx, bz) {
    let a = idx(ax, az), b = idx(bx, bz); if (a < 0 || b < 0) return null;
    if (!ok[a]) a = maisPerto(a); if (!ok[b]) b = maisPerto(b); if (a < 0 || b < 0) return null;
    const g = new Float32Array(W * H).fill(Infinity), de = new Int32Array(W * H).fill(-1), fechado = new Uint8Array(W * H);
    const pb = centro(b), heur = (k) => { const c = centro(k); return Math.hypot(c.x - pb.x, c.z - pb.z); };
    const aberto = [[heur(a), a]]; g[a] = 0; let it = 0;
    while (aberto.length && it++ < 6000) {
      let mi = 0; for (let q = 1; q < aberto.length; q++) if (aberto[q][0] < aberto[mi][0]) mi = q;
      const [, k] = aberto[mi]; aberto[mi] = aberto[aberto.length - 1]; aberto.pop();
      if (fechado[k]) continue; fechado[k] = 1;
      if (k === b) { const out = []; let c = b; while (c !== -1) { out.push(centro(c)); c = de[c]; } return out.reverse(); }
      vizinhos(k, (n, custo) => { const ng = g[k] + custo; if (ng < g[n]) { g[n] = ng; de[n] = k; aberto.push([ng + heur(n), n]); } });
    }
    return null;
  }
  function maisPerto(k) {
    const i0 = k % W, j0 = Math.floor(k / W);
    for (let rr = 1; rr < 6; rr++) for (let dj = -rr; dj <= rr; dj++) for (let di = -rr; di <= rr; di++) { const i = i0 + di, j = j0 + dj; if (i >= 0 && j >= 0 && i < W && j < H && ok[j * W + i]) return j * W + i; }
    return -1;
  }
  function pontoAleatorio(x0, x1, z0, z1) {
    for (let t = 0; t < 60; t++) { const x = x0 + Math.random() * (x1 - x0), z = z0 + Math.random() * (z1 - z0), k = idx(x, z); if (k >= 0 && ok[k] && alt[k] > -0.5 && alt[k] < 0.5) return centro(k); }
    return null;
  }
  return { caminho, pontoAleatorio, W, H, ok, alt, lim };
}
