# FRATURA

Tiro em primeira pessoa online por equipes, no navegador. **ÁGIDE × BRASA** na **Doca Sete**, mundo de Vaz Aurora, 2049.

**Jogar:** abra o site do jogo, escolha nome, sala, facção, agente e arma, e clique em **JOGAR ONLINE**. Quem digitar a mesma sala cai na mesma partida. Se faltar gente, bots completam as equipes. **TREINO COM BOTS** joga sozinho, sem internet.

## Controles

| Ação | Teclado e mouse |
|---|---|
| Andar / correr | WASD / Shift |
| Mirar / atirar | botão direito / botão esquerdo |
| Pular / agachar | Espaço / C |
| Recarregar | R |
| Fuzil, pistola, facão | 1, 2, 3 (Q troca rápida, roda do mouse) |
| Granada | G |
| Placar / chat / pausa | Tab / Enter / Esc |

No celular aparecem a alavanca, a área de olhar e os botões de ação (deixe o celular deitado).

## Partida

Mata-mata em equipe: a primeira equipe a chegar a **50 abates** vence, ou quem tiver mais quando os **10 minutos** acabarem. Renascimento em 3,5 s, com 2,5 s de proteção. Vida 100 e colete 50 (o colete absorve parte do dano). Tiro na cabeça multiplica o dano.

Arsenal: Aurora R7 (fuzil), Vespa S45 (submetralhadora), Sabre K (carabina), Martelo 12 (escopeta), Agulha L50 (precisão, com luneta), Moinho M3 (pesada), sempre com Ponteiro P9, Facão de Contenção e 2 granadas.

## Como funciona o online

Supabase Realtime (Broadcast + Presence), sem banco e sem servidor próprio. Cada navegador manda o estado dos seus agentes cerca de 10 vezes por segundo. Quem está há mais tempo na sala é o anfitrião: cuida do placar, do relógio e dos bots. Para testar várias abas no mesmo PC sem internet, abra o endereço com `?local`.

## No computador

Precisa de um servidor local (módulos JavaScript não abrem direto do arquivo). Com o Node.js instalado, dê dois cliques em **Jogar.bat**.

## Próximos passos

Mercado Ladeira, Usina Funda, Linha Morta e Hospital Sereno, o modo Ressonantes, e os equipamentos Fumaça, Ofuscante e Carga de Veio.
