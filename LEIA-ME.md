# Além do Clima — como usar

## Ver o site no computador (3 jeitos, escolha um)

**A) Duplo clique (o mais simples):** abra a pasta e dê dois cliques em `index.html`. Abre no navegador.

**B) VS Code:** File → Open Folder → escolha esta pasta. Instale a extensão "Live Server" (Ritwick Dey), clique com o botão direito em `index.html` → "Open with Live Server".

**C) Terminal (Node.js):** dentro desta pasta, rode `npm run dev --prefix _fonte`  e abra http://localhost:3000

## Publicar
Esta pasta INTEIRA é o site pronto. Envie tudo ao GitHub (index.html tem de ficar na primeira tela do repositório). A Vercel publica sozinha. Em Settings → Build and Deployment, deixe Build Command e Output Directory vazios.

## Editar o site
Os arquivos-fonte ficam em `_fonte/`. Depois de editar, rode `node _fonte/scripts/build.mjs` para atualizar o site. Detalhes em `_fonte/README.md` e `_fonte/docs/DECISOES-E-DUVIDAS.md`.
