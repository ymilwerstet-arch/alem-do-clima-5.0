# Arquitetura

- **Frontend:** HTML, CSS e JavaScript nativos.
- **Build:** gerador próprio `_fonte/scripts/build.mjs`; combina páginas em `_fonte/src/pages`, layout em `_fonte/src/partials/layout.html` e dados em `_fonte/src/data`.
- **Publicação:** arquivos estáticos na raiz do projeto, compatíveis com Vercel.
- **Interações:** `assets/js/funcionalidades.js`, sem dependências externas.
- **Conteúdo:** arquivos Markdown e JSON em `_fonte/src/data`; alterações exigem regenerar o site.
- **PDF:** `guia/guia-de-prevencao.pdf`, gerado a partir do conteúdo editorial fornecido.

Não há backend, banco de dados, login, APIs, geolocalização ou painel.
