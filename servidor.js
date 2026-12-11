// Servidor local do FRATURA (só precisa do Node.js): abre o jogo no navegador em http://localhost:8080
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const RAIZ = __dirname, TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
let porta = Number(process.env.PORTA) || 8080;
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const arq = path.join(RAIZ, path.normalize(p));
  if (!arq.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(arq, (err, dados) => { if (err) { res.writeHead(404); return res.end('não encontrado'); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream' }); res.end(dados); });
});
srv.on('error', (e) => { if (e.code === 'EADDRINUSE') { porta++; srv.listen(porta); } else throw e; });
srv.listen(porta, () => { const url = `http://localhost:${porta}/`; console.log('FRATURA rodando em ' + url + '  (feche esta janela para desligar)'); exec((process.platform === 'win32' ? 'start "" ' : 'open ') + url); });
