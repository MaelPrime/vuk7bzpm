// Agentes feitos pelo design (.glb com esqueleto e animações, padrão do guia de bonecos).
// Quem ainda não tem arquivo continua com o boneco de caixas de boneco.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as clonarEsqueleto } from 'three/addons/utils/SkeletonUtils.js';

// agentes que já têm modelo: id do agente → arquivo
export const ARQUIVOS = { lince: 'modelos/agentes/agide-lince.glb' };
const prontos = new Map(); // id → { cena, clipes }

export async function carregarModelos() {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  await Promise.all(Object.entries(ARQUIVOS).map(async ([id, url]) => {
    try {
      const g = await loader.loadAsync(url);
      prontos.set(id, { cena: g.scene, clipes: separarClipes(g.animations) });
    } catch (e) { console.warn('modelo não carregou, usando caixas:', id, e); }
  }));
}
export const temModelo = (id) => prontos.has(id);

// o GLTFLoader tira o ponto dos nomes (mao.R → maoR); comparo sem ponto
const PERNAS = /^(quadril|coxa|canela|pe)/;
const osso = (track) => track.name.split('.')[0];
function separarClipes(lista) {
  const c = {};
  for (const a of lista) {
    c[a.name] = a;
    const pernas = a.tracks.filter((t) => PERNAS.test(osso(t))), cima = a.tracks.filter((t) => !PERNAS.test(osso(t)));
    if (pernas.length && cima.length) {
      c[a.name + '|pernas'] = new THREE.AnimationClip(a.name + '|pernas', a.duration, pernas);
      c[a.name + '|cima'] = new THREE.AnimationClip(a.name + '|cima', a.duration, cima);
    }
  }
  return c;
}

const UMA_VEZ = { atirar: 1, golpe_facao: 1, granada: 1, dano: 1, trocar_arma: 1, recarregar: 1 };

export function criarBonecoGlb(id, extras) {
  const base = prontos.get(id);
  const raiz = new THREE.Group();
  const corpo = clonarEsqueleto(base.cena); raiz.add(corpo);
  corpo.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const ossos = {}; corpo.traverse((o) => { if (o.isBone || o.name) ossos[o.name.replace(/\./g, '')] = o; });
  const mixer = new THREE.AnimationMixer(corpo);
  const C = base.clipes;
  const acoes = {};
  const acao = (nome) => { if (!C[nome]) return null; return (acoes[nome] ||= mixer.clipAction(C[nome])); };
  const atual = { pernas: null, cima: null, cimaBase: null, uma: null, morto: false };

  function tocar(camada, nome, fade = 0.18, vel = 1) {
    const a = acao(nome); if (!a) return;
    a.setEffectiveTimeScale(vel);
    if (atual[camada] === nome) return;
    const velha = atual[camada] && acao(atual[camada]);
    a.reset().setLoop(THREE.LoopRepeat).fadeIn(fade).play();
    if (velha) velha.fadeOut(fade);
    atual[camada] = nome;
  }
  function umaVez(nome, duracao) {
    const a = acao(nome); if (!a || atual.morto) return;
    const velha = atual.uma ? acao(atual.uma) : acao(atual.cima);
    a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false;
    a.setEffectiveTimeScale(duracao ? a.getClip().duration / duracao : 1);
    a.fadeIn(0.06).play(); if (velha && velha !== a) velha.fadeOut(0.06);
    atual.uma = nome;
  }
  mixer.addEventListener('finished', (ev) => {
    if (atual.morto) return;
    if (ev.action === acao(atual.uma)) { ev.action.fadeOut(0.15); const b = acao(atual.cima); if (b) b.reset().fadeIn(0.15).play(); atual.uma = null; }
  });

  // arma na mão (encaixe ponto_arma aponta para +Z; a arma de caixas aponta para -Z)
  const encaixe = ossos.ponto_arma || ossos.maoR;
  const arma = new THREE.Group(); encaixe.add(arma);
  let armaId = null;
  function trocarArma(idArma) { if (idArma === armaId) return; const primeira = armaId === null; armaId = idArma; arma.clear(); arma.add(extras.armaMini(idArma)); if (!primeira) umaVez('trocar_arma'); }
  trocarArma(extras.arma || 'r7');

  raiz.add(extras.marca);
  const qTmp = new THREE.Quaternion(), qPai = new THREE.Quaternion(), eixo = new THREE.Vector3(), qMira = new THREE.Quaternion();
  const EIXO_X = new THREE.Vector3(1, 0, 0), GIRO_Y = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  function inclinar(o, ang) {
    // gira o osso em volta do eixo "direita" do agente, no espaço do mundo
    if (!o || !o.parent) return;
    eixo.set(1, 0, 0).applyQuaternion(raiz.getWorldQuaternion(qTmp));
    o.parent.getWorldQuaternion(qPai);
    const qMundo = new THREE.Quaternion().setFromAxisAngle(eixo, ang);
    const local = qPai.clone().invert().multiply(qMundo).multiply(qPai);
    o.quaternion.premultiply(local);
  }

  let tAgora = 0;
  function animar(dt, e) {
    tAgora += dt;
    if (e.morto) {
      if (!atual.morto) {
        atual.morto = true; mixer.stopAllAction(); atual.pernas = atual.cima = atual.uma = null;
        const m = acao('morrer'); if (m) { m.reset(); m.setLoop(THREE.LoopOnce, 1); m.clampWhenFinished = true; m.play(); }
      }
      mixer.update(dt); return;
    }
    if (atual.morto) { atual.morto = false; const m = acao('morrer'); if (m) m.stop(); }
    const v = e.andando || 0, frente = e.frente ?? v, lado = e.lado ?? 0;
    // pernas: parado, andar nas quatro direções, correr, agachado, pular
    let pernas, velAnim = 1;
    if (e.noAr) pernas = 'pular|pernas';
    else if (e.agach) { if (v > 0.6) { pernas = 'agachado_andar'; velAnim = Math.max(0.5, v / 2.5); } else pernas = 'agachado|pernas'; }
    else if (v > 6) { pernas = 'correr|pernas'; velAnim = v / 7; }
    else if (v > 0.6) {
      velAnim = Math.max(0.5, v / 5);
      if (Math.abs(lado) > Math.abs(frente)) pernas = lado > 0 ? 'andar_lado.R' : 'andar_lado.L';
      else pernas = frente >= 0 ? 'andar' : 'andar_tras';
    } else pernas = 'parado|pernas';
    tocar('pernas', pernas, 0.15, velAnim);
    // tronco: pose de base da situação, com golpes rápidos por cima
    const cima = e.noAr ? 'pular|cima' : e.agach ? 'agachado|cima' : v > 6 ? 'correr|cima' : 'parado|cima';
    if (!atual.uma) tocar('cima', cima, 0.2); else if (atual.cima !== cima) { const a = acao(cima); if (a) { const velha = acao(atual.cima); if (velha) velha.stop(); a.reset().play().setEffectiveWeight(0); atual.cima = cima; } }
    if (e.evento) {
      const durRec = e.evento === 'recarregar' ? e.duracao : undefined;
      if (UMA_VEZ[e.evento]) umaVez(e.evento, durRec);
    }
    mixer.update(dt);
    // mira para cima e para baixo
    corpo.updateMatrixWorld(true);
    const p = Math.max(-1.3, Math.min(1.3, e.pitch || 0));
    inclinar(ossos.peito, -p * 0.6); inclinar(ossos.cabeca, -p * 0.4);
    // a arma fica na mão, mas sempre com o cano para onde o agente mira
    // (no arquivo, o eixo +Z do ponto_arma aponta para cima nas poses com arma)
    corpo.updateMatrixWorld(true);
    raiz.getWorldQuaternion(qTmp); qMira.setFromAxisAngle(EIXO_X, -p); qTmp.multiply(qMira).multiply(GIRO_Y);
    encaixe.getWorldQuaternion(qPai); arma.quaternion.copy(qPai.invert().multiply(qTmp));
  }
  raiz.userData = { animar, trocarArma, marca: extras.marca, time: extras.time, glb: true };
  return raiz;
}
