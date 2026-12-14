const P = D.pregacoes, TIPOS = ["leitura","explicacao","ilustracao","aplicacao","oracao","outro"];
const NOME = {leitura:"Leitura",explicacao:"Explicação",ilustracao:"Ilustração",aplicacao:"Aplicação",oracao:"Oração",outro:"Outro"};
const FONTE = {pessoal:"Vida pessoal",familia:"Família",infantil:"Infantil",cinema_tv:"Cinema e TV",livro:"Livro",esporte:"Esporte",historia:"História",historia_da_igreja:"História da igreja",noticia:"Notícia",natureza_ciencia:"Natureza e ciência",cotidiano:"Cotidiano",biblica:"Bíblica",outro:"Outra"};
const ABERT = {historia:"Uma história",pergunta:"Uma pergunta",texto:"O próprio texto",atualidade:"Um fato atual",humor:"Humor",saudacao:"Saudação",outro:"Outro"};
const DEST = {individual:"Cada pessoa",familia:"A família",igreja:"A igreja",mundo:"O mundo",geral:"Todos, em geral"};
const LEIT = {integral:"Lê a perícope inteira",parcial:"Lê só um trecho",nenhuma:"Não lê em voz alta"};
const DOUT = {deus:"Deus",trindade:"Trindade",escritura:"Escritura",criacao:"Criação",pecado:"Pecado",cristo:"Cristo",cruz:"Cruz",ressurreicao:"Ressurreição",espirito_santo:"Espírito Santo",graca:"Graça",fe:"Fé",arrependimento:"Arrependimento",justificacao:"Justificação",santificacao:"Santificação",oracao:"Oração",igreja:"Igreja",familia:"Família",missao:"Missão",sofrimento:"Sofrimento",escatologia:"Últimas coisas",alianca:"Aliança",adoracao:"Adoração"};
const MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = n => n == null ? "–" : Number(n).toLocaleString("pt-BR");
const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; return (h ? h+":"+String(m).padStart(2,"0") : m)+":"+String(x).padStart(2,"0"); };
const yt = (id, t) => `https://www.youtube.com/watch?v=${id}${t ? "&t="+Math.max(0,Math.round(t))+"s" : ""}`;
const ano = p => +p.data.slice(0,4);
const mediana = a => { if (!a.length) return null; const b = [...a].sort((x,y)=>x-y), m = b.length>>1; return b.length%2 ? b[m] : (b[m-1]+b[m])/2; };
const ref = (l,c,v,v2) => `${l} ${c}${v ? "."+v+(v2 && v2!==v ? "-"+v2 : "") : ""}`;
const baseTxt = p => (p.base||[]).map(b => ref(...b)).join("; ");
const cor = p => p.testamento === "AT" ? "var(--at)" : p.testamento === "NT" ? "var(--nt)" : "var(--outro)";

// ganchos para as outras ondas (ui/*.js e 3d/*.js)
window.UI = {depois: []}; // cada função recebe F no fim de render()

// texto legível sobre fundo colorido: --ink se o fundo for claro, branco se for escuro
// c: "var(--x)" ou "#rrggbb"; mistura: fração de c sobre --surface (como no color-mix do mapa de calor)
function tinta(c, mistura = 1){
  const m = /^var\((--[\w-]+)\)$/.exec(c); if (m) c = getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim();
  const h = c.replace("#",""); if (!/^[0-9a-f]{6}$/i.test(h)) return "var(--ink)";
  const lin = i => { const v = (mistura*parseInt(h.slice(i,i+2),16) + (1-mistura)*255)/255; return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4; };
  const L = .2126*lin(0) + .7152*lin(2) + .0722*lin(4);
  return L > .183 ? "var(--ink)" : "#fff"; // .183: luminância em que o branco cai abaixo de 4,5:1
}

// estado vazio de um gráfico, com o botão que zera os filtros
const vazio = msg => `<div class="vazio"><p class="muted">${msg}</p><button type="button" class="amplia">Ampliar para todos os anos</button></div>`;
document.addEventListener("click", e => { if (!e.target.closest(".amplia")) return;
  $("#fAno0").value = anos[0]; $("#fAno1").value = anos[anos.length-1]; $("#fTest").value = ""; $("#fLivro").value = ""; filtra(); });

// transcrições sob demanda (4 MB): injeta transcricoes.js uma vez e resolve com window.T
let pT = null;
function carregaT(){
  return pT ??= new Promise((res, rej) => {
    if (window.T) return res(window.T);
    const s = document.createElement("script"); s.src = "transcricoes.js";
    s.onload = () => window.T ? res(window.T) : rej(new Error("transcricoes.js não definiu window.T"));
    s.onerror = () => { pT = null; s.remove(); rej(new Error("falha ao carregar transcricoes.js")); };
    document.head.append(s);
  });
}

// ---------- filtro ----------
const anos = [...new Set(P.map(ano))].sort();
for (const s of ["#fAno0","#fAno1"]) $(s).innerHTML = anos.map(a => `<option>${a}</option>`).join("");
$("#fAno1").value = anos[anos.length-1];
let F = [];
const ok = p => p.segs && p.confirmado !== false && p.tipo === "sermao"; // com extração e pregador confirmado
function filtra(){
  const a0 = +$("#fAno0").value, a1 = +$("#fAno1").value, t = $("#fTest").value, l = $("#fLivro").value;
  F = P.filter(p => ano(p) >= Math.min(a0,a1) && ano(p) <= Math.max(a0,a1) && (!t || p.testamento === t) && (!l || (p.base||[]).some(b => b[0] === l)));
  render();
  resumoRecorte();
  window.FILTRO = F;
  document.dispatchEvent(new CustomEvent("carlitos:filtro"));
}
$("#fLivro").innerHTML += [...D.livros.AT, ...D.livros.NT].filter(l => P.some(p => (p.base||[]).some(b => b[0] === l))).map(l => `<option>${esc(l)}</option>`).join("");
["#fAno0","#fAno1","#fTest","#fLivro"].forEach(s => $(s).addEventListener("change", filtra));

// botão "Recorte": resumo do filtro e popover com os selects
function resumoRecorte(){
  const a0 = Math.min(+$("#fAno0").value, +$("#fAno1").value), a1 = Math.max(+$("#fAno0").value, +$("#fAno1").value), t = $("#fTest").value, l = $("#fLivro").value;
  $("#btnRecorte").textContent = `${a0 === a1 ? a0 : a0+" a "+a1} · ${l || (t === "AT" ? "Antigo Testamento" : t === "NT" ? "Novo Testamento" : "todos os livros")}`;
}
const recorte = $("#recorte"), btnRecorte = $("#btnRecorte");
function abreRecorte(abre){ recorte.hidden = !abre; btnRecorte.setAttribute("aria-expanded", abre); }
btnRecorte.addEventListener("click", () => abreRecorte(recorte.hidden));
document.addEventListener("click", e => { if (!recorte.hidden && !e.target.closest(".recorte-box")) abreRecorte(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !recorte.hidden && !document.querySelector("dialog[open]")) { abreRecorte(false); btnRecorte.focus(); } });

// ---------- peças ----------
function hbars(el, itens, {cor: c = "var(--ink2)", fmtv = fmt, max} = {}){
  if (!itens.length) { el.innerHTML = vazio("Nada neste recorte."); return; }
  const m = max ?? Math.max(...itens.map(i => i.v), 1);
  el.innerHTML = `<div class="hb">${itens.map((i,k) => { const w = Math.max(1.5, 100*i.v/m); return `<div class="row" data-k="${k}" data-key="${esc(i.l)}" ${i.tip ? `data-tip="${esc(i.tip)}"` : ""}>
    <div class="l" title="${esc(i.l)}">${esc(i.l)}</div><div class="t"><i style="--w:${w}%;width:${w}%;background:${i.c || c}"></i></div><div class="v">${fmtv(i.v)}</div></div>`; }).join("")}</div>`;
  el.querySelectorAll(".row").forEach(r => r.addEventListener("click", () => { const i = itens[+r.dataset.k]; if (i.on) i.on(); }));
}
const lista = (titulo, ps) => () => abreLista(titulo, ps);
function conta(arr){ const m = new Map(); for (const x of arr) m.set(x, (m.get(x)||0)+1); return [...m.entries()].sort((a,b)=>b[1]-a[1]); }
function porPreg(fn){ const m = new Map(); for (const p of F.filter(ok)) for (const k of new Set(fn(p))) { if (!m.has(k)) m.set(k, []); m.get(k).push(p); } return [...m.entries()].sort((a,b)=>b[1].length-a[1].length); }
function tempoTipo(p){ const r = Object.fromEntries(TIPOS.map(t=>[t,0])); for (const [a,b,t] of p.segs) r[t] += b-a; return r; }

// ---------- seções ----------
function kpis(){
  const E = F.filter(ok), seg = E.reduce((s,p)=>s+(p.fim-p.ini),0);
  const livros = new Set(E.flatMap(p => (p.base||[]).map(b=>b[0])));
  const versos = new Set(E.flatMap(p => p.versos.map(v => v[0]+" "+v[1]+"."+(v[2]??""))));
  const ilus = E.reduce((s,p)=>s+p.ilus.length,0);
  $("#kpis").innerHTML = [[F.filter(p => !p.tipo || p.tipo === "sermao").length,"pregações"],[Math.round(seg/3600),"horas de sermão"],[F.length ? Math.max(1, Math.round((new Date(F[F.length-1].data) - new Date(F[0].data))/3.156e10)) : 0,"anos de púlpito"],[livros.size,"livros pregados"],[versos.size,"versículos distintos citados"],[ilus,"ilustrações contadas"]]
    .map(([v,l]) => `<div class="kpi"><b>${fmt(v)}</b><span>${l}</span></div>`).join("");
}

function linha(){
  if (!F.length) { $("#gLinha").innerHTML = vazio("Nenhuma pregação neste recorte."); return; }
  const W = 1120, H = 230, m = {l:58,r:10,t:22,b:24};
  const d0 = new Date(F.length ? F[0].data : "2012-01-01"), d1 = new Date(F.length ? F[F.length-1].data : "2026-12-31");
  const span = Math.max(1, d1 - d0), vs = F.map(p => p.views||1), vmax = Math.max(10, ...vs);
  const x = d => m.l + (W-m.l-m.r) * (new Date(d)-d0)/span, y = v => H-m.b - (H-m.t-m.b) * Math.log10(Math.max(1,v))/Math.log10(vmax);
  let g = "";
  for (let e = 1; e <= vmax; e *= 10) g += `<line x1="${m.l}" x2="${W-m.r}" y1="${y(e)}" y2="${y(e)}" stroke="var(--grid)"/><text x="${m.l-6}" y="${y(e)+4}" text-anchor="end">${e >= 1000 ? fmt(e/1000)+" mil" : fmt(e)}</text>`;
  g += `<text x="2" y="11" style="font-weight:600">visualizações</text>`;
  for (let a = d0.getFullYear(); a <= d1.getFullYear(); a++) { const xx = x(`${a}-07-01`); if (xx > m.l && xx < W-m.r) g += `<text x="${xx}" y="${H-6}" text-anchor="middle">${a}</text>`; }
  g += F.map(p => `<circle cx="${x(p.data)}" cy="${y(p.views||1)}" r="6" fill="${cor(p)}" stroke="var(--surface)" stroke-width="2" data-id="${p.id}" data-tip="${esc(p.data+" · "+p.titulo+" · "+fmt(p.views)+" visualizações")}" style="cursor:pointer"/>`).join("");
  $("#gLinha").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Linha do tempo das pregações">${g}</svg>`;
}

function canon(){
  const E = F.filter(ok);
  const at = E.filter(p=>p.testamento==="AT"), nt = E.filter(p=>p.testamento==="NT");
  const t = ps => ps.reduce((s,p)=>s+(p.fim-p.ini),0)/3600;
  const pc = (a,b) => a+b ? Math.round(100*a/(a+b)) : 0;
  $("#gTest").innerHTML = `<div class="big">${pc(nt.length,at.length)}% <span style="font-size:var(--t19)" class="muted">no Novo</span></div>
    <div class="split"><div style="flex:${at.length||.001};background:var(--at);color:${tinta("var(--at)")}" data-tip="${at.length} pregações no AT">AT ${at.length}</div><div style="flex:${nt.length||.001};background:var(--nt);color:${tinta("var(--nt)")}" data-tip="${nt.length} pregações no NT">NT ${nt.length}</div></div>
    <p class="nota">Em tempo de sermão: ${t(at).toFixed(1)} h no AT e ${t(nt).toFixed(1)} h no NT.</p>`;
  const por = new Map(); for (const p of E) for (const l of new Set((p.base||[]).map(b=>b[0]))) { if (!por.has(l)) por.set(l, []); por.get(l).push(p); }
  const todos = [...D.livros.AT, ...D.livros.NT], mx = Math.max(1, ...[...por.values()].map(v=>v.length));
  $("#gEstante").innerHTML = `<div class="estante">${todos.map(l => { const n = (por.get(l)||[]).length, tt = D.livros.AT.includes(l) ? "AT" : "NT";
      return `<div class="lomb ${n?"on":""} ${tt}" style="height:${n ? 8+92*n/mx : 4}%" data-l="${esc(l)}" data-tip="${esc(l)}: ${n} ${n===1?"pregação":"pregações"}"></div>`; }).join("")}</div>
    <div class="estante-legenda"><span>Gênesis</span><span>Malaquias | Mateus</span><span>Apocalipse</span></div>`;
  $("#gEstante").querySelectorAll(".lomb").forEach(b => b.addEventListener("click", () => { const l = b.dataset.l; abreLista(l, por.get(l)||[]); }));
  const top = [...por.entries()].sort((a,b)=>b[1].length-a[1].length).slice(0,12);
  hbars($("#gLivros"), top.map(([l,ps]) => ({l, v:ps.length, c: D.livros.AT.includes(l) ? "var(--at)" : "var(--nt)", on: lista(l, ps)})));
  const gen = new Map(); for (const p of E) if (p.genero) { if (!gen.has(p.genero)) gen.set(p.genero, []); gen.get(p.genero).push(p); }
  const ordem = ["Lei","Históricos","Poesia e Sabedoria","Profetas","Evangelhos","Atos","Cartas","Apocalipse"];
  hbars($("#gGenero"), ordem.map(g => ({l:g, v:(gen.get(g)||[]).length, c: ordem.indexOf(g) < 4 ? "var(--at)" : "var(--nt)", on: lista(g, gen.get(g)||[])})));
  const nunca = todos.filter(l => !por.has(l));
  $("#cNunca").innerHTML = `<h3>Os ${nunca.length} livros que ainda não foram texto-base</h3><p class="nota">Neste recorte. Não quer dizer que ele não os cite: veja a seção seguinte.</p><div>${nunca.map(l=>`<span class="chip" style="cursor:default">${esc(l)}</span>`).join("")}</div>`;
}

function palavra(){
  const E = F.filter(ok);
  const vv = porPreg(p => p.versos.filter(v => v[2] != null).map(v => `${v[0]} ${v[1]}.${v[2]}`));
  hbars($("#gVersos"), vv.slice(0,12).map(([k,ps]) => ({l:k, v:ps.length, on: () => abreVerso(k, ps)})));
  const cit = porPreg(p => p.versos.map(v => v[0])), base = new Map();
  for (const p of E) for (const l of new Set((p.base||[]).map(b=>b[0]))) base.set(l, (base.get(l)||0)+1);
  $("#gFundo").innerHTML = `<table class="tabela"><tr><th>Livro</th><th style="text-align:right">citado em</th><th style="text-align:right">texto-base em</th></tr>${cit.slice(0,12).map(([l,ps]) =>
    `<tr data-l="${esc(l)}"><td>${esc(l)}</td><td class="n">${ps.length}</td><td class="n">${base.get(l)||0}</td></tr>`).join("")}</table>`;
  $("#gFundo").querySelectorAll("tr[data-l]").forEach(r => r.addEventListener("click", () => { const l = r.dataset.l; abreLista("Citam "+l, cit.find(c=>c[0]===l)[1]); }));
  const au = porPreg(p => p.autores.map(a => a[0]));
  hbars($("#gAutores"), au.slice(0,12).map(([k,ps]) => ({l:k, v:ps.length, on: lista("Citam "+k, ps)})));
  const le = conta(E.map(p=>p.leitura).filter(Boolean));
  hbars($("#gLeitura"), le.map(([k,n]) => ({l:LEIT[k]||k, v:n, on: lista(LEIT[k]||k, E.filter(p=>p.leitura===k))})));
  const nv = E.map(p=>p.n_versiculos).filter(Boolean), md = mediana(nv);
  const faixas = [[1,5],[6,10],[11,15],[16,25],[26,999]];
  hbars($("#gPericope"), faixas.map(([a,b]) => ({l: b===999 ? `${a} ou mais` : `${a} a ${b}`, v: nv.filter(n=>n>=a&&n<=b).length})));
  $("#gPericope").insertAdjacentHTML("afterbegin", md ? `<p class="muted" style="margin:0 0 8px">Mediana: <b>${md}</b> versículos.</p>` : "");
}

function anatomia(){
  const E = F.filter(ok);
  const props = E.map(p => { const t = tempoTipo(p), tot = p.fim-p.ini; return Object.fromEntries(TIPOS.map(k=>[k, t[k]/tot])); });
  const mins = E.map(tempoTipo);
  const med = Object.fromEntries(TIPOS.map(k => [k, mediana(props.map(x=>x[k])) || 0]));
  const soma = TIPOS.reduce((s,k)=>s+med[k],0) || 1;
  $("#gProp").innerHTML = `<div class="split" style="height:46px">${TIPOS.filter(k=>med[k]>0).map(k => `<div style="flex:${med[k]};background:var(--${k});color:${tinta(`var(--${k})`)}" data-tip="${NOME[k]}: ${Math.round(100*med[k]/soma)}% (${Math.round(mediana(mins.map(m=>m[k]))/60)} min)">${med[k]/soma > .07 ? NOME[k] : ""}</div>`).join("")}</div>`;
  $("#legSeg").innerHTML = TIPOS.map(k => `<span><i style="background:var(--${k})"></i>${NOME[k]} ${Math.round(100*med[k]/soma)}% (${Math.round((mediana(mins.map(m=>m[k]))||0)/60)} min)</span>`).join("");
  $("#gFitas").innerHTML = `<div class="fitas">${E.map(p => { const tot = p.fim-p.ini; return `<div class="fita" data-id="${p.id}" data-tip="${esc(p.data+" · "+p.titulo)}">${p.segs.map(([a,b,t]) => `<div style="flex:${(b-a)/tot};background:var(--${t})"></div>`).join("")}</div>`; }).join("")}</div>`;
  // ano a ano
  const porAno = new Map(); E.forEach((p,i) => { const a = ano(p); if (!porAno.has(a)) porAno.set(a, []); porAno.get(a).push(props[i]); });
  $("#gAnoSeg").innerHTML = `<div style="display:flex;flex-direction:column;gap:5px">${[...porAno.entries()].sort().map(([a,xs]) => {
    const m = Object.fromEntries(TIPOS.map(k=>[k, xs.reduce((s,x)=>s+x[k],0)/xs.length]));
    return `<div style="display:grid;grid-template-columns:38px 1fr 22px;gap:8px;align-items:center;font-size:var(--t12)"><span class="muted">${a}</span><div class="fita" style="height:14px;cursor:default">${TIPOS.map(k=>`<div style="flex:${m[k]};background:var(--${k})" data-tip="${a} · ${NOME[k]} ${Math.round(100*m[k])}%"></div>`).join("")}</div><span class="muted">${xs.length}</span></div>`; }).join("")}</div>`;
  const prim = tipo => mediana(E.map(p => { const s = p.segs.find(s=>s[2]===tipo); return s ? (s[0]-p.ini)/60 : null; }).filter(v=>v!=null));
  const cr = mediana(E.map(p => p.cristo!=null ? (p.cristo-p.ini)/60 : null).filter(v=>v!=null && v>=0));
  hbars($("#gPrimeiros"), [["ilustração",prim("ilustracao"),"var(--ilustracao)"],["aplicação",prim("aplicacao"),"var(--aplicacao)"],["explicação",prim("explicacao"),"var(--explicacao)"],["menção a Cristo",cr,"var(--accent)"]]
    .filter(x=>x[1]!=null).map(([l,v,c]) => ({l, v, c})), {fmtv: v => v.toLocaleString("pt-BR",{maximumFractionDigits:1})+" min"});
  hbars($("#gAbertura"), conta(E.map(p=>p.abertura).filter(Boolean)).map(([k,n]) => ({l:ABERT[k]||k, v:n, on: lista("Começa com: "+(ABERT[k]||k), E.filter(p=>p.abertura===k))})));
  hbars($("#gDest"), conta(E.flatMap(p=>p.aplic.map(a=>a[2]))).map(([k,n]) => ({l:DEST[k]||k, v:n, c:"var(--aplicacao)"})));
  hbars($("#gFonte"), conta(E.flatMap(p=>p.ilus.map(i=>i[3]))).map(([k,n]) => ({l:FONTE[k]||k, v:n, c:"var(--ilustracao)", on: lista("Ilustrações: "+(FONTE[k]||k), E.filter(p=>p.ilus.some(i=>i[3]===k)))})));
  const rep = porPreg(p => p.ilus.map(i=>i[2])).filter(([,ps]) => ps.length > 1);
  $("#gRepete").innerHTML = rep.length ? `<ul class="lista">${rep.slice(0,12).map(([k,ps],j) => { const ex = ps[0].ilus.find(i=>i[2]===k);
    return `<li><span class="lk" data-j="${j}" style="cursor:pointer;color:var(--accent)"><b>${esc(k)}</b></span>: ${ps.length} pregações<br><span class="muted">${esc(ex?.[4]||"")}</span></li>`; }).join("")}</ul>` : vazio("Nenhuma história repetida neste recorte.");
  $("#gRepete").querySelectorAll("[data-j]").forEach(s => s.addEventListener("click", () => { const [k,ps] = rep[+s.dataset.j]; abreLista("A história: "+k, ps); }));
}

function cristo(){
  const E = F.filter(ok), ev = E.filter(p=>p.evangelho);
  const g = t => { const x = E.filter(p=>p.testamento===t); return [x.filter(p=>p.evangelho).length, x.length]; };
  const [a1,a2] = g("AT"), [n1,n2] = g("NT");
  $("#gEvang").innerHTML = `<div class="big">${E.length ? Math.round(100*ev.length/E.length) : 0}%</div><p class="muted">${ev.length} de ${E.length} sermões.</p>
    <p class="nota" style="margin-top:10px">Com texto do AT: ${a1} de ${a2}. Com texto do NT: ${n1} de ${n2}.</p>`;
  const ct = t => mediana(E.filter(p=>p.testamento===t && p.cristo!=null).map(p => Math.max(0,(p.cristo-p.ini)/60)));
  hbars($("#gCristoT"), [["texto do AT",ct("AT"),"var(--at)"],["texto do NT",ct("NT"),"var(--nt)"]].filter(x=>x[1]!=null).map(([l,v,c])=>({l,v,c})), {fmtv: v=>v.toLocaleString("pt-BR",{maximumFractionDigits:1})+" min"});
  const sem = E.filter(p=>p.cristo==null);
  if (sem.length) $("#gCristoT").insertAdjacentHTML("beforeend", `<p class="nota" style="margin-top:10px">${sem.length} sermão(ões) sem menção a Cristo na transcrição.</p>`);
  hbars($("#gDout"), conta(E.flatMap(p=>p.doutrinas)).slice(0,10).map(([k,n]) => ({l:DOUT[k]||k, v:n, on: lista("Doutrina: "+(DOUT[k]||k), E.filter(p=>p.doutrinas.includes(k)))})));
}

function audiencia(){
  const hoje = new Date("2026-12-14"), meses = p => Math.max(1, (hoje - new Date(p.data))/2.63e9);
  const V = F.filter(p=>p.views!=null);
  const it = (ps, f, fm) => ps.map(p => ({l:p.titulo, v:f(p), tip:p.data, on: () => abreFicha(p.id)}));
  hbars($("#gViews"), it([...V].sort((a,b)=>b.views-a.views).slice(0,10), p=>p.views));
  hbars($("#gViewsMes"), it([...V].sort((a,b)=>b.views/meses(b)-a.views/meses(a)).slice(0,10), p=>Math.round(p.views/meses(p))));
  hbars($("#gLikes"), it(V.filter(p=>p.views>=100&&p.likes!=null).sort((a,b)=>b.likes/b.views-a.likes/a.views).slice(0,10), p=>+(100*p.likes/p.views).toFixed(1)), {fmtv: v=>v.toLocaleString("pt-BR")});
  hbars($("#gMes"), MESES.map((m,i) => { const ps = F.filter(p=>+p.data.slice(5,7)===i+1); return {l:m, v:ps.length, on: lista("Pregações em "+m, ps)}; }));
}

function voz(){
  const E = F.filter(ok);
  hbars($("#gBordoes"), D.bordoes.slice(0,14).map(([s,n]) => ({l:"“"+s+"”", v:n, on: () => { $("#busca").value = s; busca(); }})), {fmtv: v=>v+" preg."});
  // wpm
  const W = 540, H = 200, m = {l:34,r:8,t:10,b:22}, ps = E.filter(p=>p.wpm);
  if (ps.length) {
    const d0 = new Date(ps[0].data), d1 = new Date(ps[ps.length-1].data), sp = Math.max(1,d1-d0);
    const w0 = Math.min(...ps.map(p=>p.wpm))-10, w1 = Math.max(...ps.map(p=>p.wpm))+10;
    const x = d => m.l+(W-m.l-m.r)*(new Date(d)-d0)/sp, y = v => H-m.b-(H-m.t-m.b)*(v-w0)/(w1-w0);
    let g = ""; for (let v = Math.ceil(w0/20)*20; v <= w1; v += 20) g += `<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text x="${m.l-5}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
    for (let a = d0.getFullYear(); a <= d1.getFullYear(); a += 2) { const xx = x(a+"-07-01"); if (xx > m.l+12 && xx < W-m.r-12) g += `<text x="${xx}" y="${H-5}" text-anchor="middle">${a}</text>`; }
    g += ps.map(p => `<circle cx="${x(p.data)}" cy="${y(p.wpm)}" r="5" fill="var(--ink2)" stroke="var(--surface)" stroke-width="2" data-id="${p.id}" data-tip="${esc(p.titulo+" · "+p.wpm+" palavras/min")}" style="cursor:pointer"/>`).join("");
    $("#gWpm").innerHTML = `<p class="muted" style="margin:0">Mediana: <b>${mediana(ps.map(p=>p.wpm))}</b> palavras por minuto.</p><svg viewBox="0 0 ${W} ${H}" width="100%">${g}</svg>`;
  } else $("#gWpm").innerHTML = vazio("Nada neste recorte.");
  $("#notaEras").textContent = `Metade antiga contra metade recente dos sermões (corte em ${D.eras.limite?.slice(0,4)}): palavras que passaram a aparecer em muito mais sermões, ou em muito menos. Clique para buscar.`;
  const chip = (w,a,b,s) => `<span class="chip" data-w="${esc(w)}" data-tip="em ${a}% dos sermões antes, ${b}% depois">${s}${esc(w)}</span>`;
  $("#gEras").innerHTML = `<p class="nota" style="margin:0 0 4px">Chegaram</p>${D.eras.cresceu.slice(0,12).map(([w,a,b])=>chip(w,a,b,"↑ ")).join("")}<p class="nota" style="margin:12px 0 4px">Saíram</p>${D.eras.caiu.slice(0,12).map(([w,a,b])=>chip(w,a,b,"↓ ")).join("")}`;
  $("#gEras").querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => { $("#busca").value = c.dataset.w; busca(); }));
  hbars($("#gTermos"), D.termos.slice(0,12).map(([w,n]) => ({l:w, v:n, on: () => { $("#busca").value = w; busca(); }})));
  // recordes
  const R = [], card = (rot, val, p, txt) => R.push(`<div class="cartao"><div class="rot">${rot}</div><div class="val">${val}</div><p>${p ? `<span class="lk" data-id="${p.id}">${esc(p.titulo)}</span>, ${p.data.slice(0,4)}. ` : ""}${txt||""}</p></div>`);
  const by = (f, ps = E) => ps.length ? ps.reduce((a,b) => f(b) > f(a) ? b : a) : null;
  let p;
  const inteiro = E.filter(p => !(p.problemas||[]).some(x => /cortad|no meio|incomplet/i.test(x))); // vídeo cortado não vale para recorde de duração
  if ((p = by(p=>p.fim-p.ini, inteiro))) card("Sermão mais longo", mmss(p.fim-p.ini), p);
  if ((p = by(p=>-(p.fim-p.ini), inteiro))) card("Sermão mais curto", mmss(p.fim-p.ini), p, "Entre os vídeos que não estão cortados.");
  if ((p = by(p=>p.wpm||0))) card("Fala mais rápida", p.wpm+" palavras/min", p);
  if ((p = by(p=>p.ilus.length))) card("Mais ilustrações", p.ilus.length+" histórias", p);
  if ((p = by(p=>p.perguntas||0))) card("Mais perguntas à igreja", p.perguntas+" perguntas", p);
  if ((p = by(p=>p.humor.length))) card("Mais bem-humorado", p.humor.length+" momentos de riso", p, p.humor[0] ? "Por exemplo: "+esc(p.humor[0][1].replace(/\.$/,""))+"." : "");
  if ((p = by(p=>p.versos.length))) card("Mais versículos citados", p.versos.length+" referências", p);
  if ((p = by(p=>p.silencio?.[1]||0))) card("O maior silêncio", Math.round(p.silencio[1])+" segundos", p, `Aos <a href="${yt(p.id,p.silencio[0])}" target="_blank">${mmss(p.silencio[0])}</a>. Pode ser pausa, oração ou falha da legenda.`);
  const tot = E.reduce((s,p)=>s+(p.palavras||0),0); if (tot) card("Palavras ditas no púlpito", fmt(tot), null, "Somando a transcrição de todos os sermões deste recorte.");
  const gaps = []; for (let i = 1; i < F.length; i++) gaps.push([F[i-1], F[i], new Date(F[i].data)-new Date(F[i-1].data)]);
  const gp = gaps.sort((a,b)=>b[2]-a[2])[0]; if (gp) card("Maior intervalo entre pregações", Math.round(gp[2]/864e5)+" dias", null, `De ${gp[0].data} a ${gp[1].data}.`);
  const cur = E.filter(p=>p.curiosidade); if (cur.length) { const c = cur[Math.floor(Math.random()*cur.length)]; card("Um achado ao acaso", "", c, esc(c.curiosidade)); }
  $("#gRecordes").innerHTML = R.join("");
}

let ordem = ["data", -1];
function tabela(){
  const cols = [["data","Data"],["titulo","Título"],["base","Texto"],["dur","Sermão"],["views","Vistas"],["ilus","Ilustr."],["cristo","Cristo (min)"]];
  const val = (p,k) => k==="base" ? baseTxt(p) : k==="dur" ? (p.fim ? p.fim-p.ini : p.dur) : k==="ilus" ? (p.ilus?.length ?? -1) : k==="cristo" ? (p.cristo!=null ? (p.cristo-p.ini)/60 : 999) : p[k];
  const ps = [...F].sort((a,b) => { const x = val(a,ordem[0]), y = val(b,ordem[0]); return (x>y?1:x<y?-1:0)*ordem[1]; });
  $("#tab").innerHTML = `<tr>${cols.map(([k,l])=>`<th data-k="${k}">${l}${ordem[0]===k?(ordem[1]>0?" ↑":" ↓"):""}</th>`).join("")}</tr>` + ps.map(p => `<tr data-id="${p.id}"><td>${p.data}</td><td>${esc(p.titulo)}${p.rotulo?"":'<span class="selo">sem rótulo</span>'}${p.segs?"":'<span class="selo">sem transcrição</span>'}${p.tipo && p.tipo!=="sermao" ? '<span class="selo">aula, fora das análises</span>' : ""}</td><td>${esc(baseTxt(p))}</td><td class="n">${mmss(val(p,"dur"))}</td><td class="n">${fmt(p.views)}</td><td class="n">${p.ilus?.length ?? "–"}</td><td class="n">${p.cristo!=null ? Math.max(0,(p.cristo-p.ini)/60).toFixed(0) : "–"}</td></tr>`).join("");
  $("#tab").querySelectorAll("th").forEach(th => th.addEventListener("click", () => { ordem = [th.dataset.k, ordem[0]===th.dataset.k ? -ordem[1] : 1]; tabela(); }));
}

// ---------- rodada 2: cruzamentos, calor, gêmeas, jogo ----------
// mapa de calor genérico: linhas x colunas, cor de uma família só por linha, valor 0..1 define a intensidade
function heat(el, cols, rows, {colLab = c => c, num = false} = {}){
  if (!rows.length || !cols.length) { el.innerHTML = vazio("Nada neste recorte."); return; }
  el.innerHTML = `<table class="heat"><thead><tr><th></th>${cols.map(c=>`<th>${esc(colLab(c))}</th>`).join("")}</tr></thead><tbody>${rows.map((r,i) =>
    `<tr class="${r.ev?"ev":""}"><th ${r.onRow?`data-r="${i}" style="cursor:pointer"`:""}>${esc(r.l)}</th>${r.v.map((v,j) => v == null ? `<td class="x"></td>` :
      `<td data-i="${i}" data-j="${j}" style="background:color-mix(in srgb, ${r.c} ${Math.round(6+88*v)}%, var(--surface));color:${tinta(r.c, Math.round(6+88*v)/100)}" data-tip="${esc(r.tip?.[j] ?? "")}">${num && r.n?.[j] ? r.n[j] : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  el.querySelectorAll("td[data-i]").forEach(td => td.addEventListener("click", () => { const r = rows[+td.dataset.i]; r.on?.(+td.dataset.j); }));
  el.querySelectorAll("th[data-r]").forEach(th => th.addEventListener("click", () => rows[+th.dataset.r].onRow()));
}
const props = p => { const t = tempoTipo(p), tot = p.fim-p.ini; return Object.fromEntries(TIPOS.map(k=>[k, t[k]/tot])); };
function filaProp(el, grupos){ // grupos: [[rótulo, [pregações]]]
  el.innerHTML = `<div style="display:flex;flex-direction:column;gap:6px">${grupos.filter(g=>g[1].length).map(([l,ps]) => {
    const xs = ps.map(props), m = Object.fromEntries(TIPOS.map(k=>[k, xs.reduce((s,x)=>s+x[k],0)/xs.length]));
    return `<div style="display:grid;grid-template-columns:110px 1fr 24px;gap:8px;align-items:center;font-size:var(--t12)"><span class="muted">${esc(l)}</span><div class="fita" style="height:14px;cursor:default">${TIPOS.map(k=>`<div style="flex:${m[k]};background:var(--${k})" data-tip="${esc(l)} · ${NOME[k]} ${Math.round(100*m[k])}%"></div>`).join("")}</div><span class="muted">${ps.length}</span></div>`; }).join("")}</div>`;
}

function rodada2(){
  const E = F.filter(ok);
  // calor do sermão típico
  const B = 10, bins = [...Array(B).keys()];
  const segRows = ["leitura","explicacao","ilustracao","aplicacao","oracao"].map(k => {
    const v = bins.map(b => E.filter(p => { const tm = p.ini + (b+.5)/B*(p.fim-p.ini); return p.segs.some(s => s[0] <= tm && tm < s[1] && s[2] === k); }).length / (E.length||1));
    return {l: NOME[k], c: `var(--${k})`, v: v.map(x => x / (Math.max(...v)||1)), tip: v.map((x,b) => `${NOME[k]} em ${Math.round(100*x)}% dos sermões entre ${b*10}% e ${b*10+10}% do tempo`)};
  });
  const evRow = (l, f) => { const n = bins.map(() => 0); let tot = 0;
    for (const p of E) for (const t of f(p)) { if (t == null || t < p.ini || t > p.fim) continue; n[Math.min(B-1, Math.floor(B*(t-p.ini)/(p.fim-p.ini)))]++; tot++; }
    const mx = Math.max(...n)||1; return {l, ev:true, c:"var(--accent)", v:n.map(x=>x/mx), tip:n.map((x,b)=>`${l}: ${x} de ${tot} entre ${b*10}% e ${b*10+10}% do tempo`)}; };
  heat($("#gCalor"), bins, [...segRows, evRow("risos", p=>p.humor.map(h=>h[0])), evRow("versículos citados", p=>p.versos.map(v=>v[3])), evRow("autores citados", p=>p.autores.map(a=>a[1])), evRow("1ª menção a Cristo", p=>[p.cristo])], {colLab: b => b === 0 ? "início" : b === B-1 ? "fim" : ""});
  // tempo até o texto, por abertura
  const ate = p => { const s = p.segs.find(s=>s[2]==="leitura"); return s ? Math.max(0,(s[0]-p.ini)/60) : null; };
  hbars($("#gAteTexto"), conta(E.map(p=>p.abertura).filter(Boolean)).map(([k]) => { const ps = E.filter(p=>p.abertura===k && ate(p)!=null); return {l:ABERT[k]||k, v:mediana(ps.map(ate)) ?? 0, tip:`${ps.length} sermões`, c:"var(--leitura)", on: lista("Começa com: "+(ABERT[k]||k), ps)}; }).filter(i=>i.v!=null), {fmtv: v=>v.toLocaleString("pt-BR",{maximumFractionDigits:1})+" min"});
  // anatomia por gênero
  const ordemG = ["Lei","Históricos","Poesia e Sabedoria","Profetas","Evangelhos","Atos","Cartas","Apocalipse"];
  filaProp($("#gGenAnat"), ordemG.map(g => [g, E.filter(p=>p.genero===g)]));
  // pontos do esboço
  const np = conta(E.map(p=>p.esboco.length).filter(n=>n>0)).sort((a,b)=>a[0]-b[0]);
  const tres = E.filter(p=>p.esboco.length===3).length;
  hbars($("#gPontos"), np.map(([n,c]) => ({l:n+" pontos", v:c, on: lista("Esboços com "+n+" pontos", E.filter(p=>p.esboco.length===n))})));
  $("#gPontos").insertAdjacentHTML("afterbegin", E.length ? `<div class="big">${Math.round(100*tres/E.length)}%</div><p class="muted" style="margin:0 0 10px">dos sermões têm três pontos.</p>` : "");
  // ponte: livro do texto-base x livros citados
  const baseTop = porPreg(p => (p.base||[]).map(b=>b[0])).slice(0,10);
  const citTop = porPreg(p => p.versos.map(v=>v[0])).slice(0,12).map(x=>x[0]);
  heat($("#gPonte"), citTop, baseTop.map(([l,ps]) => { const n = citTop.map(c => ps.filter(p=>p.versos.some(v=>v[0]===c))), mx = ps.length;
    return {l:`${l} (${ps.length})`, c: D.livros.AT.includes(l) ? "var(--at)" : "var(--nt)", v: n.map((x,j) => citTop[j]===l ? null : x.length/mx), n: n.map(x=>x.length),
      tip: n.map((x,j)=>`Pregando ${l}, cita ${citTop[j]} em ${x.length} de ${ps.length} sermões`), on: j => abreLista(`Pregando ${l}, citando ${citTop[j]}`, n[j])}; }), {num:true});
  // doutrinas x ano
  const anosE = [...new Set(E.map(ano))].sort(), dTop = conta(E.flatMap(p=>p.doutrinas)).slice(0,10).map(x=>x[0]);
  heat($("#gDoutAno"), anosE, dTop.map(d => { const g = anosE.map(a => { const x = E.filter(p=>ano(p)===a); return [x.filter(p=>p.doutrinas.includes(d)), x.length]; });
    return {l:DOUT[d]||d, c:"var(--oracao)", v:g.map(([x,n])=>n?x.length/n:null), tip:g.map(([x,n],j)=>`${DOUT[d]||d} em ${x.length} de ${n} sermões de ${anosE[j]}`), on: j => abreLista(`${DOUT[d]||d} em ${anosE[j]}`, g[j][0])}; }), {colLab: a => String(a).slice(2)});
  // personagens x ano
  const pers = (D.personagens||[]).slice(0,14), anosP = [...new Set(P.map(ano))].sort();
  const mxP = Math.max(1, ...pers.flatMap(x => Object.values(x[2])));
  heat($("#gPers"), anosP, pers.map(([n,tot,porAno]) => ({l:`${n} (${tot})`, c:"var(--ilustracao)", v:anosP.map(a => (porAno[a]||0)/mxP), n:anosP.map(a=>porAno[a]||0),
    tip:anosP.map(a=>`${n}: ${porAno[a]||0} sermões em ${a}`), onRow: () => { $("#busca").value = n; busca(); }})), {colLab: a => String(a).slice(2), num:true});
  // ritmo por quarto
  const qs = E.filter(p=>p.wpm_q);
  hbars($("#gRitmo"), ["1º quarto","2º quarto","3º quarto","4º quarto"].map((l,i) => ({l, v: mediana(qs.map(p=>p.wpm_q[i])) ?? 0})), {fmtv: v=>Math.round(v)+" pal./min"});
  // gêmeas
  const vistos = new Set(), pares = [];
  for (const p of [...E].sort((a,b)=>(b.gemea?.[1]||0)-(a.gemea?.[1]||0))) { const o = P.find(x=>x.id===p.gemea?.[0]); if (!o || vistos.has(p.id) || vistos.has(o.id) || p.gemea[1] < .2) continue; vistos.add(p.id); vistos.add(o.id); pares.push([p,o,p.gemea[1]]); }
  $("#gGemeas").innerHTML = pares.length ? `<ul class="lista">${pares.slice(0,6).map(([a,b,s]) => `<li><span class="lk" data-id="${a.id}" style="cursor:pointer;color:var(--accent)">${esc(a.titulo)}</span> <span class="muted">${a.data.slice(0,4)}</span><br>e <span class="lk" data-id="${b.id}" style="cursor:pointer;color:var(--accent)">${esc(b.titulo)}</span> <span class="muted">${b.data.slice(0,4)} · semelhança ${Math.round(100*s)}%</span></li>`).join("")}</ul>` : vazio("Nenhum par parecido neste recorte.");
  roleta();
}

// "Se ele pregar este livro..."
function roleta(){
  const E = F.filter(ok), sel = $("#selRoleta"), por = porPreg(p => (p.base||[]).map(b=>b[0])).filter(x=>x[1].length>=2);
  const atual = sel.value; sel.innerHTML = por.map(([l,ps]) => `<option value="${esc(l)}">${esc(l)} (${ps.length})</option>`).join("");
  if (por.some(x=>x[0]===atual)) sel.value = atual;
  const ps = (por.find(x=>x[0]===sel.value)||[])[1] || [];
  if (!ps.length) { $("#gRoleta").innerHTML = vazio("Nenhum livro com duas ou mais pregações neste recorte."); return; }
  const ab = conta(ps.map(p=>p.abertura).filter(Boolean))[0], dt = conta(ps.flatMap(p=>p.doutrinas))[0], vc = conta(ps.flatMap(p=>[...new Set(p.versos.map(v=>v[0]))]).filter(l=>l!==sel.value))[0];
  const ate = mediana(ps.map(p => { const s = p.segs.find(s=>s[2]==="leitura"); return s ? (s[0]-p.ini)/60 : null; }).filter(v=>v!=null));
  const cr = mediana(ps.map(p=>p.cristo!=null ? Math.max(0,(p.cristo-p.ini)/60) : null).filter(v=>v!=null));
  const c = (rot, val, txt) => `<div class="cartao"><div class="rot">${rot}</div><div class="val">${val}</div><p>${txt||""}</p></div>`;
  $("#gRoleta").innerHTML = [
    c("Pregações", ps.length, `<span class="lk" id="rLista">ver a lista</span>`),
    ab ? c("Costuma começar com", ABERT[ab[0]]||ab[0], `${ab[1]} de ${ps.length} vezes.`) : "",
    ate != null ? c("Lê o texto aos", ate.toLocaleString("pt-BR",{maximumFractionDigits:1})+" min", "Mediana, contada do início do sermão.") : "",
    c("Ilustrações", mediana(ps.map(p=>p.ilus.length)), "Por sermão, na mediana."),
    cr != null ? c("Fala de Cristo aos", cr.toLocaleString("pt-BR",{maximumFractionDigits:1})+" min", "Primeira menção, na mediana.") : "",
    dt ? c("Doutrina que mais volta", DOUT[dt[0]]||dt[0], `Em ${dt[1]} das ${ps.length}.`) : "",
    vc ? c("Livro que mais chama junto", vc[0], `Citado em ${vc[1]} das ${ps.length}.`) : "",
  ].join("");
  $("#rLista").addEventListener("click", () => abreLista(sel.value, ps));
}
$("#selRoleta").addEventListener("change", roleta);

// jogo: de que ano é esta frase?
const Q = {pool: P.filter(p => ok(p) && p.frase?.texto && p.frase.texto.length >= 40 && p.frase.texto.length <= 240), atual: null, n: 0, erro: 0, feito: false};
const anosQ = [...new Set(P.map(ano))].sort();
$("#qAno").min = anosQ[0]; $("#qAno").max = anosQ[anosQ.length-1]; $("#qAno").step = 1;
$("#qEixo").innerHTML = `<span>${anosQ[0]}</span><span>${anosQ[anosQ.length-1]}</span>`;
const qPal = () => $("#qPalpite").textContent = "Seu palpite: " + $("#qAno").value;
$("#qAno").addEventListener("input", qPal);
function qNova(){ Q.atual = Q.pool[Math.floor(Math.random()*Q.pool.length)]; Q.feito = false; $("#qFrase").textContent = "“" + Q.atual.frase.texto + "”"; $("#qAno").value = Math.round((anosQ[0]+anosQ[anosQ.length-1])/2); $("#qRes").innerHTML = ""; qPal(); }
$("#qOk").addEventListener("click", () => { if (Q.feito || !Q.atual) return; Q.feito = true; const p = Q.atual, d = Math.abs(+$("#qAno").value - ano(p)); Q.n++; Q.erro += d;
  $("#qRes").innerHTML = `${d === 0 ? "<b>Na mosca!</b>" : d === 1 ? "<b>Quase:</b> errou por um ano." : `<b>Errou por ${d} anos.</b>`} Foi em ${p.data.slice(0,4)}, em <span class="lk" data-id="${p.id}" style="cursor:pointer;color:var(--accent)">${esc(p.titulo)}</span>. <a href="${yt(p.id,p.frase.t_s)}" target="_blank">Ouvir a frase ▶</a>`;
  $("#qPlacar").textContent = `${Q.n} ${Q.n===1?"rodada":"rodadas"} · erro médio de ${(Q.erro/Q.n).toLocaleString("pt-BR",{maximumFractionDigits:1})} ano(s)`; });
$("#qProx").addEventListener("click", qNova);
if (Q.pool.length) qNova();

$("#surpresa").addEventListener("click", () => { const E = F.filter(ok); if (E.length) abreFicha(E[Math.floor(Math.random()*E.length)].id); });

// ---------- tooltip ----------
const tip = $("#tip");
document.addEventListener("mousemove", e => { const el = e.target.closest("[data-tip]"); if (!el) { tip.style.opacity = 0; return; }
  tip.textContent = el.dataset.tip; tip.style.opacity = 1;
  const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8), y = e.clientY + 16 + tip.offsetHeight > innerHeight ? e.clientY - tip.offsetHeight - 10 : e.clientY + 16;
  tip.style.left = x+"px"; tip.style.top = y+"px"; });

function render(){
  kpis(); linha(); canon(); palavra(); anatomia(); cristo(); audiencia(); voz(); tabela(); rodada2();
  for (const f of UI.depois) try { f(F); } catch (e) { console.error(e); }
}
// globais que ui/*.js e 3d/*.js usam (as funções declaradas já são globais: tempoTipo, abreFicha, abreLista, abrePainel...)
Object.assign(window, {P, D, ok, NOME, TIPOS, mmss, yt, esc, carregaT, tinta});
const nAula = P.filter(p=>p.segs && p.tipo && p.tipo!=="sermao").length, semT = P.filter(p=>!p.segs).length, nc = P.filter(p=>p.segs && p.confirmado===false).length;
$("#aviso").innerHTML = `Como foi feito: ${P.length} pregações do Carlitos no canal da IPGII no YouTube, de ${P[0].data.slice(0,4)} a ${P[P.length-1].data.slice(0,4)}, sem as aulas de EBD e sem os vídeos de outras igrejas. As visualizações foram lidas em ${D.gerado}. A transcrição é a legenda automática do YouTube. Cada sermão foi lido por um modelo de linguagem, que marcou o início e o fim do sermão, as funções de cada trecho, as ilustrações, as aplicações, os versículos e os autores citados; os versículos foram conferidos contra a tabela de capítulos da Bíblia. Os números que vêm dessa leitura são estimativas, não medição exata. ${semT ? semT+" pregação(ões) sem legenda automática ficaram fora das análises (aparecem só na linha do tempo e no índice). " : ""}${nAula ? nAula+" vídeo(s) que a leitura identificou como aula (EBD ou curso), e não sermão, também ficaram fora das análises. " : ""}${nc ? nc+" vídeo(s) em que a leitura não confirmou o Carlitos como pregador também ficaram fora. " : ""}Bordões e palavras que chegaram e saíram foram contados por script sobre o texto inteiro.`;
// primeiro render depois de todos os scripts clássicos (ui/*.js já registraram UI.depois)
document.addEventListener("DOMContentLoaded", filtra);
