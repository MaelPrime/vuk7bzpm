// Controles de toque (celular e tablet): alavanca à esquerda, arrastar à direita para olhar, botões de ação.
export function criarToque({ olhar, acao }) {
  const raiz = document.getElementById('toque');
  const est = { ativo: false, mov: { x: 0, y: 0, correr: false }, renascer: false };
  if (!raiz) return { ...est, mostrar() {}, toqueuRenascer: () => false };
  const base = raiz.querySelector('.alavanca'), bola = raiz.querySelector('.alavanca i');
  let idMov = null, cx = 0, cy = 0, idOlhar = null, ox = 0, oy = 0;
  const R = 52;
  raiz.addEventListener('touchstart', (ev) => {
    for (const t of ev.changedTouches) {
      const btn = t.target.closest && t.target.closest('[data-acao]');
      if (btn) { btn.classList.add('on'); acao(btn.dataset.acao, true); btn.dataset.toque = t.identifier; continue; }
      est.renascer = true;
      if (t.clientX < innerWidth * 0.4 && idMov === null) {
        idMov = t.identifier; cx = t.clientX; cy = t.clientY;
        base.style.left = cx - 65 + 'px'; base.style.top = cy - 65 + 'px'; base.classList.add('on');
      } else if (idOlhar === null) { idOlhar = t.identifier; ox = t.clientX; oy = t.clientY; }
    }
    ev.preventDefault();
  }, { passive: false });
  raiz.addEventListener('touchmove', (ev) => {
    for (const t of ev.changedTouches) {
      if (t.identifier === idMov) {
        let dx = t.clientX - cx, dy = t.clientY - cy; const d = Math.hypot(dx, dy);
        if (d > R) { dx *= R / d; dy *= R / d; }
        est.mov.x = dx / R; est.mov.y = -dy / R; est.mov.correr = d > R * 1.6 && -dy / d > 0.7;
        bola.style.transform = `translate(${dx}px,${dy}px)`;
      } else if (t.identifier === idOlhar) { olhar(t.clientX - ox, t.clientY - oy); ox = t.clientX; oy = t.clientY; }
    }
    ev.preventDefault();
  }, { passive: false });
  const fim = (ev) => {
    for (const t of ev.changedTouches) {
      if (t.identifier === idMov) { idMov = null; est.mov.x = est.mov.y = 0; est.mov.correr = false; bola.style.transform = ''; base.classList.remove('on'); }
      if (t.identifier === idOlhar) idOlhar = null;
      for (const b of raiz.querySelectorAll('[data-acao].on')) if (b.dataset.toque == t.identifier) { b.classList.remove('on'); acao(b.dataset.acao, false); }
    }
  };
  raiz.addEventListener('touchend', fim); raiz.addEventListener('touchcancel', fim);
  return {
    get ativo() { return est.ativo; }, mov: est.mov,
    mostrar(v) { est.ativo = v; raiz.hidden = !v; },
    toqueuRenascer() { const r = est.renascer; est.renascer = false; return r; },
  };
}
