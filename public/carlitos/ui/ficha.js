// ui/ficha.js: gaveta (<dialog id="painel">), lista, ficha com player, comparação, versículo e busca. Script clássico, depois de app.js.

const reduz = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const campo = el => el?.matches?.("input,textarea,select,[contenteditable],[contenteditable] *");
const lk = p => `<span class="lk" data-id="${p.id}" tabindex="0" role="link" style="cursor:pointer;color:var(--accent)">${esc(p.titulo)}</span>`;
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches?.(".lk[data-id][tabindex]")) abreFicha(e.target.dataset.id); });
UI.depois.push(() => document.querySelectorAll("main span.lk:not([tabindex])").forEach(s => { s.tabIndex = 0; s.setAttribute("role", s.dataset.id ? "link" : "button"); }));
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches?.("main span.lk:not([data-id])")) e.target.click(); });

// estado da gaveta. n: geração da ficha, para descartar callbacks atrasados de uma ficha que já saiu
const est = {n: 0, modo: null, p: null, yt: null, pronto: false, falhou: false, raf: 0, pend: null, L: null, li: -1, sel: 0, trailer: null, ate: null, daLista: false, compA: null, engole: false};
let ultLista = null; // reabre a última lista (lista, versículo ou busca)

// quem vem junto com um versículo
function abreVerso(k, ps){
  const com_ = conta(ps.flatMap(p => [...new Set(p.versos.filter(v=>v[2]!=null).map(v=>`${v[0]} ${v[1]}.${v[2]}`))].filter(x=>x!==k))).filter(x=>x[1]>=2).slice(0,8);
  ultLista = () => abreVerso(k, ps);
  abrePainel(`<div class="kicker">${ps.length} pregações citam</div><h2>${esc(k)}</h2>` +
    (com_.length ? `<h4>Quem vem junto</h4><p class="nota">Outros versículos citados em pelo menos duas destas pregações.</p><div>${com_.map(([v,n]) => `<span class="chip" style="cursor:default">${esc(v)} · ${n}</span>`).join("")}</div>` : `<p class="nota">Nenhum outro versículo aparece com ele em mais de uma pregação.</p>`) +
    `<h4>Onde aparece</h4><ul class="lista">${ps.map(p => { const v = p.versos.find(v=>`${v[0]} ${v[1]}.${v[2]}`===k);
      return `<li>${lk(p)}<br><span class="muted">${p.data} · ${esc(baseTxt(p))}</span>${v?.[3]!=null ? ` · <a href="${yt(p.id,v[3])}" target="_blank" rel="noopener">${mmss(v[3])} ▶</a>` : ""}</li>`; }).join("")}</ul>`, "lista");
}

// ---------- painel lateral ----------
// showModal() dá foco preso, Esc nativo e devolve o foco a quem abriu
const painel = $("#painel"), gaveta = $("#gaveta"), tipEl = document.getElementById("tip");
const hashFicha = () => (/^#p=([\w-]+)$/.exec(location.hash) || [])[1];
function abrePainel(html, modo = "outro"){
  limpa(); est.modo = modo;
  for (const m of [...minis]) m.parar(); // o miniplayer do quiz não continua tocando junto com a ficha
  if (modo !== "compara") painel.classList.remove("larga");
  gaveta.innerHTML = `<button class="fechar" type="button">Fechar ✕</button>` + html;
  if (!painel.open) painel.showModal();
  if (tipEl && tipEl.parentNode !== painel) painel.append(tipEl); // o #tip do body fica atrás da camada do modal
  gaveta.scrollTop = 0; gaveta.querySelector(".fechar").focus();
}
function fecha(){ if (painel.open) painel.close(); }
painel.addEventListener("click", e => { if (e.target === painel) fecha(); }); // clique no backdrop
// fechar (botão, Esc ou backdrop) desfaz o #p=ID que a ficha empurrou
painel.addEventListener("close", () => {
  limpa(); est.modo = null; painel.classList.remove("larga");
  if (tipEl) { tipEl.style.opacity = 0; document.body.append(tipEl); }
  if (hashFicha()) history.replaceState(null, "", location.pathname + location.search); // back() é assíncrono e fechava a ficha aberta logo depois
});
// Esc durante o trailer encerra o trailer, não a gaveta
painel.addEventListener("cancel", e => { if (est.engole) { e.preventDefault(); est.engole = false; } });
addEventListener("popstate", () => {
  const id = hashFicha();
  if (id) abreFicha(id, false);
  else if (painel.open && est.modo === "ficha" && est.daLista && ultLista) ultLista(); // voltar da ficha leva à lista
  else fecha();
});
function abreLista(titulo, ps){
  ultLista = () => abreLista(titulo, ps);
  abrePainel(`<div class="kicker">${ps.length} ${ps.length===1?"pregação":"pregações"}</div><h2>${esc(titulo)}</h2><ul class="lista">${ps.map(p => `<li>${lk(p)}<br><span class="muted">${p.data} · ${esc(baseTxt(p))}</span></li>`).join("")}</ul>`, "lista");
}

// ---------- player do YouTube ----------
let pYT = null, ytPosto = false;
function carregaYT(){
  return pYT ??= new Promise((res, rej) => {
    if (window.YT?.Player) return res(window.YT);
    const antes = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { antes?.(); res(window.YT); };
    if (!ytPosto) { ytPosto = true; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => rej(new Error("iframe_api")); document.head.append(s); }
    setTimeout(() => rej(new Error("iframe_api não carregou em 8 s")), 8000);
  }).catch(e => { pYT = null; throw e; }); // a próxima ficha tenta de novo
}
const novoPlayer = (el, id, t, ev, extra = {}) => new YT.Player(el, {host: "https://www.youtube-nocookie.com", videoId: id, width: "100%", height: "100%",
  playerVars: {start: Math.max(0, Math.floor(t)), rel: 0, modestbranding: 1, playsinline: 1, ...extra}, events: ev});

function limpa(){
  est.n++; para(); clearTimeout(est.tLeg);
  try { est.yt?.destroy(); } catch {}
  Object.assign(est, {yt: null, pronto: false, falhou: false, pend: null, p: null, L: null, li: -1, sel: 0, trailer: null, ate: null});
}
function montaPlayer(p, t0){
  const n = est.n, alvo = gaveta.querySelector(".fp-player > div");
  carregaYT().then(() => {
    if (est.n !== n) return;
    est.yt = novoPlayer(alvo, p.id, t0 ?? p.ini ?? 0, {
      onReady: () => { if (est.n !== n) return; est.pronto = true; const t = t0 ?? est.pend; est.pend = null; if (t != null) seek(t); },
      onStateChange: e => { if (est.n !== n) return; if (e.data === 1) anda(); else { para(); quadro(); } },
      onError: () => { if (est.n === n) falha(); }, // 101, 150 e 153: embed proibido; os outros também caem no cartão
    });
  }, () => { if (est.n === n) falha(); });
}
function falha(){
  const p = est.p; est.falhou = true; est.pronto = false; para(); fimTrailer();
  try { est.yt?.destroy(); } catch {} est.yt = null;
  const box = gaveta.querySelector(".fp-player"); if (!box || !p) return;
  box.outerHTML = `<div class="fp-falha"><p>Este vídeo não pode ser tocado aqui dentro.</p><a href="${yt(p.id, p.ini)}" target="_blank" rel="noopener">Abrir no YouTube</a></div>`;
  gaveta.querySelector(".fp-leg")?.remove();
  gaveta.querySelector(".fp-trailer")?.setAttribute("hidden", "");
}
// devolve false se não deu para tocar aqui (aí o link externo segue)
function seek(t, toca = true){
  if (est.falhou) return false;
  if (!est.pronto) { est.pend = t; return true; }
  est.yt.seekTo(t, true); if (toca) est.yt.playVideo(); quadro(t); return true;
}
function anda(){ if (!est.raf) est.raf = requestAnimationFrame(passo); }
function para(){ cancelAnimationFrame(est.raf); est.raf = 0; }
function passo(){
  est.raf = 0; if (!est.pronto || !est.yt) return;
  const t = est.yt.getCurrentTime();
  quadro(t); trailerPasso(t);
  if (est.ate != null && t >= est.ate) { est.ate = null; est.yt.pauseVideo(); }
  if (est.yt?.getPlayerState?.() === 1) est.raf = requestAnimationFrame(passo); // pausado ou fechado: o rAF para
}
const pct = (p, t) => Math.min(100, Math.max(0, 100*(t-p.ini)/((p.fim-p.ini) || 1)));
const segIdx = (p, t) => p.segs ? p.segs.findIndex(([a,b]) => t >= a && t < b) : -1;
function quadro(t){
  const p = est.p; if (!p || !est.pronto || !est.yt?.getCurrentTime) return;
  t ??= est.yt.getCurrentTime();
  const ag = gaveta.querySelector(".fp-agulha"); if (ag) { ag.hidden = false; ag.style.left = pct(p, t) + "%"; }
  legenda(t);
  for (const el of gaveta.querySelectorAll("[data-a]")) el.classList.toggle("tocando", t >= +el.dataset.a && t < +el.dataset.b);
}
function legenda(t){
  const L = est.L, el = gaveta.querySelector(".fp-leg"); if (!L || !el) return;
  let i = -1; for (let k = 0; k < L.length && L[k][0] <= t; k++) i = k;
  if (i === est.li) return; est.li = i;
  const txt = i >= 0 ? L[i][1] : "";
  clearTimeout(est.tLeg);
  if (el.hidden || reduz()) { el.textContent = txt; el.hidden = !txt; return; }
  el.classList.add("troca");
  est.tLeg = setTimeout(() => { el.textContent = txt; el.classList.remove("troca"); }, 150);
}

// ---------- trailer "Ouvir em 1 minuto" ----------
function marcos(p){
  const prim = k => p.segs.find(s => s[2] === k)?.[0], ult = [...p.segs].reverse().find(s => s[2] === "oracao")?.[0];
  return [["início", p.ini], ["leitura", prim("leitura")], ["frase central", p.frase?.t_s], ["ilustração", p.ilus[0]?.[0]],
    ["aplicação", p.aplic[0]?.[0]], ["Cristo", p.cristo], ["oração final", ult]].filter(m => m[1] != null);
}
function trailer(){
  if (est.trailer) return fimTrailer();
  if (!est.p?.segs || est.falhou) return;
  est.trailer = {ms: marcos(est.p), i: -1, desde: 0};
  const b = gaveta.querySelector(".fp-trailer"); b.textContent = "Encerrar o trailer"; b.setAttribute("aria-pressed", "true");
  vaiMarco(0);
}
function vaiMarco(i){
  const tr = est.trailer; if (!tr) return;
  if (i >= tr.ms.length) { try { est.yt?.pauseVideo(); } catch {} return fimTrailer(); }
  const [nome, t] = tr.ms[i]; tr.i = i; tr.desde = performance.now();
  const info = gaveta.querySelector(".fp-tinfo"); if (info) info.textContent = `${i+1} de ${tr.ms.length}: ${nome}`;
  pulsa(t); seek(t);
}
// avança pelo relógio do vídeo, não por setTimeout: pausar o vídeo pausa o trailer
function trailerPasso(t){
  const tr = est.trailer; if (!tr || performance.now() - tr.desde < 400) return; // logo depois do seekTo o tempo ainda pode ser o antigo
  if (t >= tr.ms[tr.i][1] + 10) vaiMarco(tr.i + 1);
}
function fimTrailer(){
  if (!est.trailer) return; est.trailer = null;
  const info = gaveta.querySelector(".fp-tinfo"); if (info) info.textContent = "";
  const b = gaveta.querySelector(".fp-trailer"); if (b) { b.textContent = "Ouvir em 1 minuto"; b.setAttribute("aria-pressed", "false"); }
}
function pulsa(t){
  if (reduz()) return;
  const el = gaveta.querySelector(`.fp-fita a[data-i="${segIdx(est.p, t)}"]`); if (!el) return;
  el.classList.remove("pulsa"); void el.offsetWidth; el.classList.add("pulsa");
}

// ---------- vizinhas e comparação ----------
function vizinhas(p){
  const L = [...(window.FILTRO?.length ? window.FILTRO : P)].sort((a,b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id));
  const i = L.indexOf(p);
  return i >= 0 ? [L[i-1], L[i+1]] : [L.filter(x => x.data < p.data).pop(), L.find(x => x.data > p.data)];
}
function vizinha(d){ const p = est.p; if (!p) return; const q = vizinhas(p)[d > 0 ? 1 : 0]; if (q) abreFicha(q.id); }
function voltaLista(){ if (hashFicha()) history.back(); else ultLista?.(); }

const aviso = document.createElement("div");
aviso.className = "fp-aviso"; aviso.setAttribute("role", "status"); aviso.hidden = true;
aviso.innerHTML = `<span></span><button type="button">Cancelar</button>`;
document.body.append(aviso);
aviso.querySelector("button").addEventListener("click", () => { est.compA = null; avisoComp(); });
function avisoComp(){
  const a = P.find(x => x.id === est.compA); aviso.hidden = !a;
  if (a) aviso.firstElementChild.textContent = `Escolha outra pregação para comparar com “${a.titulo}”.`;
  const b = gaveta.querySelector(".fp-comparar"); if (b) { b.textContent = a ? "Cancelar comparação" : "Comparar"; b.setAttribute("aria-pressed", String(!!a)); }
  const nt = gaveta.querySelector(".fp-compnota"); if (nt) nt.hidden = !a;
}
function abreComparar(ia, ib, empurra = true){
  est.compA = null; avisoComp();
  const A = P.find(x => x.id === ia), B = P.find(x => x.id === ib); if (!A || !B) return;
  if (empurra && !hashFicha()) history.pushState({p: ib}, "", "#p=" + ib);
  const ate = (p, t) => t == null ? "não há" : mmss(Math.max(0, t - p.ini));
  const linhas = [["Duração do sermão", p => mmss(p.fim - p.ini)], ["Pontos do esboço", p => p.esboco?.length || "não há"],
    ["Minuto até a leitura", p => ate(p, p.segs.find(s => s[2] === "leitura")?.[0])], ["Até a primeira ilustração", p => ate(p, p.ilus[0]?.[0])],
    ["Até a primeira menção a Cristo", p => ate(p, p.cristo)], ["Ilustrações", p => p.ilus.length], ["Versículos citados", p => p.versos.length]];
  const fitaC = (p, rot) => `<div class="fp-cf"><div class="fp-cfrot"><b>${rot}</b> ${lk(p)} <span class="muted">${p.data}</span></div>` +
    (p.segs ? `<div class="fita-grande fp-sem-gap">${p.segs.map(([a,b,k]) => `<div style="flex:${(b-a)/((p.fim-p.ini)||1)};background:var(--${k})" data-tip="${NOME[k]} · ${mmss(a)} a ${mmss(b)}"></div>`).join("")}</div>` : `<p class="muted">Sem transcrição, fora das análises.</p>`) + `</div>`;
  const vk = p => new Set((p.versos||[]).filter(v => v[2] != null).map(v => ref(v[0], v[1], v[2])));
  const vA = vk(A), vC = [...vk(B)].filter(v => vA.has(v)), dC = (A.doutrinas||[]).filter(d => (B.doutrinas||[]).includes(d));
  const chips = xs => xs.length ? xs.map(x => `<span class="chip" style="cursor:default">${esc(x)}</span>`).join("") : `<p class="muted">Nenhum.</p>`;
  const h = `<div class="kicker">Comparar duas pregações</div><h2>Lado a lado</h2>
    <p class="nota">As duas fitas na mesma escala: do início ao fim de cada sermão, em porcentagem do tempo.</p>
    ${fitaC(A, "A")}${fitaC(B, "B")}
    <div class="eixo"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100% do sermão</span></div>
    <div class="legenda">${TIPOS.map(k => `<span><i style="background:var(--${k})"></i>${NOME[k]}</span>`).join("")}</div>
    <table class="tabela fp-ctab"><thead><tr><th></th><th>A · ${A.data.slice(0,4)}</th><th>B · ${B.data.slice(0,4)}</th></tr></thead><tbody>
    ${linhas.map(([r, f]) => `<tr><th scope="row">${r}</th><td class="n">${A.segs ? f(A) : "–"}</td><td class="n">${B.segs ? f(B) : "–"}</td></tr>`).join("")}</tbody></table>
    <h4>Doutrinas em comum</h4><div>${chips(dC.map(d => DOUT[d] || d))}</div>
    <h4>Versículos citados pelas duas</h4><div>${chips(vC)}</div>`;
  const vai = () => { abrePainel(h, "compara"); painel.classList.add("larga"); };
  if (painel.open && document.startViewTransition && !reduz()) {
    painel.style.viewTransitionName = "painel";
    document.startViewTransition(vai).finished.finally(() => { painel.style.viewTransitionName = ""; });
  } else vai();
}
// botão "comparar" ao lado de cada par de gêmeas (a lista é desenhada pelo app.js)
UI.depois.push(() => {
  for (const li of document.querySelectorAll("#gGemeas li")) {
    const [a, b] = li.querySelectorAll("[data-id]"); if (!a || !b || li.querySelector(".fp-cmp")) continue;
    li.insertAdjacentHTML("beforeend", ` <button type="button" class="fp-cmp" data-ca="${a.dataset.id}" data-cb="${b.dataset.id}">comparar</button>`);
  }
});
document.addEventListener("click", e => { const c = e.target.closest(".fp-cmp"); if (c) abreComparar(c.dataset.ca, c.dataset.cb); });

// ---------- ficha ----------
function abreFicha(id, empurra = true, t0 = null){
  const p = P.find(x=>x.id===id); if (!p) return;
  if (est.compA && est.compA !== id) return abreComparar(est.compA, id, empurra);
  const daLista = !!ultLista && (est.modo === "lista" || (est.modo === "ficha" && est.daLista));
  // uma entrada só no histórico: de ficha para ficha troca, não empilha
  if (empurra && hashFicha() !== id) history[hashFicha() ? "replaceState" : "pushState"]({p: id}, "", "#p=" + id);
  const [ant, seg] = vizinhas(p);
  let h = `<div class="fp-cabeca"><div class="fp-topo">${daLista ? `<button type="button" class="fp-volta">← voltar à lista</button>` : ""}
      <button type="button" class="fp-nav" data-d="-1" ${ant ? `aria-label="Pregação anterior: ${esc(ant.titulo)}"` : "disabled"}>← anterior</button>
      <button type="button" class="fp-nav" data-d="1" ${seg ? `aria-label="Pregação seguinte: ${esc(seg.titulo)}"` : "disabled"}>seguinte →</button>
      ${p.segs ? `<button type="button" class="fp-comparar" aria-pressed="false">Comparar</button>` : ""}</div>
    <p class="fp-compnota nota" hidden>Escolha outra pregação para comparar: use ← e →, uma lista ou os gráficos.</p>
    <div class="fp-player"><div></div></div><p class="fp-leg" hidden></p></div>
    <div class="kicker">${p.data} · ${esc(baseTxt(p)) || "texto não identificado"}</div><h2>${esc(p.titulo)}</h2>
    <p class="muted"><a href="${yt(p.id, p.ini)}" target="_blank" rel="noopener">Assistir no YouTube</a> · ${fmt(p.views)} visualizações · ${fmt(p.likes)} curtidas</p>`;
  if (!p.segs) h += `<p class="muted">Esta pregação não tem transcrição automática no YouTube, então ficou fora das análises.</p>`;
  else {
    const tot = (p.fim-p.ini) || 1, t = tempoTipo(p), segDe = x => p.segs[segIdx(p, x)];
    // data-a/data-b: o intervalo em que o item conta como "tocando"; --fio: a cor do trecho
    const vive = (a, b, k) => { const s = segDe(a); return `data-a="${a}" data-b="${b ?? s?.[1] ?? a+30}" style="--fio:var(--${k || s?.[2] || "outro"})"`; };
    const tm = (x, txt = mmss(x)) => `<a href="${yt(p.id,x)}" target="_blank" rel="noopener" data-t="${x}">${txt}</a>`;
    const alf = (x, c, tip, cls = "") => x == null || x < p.ini || x > p.fim ? "" : `<button type="button" class="alf ${cls}" style="left:${pct(p,x)}%;--c:${c}" data-t="${x}" data-tip="${esc(tip)}" aria-label="${esc(tip)}"></button>`;
    const alfs = p.ilus.map(i => alf(i[0], "var(--ilustracao)", `Ilustração aos ${mmss(i[0])}: ${i[4]}`)).join("") +
      p.aplic.map(a => alf(a[0], "var(--aplicacao)", `Aplicação aos ${mmss(a[0])}: ${a[1]}`)).join("") +
      (p.frase?.t_s != null ? alf(p.frase.t_s, "var(--accent)", `Frase central aos ${mmss(p.frase.t_s)}`) : "") +
      alf(p.cristo, "var(--accent)", `Primeira menção a Cristo aos ${mmss(p.cristo ?? 0)}`, "cristo");
    const s0 = p.segs[0];
    h += `<h4>A fita do sermão</h4>
      <div class="fp-fitahead"><button type="button" class="fp-trailer" aria-pressed="false">Ouvir em 1 minuto</button><span class="fp-tinfo" aria-live="polite"></span></div>
      <div class="fp-trilho"><div class="fp-alfs">${alfs}</div>
      <div class="fita-grande fp-fita" tabindex="0" role="slider" aria-label="Linha do tempo do sermão. Setas mudam de trecho, Enter toca." aria-valuemin="0" aria-valuemax="${p.segs.length-1}" aria-valuenow="0" aria-valuetext="${NOME[s0[2]]}, ${mmss(s0[0])} a ${mmss(s0[1])}">${p.segs.map(([a,b,k],i) => `<a href="${yt(p.id,a)}" target="_blank" rel="noopener" tabindex="-1" data-t="${a}" data-i="${i}" style="flex:${(b-a)/tot};background:var(--${k})" data-tip="${NOME[k]} · ${mmss(a)} a ${mmss(b)}"></a>`).join("")}<i class="fp-agulha" hidden></i></div></div>
      <div class="eixo"><span>${mmss(p.ini)}</span><span>${mmss(p.fim)}</span></div>
      <div class="legenda">${TIPOS.filter(k=>t[k]).map(k=>`<span><i style="background:var(--${k})"></i>${NOME[k]} ${Math.round(t[k]/60)} min</span>`).join("")}
        <span><i class="fp-li-alf" style="background:var(--accent)"></i>frase central e Cristo (com contorno)</span></div>`;
    if (p.tese) h += `<h4>A ideia central</h4><p>${esc(p.tese)}</p>`;
    if (p.frase?.texto) h += `<div class="citacao">“${esc(p.frase.texto)}”</div>` + (p.frase.t_s != null ? `<p class="muted fp-vive" ${vive(p.frase.t_s)}>${tm(p.frase.t_s, "ouvir aos " + mmss(p.frase.t_s))}</p>` : "");
    if (p.esboco?.length) h += `<h4>Esboço</h4><ol>${p.esboco.map(e=>`<li>${esc(e)}</li>`).join("")}</ol>`;
    if (p.resumo) h += `<h4>Resumo</h4><p>${esc(p.resumo)}</p>`;
    const lt = (arr, f) => `<ul class="lista">${arr.map(f).join("")}</ul>`;
    if (p.ilus.length) h += `<h4>Ilustrações (${p.ilus.length})</h4>` + lt(p.ilus, i => `<li ${vive(i[0], i[1], "ilustracao")}>${tm(i[0])} · <b>${esc(FONTE[i[3]]||i[3])}</b>: ${esc(i[4])}</li>`);
    if (p.aplic.length) h += `<h4>Aplicações (${p.aplic.length})</h4>` + lt(p.aplic, a => `<li ${vive(a[0], null, "aplicacao")}>${tm(a[0])} · ${esc(a[1])} <span class="selo">${esc(DEST[a[2]]||a[2])}</span></li>`);
    if (p.versos.length) h += `<h4>Outros textos citados (${p.versos.length})</h4><div class="fp-chips">${p.versos.map(v => v[3] != null
      ? `<a class="chip" href="${yt(p.id,v[3])}" target="_blank" rel="noopener" data-t="${v[3]}" ${vive(v[3])}>${esc(ref(v[0],v[1],v[2]))}</a>`
      : `<span class="chip" style="cursor:default">${esc(ref(v[0],v[1],v[2]))}</span>`).join("")}</div>`;
    if (p.autores.length) h += `<h4>Autores citados</h4>` + lt(p.autores, a => `<li ${a[1]!=null ? vive(a[1]) : ""}><b>${esc(a[0])}</b>${a[2] ? ": "+esc(a[2]) : ""} ${a[1]!=null ? tm(a[1]) : ""}</li>`);
    const gm = p.gemea && p.gemea[1] >= .15 && P.find(x=>x.id===p.gemea[0]);
    if (gm) h += `<h4>A pregação mais parecida</h4><p>${lk(gm)} <span class="muted">${gm.data} · semelhança ${Math.round(100*p.gemea[1])}%</span> <button type="button" class="fp-cmp" data-ca="${p.id}" data-cb="${gm.id}">comparar</button></p>`;
    if (p.curiosidade) h += `<h4>Curiosidade</h4><p>${esc(p.curiosidade)}</p>`;
    h += `<p class="nota" style="margin-top:20px">Sermão de ${mmss(p.ini)} a ${mmss(p.fim)} no vídeo · ${fmt(p.palavras)} palavras · ${p.wpm} palavras/min · ${p.perguntas ?? 0} perguntas à igreja · confiança da leitura: ${esc(p.confianca)}.</p>`;
  }
  abrePainel(h, "ficha");
  est.p = p; est.daLista = daLista; avisoComp();
  const n = est.n;
  montaPlayer(p, t0);
  carregaT().then(T => { if (est.n !== n) return; est.L = T[p.id] || null; quadro(); }, () => {}); // sem T, a legenda some em silêncio
}
document.addEventListener("click", e => { const el = e.target.closest("[data-id]"); if (el && !e.target.closest("a")) abreFicha(el.dataset.id); });

gaveta.addEventListener("click", e => {
  const x = e.target, mod = e.ctrlKey || e.metaKey || e.shiftKey;
  if (x.closest(".fechar")) return fecha();
  const nav = x.closest(".fp-nav"); if (nav) return vizinha(+nav.dataset.d);
  if (x.closest(".fp-volta")) return voltaLista();
  if (x.closest(".fp-trailer")) return trailer();
  if (x.closest(".fp-comparar")) { est.compA = est.compA ? null : est.p?.id; return avisoComp(); }
  const q = x.closest("[data-q]"); if (q) { $("#busca").value = q.dataset.q; return busca(); }
  const tr = x.closest("a.fp-trecho"); if (tr && !mod) { e.preventDefault(); return abreFicha(tr.dataset.pid, true, +tr.dataset.ts); }
  const s = x.closest("a[data-t], button[data-t]");
  if (s && est.modo === "ficha" && est.p && !mod) {
    const t = +s.dataset.t;
    if (s.dataset.i != null) { est.sel = +s.dataset.i; marcaSel(); }
    if (est.falhou) { if (s.tagName === "BUTTON") open(yt(est.p.id, t), "_blank", "noopener"); return; } // o <a> segue para o YouTube
    e.preventDefault(); fimTrailer(); seek(t);
  }
});
gaveta.addEventListener("scroll", () => { gaveta.querySelector(".fp-cabeca")?.classList.toggle("encolhe", gaveta.scrollTop > 60); }, {passive: true});
function marcaSel(){
  const f = gaveta.querySelector(".fp-fita"), s = est.p?.segs?.[est.sel]; if (!f || !s) return;
  f.querySelectorAll("a").forEach((a, i) => a.classList.toggle("sel", i === est.sel));
  f.setAttribute("aria-valuenow", est.sel); f.setAttribute("aria-valuetext", `${NOME[s[2]]}, ${mmss(s[0])} a ${mmss(s[1])}`);
}
painel.addEventListener("keydown", e => {
  if (e.target.closest?.(".fp-fita") && est.p?.segs) {
    const n = est.p.segs.length, k = e.key;
    if (k === "Enter") { e.preventDefault(); const t = est.p.segs[est.sel][0]; if (est.falhou) open(yt(est.p.id, t), "_blank", "noopener"); else { fimTrailer(); seek(t); } return; }
    const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[k];
    if (d || k === "Home" || k === "End") { e.preventDefault(); est.sel = k === "Home" ? 0 : k === "End" ? n-1 : Math.min(n-1, Math.max(0, est.sel + d)); marcaSel(); return; }
  }
  if (est.trailer && e.key === "Escape") { e.preventDefault(); fimTrailer(); est.engole = true; setTimeout(() => { est.engole = false; }); return; }
  if (est.trailer && e.key === " " && !campo(e.target)) { e.preventDefault(); const y = est.yt; if (y && est.pronto) y.getPlayerState() === 1 ? y.pauseVideo() : y.playVideo(); return; }
  if (est.modo === "ficha" && !campo(e.target) && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); vizinha(e.key === "ArrowRight" ? 1 : -1); }
});
// o espaço num botão focado dispara o clique no keyup: durante o trailer ele só pausa
painel.addEventListener("keyup", e => { if (est.trailer && e.key === " " && !campo(e.target)) e.preventDefault(); });

// para o quiz e quem mais quiser tocar um trecho
const minis = new Set();
UI.player = {
  // toca na ficha aberta (ou abre a ficha) a partir de t; dur opcional para parar sozinho
  tocar(id, t, dur){ if (est.modo === "ficha" && est.p?.id === id) { fimTrailer(); seek(t); } else abreFicha(id, true, t); est.ate = dur ? t + dur : null; },
  parar(){ fimTrailer(); try { est.yt?.pauseVideo(); } catch {} for (const m of [...minis]) m.parar(); },
  // miniplayer dentro de el, tocando de t a t+segundos; devolve {parar()}. Sem player, vira um link para o YouTube
  mini(el, id, t, segundos){
    el.innerHTML = `<div class="fp-mini"><div></div></div>`;
    const ctl = {yt: null, parar(){ minis.delete(ctl); try { ctl.yt?.destroy(); } catch {} ctl.yt = null; }};
    const caiu = () => { if (!minis.has(ctl)) return; ctl.parar(); el.innerHTML = `<div class="fp-falha"><a href="${yt(id,t)}" target="_blank" rel="noopener">Abrir no YouTube aos ${mmss(t)}</a></div>`; };
    minis.add(ctl);
    carregaYT().then(() => { if (minis.has(ctl)) ctl.yt = novoPlayer(el.querySelector(".fp-mini > div"), id, t,
      {onReady: e => e.target.playVideo(), onError: caiu}, segundos ? {end: Math.ceil(t + segundos)} : {}); }, caiu);
    return ctl;
  },
};

// ---------- busca ----------
const dica = document.createElement("div");
dica.className = "fp-dica"; dica.id = "fpDica"; dica.setAttribute("role", "status"); dica.hidden = true;
document.body.append(dica);
$("#busca").setAttribute("aria-describedby", "fpDica");
function mostraDica(on){
  dica.hidden = !on; if (!on) return;
  dica.textContent = "Digite pelo menos 3 letras para buscar.";
  const r = $("#busca").getBoundingClientRect(); dica.style.left = r.left + "px"; dica.style.top = r.bottom + 6 + "px";
}
let tBusca;
$("#busca").addEventListener("input", () => { clearTimeout(tBusca); tBusca = setTimeout(busca, 250); });
$("#busca").addEventListener("keydown", e => { if (e.key === "Enter") busca(); });
$("#busca").addEventListener("blur", () => mostraDica(false));
// "/" e Ctrl+K focam a busca, fora de campos de texto
document.addEventListener("keydown", e => {
  const barra = e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey, ck = (e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k";
  if (!(barra || ck) || campo(document.activeElement)) return;
  e.preventDefault(); fecha(); $("#busca").focus(); $("#busca").select();
});
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
async function busca(){
  const q = $("#busca").value.trim();
  if (q.length < 3) { mostraDica(q.length > 0 && document.activeElement === $("#busca")); return; }
  mostraDica(false);
  const cab = `<div class="kicker">Busca nas transcrições</div><h2>“${esc(q)}”</h2>`;
  if (!window.T) {
    abrePainel(cab + `<p class="muted" role="status">Carregando as transcrições (4 MB)…</p><div class="carregando" role="progressbar" aria-label="Carregando as transcrições"></div>`);
    try { await carregaT(); }
    catch (e) { abrePainel(cab + `<p class="muted">Não foi possível carregar as transcrições. Tente de novo.</p>`); return; }
    if ($("#busca").value.trim() !== q) return; // o texto mudou enquanto carregava
  }
  const nq = norm(q), grupos = [];
  for (const p of F) { const hs = []; for (const [t, s] of window.T[p.id] || []) { const i = norm(s).indexOf(nq); if (i >= 0) hs.push([t, s, i]); } if (hs.length) grupos.push([p, hs]); }
  grupos.sort((a, b) => b[1].length - a[1].length || a[0].data.localeCompare(b[0].data));
  mostraBusca(q, grupos);
}
function mostraBusca(q, grupos){
  ultLista = () => mostraBusca(q, grupos);
  const cab = `<div class="kicker">Busca nas transcrições</div><h2>“${esc(q)}”</h2>`;
  if (!grupos.length) {
    const nq = norm(q), sug = D.termos.map(x => x[0]).filter(w => norm(w) !== nq).slice(0, 12);
    return abrePainel(cab + `<p class="muted">Nenhum trecho com “${esc(q)}”${F.length < P.length ? " no recorte atual (use “Ampliar” ou mude o recorte para buscar em tudo)" : ""}. Tente também sem acento ou outra forma da palavra.</p>
      <h4>Palavras que ele mais diz</h4><div>${sug.map(w => `<button type="button" class="chip" data-q="${esc(w)}">${esc(w)}</button>`).join("")}</div>`, "lista");
  }
  const total = grupos.reduce((s, g) => s + g[1].length, 0), MAX = 30;
  const mini = (p, hs) => { const a = p.segs ? p.ini : 0, b = p.segs ? p.fim : (p.dur || 1), w = t => Math.min(100, Math.max(0, 100*(t-a)/((b-a) || 1)));
    return `<div class="fp-minifita" aria-hidden="true">${p.segs ? `<div class="fita">${p.segs.map(([x,y,k]) => `<div style="flex:${y-x};background:var(--${k})"></div>`).join("")}</div>` : `<div class="fita" style="background:var(--grid)"></div>`}${hs.map(h => `<i style="left:${w(h[0])}%"></i>`).join("")}</div>`; };
  const trecho = (p, [t, s, i]) => { const a = Math.max(0, i-90), b = Math.min(s.length, i+q.length+90);
    return `<a class="fp-trecho" href="${yt(p.id,t)}" target="_blank" rel="noopener" data-pid="${p.id}" data-ts="${t}"><b>${mmss(t)}</b> ${a ? "…" : ""}${esc(s.slice(a,i))}<mark>${esc(s.slice(i,i+q.length))}</mark>${esc(s.slice(i+q.length,b))}${b < s.length ? "…" : ""}</a>`; };
  abrePainel(cab + `<p class="muted">${total} ${total === 1 ? "trecho" : "trechos"} em ${grupos.length} ${grupos.length === 1 ? "pregação" : "pregações"}${grupos.length > MAX ? `, mostrando as ${MAX} com mais trechos` : ""}. Clique num trecho para ouvir.</p>` +
    grupos.slice(0, MAX).map(([p, hs]) => `<div class="fp-grupo"><div>${lk(p)} <span class="muted">${p.data.slice(0,4)} · ${hs.length} ${hs.length === 1 ? "trecho" : "trechos"}</span></div>${mini(p, hs)}${hs.slice(0, 3).map(x => trecho(p, x)).join("")}</div>`).join(""), "lista");
}

// abrir a página com #p=ID abre a ficha; a entrada sem hash fica embaixo, para o voltar fechar sem sair da página
{ const id = hashFicha(); if (id) { history.replaceState(null, "", location.pathname + location.search); abreFicha(id); } }
