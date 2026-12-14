// ui/nav.js: ato atual, fio de progresso, barra que encolhe, atalhos de teclado e teclado nos gráficos. Script clássico, depois de app.js.
(() => {
  const seco = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const barra = $(".barra"), trilho = $(".capa-trilho"), atoEl = $("#atoAtual"), prog = $("#progresso");
  const atos = [...document.querySelectorAll("section.ato")];
  const nomeAto = s => s.querySelector(":scope > .kicker")?.textContent.trim() || "";
  const numerados = atos.filter(s => /^\d/.test(nomeAto(s))); // os atos 1 a 7
  const links = [...document.querySelectorAll("nav.atalhos a")];

  // ---------- scrollspy, progresso e barra encolhida ----------
  let atual = -1, pedido = 0;
  const altBarra = () => document.documentElement.style.setProperty("--barra-h", barra.offsetHeight + "px");
  function mede(){
    pedido = 0;
    const doc = document.documentElement, max = doc.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    barra.classList.toggle("encolhida", trilho.getBoundingClientRect().bottom <= 0);
    // ato visível: o último cujo topo passou da linha a um terço da tela
    const linha = barra.offsetHeight + innerHeight / 3;
    let k = -1; atos.forEach((s, i) => { if (s.getBoundingClientRect().top <= linha) k = i; });
    if (k === atual) return;
    atual = k;
    const s = atos[k], nome = s ? nomeAto(s) : "";
    if (atoEl.textContent !== nome) {
      atoEl.textContent = nome;
      if (!seco() && nome) atoEl.animate([{opacity: 0, transform: "translateY(3px)"}, {opacity: 1, transform: "none"}], {duration: 220, easing: "ease-out"});
    }
    for (const a of links) {
      if (!s || a.getAttribute("href") !== "#" + s.id) { a.removeAttribute("aria-current"); continue; }
      a.setAttribute("aria-current", "location");
      // em tela estreita o índice rola de lado: traz o link marcado para o meio, sem mexer na rolagem da página
      const nav = a.parentElement, nr = nav.getBoundingClientRect(), ar = a.getBoundingClientRect();
      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({left: nav.scrollLeft + ar.left - nr.left - (nr.width - ar.width) / 2, behavior: seco() ? "auto" : "smooth"});
    }
  }
  const agenda = () => { pedido ||= requestAnimationFrame(mede); };
  addEventListener("scroll", agenda, {passive: true});
  addEventListener("resize", () => { altBarra(); agenda(); });
  barra.addEventListener("transitionend", altBarra); // a barra encolhida muda a altura que o scroll-margin usa
  UI.depois.push(() => { altBarra(); agenda(); });

  // ---------- atalhos de teclado ----------
  const ajuda = document.createElement("dialog");
  ajuda.id = "ajudaAtalhos"; ajuda.setAttribute("aria-labelledby", "ajudaTit");
  const k = s => `<kbd>${s}</kbd>`;
  ajuda.innerHTML = `<h2 id="ajudaTit">Atalhos de teclado</h2><dl>
    <dt>${k("1")} a ${k("7")}</dt><dd>Ir ao ato</dd>
    <dt>${k("j")} ${k("k")}</dt><dd>Próxima seção e anterior</dd>
    <dt>${k("s")}</dt><dd>Pregação surpresa</dd>
    <dt>${k("r")}</dt><dd>Abrir o recorte</dd>
    <dt>${k("/")} ou ${k("Ctrl")}+${k("K")}</dt><dd>Buscar nas transcrições</dd>
    <dt>${k("←")} ${k("→")}</dt><dd>Na ficha, pregação anterior e próxima</dd>
    <dt>${k("Esc")}</dt><dd>Fechar a ficha ou este quadro</dd>
    <dt>${k("Tab")} e setas</dt><dd>Percorrer os pontos de um gráfico; ${k("Enter")} abre</dd>
    <dt>${k("?")}</dt><dd>Esta lista</dd></dl>
    <form method="dialog"><button type="submit" class="prim">Fechar</button></form>`;
  document.body.append(ajuda);
  ajuda.addEventListener("click", e => { if (e.target === ajuda) ajuda.close(); });

  const vai = s => { if (!s) return; s.scrollIntoView({behavior: seco() ? "auto" : "smooth", block: "start"}); };
  const emCampo = el => el?.matches?.("input,select,textarea,[contenteditable],[contenteditable] *");
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented) return;
    if (emCampo(e.target) || document.querySelector("dialog[open]")) return;
    const t = e.key;
    if (/^[1-7]$/.test(t)) vai(numerados[+t - 1]);
    else if (t === "j" || t === "k") { mede(); vai(atos[Math.max(0, Math.min(atos.length - 1, atual + (t === "j" ? 1 : -1)))]); }
    else if (t === "s") $("#surpresa").click();
    else if (t === "r") { if ($("#recorte").hidden) $("#btnRecorte").click(); $("#fAno0").focus(); }
    else if (t === "?") ajuda.showModal();
    else return;
    e.preventDefault();
  });

  // ---------- teclado nos gráficos: uma parada de tab, setas, Enter ----------
  // [container, itens, grade 2D?]. Nas barras o foco vai no rótulo: .row é display:contents e não recebe foco.
  const GRAF = [
    [".hb", ".row > .l"],
    [".estante", ".lomb"],
    [".fitas", ".fita"],
    ["#gLinha svg", "circle[data-id]"],
    [".heat", "td[data-i]", true],
  ];
  const tip = $("#tip");
  const textoTip = el => {
    if (!el.matches(".l")) return el.dataset.tip || "";
    const r = el.parentElement;
    return `${r.dataset.key}: ${r.querySelector(".v")?.textContent || ""}${r.dataset.tip ? " (" + r.dataset.tip + ")" : ""}`;
  };
  function mostraTip(el){
    const s = textoTip(el); if (!s) return;
    tip.textContent = s; tip.style.opacity = 1;
    const r = el.getBoundingClientRect(), x = Math.max(8, Math.min(r.left, innerWidth - tip.offsetWidth - 8));
    tip.style.left = x + "px"; tip.style.top = (r.bottom + 8 + tip.offsetHeight > innerHeight ? r.top - tip.offsetHeight - 8 : r.bottom + 8) + "px";
  }
  const clica = el => el.dispatchEvent(new MouseEvent("click", {bubbles: true, cancelable: true, view: window}));

  function liga(){
    for (const [sel, it, grade] of GRAF) for (const c of document.querySelectorAll("main " + sel)) {
      const itens = [...c.querySelectorAll(it)]; if (!itens.length) continue;
      itens.forEach((el, i) => el.setAttribute("tabindex", i === 0 ? "0" : "-1")); // a camada 2D atrás do 3D continua no tab e aparece ao receber foco (.vh:focus-within)
      if (c._teclado) continue;
      c._teclado = true;
      c.addEventListener("focusin", e => { if (e.target.matches(it)) mostraTip(e.target); });
      c.addEventListener("focusout", () => { tip.style.opacity = 0; });
      c.addEventListener("keydown", e => {
        const el = e.target; if (!el.matches?.(it)) return;
        const lista = [...c.querySelectorAll(it)], i = lista.indexOf(el);
        let n = null;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); clica(el); return; }
        if (grade && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
          // mesma coluna, na linha de cima ou de baixo que tenha casa nela
          const d = e.key === "ArrowDown" ? 1 : -1, j = el.dataset.j;
          for (let r = +el.dataset.i + d; !n && c.querySelector(`td[data-i="${r}"]`); r += d) n = c.querySelector(`td[data-i="${r}"][data-j="${j}"]`);
        }
        else if (e.key === "ArrowRight" || e.key === "ArrowDown") n = lista[i + 1];
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = lista[i - 1];
        else if (e.key === "Home") n = lista[0];
        else if (e.key === "End") n = lista[lista.length - 1];
        else return;
        e.preventDefault();
        if (!n) return;
        el.setAttribute("tabindex", "-1"); n.setAttribute("tabindex", "0"); n.focus();
      });
    }
  }
  UI.depois.push(liga);
  addEventListener("load", liga);
})();
