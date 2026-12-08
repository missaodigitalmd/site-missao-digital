// ===== componentes da jornada (CONCEITO.md): trilha, bastidor, legenda, selo, celular, janela, conversa =====
const at=(t,fn)=>gsap.delayedCall(t,fn);
const ICO={
  ok:'<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  lock:'<svg class="ic" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
  open:'<svg class="ic" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 017.6-1.8"/></svg>',
  play:'<svg class="ic" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.6-9 9-9 9z"/></svg>',
  com:'<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 01-11.6 7.2L4 20l1-4.6A8 8 0 1121 12z"/></svg>',
  send:'<svg viewBox="0 0 24 24"><path d="M21 4L3 11l7 3 3 7z"/></svg>',
};

// ---- camadas fixas: o bastidor (abaixo das telas) e a trilha (acima do bastidor) ----
const ESTACOES=['Post','Direct','Página e pagamento','Boas-vindas','Bastidores','Aulas','Se parar','Diagnóstico','Mentoria','Acesso'];
const X0=150,DX=180;
(function(){
  const b=document.createElement('div');b.id='bast';b.className='layer';$('#dark').before(b);
  const t=document.createElement('div');t.id='trilha';
  let d=`M${X0-110} 61`;ESTACOES.forEach((_,i)=>{const x=X0+i*DX;d+=` C${x-DX/2} ${i%2?40:82}, ${x-DX/2} ${i%2?82:40}, ${x} 61`});d+=` L${X0+9*DX+110} 61`;
  t.innerHTML=`<svg width="1920" height="150"><path d="${d}" fill="none" stroke="#e4dccb" stroke-width="10" stroke-linecap="round"/><path id="trilhaFeita" d="${d}" fill="none" stroke="#fbb520" stroke-width="10" stroke-linecap="round"/></svg>`+
    ESTACOES.map((n,i)=>`<div class="est" style="left:${X0+i*DX}px"><i>${i+1}</i><span>${n}</span></div>`).join('');
  $('#dark').before(t);
  const p=$('#trilhaFeita'),L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.dataset.L=L;
})();
// n: 0 esconde a trilha; 1 a 10 acende a estação; 11 acende todas
function etapa(n,d=1){
  const t=$('#trilha');gsap.to(t,{opacity:n?1:0,duration:.6,overwrite:true});
  t.querySelectorAll('.est').forEach((e,i)=>{e.classList.toggle('feita',i<n-1||n>10);e.classList.toggle('agora',i===n-1)});
  const p=$('#trilhaFeita'),L=+p.dataset.L,tot=2*110+9*DX,x=n>10?tot:(n?110+(n-1)*DX:0);
  gsap.to(p,{strokeDashoffset:L*(1-x/tot),duration:d,ease:'power2.inOut',overwrite:true});
}
function bast(on,d=1.2){document.body.classList.toggle('bast',on);gsap.to('#bast',{opacity:on?1:0,duration:d});if(on)amb('bastidor',.18,2);else ambOff(1.5)}

// ---- legenda à esquerda: kicker, frase, apoio (todos editáveis) ----
function cap(k,h,{x=110,y=330,w=600,p=''}={}){
  h=ovT(nk(),h);const n=el(`<div class="cap" style="left:${x}px;top:${y}px;width:${w}px"><div class="k">${k}</div><div class="h t">${h}</div>${p?`<div class="p">${p}</div>`:''}</div>`,'t');
  gsap.from(n.children,{opacity:0,y:30,duration:.8,stagger:.15,ease:'power3.out'});return n}
// selo "a decidir" (disc: o discreto, "a confirmar")
function selo(txt,{x=110,y=760,rot=-3,t=.9,disc=false,rot0=0,cab}={}){
  txt=ovT(nk(),txt);const n=el(`<div class="selo${disc?' disc':''}" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><b>${cab||(disc?'a confirmar com o contador':'a decidir')}</b><span class="t">${txt}</span></div>`,'t');
  gsap.set(n,{opacity:0});
  at(t,()=>{gsap.fromTo(n,{opacity:0,scale:disc?1:1.8},{opacity:1,scale:1,duration:disc?.8:.32,ease:disc?'power2.out':'power4.in',onComplete:()=>{if(!disc){shake(5,.2)}}});if(!disc)sfx('click',.9)});
  return n}
function tag(txt,x,y,{nat=false,t=0}={}){const n=el(`<div class="nosso${nat?' nat':''}" style="left:${x}px;top:${y}px">${txt}</div>`);gsap.from(n,{opacity:0,y:-10,duration:.5,delay:t});return n}

// ---- celular e janela ----
function fone({x=1180,y=185,cls='',ap='',hora='20:14',s=1,from='up'}={}){
  const n=el(`<div class="fone ${cls}" style="left:${x}px;top:${y}px;transform:scale(${s});transform-origin:top left"><div class="scr"><div class="notch"></div><div class="sb"><span>${hora}</span><span>●●● ▮</span></div>${ap}</div></div>`);
  if(from==='up')gsap.from(n,{y:120,opacity:0,duration:.9,ease:'power3.out'});
  return n.querySelector('.scr')}
const apWa=(nome='PI Academy',sub='conta comercial')=>`<div class="ap"><div class="av"></div><div>${nome}<small>${sub}</small></div></div>`;
const apDm=()=>`<div class="ap"><div class="av"></div><div>piacademy<small>PI Academy</small></div></div>`;
function janela({x=730,y=190,w=1090,h=840,url='',html='',sim=true,from='up'}={}){
  const n=el(`<div class="jan" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="chrome"><div class="dots"><i></i><i></i><i></i></div><div class="url">${url}</div></div><div class="vp">${html}${sim?'<span class="sim">simulação</span>':''}</div></div>`);
  if(from==='up')gsap.from(n,{y:100,opacity:0,duration:.9,ease:'power3.out'});
  return n}

// ---- conversa: as bolhas chegam uma a uma (de: 'ela' é a Júlia, o resto é a PI Academy) ----
// itens: [{de,t,h,p,dig,dm,card,dia}] ; p = segundos até a próxima ; dig = mostrar "digitando" antes
function conversa(scr,itens,{t0=.8,passo=1.6,dm=false}={}){
  const c=document.createElement('div');c.className='chat';scr.appendChild(c);
  let t=t0;
  itens.forEach(it=>{
    if(it.dia){const d=document.createElement('div');d.className='dia';d.textContent=it.dia;d.style.display='none';c.appendChild(d);at(t,()=>{d.style.display='';c.appendChild(d)});t+=.3;return}
    const b=document.createElement('div');b.className='bl'+(it.de==='ela'?' eu':'')+(dm?' dm':'');
    b.innerHTML=(it.card?`<span class="card"><i></i><b>${it.card}</b><small>página do curso · PI Academy</small></span>`:'')+it.t+(it.h?`<span class="hr">${it.h}${it.de==='ela'?' ✓✓':''}</span>`:'');
    b.style.display='none';c.appendChild(b);
    let dg=null;
    if(it.dig&&it.de!=='ela'){dg=document.createElement('div');dg.className='dig';dg.innerHTML='<i></i><i></i><i></i>';dg.style.display='none';c.appendChild(dg);
      at(t,()=>{dg.style.display='flex'});t+=.9}
    at(t,()=>{if(dg)dg.remove();b.style.display='';c.appendChild(b);gsap.from(b,{opacity:0,y:24,scale:.96,duration:.4,ease:'back.out(1.6)'});sfx(it.de==='ela'?'pop':'notif',.55)});
    t+=it.p||passo;
  });
  return t}
