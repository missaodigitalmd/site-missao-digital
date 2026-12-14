// ui/motion.js: barras e KPIs que se rearranjam no filtro, entrada dos cards ao rolar. Script clássico, depois de app.js.
// Tudo dentro de um bloco próprio: os scripts clássicos dividem o mesmo escopo global (ficha.js já declara reduz e campo).
(() => {
  const seco = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MOLA = "cubic-bezier(.2,.8,.2,1)";
  const expo = t => t >= 1 ? 1 : 1 - 2 ** (-10 * t);

  // número de um texto em pt-BR ("1.234", "12,5 min", "3 preg."): valor e casas decimais
  const NUM = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/;
  const lerNum = s => { const m = NUM.exec(s || ""); if (!m) return null; const [i, d = ""] = m[0].split(","); return {v: +(i.replace(/\./g, "") + "." + (d || 0)), casas: d.length}; };

  // conta o número dentro do texto de el, de "de" até o valor final, sem mudar o resto do texto
  function conta(el, de, ms){
    const fim = el.textContent, n = lerNum(fim); if (!n || de == null || de === n.v) return;
    const fmtN = v => v.toLocaleString("pt-BR", {minimumFractionDigits: n.casas, maximumFractionDigits: n.casas});
    const t0 = performance.now(), id = el._conta = {};
    const passo = agora => {
      if (el._conta !== id) return;
      const p = Math.max(0, Math.min(1, (agora - t0) / ms)); // o carimbo do rAF pode vir antes de t0
      el.textContent = p < 1 ? fim.replace(NUM, fmtN(de + (n.v - de) * expo(p))) : fim;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  const chave = el => (el.closest("[id]")?.id || "") + "|";
  const cardDe = el => el.closest(".card");
  const visto = el => { const c = cardDe(el); return !c || c.dataset.visto === "1"; };

  // fotografia do estado depois de cada render, para a próxima animar a partir dela
  let antes = null;
  function foto(){
    const f = {barras: new Map(), splits: new Map(), heat: new Map(), kpis: [...document.querySelectorAll("#kpis .kpi b")].map(b => lerNum(b.textContent)?.v)};
    for (const r of document.querySelectorAll("main .hb .row[data-key]")) {
      const i = r.querySelector(".t i"); if (!i) continue;
      f.barras.set(chave(r) + r.dataset.key, {w: parseFloat(i.style.getPropertyValue("--w")), v: lerNum(r.querySelector(".v")?.textContent)?.v});
    }
    document.querySelectorAll("main .split").forEach((s, k) => [...s.children].forEach((d, j) => f.splits.set(chave(s) + k + "|" + j, getComputedStyle(d).flexGrow)));
    for (const td of document.querySelectorAll("main .heat td[data-i]")) f.heat.set(chave(td) + td.dataset.i + "|" + td.dataset.j, getComputedStyle(td).backgroundColor);
    return f;
  }

  // barras de um container crescem de 0 (entrada) ou da largura antiga (filtro)
  function animaBarras(raiz, A, delay = 0){
    for (const r of raiz.querySelectorAll(".hb .row[data-key]")) {
      const i = r.querySelector(".t i"); if (!i) continue;
      const novo = parseFloat(i.style.getPropertyValue("--w")), velho = A?.barras.get(chave(r) + r.dataset.key);
      const w0 = velho ? velho.w : 0;
      if (w0 !== novo) i.animate([{width: w0 + "%"}, {width: novo + "%"}], {duration: 420, delay, easing: MOLA, fill: "backwards"});
      const v = r.querySelector(".v"); if (v) conta(v, velho ? velho.v : 0, 420);
    }
  }

  UI.depois.push(() => {
    if (seco()) { antes = null; return; }
    const A = antes;
    if (A) {
      // KPIs: do valor antigo ao novo
      document.querySelectorAll("#kpis .kpi b").forEach((b, k) => conta(b, A.kpis[k] ?? 0, 600));
      // barras só nos cards que já entraram (os outros crescem de 0 quando aparecerem)
      for (const hb of document.querySelectorAll("main .hb")) if (visto(hb)) animaBarras(hb.parentElement, A);
      document.querySelectorAll("main .split").forEach((s, k) => { if (!visto(s)) return; [...s.children].forEach((d, j) => {
        const g0 = A.splits.get(chave(s) + k + "|" + j), g1 = getComputedStyle(d).flexGrow;
        if (g0 != null && g0 !== g1) d.animate([{flexGrow: g0}, {flexGrow: g1}], {duration: 300, easing: MOLA});
      }); });
      for (const td of document.querySelectorAll("main .heat td[data-i]")) {
        if (!visto(td)) continue;
        const c0 = A.heat.get(chave(td) + td.dataset.i + "|" + td.dataset.j), c1 = getComputedStyle(td).backgroundColor;
        if (c0 && c0 !== c1) td.animate([{backgroundColor: c0}, {backgroundColor: c1}], {duration: 300, easing: "ease"});
      }
      // linha do tempo: o eixo se refaz, os pontos entram com fade
      if (visto($("#gLinha"))) for (const c of document.querySelectorAll("#gLinha circle[data-id]")) c.animate([{opacity: 0}, {opacity: 1}], {duration: 300, easing: "ease-out"});
    } else document.querySelectorAll("#kpis .kpi b").forEach(b => conta(b, 0, 600));
    antes = foto();
  });

  // entrada ao rolar: cada card uma vez, com as barras crescendo de 0
  if (seco() || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(ents => {
    const porPai = new Map();
    for (const e of ents) {
      if (!e.isIntersecting) continue;
      const c = e.target; io.unobserve(c);
      const k = porPai.get(c.parentElement) || 0; porPai.set(c.parentElement, k + 1);
      c.dataset.visto = "1";
      c.animate([{opacity: 0, transform: "translateY(12px)"}, {opacity: 1, transform: "none"}], {duration: 500, delay: k * 60, easing: MOLA, fill: "backwards"});
      c.classList.remove("entra");
      animaBarras(c, null, k * 60);
    }
  }, {rootMargin: "0px 0px -8% 0px"});
  for (const c of document.querySelectorAll("main .card")) { c.classList.add("entra"); io.observe(c); }
})();
