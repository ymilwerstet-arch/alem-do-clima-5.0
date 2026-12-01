# Estado do projeto — Além do Clima

**Checkpoint:** 01/12/2026 · implementação funcional inicial a partir dos ZIPs recebidos.

## Auditoria do ZIP de entrada
- Arquitetura identificada: HTML, CSS e JavaScript sem framework, com gerador próprio em `_fonte/scripts/build.mjs`.
- O site de entrada tinha 17 páginas geradas, identidade visual, navegação e páginas de emergência, mas diversas áreas eram placeholders.
- O `package.json` tinha comandos incompatíveis com a forma documentada de execução (`npm run build --prefix _fonte`); corrigido para caminhos relativos à pasta `_fonte`.

## Estado após esta etapa
| Recurso | Estado | Evidência |
|---|---|---|
| Fundação visual, layout e navegação | CONCLUÍDO nesta auditoria | Build gera páginas e caminhos internos conferidos |
| Área educativa | CONCLUÍDO nesta etapa | Conteúdo do pacote integrado a `educativo/` |
| Mapa regional | CONCLUÍDO nesta etapa | Cinco seletores acessíveis e dados regionais embutidos |
| Central emergencial geral | CONCLUÍDO nesta etapa | Conteúdo emergencial integrado |
| Páginas de categorias | PARCIAL | Conteúdo real para chuva/inundação/enxurrada, deslizamento, temporais/vendavais, seca e calor; ondas de frio sem seção específica no pacote |
| Quiz | CONCLUÍDO nesta etapa | 15 perguntas, feedback, pontuação e reinício |
| FAQ | CONCLUÍDO nesta etapa | Perguntas essenciais implementadas |
| Checklist da mochila | CONCLUÍDO nesta etapa | Checklist interativa sem persistência |
| Protocolo comunitário | PARCIAL | Etapas gerais; papéis, gatilhos, rotas e abrigos dependem de definição local |
| Guia PDF | CONCLUÍDO nesta etapa | PDF gerado a partir de `GUIA-PDF.md` e linkado na página |
| Contatos e alertas | PARCIAL | Conteúdo do pacote incluído na central; validação externa dos números/canais não foi realizada |
| Testes de leitor de tela, dispositivos reais e Vercel | PENDENTE | Não executados neste ambiente |

## Limitações mantidas intencionalmente
- Sem painel administrativo, login, banco de dados, APIs, geolocalização ou alertas próprios.
- Dados regionais são uma fotografia editorial com corte em 01/12/2026 e período 2026-11 a 2027-01; atualizar manualmente antes de publicar após novo boletim.
- Não há previsão municipal, abrigos ou rotas locais.
