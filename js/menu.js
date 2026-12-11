// Menu inicial: nome, sala, facção, agente de cada lado, arma principal e bots.
import { PERSONAGENS, ARMAS, PRIMARIAS, ICONES } from './boneco.js';

const $ = (s) => document.querySelector(s);
const salvo = (k, p) => localStorage.getItem('fratura_' + k) ?? p;
const guardar = (k, v) => localStorage.setItem('fratura_' + k, v);

const escolha = {
  nome: salvo('nome', 'Agente' + Math.floor(100 + Math.random() * 900)),
  sala: salvo('sala', 'publica'),
  time: salvo('time', 'auto'),
  perso: { agide: +salvo('pa', 0), brasa: +salvo('pb', 0) },
  prim: salvo('prim', 'r7'),
  bots: +salvo('bots', 4),
};
if (!ARMAS[escolha.prim]) escolha.prim = 'r7';

$('#nome').value = escolha.nome; $('#sala').value = escolha.sala; $('#bots').value = String(escolha.bots);

function pintarFaccao() { for (const b of document.querySelectorAll('#faccao button')) b.classList.toggle('sel', b.dataset.v === escolha.time); }
for (const b of document.querySelectorAll('#faccao button')) b.onclick = () => { escolha.time = b.dataset.v; guardar('time', escolha.time); pintarFaccao(); };
pintarFaccao();

function pintarCartas(time) {
  const box = $('#cartas-' + time); box.innerHTML = '';
  PERSONAGENS[time].forEach((p, i) => {
    const c = document.createElement('button'); c.className = 'carta ' + time + (escolha.perso[time] === i ? ' sel' : '');
    c.innerHTML = `<img src="arte/${time}-${p.id}.jpg" alt=""><b>${p.nome}</b><small>${p.papel}</small>`;
    c.onclick = () => { escolha.perso[time] = i; guardar(time === 'agide' ? 'pa' : 'pb', i); pintarCartas(time); };
    box.appendChild(c);
  });
}
pintarCartas('agide'); pintarCartas('brasa');

function pintarArmas() {
  const box = $('#armas'); box.innerHTML = '';
  for (const id of PRIMARIAS) {
    const a = ARMAS[id], b = document.createElement('button'); b.className = 'arma' + (escolha.prim === id ? ' sel' : '');
    const barra = (v) => `<i style="width:${Math.round(Math.min(1, v) * 100)}%"></i>`;
    const dps = (a.dano * (a.bagos || 1)) / a.cad;
    b.innerHTML = `<svg viewBox="0 0 32 32">${ICONES[id]}</svg><b>${a.nome}</b><small>${a.classe}</small>
      <div class="st"><span>Dano</span><div>${barra(a.dano * (a.bagos || 1) / 110)}</div><span>Cadência</span><div>${barra(0.06 / a.cad + 0.08)}</div><span>Alcance</span><div>${barra(a.alcance / 90)}</div><span>Mobilidade</span><div>${barra((a.vel - 0.8) / 0.25)}</div></div>`;
    b.title = `${a.nome}: ${Math.round(dps)} de dano por segundo, pente de ${a.pente}`;
    b.onclick = () => { escolha.prim = id; guardar('prim', id); pintarArmas(); };
    box.appendChild(b);
  }
}
pintarArmas();

$('#bots').onchange = () => { escolha.bots = +$('#bots').value; guardar('bots', escolha.bots); };

let jogo = null;
const status = $('#statusCarga');
import('./jogo.js').then((m) => {
  jogo = m; status.textContent = 'Pronto.'; status.classList.add('ok');
  const aj = jogo.ajustes({});
  $('#sens').value = aj.sens; $('#volume').value = aj.volume; $('#dalton').checked = aj.dalton;
}).catch((e) => { status.textContent = 'Não foi possível carregar o motor 3D. Verifique a internet e recarregue a página.'; status.classList.add('erro'); console.error(e); });

function iniciar(online) {
  if (!jogo) return;
  escolha.nome = ($('#nome').value.trim() || escolha.nome).replace(/[<>&"]/g, '').slice(0, 16);
  escolha.sala = ($('#sala').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') || 'publica').slice(0, 20);
  guardar('nome', escolha.nome); guardar('sala', escolha.sala);
  jogo.comecar({ ...escolha, perso: { ...escolha.perso }, online });
}
$('#jogarOnline').onclick = () => iniciar(true);
$('#jogarTreino').onclick = () => iniciar(false);
$('#voltar').onclick = () => jogo.fecharPausa();
$('#sairMenu').onclick = () => jogo.sair();
$('#sens').oninput = () => jogo.ajustes({ sens: +$('#sens').value });
$('#volume').oninput = () => jogo.ajustes({ volume: +$('#volume').value });
$('#dalton').onchange = () => jogo.ajustes({ dalton: $('#dalton').checked });
