# Além do Clima — Decisões e dúvidas (Etapas 1 e 2)

Este documento registra cada dúvida que surgiu e a decisão tomada, como combinado.
Será atualizado ao fim de cada etapa.

## Decisões técnicas

| # | Dúvida | Decisão | Motivo |
|---|---|---|---|
| 1 | Qual tecnologia usar? | **HTML, CSS e JavaScript simples, com um gerador de páginas próprio** (`scripts/build.mjs`, sem bibliotecas). Troquei o Next.js que havia proposto. | O ambiente de trabalho não tem acesso à internet para instalar pacotes, então eu não conseguiria testar um projeto Next.js. A solução escolhida roda em qualquer lugar, é mais leve (carregamento rápido), a Vercel publica sem configuração extra e é mais fácil de manter. Se o projeto crescer muito, dá para migrar depois. |
| 2 | Como evitar repetir cabeçalho e rodapé em cada página? | O gerador monta todas as páginas a partir de um único modelo (`src/partials/layout.html`). | Mudou o menu uma vez, muda no site inteiro. |
| 3 | Fontes (tipografia)? | **Fontes do próprio aparelho** (system-ui). | Mais rápido, funciona offline e não envia dados a terceiros (LGPD). Em troca, a aparência varia um pouco entre aparelhos. |
| 4 | Ícones e imagens? | Logo, ícones e fundo decorativo criados em SVG, de minha autoria. | Leves e sem direitos autorais. **A logo é uma proposta**: troque se já houver uma oficial. |
| 5 | Modo escuro? | Não incluído nesta etapa. | Não está nos requisitos; a prioridade é o contraste e a clareza. |
| 6 | Endereço (domínio)? | Usei `https://alem-do-clima.vercel.app` como provisório em `src/data/site.json`. | Precisa ser trocado pelo endereço real depois da publicação. Isso afeta o compartilhamento no WhatsApp e o mapa do site (sitemap). |
| 7 | Cores | Educativo: azul `#0A5AA8` e verde `#0B7A5A`. Emergencial: vermelho `#B3261E` e laranja `#C2410C`. Marca: azul-petróleo escuro `#0B1F33`. | Todas as combinações de texto e fundo foram calculadas e passam no nível AA de contraste (mínimo 4,5:1). |
| 8 | Como os dois temas funcionam? | Cada página declara sua área (`marca`, `educativo` ou `emergencial`) e as cores mudam sozinhas (`public/assets/css/temas.css`). | Mantém identidade compartilhada com layouts próprios. A área emergencial tem texto maior e cartões com faixa vermelha; a educativa, faixa azul superior. |
| 9 | Botão "PRECISA DE AJUDA?" | No computador, fica no cabeçalho. No celular, vira um botão fixo no canto da tela, em todas as páginas. | Requisito de destaque; no celular o cabeçalho ficaria apertado. |
| 10 | Categorias de desastre (seção 6 do documento deixa em aberto) | Lista **provisória**: enchentes, deslizamentos, temporais, secas, ondas de calor, ondas de frio. | O documento diz que a seleção definitiva virá de estudos e dos órgãos competentes. É só editar `src/data/categorias.json`. |
| 11 | Telefones | Incluí os números nacionais conhecidos: 199 (Defesa Civil), 193 (Bombeiros), 192 (SAMU), 190 (Polícia Militar), 191 (PRF) e 188 (CVV). | São essenciais à central. **Precisam ser conferidos com a fonte oficial antes da publicação** (a página já mostra "A confirmar"). Telefones estaduais ficam para a etapa da central. |
| 12 | Páginas ainda não construídas (mapa, quiz, guia, FAQ etc.) | Criei páginas "em desenvolvimento" com o nome da etapa. | Nenhum link do menu leva a erro 404. |
| 13 | Textos | Textos provisórios, só para estrutura. Os conteúdos sobre o El Niño e as fontes serão enviados por você. | Conforme combinado: primeiro o site, depois os textos. |
| 14 | Acessibilidade | Link "pular para o conteúdo", foco visível, navegação por teclado, alvos de toque de 48 px, menos movimento para quem prefere, idioma `pt-BR`. | Requisito do projeto. Falta ainda uma auditoria completa com leitor de tela (Etapa 9). |
| 15 | Publicação | `vercel.json` já configurado (comando de construção, pasta de saída, cabeçalhos de segurança e cache). | Pronto para a Vercel. |

## Dúvidas que ficam em aberto (para você decidir quando puder)

Cada uma tem uma proposta minha, que segue valendo até você dizer o contrário.

1. **Painel administrativo (seção 14).** Como não há programadores na equipe, minha proposta para a Etapa 8 é um CMS pronto (Decap CMS ou Sanity), com login e histórico de edições, em vez de construir um painel do zero. Os conteúdos já nascem em arquivos separados do código para facilitar isso.
2. **Métricas de acesso.** Proposta: Vercel Analytics ou Plausible (sem cookies, mais simples para a LGPD).
3. **Nome e domínio oficiais, logo e tipografia próprias**, se existirem.
4. **Telefones estaduais:** começar por Santa Catarina (primeira fonte citada) e expandir.
5. **Fonte para o "início do episódio atual" e a "previsão de duração".** Dependem do estado atual do fenômeno e precisam vir de órgão oficial, com data.
6. **Integração automática com fontes oficiais** (INMET, CPTEC/INPE, CEMADEN, NOAA): proposta de deixar para depois da versão 1, com atualização manual.
7. **VLibras e modo offline (PWA)** das páginas de emergência: proposta de incluir na Etapa 9. Já deixei o arquivo `manifest.webmanifest` e os ícones.

## O que foi feito

- **Etapa 1 — Fundação e identidade visual:** pasta do projeto, tokens de design, dois temas, componentes, logo, página `/guia-de-estilo/`.
- **Etapa 2 — Estrutura principal:** cabeçalho, rodapé, menu (computador e celular), botão fixo de ajuda, home, área educativa, área emergencial com 6 páginas de categoria (com os 9 itens obrigatórios), central de ajuda com botões de ligação, página de erro 404, sitemap, robots e imagem de compartilhamento para WhatsApp.

## Verificações feitas

- 17 páginas geradas sem erro; nenhum erro no console do navegador.
- Sem rolagem horizontal em 1366 px e 390 px de largura.
- Contraste de 22 combinações de cores calculado: todas acima de 4,5:1.
- Menu do celular testado (abre e mostra todos os itens).

**Não verificado ainda:** leitor de tela, Lighthouse, navegadores além do Chromium, e a publicação real na Vercel.

## Próximas etapas

3 Área educativa · 4 Emergencial e central de ajuda completas · 5 Mapa · 6 Quiz · 7 FAQ, linha do tempo e guia PDF · 8 Painel · 9 Acabamento · 10 Publicação.

## Atualização — organização para publicação (pedido do usuário)

| # | Dúvida | Decisão |
|---|---|---|
| 16 | O deploy na Vercel mostrou "404 NOT_FOUND" e o usuário não achava o `index.html`. | O `index.html` passou a ficar na **raiz** do projeto (pasta do site pronto). Os arquivos de edição foram para `_fonte/`. A Vercel agora só serve arquivos prontos, sem etapa de construção que possa falhar. |
| 17 | Como ver o site no VS Code/computador antes da Vercel? | Todos os links viraram **relativos** (ex.: `../assets/...` e `ajuda/index.html`). O site abre por duplo clique, Live Server ou `npm run dev`. Testei abrindo direto do arquivo e seguindo todos os links: 18 páginas, nenhum link quebrado. |
| 18 | Node.js é obrigatório? | Não, só para editar os arquivos-fonte e regenerar as páginas. |
