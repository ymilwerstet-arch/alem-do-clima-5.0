# Além do Clima

Plataforma estática de educação climática e prevenção de desastres.

## Executar e gerar
Na raiz do repositório:
```bash
npm run dev --prefix _fonte
npm run build --prefix _fonte
```
Ou, dentro desta pasta `_fonte`, use `npm run dev` / `npm run build`.

## Arquitetura
HTML, CSS e JavaScript nativos com gerador próprio em `scripts/build.mjs`. Sem framework ou dependências externas.

## Onde editar
- Conteúdo: `src/data/conteudo-educativo.md` e `src/data/conteudo-emergencial.md`
- Dados regionais: `src/data/dados-regionais.json`
- Quiz: `src/data/quiz.json`
- Guia: `src/data/guia-pdf.md`
- Páginas e estrutura: `src/pages/` e `src/partials/layout.html`
- Estilos: `public/assets/css/`
- Interações: `public/assets/js/funcionalidades.js`

Após editar, rode o build para atualizar a versão estática na raiz do projeto. Veja `../PROJECT-STATUS.md` e `../HANDOFF.md`.
