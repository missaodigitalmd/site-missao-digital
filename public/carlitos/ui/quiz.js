// ui/quiz.js: o jogo "De que ano é esta frase?" em rodadas de 5. Script clássico, depois de app.js e ui/ficha.js.
// Troca a interface que app.js montou (o card .quiz é refeito, os listeners antigos somem com os nós) e reaproveita Q.pool.
(() => {
  const card = document.querySelector("#jogo .quiz");
  if (!card || typeof Q === "undefined" || !Q.pool.length) return;
  const N = 5, anoDe = p => +p.data.slice(0, 4);
  const anos = P.map(anoDe), A0 = Math.min(...anos), A1 = Math.max(...anos), NA = A1 - A0 + 1;
  const MEIO = Math.round((A0 + A1) / 2);
  const seco = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const x = a => (100 * (a - A0 + .5) / NA); // centro do botão do ano, em %
  const fmt = v => v.toLocaleString("pt-BR", {maximumFractionDigits: 1});
  const cap = t => (t = t.trim(), t[0].toUpperCase() + t.slice(1));
  const anosTxt = d => d === 1 ? "um ano" : `${d} anos`;

  const sub = document.querySelector("#jogo .sub");
  if (sub) sub.textContent = "Uma frase central de algum sermão. Escolha o ano em que você acha que ele disse e confira. Cada rodada tem cinco frases.";

  card.innerHTML = `
    <div class="qz-topo"><span class="qz-conta" id="qzConta"></span><span class="qz-placar" id="qzPlacar"></span></div>
    <div class="qz-jogo" id="qzJogo">
      <blockquote class="qz-frase" id="qzFrase"></blockquote>
      <div class="qz-trilho"><div class="qz-regua" id="qzRegua">
        <svg class="qz-arco" aria-hidden="true"><path id="qzArco" pathLength="1"/></svg>
        <div class="qz-anos" role="group" aria-label="Escolha o ano">${Array.from({length: NA}, (_, i) => `<button type="button" data-a="${A0 + i}" aria-pressed="false">${A0 + i}</button>`).join("")}</div>
        <span class="qz-alvo" id="qzAlvo" aria-hidden="true"></span>
      </div></div>
      <label class="qz-rlab"><span>Ou use as setas:</span><input type="range" id="qzAno" min="${A0}" max="${A1}" step="1" aria-label="Ano do palpite"></label>
      <div class="qz-acoes"><button type="button" class="prim" id="qzOk">Conferir</button><button type="button" class="prim" id="qzProx" hidden>Próxima frase</button><button type="button" id="qzOuvir" hidden>Ouvir a frase ▶</button></div>
      <div class="qz-res" id="qzRes" role="status" aria-live="polite"></div>
      <div class="qz-player" id="qzPlayer"></div>
    </div>
    <div class="qz-fim" id="qzFim" hidden></div>`;

  const $q = s => card.querySelector(s);
  const btns = [...card.querySelectorAll(".qz-anos button")], rng = $q("#qzAno"), alvo = $q("#qzAlvo"), arco = $q("#qzArco");
  const R = {frases: [], palp: [], i: 0, pal: MEIO, feito: false, mini: null};

  // no celular a régua rola de lado: traz o ano para o meio da faixa visível
  function mostra(a){ const tr = $q(".qz-trilho"), b = btns[a - A0]; tr.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - tr.clientWidth / 2; }
  function escolhe(a){
    if (R.feito) return;
    R.pal = a; rng.value = a; mostra(a);
    btns.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.a === a)));
  }
  function paraMini(){ R.mini?.parar(); R.mini = null; $q("#qzPlayer").innerHTML = ""; }
  function placar(){
    const n = R.palp.length, erro = R.palp.reduce((s, a, k) => s + Math.abs(a - anoDe(R.frases[k])), 0);
    $q("#qzConta").textContent = `Frase ${Math.min(R.i + 1, N)} de ${N}`;
    $q("#qzPlacar").textContent = n ? `Erro médio: ${fmt(erro / n)} ${erro / n === 1 ? "ano" : "anos"}` : "Erro médio: ainda nenhum palpite";
  }
  function frase(){
    paraMini();
    const p = R.frases[R.i];
    R.feito = false; card.classList.remove("qz-conferido");
    $q("#qzFrase").textContent = cap(p.frase.texto);
    $q("#qzRes").innerHTML = "";
    $q("#qzOk").hidden = false; $q("#qzProx").hidden = true; $q("#qzOuvir").hidden = true;
    rng.disabled = false; btns.forEach(b => { b.classList.remove("certo"); b.removeAttribute("aria-disabled"); });
    alvo.classList.remove("on"); alvo.style.transition = "none"; arco.style.transition = "none";
    arco.setAttribute("d", ""); arco.style.strokeDashoffset = 1;
    escolhe(MEIO); placar();
  }
  function nova(){
    // sorteio sem repetição dentro da rodada (Fisher-Yates parcial sobre Q.pool)
    const pool = [...Q.pool];
    for (let k = 0; k < Math.min(N, pool.length); k++) { const j = k + Math.floor(Math.random() * (pool.length - k)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
    Object.assign(R, {frases: pool.slice(0, N), palp: [], i: 0});
    $q("#qzJogo").hidden = false; $q("#qzFim").hidden = true;
    frase();
  }
  function confere(){
    if (R.feito) return;
    R.feito = true; card.classList.add("qz-conferido");
    const p = R.frases[R.i], certo = anoDe(p), d = Math.abs(R.pal - certo);
    R.palp.push(R.pal);
    rng.disabled = true; btns.forEach(b => b.setAttribute("aria-disabled", "true"));
    btns[certo - A0].classList.add("certo"); mostra(Math.round((R.pal + certo) / 2));
    // marcador: nasce no palpite e desliza até o ano certo
    alvo.style.transition = "none"; alvo.style.left = x(R.pal) + "%"; alvo.classList.add("on");
    void alvo.offsetWidth;
    alvo.style.transition = seco() ? "none" : ""; alvo.style.left = x(certo) + "%";
    // arco do palpite ao ano certo, desenhado pelo stroke-dashoffset
    if (d) {
      // em pixels: pathLength com viewBox esticado e non-scaling-stroke quebra o tracejado no Chrome
      const w = $q("#qzRegua").offsetWidth, a = x(R.pal) * w / 100, b = x(certo) * w / 100;
      arco.parentNode.setAttribute("viewBox", `0 0 ${w} 46`);
      arco.setAttribute("d", `M${a} 40 Q${(a + b) / 2} -28 ${b} 40`);
      arco.style.transition = "none"; arco.style.strokeDashoffset = 1; void arco.getBoundingClientRect();
      arco.style.transition = seco() ? "none" : ""; arco.style.strokeDashoffset = 0;
    }
    const msg = d === 0 ? "Na mosca!" : d === 1 ? "Quase: errou por um ano." : `Errou por ${d} anos.`;
    $q("#qzRes").innerHTML = `<p class="qz-msg${d === 0 ? " mosca" : ""}">${msg}</p><p>Foi em ${certo}, na pregação <button type="button" class="qz-lk" data-id="${p.id}">${esc(p.titulo)}</button>.${d ? ` Seu palpite foi ${R.pal}.` : ""}</p>`;
    $q("#qzOk").hidden = true; $q("#qzOuvir").hidden = false;
    const prox = $q("#qzProx"); prox.hidden = false; prox.textContent = R.i + 1 < N ? "Próxima frase" : "Ver o resumo";
    prox.focus();
    placar();
  }
  function fim(){
    paraMini();
    const linhas = R.frases.map((p, k) => { const c = anoDe(p), d = Math.abs(R.palp[k] - c);
      return `<tr><td><span class="qz-fcit">${esc(cap(p.frase.texto))}</span><button type="button" class="qz-lk" data-id="${p.id}">${esc(p.titulo)}</button></td><td data-r="certo">${c}</td><td data-r="palpite">${R.palp[k]}</td><td data-r="erro" class="${d ? "" : "mosca"}">${d ? anosTxt(d) : "na mosca"}</td></tr>`; }).join("");
    const erro = R.palp.reduce((s, a, k) => s + Math.abs(a - anoDe(R.frases[k])), 0) / N, moscas = R.palp.filter((a, k) => a === anoDe(R.frases[k])).length;
    const f = $q("#qzFim");
    f.innerHTML = `<h3>Fim da rodada</h3><p class="qz-sint">Erro médio de <b>${fmt(erro)} ${erro === 1 ? "ano" : "anos"}</b>${moscas ? `, com ${moscas} ${moscas === 1 ? "acerto" : "acertos"} na mosca` : ""}.</p>
      <div class="qz-tab"><table><thead><tr><th>Frase</th><th>Ano certo</th><th>Seu palpite</th><th>Erro</th></tr></thead><tbody>${linhas}</tbody></table></div>
      <p><button type="button" class="prim" id="qzDeNovo">Jogar de novo</button></p>`;
    $q("#qzJogo").hidden = true; f.hidden = false;
    R.i = N; placar(); $q("#qzConta").textContent = "Rodada completa";
    f.querySelector("#qzDeNovo").focus();
  }

  card.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.a) return escolhe(+t.dataset.a);
    if (t.classList.contains("qz-lk")) return; // o clique global em [data-id] já abre a ficha
    if (t.id === "qzOk") return confere();
    if (t.id === "qzProx") { R.i++; return R.i < N ? (frase(), $q("#qzOk").focus()) : fim(); }
    if (t.id === "qzDeNovo") { nova(); return $q("#qzOk").focus(); }
    if (t.id === "qzOuvir") { const p = R.frases[R.i]; paraMini(); R.mini = UI.player.mini($q("#qzPlayer"), p.id, Math.max(0, p.frase.t_s - 1), 12); }
  });
  rng.addEventListener("input", () => escolhe(+rng.value));
  nova();
})();
