// Gerador de páginas do Além do Clima.
// Junta o layout (cabeçalho/rodapé) com cada página e grava o resultado em "dist/".
// Não usa nenhuma biblioteca externa: só precisa do Node.js.
// Uso:  node scripts/build.mjs

import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { svgMapa } from "./mapa-brasil.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");   // pasta _fonte
const siteRaiz = join(raiz, "..");                                    // pasta do site pronto (onde fica o index.html)
const src = join(raiz, "src");
const dist = join(raiz, ".temp-build");

const site = JSON.parse(readFileSync(join(src, "data/site.json"), "utf8"));
const emBreve = JSON.parse(readFileSync(join(src, "data/em-breve.json"), "utf8"));
const categorias = JSON.parse(readFileSync(join(src, "data/categorias.json"), "utf8"));
const layout = readFileSync(join(src, "partials/layout.html"), "utf8");

const CORES_TEMA = { marca: "#0b1f33", educativo: "#0a5aa8", emergencial: "#b3261e" };

// ---------- Ícones (SVG simples, sem biblioteca) ----------
const traco = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
export const ICONES = {
  agua: `<svg viewBox="0 0 24 24" ${traco}><path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.200 12 3 12 3z"/></svg>`,
  montanha: `<svg viewBox="0 0 24 24" ${traco}><path d="M3 20l6.500-11 4 6.500L16 12l5 8z"/></svg>`,
  raio: `<svg viewBox="0 0 24 24" ${traco}><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>`,
  sol: `<svg viewBox="0 0 24 24" ${traco}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/></svg>`,
  termometro: `<svg viewBox="0 0 24 24" ${traco}><path d="M14 14.800V5a2 2 0 0 0-4 0v9.800a4 4 0 1 0 4 0z"/></svg>`,
  floco: `<svg viewBox="0 0 24 24" ${traco}><path d="M12 2v20M4 7l16 10M20 7L4 17"/></svg>`,
  livro: `<svg viewBox="0 0 24 24" ${traco}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/></svg>`,
  mapa: `<svg viewBox="0 0 24 24" ${traco}><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/></svg>`,
  quiz: `<svg viewBox="0 0 24 24" ${traco}><circle cx="12" cy="12" r="10"/><path d="M9.100 9a3 3 0 0 1 5.800 1c0 2-3 3-3 3M12 17h.010"/></svg>`,
  telefone: `<svg viewBox="0 0 24 24" ${traco}><path d="M22 16.920v3a2 2 0 0 1-2.180 2 19.790 19.790 0 0 1-8.630-3.070 19.500 19.500 0 0 1-6-6A19.790 19.790 0 0 1 2.120 4.180 2 2 0 0 1 4.110 2h3a2 2 0 0 1 2 1.720c.130.960.360 1.900.700 2.810a2 2 0 0 1-.450 2.110L8.090 9.910a16 16 0 0 0 6 6l1.270-1.270a2 2 0 0 1 2.110-.450c.910.340 1.850.570 2.810.700A2 2 0 0 1 22 16.920z"/></svg>`,
  guia: `<svg viewBox="0 0 24 24" ${traco}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M12 12v6M9 15l3 3 3-3"/></svg>`,
  relogio: `<svg viewBox="0 0 24 24" ${traco}><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
  onda: `<svg viewBox="0 0 24 24" ${traco}><path d="M2 8c3-3 5-3 8 0s5 3 8 0l4-2M2 15c3-3 5-3 8 0s5 3 8 0l4-2"/></svg>`
};

// ---------- Utilidades ----------
const urlDe = (caminho) => (caminho === "" ? "/" : `/${caminho.replace(/^\/|\/$/g, "")}/`);

function preencher(modelo, dados) {
  return modelo.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in dados)) throw new Error(`Variável não definida no modelo: {{${k}}}`);
    return dados[k];
  });
}

function menu(urlAtual) {
  return site.nav
    .map((i) => {
      const ativo = i.href === "/" ? urlAtual === "/" : urlAtual.startsWith(i.href);
      return `<li><a href="${i.href}"${ativo ? ' aria-current="page"' : ""}>${i.rotulo}</a></li>`;
    })
    .join("");
}

const paginasGeradas = [];

// Torna os links relativos (ex.: ../assets/x.css) e aponta pastas para o index.html.
// Assim o site abre direto do computador (duplo clique / VS Code) e também na Vercel.
function relativizar(html, url) {
  const nivel = url.split("/").filter(Boolean).length;
  const prefixo = nivel === 0 ? "" : "../".repeat(nivel);
  return html.replace(/(href|src)="\/(?!\/)([^"]*)"/g, (_, attr, caminho) => {
    let destino = caminho;
    if (destino === "" || destino.endsWith("/")) destino += "index.html";
    return `${attr}="${prefixo}${destino}"`;
  });
}

function gravar(caminho, meta, conteudo) {
  const url = urlDe(caminho);
  const tema = meta.tema || "marca";
  const titulo = meta.titulo === site.nome ? `${site.nome} — ${site.slogan}` : `${meta.titulo} | ${site.nome}`;
  const html = preencher(layout, {
    tema,
    corTema: CORES_TEMA[tema],
    titulo,
    descricao: (meta.descricao || site.descricao).replace(/"/g, "&quot;"),
    urlCompleta: site.url + url,
    siteUrl: site.url,
    siteNome: site.nome,
    siteSlogan: site.slogan,
    siteAtualizacao: site.ultimaAtualizacao,
    navItens: menu(url),
    conteudo
  });
  const destino = caminho === "" ? join(dist, "index.html") : join(dist, caminho, "index.html");
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, relativizar(html, url));
  if (!meta.semIndice) paginasGeradas.push(url);
}

// ---------- Modelos das páginas automáticas ----------
function paginaEmBreve(p) {
  return `
<section class="heroi heroi--compacto fundo-escuro">
  <div class="container">
    <span class="rotulo">Em desenvolvimento · ${p.etapa}</span>
    <h1>${p.titulo}</h1>
    <p class="lead">${p.descricao}</p>
  </div>
</section>
<section class="secao">
  <div class="container">
    <div class="aviso aviso--rascunho" role="note">
      <div><strong>Esta página ainda está sendo construída.</strong>
      O conteúdo será publicado na ${p.etapa} do projeto.</div>
    </div>
    <p style="margin-top:1.5rem"><a class="botao botao--primario" href="/">Voltar ao início</a>
    <a class="botao botao--contorno" href="/ajuda/">Precisa de ajuda?</a></p>
  </div>
</section>`;
}

function paginaCategoria(c) {
  const secoesCategoria = ({enchentes:["## 2. Chuva intensa","## 3. Alagamento e inundação","## 4. Enxurrada"],deslizamentos:["## 5. Deslizamento de terra"],temporais:["## 6. Vendaval e ventos fortes","## 7. Raios e temporais"],secas:["## 9. Seca, estiagem e baixa umidade"],"ondas-de-calor":["## 8. Calor extremo"],"ondas-de-frio":[]})[c.slug] || [];
  const conteudoReal = secoesCategoria.length ? secoesCategoria.map(h=>secaoMarkdown(emergencialMd,h)).join("") : "<p>O pacote de conteúdo não contém uma seção específica para ondas de frio. Consulte os alertas e orientações oficiais locais.</p>";
  return `
<section class="heroi heroi--compacto fundo-escuro">
  <div class="container">
    <p><a href="/emergencial/" style="color:#fff">← Todas as categorias</a></p>
    <span class="rotulo">Área emergencial</span>
    <h1>${c.titulo}</h1>
    <p class="lead">${c.resumo}</p>
    <div class="heroi__acoes">
      <a class="botao botao--claro botao--grande" href="tel:199">Ligar para a Defesa Civil · 199</a>
      <a class="botao botao--contorno botao--grande" style="color:#fff" href="/ajuda/">Outros telefones</a>
    </div>
  </div>
</section>
<section class="secao">
  <div class="container">
    <div class="conteudo-artigo">${conteudoReal}</div>
    <dl class="fonte-info" aria-label="Fonte da informação">
      <div><dt>Fonte oficial</dt><dd>A definir (Defesa Civil Nacional / Defesa Civil de SC)</dd></div>
      <div><dt>Data de atualização</dt><dd>—</dd></div>
      <div><dt>Validade</dt><dd>—</dd></div>
    </dl>
  </div>
</section>`;
}


// ---------- Conteúdos da versão funcional ----------
const dadosRegioes = JSON.parse(readFileSync(join(src, "data/dados-regionais.json"), "utf8"));
const dadosQuiz = JSON.parse(readFileSync(join(src, "data/quiz.json"), "utf8"));
const educativoMd = readFileSync(join(src, "data/conteudo-educativo.md"), "utf8");
const emergencialMd = readFileSync(join(src, "data/conteudo-emergencial.md"), "utf8");
const guiaMd = readFileSync(join(src, "data/guia-pdf.md"), "utf8");
function esc(s) { return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function mdHtml(md) {
  const lines=md.split(/\r?\n/); let out="", list=null;
  const close=()=>{if(list){out+=`</${list}>`;list=null;}};
  for(const raw of lines){
    const l=raw.trim(); if(!l){close();continue;}
    if(/^---+$/.test(l)){close();out+="<hr>";continue;}
    const h=l.match(/^(#{1,4})\s+(.+)$/);
    if(h){close();const n=h[1].length;out+=`<h${n}>${inline(h[2])}</h${n}>`;continue;}
    if(/^>\s?/.test(l)){close();out+=`<blockquote>${inline(l.replace(/^>\s?/,""))}</blockquote>`;continue;}
    const li=l.match(/^[-*]\s+(.+)$/);
    if(li){if(list!=="ul"){close();list="ul";out+="<ul>";}out+=`<li>${inline(li[1])}</li>`;continue;}
    const ol=l.match(/^\d+\.\s+(.+)$/);
    if(ol){if(list!=="ol"){close();list="ol";out+="<ol>";}out+=`<li>${inline(ol[1])}</li>`;continue;}
    close();out+=`<p>${inline(l)}</p>`;
  } close(); return out;
}
function inline(t){return esc(t).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>").replace(/`(.+?)`/g,"<code>$1</code>").replace(/(https?:\/\/[^\s)]+)/g,'<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');}
function secaoMarkdown(md, heading) {
  const lines=md.split(/\r?\n/); let start=lines.findIndex(x=>x.trim()===heading), end=lines.length;
  if(start<0)return "";
  for(let i=start+1;i<lines.length;i++)if(/^##\s/.test(lines[i])){end=i;break;}
  return mdHtml(lines.slice(start,end).join("\n"));
}
function paginaEducativa(){return `<section class="heroi-edu fundo-escuro"><div class="container heroi-edu__grade"><div><span class="rotulo">Área educativa</span><h1>O oceano muda. O clima responde.</h1><p class="lead">Entenda o El Niño, a La Niña e o ENOS com mapas, diagramas e um quiz. Ciência com fonte, data e ressalvas.</p><div class="heroi__acoes"><a class="botao botao--claro botao--grande" href="/mapa/">Explorar o mapa do Brasil</a><a class="botao botao--contorno botao--grande" href="/quiz/">Fazer o quiz</a></div><ul class="indicadores" aria-label="Neste conteúdo"><li>Pacífico tropical</li><li>5 regiões do Brasil</li><li>15 perguntas</li></ul></div><img class="heroi-edu__globo" src="/assets/img/ilustracoes/educativo/globo.svg" alt="" width="400" height="400"></div></section><section class="secao" aria-labelledby="trilha"><div class="container"><span class="rotulo">Por onde começar</span><h2 id="trilha">Escolha uma trilha</h2><nav class="trilha" aria-label="Trilhas de estudo"><a href="/educativo/#diagrama"><span class="cartao__icone">${ICONES.onda}</span><b>Como o oceano muda o tempo</b><span>Diagrama do Pacífico</span></a><a href="/mapa/"><span class="cartao__icone">${ICONES.mapa}</span><b>O que muda na minha região</b><span>Mapa interativo</span></a><a href="/educativo/linha-do-tempo/"><span class="cartao__icone">${ICONES.relogio}</span><b>Episódios anteriores</b><span>Linha do tempo</span></a><a href="/quiz/"><span class="cartao__icone">${ICONES.quiz}</span><b>Teste o que você sabe</b><span>Quiz com 15 perguntas</span></a></nav><figure class="figura" id="diagrama"><img src="/assets/img/ilustracoes/educativo/nino-nina.svg" alt="Diagrama do Pacífico tropical comparando condições neutras ou de La Niña com o El Niño: no El Niño os ventos alísios enfraquecem e a água quente se espalha para o leste." width="640" height="520"><figcaption>Esquema simplificado. No El Niño, os ventos que sopram para o oeste enfraquecem e a água quente do Pacífico avança para o leste, o que desloca as áreas de chuva.</figcaption></figure></div></section><section class="secao"><div class="container conteudo-artigo">${mdHtml(educativoMd)}</div></section>`;}
function paginaMapa(){return `<section class="heroi heroi--compacto fundo-escuro"><div class="container"><span class="rotulo">Mapa regional</span><h1>O que se espera na sua região</h1><p class="lead">Toque numa região do mapa. Os dados são tendências regionais e não representam previsão municipal nem alerta em tempo real.</p></div></section><section class="secao"><div class="container" data-mapa-regional><div class="mapa-layout"><div>${svgMapa(dadosRegioes.regions)}<div class="grade-regioes" aria-label="Selecionar região">${dadosRegioes.regions.map(r=>`<button class="regiao-btn" type="button" data-regiao="${r.id}" aria-pressed="false">${r.name}</button>`).join("")}</div></div><div id="painel-regional" class="painel-dados" aria-live="polite"></div></div><dl class="fonte-info" aria-label="Fonte da informação"><div><dt>Fonte</dt><dd>${esc(dadosRegioes.metadata.forecast_source)}</dd></div><div><dt>Data de corte</dt><dd>${dadosRegioes.metadata.data_corte}</dd></div><div><dt>Período</dt><dd>${dadosRegioes.metadata.forecast_period}</dd></div><div><dt>Atenção</dt><dd>${esc(dadosRegioes.metadata.forecast_note)}</dd></div></dl></div></section><script type="application/json" id="dados-regioes">${JSON.stringify(dadosRegioes).replace(/</g,"\\u003c")}</script>`;}
function paginaQuiz(){return `<section class="heroi heroi--compacto fundo-escuro"><div class="container"><span class="rotulo">Quiz de prevenção</span><h1>O que você faria?</h1><p class="lead">${esc(dadosQuiz.metadata.instructions)}</p></div></section><section class="secao"><div class="container" data-quiz><p id="quiz-status" aria-live="polite"></p><div id="quiz-area" class="painel-dados"></div></div></section><script type="application/json" id="dados-quiz">${JSON.stringify(dadosQuiz).replace(/</g,"\\u003c")}</script>`;}
function paginaEmergencial(){const cats=categorias.map(c=>`<a class="categoria" href="/emergencial/${c.slug}/"><span class="cartao__icone">${ICONES[c.icone]}</span><b>${c.titulo}</b><span>${c.resumo}</span></a>`).join("");return `<section class="heroi-eme"><div class="container heroi-eme__grade"><div><span class="rotulo">Área emergencial</span><h1 class="tarja">Saiba como agir.</h1><p class="lead">Escolha o tipo de evento. Em cada um você vê os sinais de perigo e o que fazer antes, durante e depois.</p><div class="heroi__acoes"><a class="botao botao--claro botao--grande" href="tel:199">Ligar para 199</a><a class="botao botao--contorno botao--grande" style="color:#fff" href="/guia/">Montar a mochila</a></div></div><img src="/assets/img/ilustracoes/emergencial/mochila.svg" alt="" width="300" height="320"></div></section><section class="momentos" aria-label="Três momentos"><div class="momento momento--antes">${ICONES.relogio}<div><h3>Antes</h3><p>Conheça os riscos do seu bairro, monte a mochila e anote os telefones.</p></div></div><div class="momento momento--durante">${ICONES.raio}<div><h3>Durante</h3><p>Siga os alertas oficiais, vá para um lugar seguro e ligue 199 ou 193 se houver perigo.</p></div></div><div class="momento momento--depois">${ICONES.guia}<div><h3>Depois</h3><p>Só volte quando a Defesa Civil liberar. Fique longe de áreas alagadas e de fios caídos.</p></div></div></section><section class="secao" aria-labelledby="cats"><div class="container"><h2 id="cats">Escolha a situação</h2><div class="categorias">${cats}</div></div></section><section class="secao"><div class="container conteudo-artigo"><h2>Orientações completas</h2>${mdHtml(emergencialMd)}</div></section>`;}
function paginaFAQ(){const items=[["O que é o ENOS?","É a interação entre oceano e atmosfera no Pacífico tropical, com fases El Niño, La Niña e neutralidade."],["El Niño causa diretamente enchentes ou secas?","Não. Ele altera probabilidades e padrões climáticos; não causa automaticamente um desastre específico. Os impactos dependem de fatores regionais e locais."],["A previsão regional vale para meu município?","Não. As informações do mapa são médias e tendências regionais/trimestrais, não previsões municipais nem alertas locais."],["O site emite alertas?","Não. O site é educativo e não emite alertas próprios. Acompanhe a Defesa Civil e os canais oficiais."],["Onde encontro rotas de fuga e abrigos?","Consulte a prefeitura e a Defesa Civil municipal. O site não inventa nem mantém uma lista nacional de abrigos."],["Como recebo alertas oficiais por SMS?","Envie seu CEP para 40199. Também acompanhe os canais oficiais estaduais e municipais."]];return `<section class="heroi heroi--compacto fundo-escuro"><div class="container"><span class="rotulo">Dúvidas frequentes</span><h1>Perguntas e respostas</h1></div></section><section class="secao"><div class="container">${items.map(([q,a])=>`<details class="cartao"><summary><strong>${q}</strong></summary><p>${a}</p></details>`).join("")}</div></section>`;}
function paginaGuia(){const checklist=[["Documentos e comunicação","Documentos pessoais ou cópias protegidas em embalagem impermeável.","Contatos importantes anotados em papel.","Celular e carregador portátil/power bank.","Rádio portátil e pilhas, se disponível.","Dinheiro em espécie, quando possível."],["Água, alimentação e saúde","Água potável.","Alimentos não perecíveis e de fácil transporte.","Medicamentos de uso contínuo e prescrições necessárias.","Kit básico de primeiros socorros.","Álcool em gel e itens de higiene.","Óculos ou itens pessoais indispensáveis."],["Vestuário e proteção","Mudas de roupa e calçados adequados.","Cobertor leve.","Lanterna e pilhas extras.","Apito.","Protetor solar e repelente, conforme necessidade.","Sacolas plásticas/embalagens impermeáveis."],["Necessidades específicas","Itens de bebê/criança, se necessário.","Itens de apoio a pessoas com deficiência ou mobilidade reduzida.","Alimentos, água e itens essenciais para animais de estimação, se aplicável."]];return `<section class="heroi heroi--compacto fundo-escuro"><div class="container"><span class="rotulo">Preparação familiar</span><h1>Guia de prevenção e mochila de emergência</h1><p class="lead">Conteúdo educativo para consulta offline. Adapte a mochila às necessidades da família.</p><a class="botao botao--claro" href="/guia/guia-de-prevencao.pdf" download>Baixar guia PDF</a></div></section><section class="secao"><div class="container conteudo-artigo">${mdHtml(guiaMd)}<h2>Checklist da mochila</h2><p>Suas marcações ficam salvas neste aparelho. Não pedimos cadastro.</p><div data-checklist><div class="checklist-topo"><p data-progresso aria-live="polite"></p><div class="barra" aria-hidden="true"><i data-barra></i></div><button class="botao botao--contorno" type="button" data-limpar>Limpar marcações</button></div>${checklist.map(([h,...items])=>`<h3>${h}</h3><ul class="lista-check">${items.map(x=>`<li><label><input type="checkbox"> <span>${x}</span></label></li>`).join("")}</ul>`).join("")}</div><h2>Plano comunitário: etapas para construir localmente</h2><ol><li>Identificar, com participação dos moradores, os riscos existentes no território.</li><li>Mapear recursos, serviços e grupos que podem precisar de apoio, sem expor dados pessoais publicamente.</li><li>Consultar a prefeitura e a Defesa Civil sobre rotas, pontos seguros e abrigos oficiais.</li><li>Definir responsabilidades e formas de comunicação em encontros comunitários.</li><li>Registrar o plano, divulgar aos participantes e revisar periodicamente.</li></ol><p class="nota">O site apresenta uma estrutura educativa. Nomes, papéis, gatilhos, rotas e abrigos devem ser definidos pela própria comunidade com os órgãos locais; não são preenchidos aqui.</p></div></section>`;}

// ---------- Build ----------
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
if (existsSync(join(raiz, "public"))) cpSync(join(raiz, "public"), dist, { recursive: true });

// 1) páginas escritas à mão em src/pages
function listar(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? listar(p) : [p];
  });
}
const manuais = new Set();
for (const arq of listar(join(src, "pages"))) {
  if (!arq.endsWith(".html")) continue;
  let texto = readFileSync(arq, "utf8");
  const m = texto.match(/^<!--(\{[\s\S]*?\})-->\s*/);
  if (!m) throw new Error(`Falta o bloco de informações no topo de ${arq}`);
  const meta = JSON.parse(m[1]);
  texto = texto.slice(m[0].length);
  let rel = relative(join(src, "pages"), arq).split(sep).join("/").replace(/\.html$/, "");
  rel = rel === "index" ? "" : rel.replace(/\/index$/, "");
  if (rel === "404") {
    meta.semIndice = true;
    const html = preencher(layout, {
      tema: "marca", corTema: CORES_TEMA.marca,
      titulo: `${meta.titulo} | ${site.nome}`, descricao: meta.descricao,
      urlCompleta: site.url + "/", siteUrl: site.url, siteNome: site.nome,
      siteSlogan: site.slogan, siteAtualizacao: site.ultimaAtualizacao,
      navItens: menu("/404"), conteudo: texto
    }).replace("</title>", "</title>\n  <meta name=\"robots\" content=\"noindex\">");
    writeFileSync(join(dist, "404.html"), html);
    continue;
  }
  manuais.add(rel);
  // Cartões de categoria são inseridos onde a página tiver o marcador
  if (texto.includes("<!--CATEGORIAS-->")) {
    const cartoes = categorias
      .map(
        (c) => `<a class="cartao" href="/emergencial/${c.slug}/">
        <span class="cartao__icone">${ICONES[c.icone]}</span>
        <h3>${c.titulo}</h3><p>${c.resumo}</p>
        <span class="cartao__seta">Ver orientações →</span></a>`
      )
      .join("\n      ");
    texto = texto.replace("<!--CATEGORIAS-->", cartoes);
  }
  // {{icone:nome}} vira o desenho do ícone
  texto = texto.replace(/\{\{icone:(\w+)\}\}/g, (_, n) => ICONES[n] || "");
  gravar(rel, meta, texto);
}


// 2) páginas funcionais geradas a partir dos dados editoriais
for (const [path, meta, html] of [
  ["educativo",{titulo:"Área educativa",tema:"educativo",descricao:"Conteúdo educativo sobre ENOS, El Niño e La Niña."},paginaEducativa()],
  ["mapa",{titulo:"Mapa regional",tema:"educativo",descricao:"Tendências regionais do El Niño no Brasil."},paginaMapa()],
  ["quiz",{titulo:"Quiz de prevenção",tema:"educativo",descricao:"Teste seus conhecimentos de prevenção."},paginaQuiz()],
  ["emergencial",{titulo:"Central de prevenção",tema:"emergencial",descricao:"Orientações antes, durante e depois de eventos extremos."},paginaEmergencial()],
  ["faq",{titulo:"Perguntas frequentes",tema:"educativo",descricao:"Respostas sobre clima e prevenção."},paginaFAQ()],
  ["guia",{titulo:"Guia de prevenção",tema:"emergencial",descricao:"Guia offline e checklist de emergência."},paginaGuia()]
]) { gravar(path,meta,html); manuais.add(path); }

// 3) páginas "em breve"
for (const p of emBreve) {
  if (manuais.has(p.caminho)) continue;
  gravar(p.caminho, { titulo: p.titulo, tema: p.tema, descricao: p.descricao }, paginaEmBreve(p));
}

// 3) uma página por categoria de desastre
for (const c of categorias) {
  gravar(`emergencial/${c.slug}`, { titulo: c.titulo, tema: "emergencial", descricao: `${c.resumo} Saiba como identificar sinais de perigo e como agir antes, durante e depois.` }, paginaCategoria(c));
}

// 4) sitemap e robots
const lista = [...new Set(paginasGeradas)].sort();
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lista
    .map((u) => `  <url><loc>${site.url}${u}</loc></url>`)
    .join("\n")}\n</urlset>\n`
);
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

// 5) copia o resultado para a pasta do site, apagando antes o que foi gerado na vez anterior
const registro = join(raiz, ".gerados.json");
if (existsSync(registro)) {
  for (const nome of JSON.parse(readFileSync(registro, "utf8"))) rmSync(join(siteRaiz, nome), { recursive: true, force: true });
}
const nomes = readdirSync(dist);
for (const nome of nomes) cpSync(join(dist, nome), join(siteRaiz, nome), { recursive: true });
writeFileSync(registro, JSON.stringify(nomes));
rmSync(dist, { recursive: true, force: true });
console.log(`✔ ${lista.length} páginas geradas na pasta do site`);
