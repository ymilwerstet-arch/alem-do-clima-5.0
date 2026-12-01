
(() => {
  const mapa = document.querySelector('[data-mapa-regional]');
  if (mapa) {
    const dados = JSON.parse(document.getElementById('dados-regioes').textContent);
    const botoes = [...mapa.querySelectorAll('[data-regiao]')];
    let interagiu = false;
    const painel = document.getElementById('painel-regional');
    function selecionar(id) {
      const r = dados.regions.find(x => x.id === id); if (!r) return;
      botoes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.regiao === id)));
      painel.style.borderTop = `6px solid var(--reg-${r.id})`;
      painel.innerHTML = `<h2>Região ${r.name}</h2><p><strong>Estados:</strong> ${r.states.join(', ')}</p>
      <h3>Previsão regional · ${r.current_forecast.period}</h3>
      <p>${r.current_forecast.precipitation}</p><p>${r.current_forecast.temperature}</p>
      <p class="nota">${r.current_forecast.confidence_language}</p>
      <h3>Padrões históricos</h3><ul>${r.historical_patterns.map(x=>`<li>${x}</li>`).join('')}</ul>
      <h3>Possíveis impactos</h3><ul>${r.possible_impacts.map(x=>`<li>${x}</li>`).join('')}</ul>
      <h3>Orientações preventivas</h3><ul>${r.prevention.map(x=>`<li>${x}</li>`).join('')}</ul>`;
    }
    botoes.forEach(b => {
      b.addEventListener('click', () => { interagiu = true; selecionar(b.dataset.regiao); if (b.tagName.toLowerCase() === 'path' && window.matchMedia('(max-width: 959px)').matches) painel.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
      if (b.tagName.toLowerCase() === 'path') b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.dispatchEvent(new Event('click')); } });
    });
    selecionar('norte');
  }
  const quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    const data = JSON.parse(document.getElementById('dados-quiz').textContent);
    let idx=0, score=0, answered=false;
    const area=quiz.querySelector('#quiz-area'), status=quiz.querySelector('#quiz-status');
    function render() {
      answered=false;
      if(idx>=data.questions.length) {
        area.innerHTML=`<div class="resultado"><p class="rotulo">Quiz concluído</p><h2>Você acertou ${score} de ${data.questions.length} questões</h2><p>${Math.round(score/data.questions.length*100)}% de acertos</p><button class="botao botao--primario" id="quiz-restart">Refazer quiz</button></div>`;
        area.querySelector('#quiz-restart').addEventListener('click',()=>{idx=0;score=0;render()}); status.textContent='Resultado final'; return;
      }
      const q=data.questions[idx]; status.innerHTML=`Questão ${idx+1} de ${data.questions.length} · ${score} ponto(s)<span class="barra" aria-hidden="true"><i style="width:${Math.round(idx/data.questions.length*100)}%"></i></span>`;
      area.innerHTML=`<p class="rotulo">${q.category.replaceAll('_',' ')}</p><p class="cenario">${q.scenario}</p><h2>${q.question}</h2><div class="quiz-opcoes">${q.options.map(o=>`<button class="quiz-opcao" data-opcao="${o.id}"><strong>${o.id}.</strong> ${o.text}</button>`).join('')}</div><div id="quiz-feedback" aria-live="polite"></div><button class="botao botao--primario" id="quiz-next" disabled>${idx===data.questions.length-1?'Ver resultado':'Próxima pergunta'}</button>`;
      area.querySelectorAll('[data-opcao]').forEach(b=>b.addEventListener('click',()=>{
        if(answered)return; answered=true;
        const opt=q.options.find(o=>o.id===b.dataset.opcao); if(opt.is_correct)score++;
        area.querySelectorAll('[data-opcao]').forEach(x=>{x.disabled=true;const a=q.options.find(o=>o.id===x.dataset.opcao);if(a.is_correct)x.classList.add('correta');else if(x===b)x.classList.add('incorreta')});
        area.querySelector('#quiz-feedback').innerHTML=`<p><strong>${opt.is_correct?'Resposta correta.':'Não é a melhor opção.'}</strong> ${opt.feedback}</p><p>${q.explanation}</p>`;
        area.querySelector('#quiz-next').disabled=false;
      }));
      area.querySelector('#quiz-next').addEventListener('click',()=>{idx++;render()});
    }
    render();
  }
  document.querySelectorAll('[data-checklist]').forEach(el=>{
    const boxes=[...el.querySelectorAll('input[type=checkbox]')], out=el.querySelector('[data-progresso]'), barra=el.querySelector('[data-barra]'), limpar=el.querySelector('[data-limpar]');
    const CH='alem-do-clima:checklist:v1';
    let salvo=[]; try{salvo=JSON.parse(localStorage.getItem(CH)||'[]')}catch(e){}
    boxes.forEach((b,i)=>{b.checked=salvo.includes(i)});
    function update(){const n=boxes.filter(b=>b.checked).length;out.textContent=`${n} de ${boxes.length} itens marcados`;if(barra)barra.style.width=Math.round(n/boxes.length*100)+'%';
      try{localStorage.setItem(CH,JSON.stringify(boxes.map((b,i)=>b.checked?i:-1).filter(i=>i>=0)))}catch(e){}}
    boxes.forEach(b=>b.addEventListener('change',update));
    if(limpar)limpar.addEventListener('click',()=>{boxes.forEach(b=>b.checked=false);update()});
    update();
  });
})();
