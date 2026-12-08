// Uma batida por toque de ESPAÇO. A fala de cada uma está no roteiro.md, na mesma ordem.
// Componentes em modulos/jornada.js: etapa, bast, cap, selo, tag, fone, janela, conversa, at.
function cena(est,b=false){clearUI();dark(0,.8);glow(0,.5);particles('none',0,.5);etapa(est);bast(b)}
const NAV=(on='Meus cursos')=>`<div class="nav"><span class="logo"><i></i>PI Academy</span><span class="links">${['Início','Meus cursos','Cursos','Comunidade'].map(l=>`<span class="${l===on?'on':''}">${l}</span>`).join('')}</span><span class="av j me" style="width:40px;height:40px;font-size:15px">JS</span></div>`;
const AULAS=['Por que contar histórias','A história e quem ouve','Contar, perguntar, ouvir','Recontar em grupo','Levar para a sua igreja'];
const VITRINE=[['t3','Antropologia para o campo transcultural','Missões e Cultura'],['t2','Captação de recursos para a missão','Gestão e Liderança'],['t4','Empreender com propósito','Empreendedorismo']];
const thumbLk=([c,n,a])=>`<div><div class="thumb ${c} locked"><span class="lk">${ICO.lock.replace('class="ic"','class="ic" style="color:#fff"')}</span><span>${n}<small>${a}</small></span></div></div>`;
function cursor(n,x0,y0,x1,y1,t=1){const c=document.createElement('div');c.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:34px;height:34px;z-index:20`;
  c.innerHTML='<svg viewBox="0 0 24 24" width="34" height="34"><path d="M4 2l16 10-7 1.5L9.5 21z" fill="#111" stroke="#fff" stroke-width="1.5"/></svg>';n.appendChild(c);
  gsap.to(c,{left:x1,top:y1,duration:1,delay:t,ease:'power2.inOut'});return c}
const pulsa=(e,t)=>at(t,()=>{sfx('click',.9);gsap.fromTo(e,{scale:.93},{scale:1,duration:.35,ease:'back.out(3)'})});

const BEATS=[
 // 0 espera
 {n:'espera',f(){clearUI();dark(1,.3);etapa(0);bast(false);ambOff(.5);glow(0,.3);$('#hint').style.display='block'}},

 // ---------- abertura ----------
 {n:'abertura',f(){cena(0);
   const n=el(`<div style="position:absolute;left:0;right:0;top:250px;text-align:center"><div style="width:190px;height:166px;margin:0 auto 40px;background:url(assets/pi-logo.webp) center/contain no-repeat"></div></div>`);
   gsap.from(n,{opacity:0,scale:.85,duration:1.2,ease:'power3.out'});
   title('Do post ao fim do acesso',{y:520,size:96,kick:'PI Academy · a jornada de quem chega',from:'up'});
   const s=el(`<div style="position:absolute;left:0;right:0;top:760px;text-align:center;font:600 30px/1.4 Montserrat;color:#777">O que a pessoa vê, o que acontece por trás, e o que a mesa ainda decide</div>`);
   gsap.from(s,{opacity:0,y:20,duration:1,delay:1})}},
 {n:'a trilha',f(){cena(0);gsap.set('#trilhaFeita',{strokeDashoffset:+$('#trilhaFeita').dataset.L});etapa(11,3.2);
   title('Dez passos, uma pessoa',{y:400,size:92,kick:'vamos seguir a Júlia',from:'up'});
   const s=el(`<div style="position:absolute;left:0;right:0;top:600px;text-align:center;font:600 30px/1.4 Montserrat;color:#777">Aluna fictícia. Curso de exemplo: Nações e Narrações, R$ 1.000.</div>`);gsap.from(s,{opacity:0,duration:1,delay:1.2});
   const leg=el(`<div style="position:absolute;left:0;right:0;top:760px;display:flex;justify-content:center;gap:40px;font:700 22px/1 Montserrat;color:#555"><span style="display:flex;align-items:center;gap:12px"><b style="display:inline-block;padding:8px 12px;border:3px solid #fe7003;border-radius:8px;color:#fe7003;font-size:15px;letter-spacing:.18em">A DECIDIR</b> ponto que a mesa escolhe hoje</span><span style="display:flex;align-items:center;gap:12px"><b style="display:inline-block;padding:8px 12px;background:#fe7003;border-radius:6px;color:#fff;font-size:15px;letter-spacing:.08em">AJUSTE NOSSO</b> montamos sobre a plataforma</span></div>`);
   gsap.from(leg,{opacity:0,y:20,duration:.8,delay:2.2})}},

 // ---------- 1. post ----------
 {n:'1 o post',f(){cena(1);
   cap('Dia 0 · 20h14 · Instagram','A Júlia vê um post da <em>PI Academy</em>',{p:'Na conta única da PI Academy, em collab com o professor.'});
   const s=fone({ap:`<div class="ig-post"><div class="ig-h"><div class="av"></div>piacademy <span style="color:#888;font-weight:500">· com o professor</span></div>
     <div class="ig-img"><div class="tg">Curso com mentoria</div><div class="tt">Nações e Narrações</div><div class="st">Como contar a história de Deus para quem nunca ouviu.</div></div>
     <div class="ig-ac">${ICO.heart.replace('<svg','<svg id="cor"')}${ICO.com}${ICO.send}</div>
     <div class="ig-tx"><b>piacademy</b> Turma nova aberta. Comente QUERO e a gente te manda os detalhes.</div><div class="ig-cm"></div></div>`});
   at(1.6,()=>{sfx('pop',.5);$('#cor').classList.add('on');gsap.from('#cor',{scale:1.6,duration:.4,ease:'back.out(3)'})})}},
 {n:'1 ela comenta',f(){cena(1);
   cap('Dia 0 · 20h15 · Instagram','Ela <em>comenta</em>',{p:'Uma palavra basta para começar a conversa.'});
   const s=fone({from:'none',ap:`<div class="ig-post"><div class="ig-h"><div class="av"></div>piacademy</div>
     <div class="ig-img" style="height:300px"><div class="tg">Curso com mentoria</div><div class="tt">Nações e Narrações</div></div>
     <div class="ig-ac">${ICO.heart.replace('<svg','<svg class="on"')}${ICO.com}${ICO.send}</div>
     <div class="ig-tx"><b>piacademy</b> Turma nova aberta. Comente QUERO e a gente te manda os detalhes.</div>
     <div class="ig-cm"><div id="c1" style="opacity:0"><span class="av j">JS</span><span><b>julia.souza</b> <span id="ct"></span></span></div>
     <div id="c2" class="rp" style="opacity:0"><span class="av"></span><span><b>piacademy</b> Júlia, mandamos os detalhes no seu direct.</span></div></div></div>`});
   at(.8,()=>{$('#c1').style.opacity=1;sfx('digita',.5);const w='QUERO! Tenho interesse.';let i=0;const tk=()=>{$('#ct').textContent=w.slice(0,++i);if(i<w.length)at(.07,tk)};tk()});
   at(3.4,()=>{sfx('notif',.5);gsap.to('#c2',{opacity:1,duration:.5});gsap.from('#c2',{y:16,duration:.5})})}},

 // ---------- 2. direct ----------
 {n:'2 o direct',f(){cena(2);
   cap('Dia 0 · 20h15 · Direct','Segundos depois, o <em>link</em> chega no direct');
   const s=fone({ap:apDm()});
   conversa(s,[{t:'Oi, Júlia! Que bom que o Nações e Narrações chamou a sua atenção.',h:'20:15'},
     {t:'Aqui está a página do curso, com as aulas, o professor e como funciona a mentoria:',card:'Nações e Narrações',h:'20:15'},
     {t:'Se ficar alguma dúvida, é só responder esta mensagem. A gente lê e responde.',h:'20:15'}],{dm:true,passo:1.5});
   selo('Quem manda o link: uma ferramenta pronta (tipo ManyChat) ou o próprio agente?',{x:110,y:640,t:5})}},
 {n:'2 ferramenta ou agente',f(){cena(2);
   cap('Passo 2 · a decidir','Quem responde o <em>comentário</em>?',{y:200,w:1700});
   const col=(x,tt,sub,itens,c)=>{const n=el(`<div class="lista" style="left:${x}px;top:400px;width:780px"><div style="flex-direction:column;gap:6px;border-top:8px solid ${c}"><b style="font:800 34px/1.2 Montserrat">${tt}</b><small style="font-size:19px">${sub}</small></div>${itens.map(i=>`<div>${ICO.ok.replace('class="ic"','class="ic" style="color:'+c+';margin-top:4px"')}<span>${i}</span></div>`).join('')}</div>`);
     gsap.from(n.children,{opacity:0,y:30,duration:.6,stagger:.12,delay:x>500?.6:0});return n};
   col(110,'Ferramenta pronta','tipo ManyChat',['Funciona desde o primeiro dia','Respostas montadas por palavra-chave','Mensalidade à parte, cobrada em dólar'],'#5a6b84');
   col(1030,'O próprio agente','o mesmo que cuida da aluna depois',['Conversa e tira dúvida, não só manda o link','Mora no servidor do Hub, com o cérebro da PI','Precisa da ligação oficial com o Instagram, ainda a montar'],'#7f8c3d');
   selo('Ferramenta pronta ou o agente?',{x:760,y:890,rot:-2,t:2.2})}},

 // ---------- 3. página e pagamento ----------
 {n:'3 a página do curso',f(){cena(3);
   cap('Dia 0 · 20h22 · página do curso','Ela lê a página e decide',{p:'Ementa, professor, mentoria e o preço.'});
   const j=janela({url:'<b>PI Academy</b> · endereço próprio/cursos/nacoes-e-narracoes',html:`<div class="ui">${NAV('Cursos')}
     <div style="display:grid;grid-template-columns:1.45fr 1fr;gap:26px;padding:28px">
      <div><div class="thumb t1" style="aspect-ratio:auto;height:250px;font-size:46px;padding:28px">Nações e Narrações<small style="font-size:19px;margin-top:8px">Comunicação e Oralidade · curso com mentoria</small></div>
       <div class="card" style="padding:22px 24px;margin-top:20px"><b style="font-size:21px">O que você vai aprender</b>
       ${['Contar a história bíblica inteira, em ordem','Perguntar antes de explicar','Fazer o grupo recontar com as próprias palavras','Usar na igreja, na célula e no campo'].map(t=>`<div style="display:flex;gap:10px;margin-top:10px;font-size:17px">${ICO.ok.replace('class="ic"','class="ic" style="color:#14a08c"')}${t}</div>`).join('')}</div></div>
      <div class="card" style="padding:26px;display:flex;flex-direction:column;gap:14px">
       <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip pi">5 aulas gravadas</span><span class="chip pi">e-book</span><span class="chip pi">mentoria</span></div>
       <div style="font:900 52px/1 Montserrat;letter-spacing:-.03em;margin-top:6px">R$ 1.000</div><div style="font-size:14px;color:#999;margin-top:-6px">valor de exemplo</div>
       <span class="btn y" id="qb" style="padding:20px;font-size:21px">Quero este curso</span>
       <div style="font-size:15px;color:#777;text-align:center">Pix, cartão ou boleto</div>
       <div style="display:flex;gap:12px;align-items:center;margin-top:auto;border-top:1px solid #eee;padding-top:16px"><span class="av p">P</span><div><b>Professor do curso</b><div style="font-size:14px;color:#888">Comunicação e Oralidade</div></div></div></div></div></div>`});
   const v=j.querySelector('.vp');cursor(v,500,700,860,318,1.4);pulsa($('#qb'),2.5)}},
 {n:'3 o checkout',f(){cena(3);
   cap('Dia 0 · 20h24 · pagamento','Pix, cartão ou boleto, <em>no Asaas</em>',{p:'A página de pagamento é do Asaas, com o nome da PI Academy.'});
   const j=janela({url:'<b>asaas.com</b> · página de pagamento',html:`<div class="ck">
     <div class="l"><div style="display:flex;gap:12px;align-items:center;font:800 22px Montserrat;color:#5c672a"><span class="av" style="width:52px;height:52px"></span>PI Academy</div>
      <div style="font:800 34px/1.15 Montserrat;letter-spacing:-.02em;margin-top:30px">Nações e Narrações</div><div style="color:#777;margin-top:6px;font-size:18px">Curso completo com mentoria</div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #eee;margin-top:36px;padding-top:20px"><span style="color:#777">Total</span><b style="font:900 42px Montserrat">R$ 1.000,00</b></div>
      <div style="margin-top:36px"><div class="fld"><small>Nome</small>Júlia Souza</div><div class="fld"><small>E-mail</small>julia@exemplo.com</div></div></div>
     <div class="r" style="position:relative"><b style="font-size:20px">Como você quer pagar?</b><div class="tabs"><span class="on">Pix</span><span>Cartão</span><span>Boleto</span></div>
      <div class="qr"></div><div style="text-align:center"><span class="btn" style="background:#0030b9;color:#fff;display:inline-block;padding:15px 26px;border-radius:11px;font:700 18px Montserrat">Copiar código Pix</span></div>
      <div style="text-align:center;color:#999;font-size:14px;margin-top:22px">Pagamento processado pelo Asaas</div></div>
     <div class="ok"><i>${ICO.ok}</i>Pagamento confirmado<span style="font:600 22px Montserrat;color:#666">R$ 1.000,00 · Pix · 20h31</span></div></div>`});
   const tb=j.querySelectorAll('.tabs span');[1,2,0].forEach((k,i)=>at(1+i*.9,()=>{tb.forEach(e=>e.classList.remove('on'));tb[k].classList.add('on');sfx('click',.6)}));
   at(4.2,()=>{gsap.to(j.querySelector('.ok'),{opacity:1,duration:.5});gsap.from(j.querySelector('.ok i'),{scale:0,duration:.6,ease:'back.out(2.5)'});sfx('moeda',.8)})}},

 // ---------- 4. boas-vindas ----------
 {n:'4 o que sai depois',f(){cena(4);
   cap('Dia 0 · 20h31 · o pagamento caiu','O que chega <em>para ela</em>',{y:230,w:1700});
   const n=el(`<div class="lista" style="left:110px;top:390px;width:1180px">
     <div><i class="wa">WhatsApp</i><span>Boas-vindas e o acesso<small>na hora · PI Academy</small></span></div>
     <div><i class="ml">E-mail</i><span>O acesso por escrito, para guardar<small>na hora · PI Academy</small></span></div>
     <div><i class="as">E-mail</i><span>Comprovante do pagamento<small>na hora · Asaas, com o nome da PI Academy</small></span></div>
     <div><i class="nf">E-mail</i><span>Nota fiscal<small>no prazo que o contador definir · quem emite</small></span></div></div>`);
   gsap.from(n.children,{opacity:0,x:-40,duration:.6,stagger:.35,ease:'power3.out'});
   selo('Em nome de quem: a escola, o agente com nome próprio ou o professor?',{x:1340,y:420,rot:3,t:2})}},
 {n:'4 WhatsApp',f(){cena(4);
   cap('Dia 0 · 20h31 · WhatsApp','As <em>boas-vindas</em> chegam antes de ela fechar o checkout',{p:'Pela linha de alunos da PI Academy.'});
   const s=fone({cls:'wa',ap:apWa(),hora:'20:31'});
   conversa(s,[{dia:'hoje'},{t:'Júlia, que alegria ter você na PI Academy! O seu pagamento do curso Nações e Narrações foi confirmado.',h:'20:31',dig:true},
     {t:'O seu acesso já está liberado. Entre por aqui: <a>acessar a PI Academy</a><br>O login é o seu e-mail, e a senha você cria no primeiro acesso.',h:'20:31',dig:true},
     {t:'Comece pela Aula 1, que tem 18 minutos. Este número é da PI Academy: qualquer dúvida, escreva aqui. Que Deus use este tempo de estudo na sua caminhada.',h:'20:31',dig:true},
     {de:'ela',t:'Obrigada! Vou começar amanhã cedo.',h:'20:33'}],{passo:1.3})}},
 {n:'4 e-mail',f(){cena(4);
   cap('Dia 0 · 20h31 · e-mail','E o <em>acesso por escrito</em>, para guardar',{p:'O comprovante vem do Asaas, no mesmo minuto.'});
   const j=janela({url:'<b>caixa de entrada</b> · julia@exemplo.com',html:`<div class="mail"><div class="lst">
     <div class="it on"><b>PI Academy</b>Seu acesso ao Nações e Narrações<br><span style="font-size:13px">20:31</span></div>
     <div class="it" id="m2" style="opacity:0"><b>Asaas · PI Academy</b>Comprovante de pagamento<br><span style="font-size:13px">20:31</span></div></div>
     <div class="rd"><h4>Seu acesso ao Nações e Narrações</h4><div class="de">PI Academy · para julia@exemplo.com</div>
     <p>Olá, Júlia,</p><p>O seu lugar no curso Nações e Narrações está garantido, e o acesso já está liberado.</p>
     <p><span class="ui"><span class="btn pi" style="font-size:17px">Entrar na PI Academy</span></span></p>
     <p>Login: este e-mail. A senha você cria no primeiro acesso.</p>
     <p>O que vem pela frente: cinco aulas gravadas, o material em PDF, um formulário de diagnóstico no fim e a mentoria com o professor, que você marca depois de concluir as aulas.</p>
     <p>Bons estudos,<br>Equipe PI Academy</p></div></div>`});
   at(2.2,()=>{sfx('notif',.5);gsap.to('#m2',{opacity:1,duration:.5});gsap.from('#m2',{x:-30,duration:.5})})}},

 // ---------- 5. bastidores ----------
 {n:'5 o bastidor',f(){cena(5,true);sfx('whoosh',.7);
   title('O que a Júlia não vê',{y:420,size:110,kick:'bastidores',from:'up'});
   const s=el(`<div style="position:absolute;left:0;right:0;top:640px;text-align:center;font:600 30px/1.4 Montserrat;color:#aaa">Do mesmo pagamento de R$ 1.000</div>`);gsap.from(s,{opacity:0,duration:1,delay:1})}},
 {n:'5 o dinheiro dividido',f(){cena(5,true);
   cap('Bastidores · na hora do pagamento','Entra <em>já dividido</em>',{y:200,w:600});
   const m=el(`<div class="moeda"><small>Júlia pagou</small><b>R$ 1.000</b></div>`);gsap.from(m,{y:-300,opacity:0,duration:.8,ease:'bounce.out'});at(.5,()=>sfx('moeda',.8));
   const C=[[110,60,'Professor','R$ 600','direto na conta dele'],[545,20,'Gestão do Hub','R$ 200','quem opera a escola'],[980,12,'Pioneiros','R$ 120','a parte da missão'],[1415,8,'Tributos','R$ 80','impostos de quem emite']];
   const sv=el(`<svg style="position:absolute;left:0;top:0" width="1920" height="1080">${C.map(([x])=>`<path d="M960 400 C960 500, ${x+185} 500, ${x+185} 600" fill="none" stroke="#fbb520" stroke-width="5" stroke-dasharray="8 10"/>`).join('')}</svg>`);
   sv.querySelectorAll('path').forEach((p,i)=>{gsap.from(p,{opacity:0,duration:.6,delay:1.4+i*.25});gsap.to(p,{strokeDashoffset:-180,duration:3,repeat:-1,ease:'none'})});
   C.forEach(([x,pc,nm,vl,ob],i)=>{const c=el(`<div class="conta${i===3?' trib':''}" style="left:${x}px"><div class="pc"><span>0</span>%</div><div class="nm">${nm}</div><div class="vl">${vl}</div><div class="ob">${ob}</div></div>`);
     gsap.from(c,{opacity:0,y:40,duration:.6,delay:1.6+i*.25});const o={v:0};gsap.to(o,{v:pc,duration:1.2,delay:1.8+i*.25,onUpdate:()=>c.querySelector('.pc span').textContent=Math.round(o.v)});
     at(1.8+i*.25,()=>sfx('pop',.4))});
   const nt=el(`<div style="position:absolute;left:1240px;top:270px;width:560px;font:500 19px/1.45 Montserrat;color:#9a9a9a">A divisão é feita pelo Asaas sobre o valor que fica depois da taxa dele: cerca de R$ 1 no Pix, cerca de R$ 30 no cartão à vista.</div>`);gsap.from(nt,{opacity:0,duration:1,delay:3.2})}},
 {n:'5 as notas',f(){cena(5,true);
   cap('Bastidores · depois do pagamento','Cada parte emite a <em>própria nota</em>',{y:200,w:620});
   const m=el(`<div class="moeda" style="opacity:.35"><small>Júlia pagou</small><b>R$ 1.000</b></div>`);
   const C=[[110,60,'Professor','R$ 600'],[545,20,'Gestão do Hub','R$ 200'],[980,12,'Pioneiros','R$ 120'],[1415,8,'Tributos','R$ 80']];
   C.forEach(([x,pc,nm,vl],i)=>{const c=el(`<div class="conta${i===3?' trib':''}" style="left:${x}px"><div class="pc">${pc}%</div><div class="nm">${nm}</div><div class="vl">${vl}</div>${i<3?`<div class="nota"><b>Nota fiscal</b>parte ${i===0?'do professor':i===1?'da gestão do Hub':'da Pioneiros'} · ${vl}<br><em>${ICO.ok.replace('class="ic"','class="ic" style="width:16px;height:16px;vertical-align:-3px"')} gerada e enviada</em></div>`:`<div class="ob">recolhidos por quem emite cada nota</div>`}</div>`);
     if(i<3)at(1+i*1.1,()=>{const nn=c.querySelector('.nota');gsap.fromTo(nn,{opacity:0,y:-60},{opacity:1,y:0,duration:.7,ease:'back.out(1.6)'});sfx('pop',.5)})});
   selo('Se cada parte emite a nota só da sua fatia, se a Júlia recebe uma nota de cada parte e como ficam os 8%.',{x:1250,y:250,rot:0,t:4.4,disc:true})}},
 {n:'5 o aviso que liga tudo',f(){cena(5,true);
   cap('Bastidores · em segundos','Um aviso <em>dispara o resto</em>',{y:200,w:900});
   const N=[[110,'Asaas','confirma o pagamento'],[560,'Servidor do Hub','o agente recebe o aviso'],[1010,'LearnHouse','cria a aluna e libera o curso'],[1460,'WhatsApp e e-mail','as boas-vindas saem']];
   const sv=el(`<svg style="position:absolute;left:0;top:0" width="1920" height="1080">${N.slice(0,3).map(([x])=>`<line x1="${x+300}" y1="560" x2="${x+450}" y2="560" stroke="#555" stroke-width="5"/><circle class="pk" cx="${x+300}" cy="560" r="10" fill="#fbb520"/>`).join('')}</svg>`);
   N.forEach(([x,b,s],i)=>{const n=el(`<div class="no${i>0&&i<3?' nos':''}" style="left:${x}px;top:470px"><b>${b}</b><span>${s}</span></div>`);gsap.from(n,{opacity:0,y:30,duration:.6,delay:i*.9})});
   sv.querySelectorAll('.pk').forEach((p,i)=>{gsap.set(p,{opacity:0});at(.5+i*.9,()=>{sfx('click',.5);gsap.fromTo(p,{attr:{cx:N[i][0]+300},opacity:1},{attr:{cx:N[i][0]+450},duration:.6,ease:'power1.in',onComplete:()=>gsap.to(p,{opacity:0,duration:.2})})})});
   tag('ajuste nosso',700,420,{t:3.2});tag('ajuste nosso',1150,420,{t:3.4});
   const nt=el(`<div style="position:absolute;left:560px;top:720px;width:850px;font:500 21px/1.5 Montserrat;color:#aaa;text-align:center">A liberação automática pela API do LearnHouse foi conferida no código. O teste real no servidor vem antes de prometer.</div>`);gsap.from(nt,{opacity:0,duration:1,delay:3.8})}},

 // ---------- 6. aulas ----------
 {n:'6 a plataforma',f(){cena(6);sfx('whoosh',.5);
   cap('Dia 1 · 7h10 · plataforma','Ela entra na <em>PI Academy</em>',{p:'O curso dela no alto. Os outros cursos da casa, com cadeado, logo abaixo.'});
   janela({url:'<b>PI Academy</b> · endereço próprio/meus-cursos',html:`<div class="ui">${NAV()}<div class="pad">
     <div style="font:800 32px Montserrat;letter-spacing:-.02em">Bom dia, Júlia</div>
     <div class="card" style="display:flex;gap:24px;padding:20px;margin-top:18px;align-items:center"><div class="thumb t1" style="width:290px;flex:none">Nações e Narrações</div>
      <div style="flex:1"><b style="font-size:22px">Nações e Narrações</b><div style="color:#888;font-size:16px">Aula 1 de 5 · ${AULAS[0]}</div><div class="bar" style="margin-top:14px"><i style="width:0"></i></div></div><span class="btn pi" id="cb">Começar ${ICO.play}</span></div>
     <div style="margin:28px 0 14px;font:800 22px Montserrat">Outros cursos da PI Academy</div>
     <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px">${VITRINE.map(thumbLk).join('')}</div></div></div>`});
   pulsa($('#cb'),2.4)}},
 {n:'6 as aulas',f(){cena(6);
   cap('Dias 1 a 3 · plataforma','Aula a aula',{p:'O vídeo fica fora do servidor e aparece dentro da aula. A barra mostra quanto já foi.'});
   const j=janela({url:'<b>PI Academy</b> · nacoes-e-narracoes/aula-2',html:`<div class="ui">${NAV()}
     <div style="display:flex;align-items:center;gap:14px;padding:14px 28px;background:#fff;border-bottom:1px solid #eee;font-size:16px"><b>Nações e Narrações</b><div class="bar" style="flex:1;max-width:340px"><i id="pb"></i></div><span id="pc" style="font-weight:800;color:#5c672a">0%</span></div>
     <div style="display:grid;grid-template-columns:1fr 330px">
      <div style="padding:24px 28px"><div style="aspect-ratio:16/9;border-radius:14px;background:linear-gradient(135deg,#2f3514,#11140a);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden"><span style="width:80px;height:80px;border-radius:50%;background:#fffe;display:flex;align-items:center;justify-content:center;color:#222">${ICO.play}</span></div>
       <div style="font:800 24px Montserrat;margin-top:16px" id="an">Aula 1 · ${AULAS[0]}</div></div>
      <div style="background:#fff;border-left:1px solid #eee;padding:18px">${AULAS.map((a,i)=>`<div class="aul" style="display:flex;gap:10px;align-items:center;padding:12px 6px;border-bottom:1px solid #f0f0ec;font-size:16px"><span class="ty" style="width:32px;height:32px;border-radius:8px;background:#f3f3ef;display:flex;align-items:center;justify-content:center;flex:none;color:#888">${i+1}</span>${a}</div>`).join('')}</div></div></div>`});
   const ls=j.querySelectorAll('.aul .ty');
   [0,1].forEach(i=>at(1.2+i*1.6,()=>{ls[i].style.background='#e0f4f1';ls[i].style.color='#16776a';ls[i].innerHTML=ICO.ok;sfx('pop',.5);
     gsap.to('#pb',{width:(i+1)*20+'%',duration:.8});$('#pc').textContent=(i+1)*20+'%';$('#an').textContent='Aula '+(i+2)+' · '+AULAS[i+1]}))}},

 // ---------- 7. se parar ----------
 {n:'7 os dias parados',f(){cena(7);
   cap('Dias 4 a 10','A vida aperta, e ela <em>para</em>',{y:220,w:1700,p:'O número grande conta os dias sem abrir aula.'});
   const n=el(`<div style="position:absolute;left:110px;top:430px;display:flex;gap:22px">${[...Array(7)].map((_,i)=>`<div class="dd" style="width:200px;height:220px;border-radius:18px;background:#fff;box-shadow:0 0 0 1px #0001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px"><span class="dl" style="font:800 20px Montserrat;color:#999;letter-spacing:.1em;text-transform:uppercase">dia ${i+4}</span><b style="font:900 64px Montserrat;color:#ddd">${i+1}</b><span class="sa" style="font:700 17px Montserrat;color:#c0283c;opacity:0">sem aula</span></div>`).join('')}</div>`);
   const dd=n.querySelectorAll('.dd');dd.forEach((d,i)=>at(.6+i*.55,()=>{sfx('relogio',.35);gsap.to(d,{background:'#f1ede4',duration:.3});gsap.to(d.querySelector('.sa'),{opacity:1,duration:.3});d.querySelector('b').style.color='#b9ae98'}));
   at(4.8,()=>{gsap.to(dd[6],{background:'#7f8c3d',duration:.4});dd[6].querySelector('b').style.color='#fff';dd[6].querySelector('.sa').style.color='#fff';dd[6].querySelector('.sa').textContent='o agente escreve';dd[6].querySelector('.dl').style.color='#eef1df';sfx('notif',.6)});
   selo('Depois de quantos dias sem aula o agente escreve? Proposta: 7.',{x:110,y:760,t:5.6})}},
 {n:'7 o agente escreve',f(){cena(7);
   cap('Dia 10 · 10h · WhatsApp','Ele escreve para <em>encorajar</em>, sem cobrar',{p:'Uma vez só, com o link direto para a aula em que ela parou.'});
   const s=fone({cls:'wa',ap:apWa(),hora:'10:02'});
   conversa(s,[{t:'Oi, Júlia, tudo bem? Faz uma semana que você não passa pelo Nações e Narrações, e a gente sentiu sua falta por lá.',h:'10:02'},
     {t:'Você parou na Aula 3, que tem 16 minutos. Quer que eu mande o link direto para ela? E se alguma coisa estiver atrapalhando, me conta. Posso ajudar.',h:'10:02',dig:true},
     {de:'ela',t:'A semana apertou, mas quero voltar.',h:'10:20'},
     {t:'Entendo. Aqui está a Aula 3: <a>abrir a Aula 3</a>. Dá para ouvir no celular, como um podcast. Quer que eu te lembre no sábado de manhã?',h:'10:21',dig:true},
     {de:'ela',t:'Quero sim.',h:'10:22'},
     {t:'Combinado. Sábado às 9h eu te escrevo.',h:'10:22',dig:true}],{passo:1.6})}},
 {n:'7 se ela não voltar',f(){cena(7);
   cap('Passo 7 · a decidir','E se ela <em>não voltar</em>?',{y:220,w:1700});
   const S=[['dia 7','O agente escreve','encoraja e oferece ajuda','#7f8c3d'],['o combinado','O lembrete','no dia e na hora que ela pediu','#7f8c3d'],['dia ?','Uma pessoa liga','quem? depois de quantos dias?','#fe7003']];
   S.forEach(([d,t,s,c],i)=>{const n=el(`<div style="position:absolute;left:${110+i*580}px;top:${560-i*90}px;width:520px;background:#fff;border-radius:18px;border-top:8px solid ${c};padding:26px;box-shadow:0 1px 2px #0001,0 0 0 1px #0000000d"><div style="font:800 17px Montserrat;letter-spacing:.14em;text-transform:uppercase;color:${c}">${d}</div><div style="font:800 34px/1.2 Montserrat;margin-top:8px">${t}</div><div style="font:500 21px/1.4 Montserrat;color:#777;margin-top:8px">${s}</div></div>`);
     gsap.from(n,{opacity:0,y:40,duration:.6,delay:i*.6})});
   selo('Quem liga se ela não voltar, e depois de quantos dias?',{x:1270,y:690,rot:-3,t:2.2})}},

 // ---------- 8. diagnóstico ----------
 {n:'8 concluiu',f(){cena(8);
   cap('Dia 38 · plataforma','Ela <em>conclui</em> as cinco aulas');
   const j=janela({url:'<b>PI Academy</b> · nacoes-e-narracoes',html:`<div class="ui">${NAV()}<div class="pad">
     <div style="display:flex;align-items:center;gap:18px"><b style="font:800 30px Montserrat">Nações e Narrações</b><span class="chip ok" id="cc" style="opacity:0;font-size:16px">${ICO.ok} curso concluído</span></div>
     <div style="display:flex;align-items:center;gap:14px;margin:16px 0 20px"><div class="bar" style="flex:1"><i id="pb" style="width:40%"></i></div><b id="pc" style="color:#5c672a">40%</b></div>
     <div class="card">${AULAS.map((a,i)=>`<div style="display:flex;gap:14px;align-items:center;padding:15px 20px;border-bottom:1px solid #f0f0ec;font-size:18px"><span class="ty" style="width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex:none;${i<2?'background:#e0f4f1;color:#16776a':'background:#f3f3ef;color:#888'}">${i<2?ICO.ok:i+1}</span>Aula ${i+1} · ${a}</div>`).join('')}
     <div style="display:flex;gap:14px;align-items:center;padding:15px 20px;font-size:18px;color:#5c672a;font-weight:700"><span style="width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:#eef1df">${ICO.ok.replace('M5 12.5l4.5 4.5L19 7','M4 6h16M4 12h16M4 18h10')}</span>Formulário de diagnóstico</div></div></div></div>`});
   const ty=j.querySelectorAll('.ty');[2,3,4].forEach((k,i)=>at(.8+i*.7,()=>{ty[k].style.background='#e0f4f1';ty[k].style.color='#16776a';ty[k].innerHTML=ICO.ok;sfx('pop',.5);gsap.to('#pb',{width:(k+1)*20+'%',duration:.5});$('#pc').textContent=(k+1)*20+'%'}));
   at(3.1,()=>{sfx('sino',.7);gsap.to('#cc',{opacity:1,duration:.4});gsap.from('#cc',{scale:1.5,duration:.5,ease:'back.out(2)'})})}},
 {n:'8 o diagnóstico',f(){cena(8);
   cap('Dia 38 · formulário','O <em>diagnóstico</em> prepara a mentoria',{p:'Perguntas de exemplo. O que ele pergunta e quem lê ainda está na mesa.'});
   const Q=[['Onde você vai usar o que aprendeu?','No grupo de adolescentes da minha igreja, aos sábados.'],['Qual parte do curso foi mais difícil?','Fazer o grupo recontar sem eu corrigir toda hora.'],['O que você quer levar para a mentoria?','Como adaptar a história para quem nunca abriu a Bíblia.']];
   const j=janela({url:'<b>PI Academy</b> · nacoes-e-narracoes/diagnostico',html:`<div class="ui">${NAV()}<div class="pad" style="max-width:820px;margin:0 auto">
     <div style="font:800 30px Montserrat">Formulário de diagnóstico</div><div style="color:#888;margin-bottom:16px">Leva uns 10 minutos. O professor lê antes da mentoria.</div>
     ${Q.map(([q])=>`<div style="margin-top:16px"><b style="font-size:18px">${q}</b><div class="rs" style="margin-top:8px;border:1.5px solid #e1e1da;border-radius:11px;background:#fff;padding:13px 15px;min-height:52px;font-size:17px;color:#333"></div></div>`).join('')}
     <div style="margin-top:22px;text-align:right"><span class="btn pi" id="eb">Enviar diagnóstico</span></div></div></div>`});
   const rs=j.querySelectorAll('.rs');Q.forEach(([,a],i)=>at(.8+i*1.5,()=>{sfx('digita',.35);let k=0;const tk=()=>{rs[i].textContent=a.slice(0,k+=2);if(k<a.length)at(.03,tk)};tk()}));
   pulsa($('#eb'),5.6);
   selo('O que o diagnóstico pergunta, e quem lê?',{x:110,y:790,t:6.2})}},
 {n:'8 a agenda abre',f(){cena(8);
   cap('Dia 38 · logo depois','O envio <em>abre a agenda</em> da mentoria',{p:'Os horários são os que o professor deixou livres.'});
   const j=janela({url:'<b>PI Academy</b> · nacoes-e-narracoes/mentoria',html:`<div class="ui">${NAV()}<div class="pad" style="max-width:860px;margin:0 auto;text-align:center">
     <div id="lk" style="width:120px;height:120px;border-radius:50%;background:#fde8ea;color:#d8364c;display:flex;align-items:center;justify-content:center;margin:20px auto 18px">${ICO.lock.replace('class="ic"','class="ic" style="width:56px;height:56px"')}</div>
     <div style="font:800 32px Montserrat" id="lt">Mentoria com o professor</div><div style="color:#888;margin-top:6px" id="ls">Abre quando você enviar o diagnóstico.</div>
     <div id="sl" style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:30px;opacity:0">${['Ter · 19h','Qui · 10h','Sáb · 9h'].map((h,i)=>`<div class="card sl" style="padding:24px;font:800 26px Montserrat;${i===1?'outline:3px solid #7f8c3d':''}">${h}<div style="font:500 15px Montserrat;color:#888;margin-top:6px">chamada de vídeo</div></div>`).join('')}</div>
     <div style="position:relative;display:inline-block;margin-top:44px"><span class="nosso" style="position:relative;display:inline-block">ajuste nosso: o diagnóstico avisa o servidor</span></div></div></div>`});
   at(1.4,()=>{sfx('sino',.6);const l=$('#lk');l.innerHTML=ICO.open.replace('class="ic"','class="ic" style="width:56px;height:56px"');gsap.to(l,{background:'#e0f4f1',color:'#16776a',duration:.4});gsap.from(l,{rotate:-14,duration:.6,ease:'elastic.out(1,.4)'});$('#ls').textContent='Escolha um horário.'});
   at(2.1,()=>{gsap.to('#sl',{opacity:1,duration:.4});gsap.from('.sl',{y:30,opacity:0,stagger:.15,duration:.5})})}},
 {n:'8 marca no WhatsApp',f(){cena(8);
   cap('Dia 38 · 14h · WhatsApp','O agente <em>marca</em> e avisa o professor',{p:'Ela também pode marcar pelo WhatsApp, conversando.'});
   const s=fone({cls:'wa',ap:apWa(),hora:'14:02'});
   conversa(s,[{t:'Recebi o seu diagnóstico, Júlia. Obrigado pelo cuidado nas respostas.',h:'14:02'},
     {t:'O professor deixou estes horários para o primeiro encontro de mentoria:<br><b>Ter · 19h</b><br><b>Qui · 10h</b><br><b>Sáb · 9h</b><br>Qual fica melhor para você?',h:'14:02',dig:true},
     {de:'ela',t:'Quinta às 10h, por favor.',h:'14:05'},
     {t:'Marcado: quinta, às 10h. O link da chamada chega aqui uma hora antes, e o professor já foi avisado.',h:'14:05',dig:true}],{passo:1.7})}},

 // ---------- 9. mentoria ----------
 {n:'9 a mentoria',f(){cena(9);
   cap('Dia 41 · 10h · chamada de vídeo','A <em>mentoria</em> com o professor',{p:'Ele chega já tendo lido o diagnóstico.'});
   const n=el(`<div style="position:absolute;left:730px;top:200px;width:1090px;height:820px;border-radius:18px;background:#1c1c1c;overflow:hidden;box-shadow:0 40px 90px #0004">
     <div style="position:absolute;inset:24px 24px 110px;display:grid;grid-template-columns:1fr 1fr;gap:18px">
      ${[['P','Professor','#3a2400'],['JS','Júlia','#d9c3a5']].map(([a,nm,c])=>`<div style="border-radius:14px;background:linear-gradient(160deg,#2c2c2c,#202020);display:flex;align-items:center;justify-content:center;position:relative"><span class="tile" style="width:170px;height:170px;border-radius:50%;background:${c};color:${a==='P'?'#fff':'#4a3412'};display:flex;align-items:center;justify-content:center;font:800 58px Montserrat">${a}</span><span style="position:absolute;left:16px;bottom:14px;color:#fff;font:700 18px Montserrat;background:#0008;padding:6px 12px;border-radius:8px">${nm}</span></div>`).join('')}</div>
     <div style="position:absolute;left:0;right:0;bottom:30px;display:flex;justify-content:center;gap:18px">${['#3a3a3a','#3a3a3a','#e5484d'].map(c=>`<span style="width:58px;height:58px;border-radius:50%;background:${c}"></span>`).join('')}</div>
     <span id="tm" style="position:absolute;left:28px;bottom:42px;color:#bbb;font:700 20px Montserrat">00:00</span></div>`);
   gsap.from(n,{y:100,opacity:0,duration:.9,ease:'power3.out'});
   gsap.to('.tile',{boxShadow:'0 0 0 10px rgba(251,181,32,.5)',duration:.8,repeat:-1,yoyo:true,stagger:.8});
   const o={s:0};gsap.to(o,{s:754,duration:8,ease:'none',onUpdate:()=>{const e=$('#tm');if(e)e.textContent=String(Math.floor(o.s/60)).padStart(2,'0')+':'+String(Math.floor(o.s%60)).padStart(2,'0')}});
   selo('Quantos encontros, de quanto tempo, online ou presencial?',{x:110,y:780,t:2.5})}},
 {n:'9 onde o agente para',f(){cena(9);
   cap('A regra','Onde o agente <em>para</em>',{y:200,w:1700});
   const col=(x,tt,itens,c)=>{const n=el(`<div class="lista" style="left:${x}px;top:360px;width:780px"><div style="border-top:8px solid ${c}"><b style="font:800 34px/1.2 Montserrat">${tt}</b></div>${itens.map(i=>`<div><span>${i}</span></div>`).join('')}</div>`);
     gsap.from(n.children,{opacity:0,y:30,duration:.6,stagger:.12,delay:x>500?1:0});return n};
   col(110,'O agente responde',['Dúvida sobre o conteúdo da aula','Horário, link e lembrete','Acesso, senha e plataforma','Comprovante e segunda via'],'#7f8c3d');
   col(1030,'Chama uma pessoa',['Assunto pessoal','Assunto de saúde','Assunto pastoral','Sempre, sem responder sozinho'],'#fe7003')}},
 {n:'9 passa para uma pessoa',f(){cena(9);
   cap('Dia 41 · 22h · WhatsApp','Quando é pessoal, <em>uma pessoa</em> responde',{p:'O agente acolhe e chama alguém da equipe ou o professor.'});
   const s=fone({cls:'wa',ap:apWa(),hora:'22:10'});
   const t=conversa(s,[{de:'ela',t:'Posso falar uma coisa? Estou passando por um momento difícil em casa e isso tem pesado nos estudos.',h:'22:10'},
     {t:'Obrigado por confiar isso à gente, Júlia. Esse é um assunto para conversar com uma pessoa, e não comigo. Já pedi para alguém da equipe falar com você hoje ainda, por aqui mesmo. Você não está sozinha nisso.',h:'22:11',dig:true}],{passo:2.2});
   const ch=document.createElement('div');ch.className='dia';ch.style.cssText='background:#fff3e3;color:#b44e00';ch.textContent='conversa passada para a equipe';ch.style.display='none';s.querySelector('.chat').appendChild(ch);
   at(t+.2,()=>{ch.style.display='';s.querySelector('.chat').appendChild(ch);gsap.from(ch,{opacity:0,y:10,duration:.4});sfx('click',.6)})}},

 // ---------- 10. acesso ----------
 {n:'10 o tempo de acesso',f(){cena(10);
   cap('Passo 10 · a decidir','Até <em>quando</em> ela tem acesso?',{y:200,w:1700});
   const X=210,PX=125,y0=470;
   const ev=[[0,'compra'],[.3,'aulas'],[1.3,'diagnóstico e mentoria']];
   const ax=el(`<div style="position:absolute;left:0;top:0;width:1920px;height:1080px">
     <div style="position:absolute;left:${X}px;top:${y0+70}px;width:${12*PX}px;height:3px;background:#d8d4c8"></div>
     ${[...Array(13)].map((_,m)=>`<div style="position:absolute;left:${X+m*PX-50}px;top:${y0+82}px;width:100px;text-align:center;font:700 16px Montserrat;color:#aaa">${m===0?'início':m+(m===1?' mês':' meses')}</div>`).join('')}
     ${ev.map(([m,t],k)=>`<div class="evt" style="position:absolute;left:${X+m*PX}px;top:${y0-40}px;transform:translateX(-6px)"><div style="width:12px;height:110px;border-left:3px dashed #7f8c3d"></div><div style="position:absolute;left:10px;top:${k===1?28:-8}px;font:700 19px Montserrat;color:#5c672a;white-space:nowrap">${t}</div></div>`).join('')}
     <div style="position:absolute;left:${X}px;top:${y0+150}px;height:66px;width:0;background:#c9b48f;border-radius:12px" id="b2"><span style="position:absolute;left:18px;top:19px;font:800 24px Montserrat;color:#fff;white-space:nowrap">dois meses</span></div>
     <div style="position:absolute;left:${X}px;top:${y0+240}px;height:66px;width:0;background:#7f8c3d;border-radius:12px" id="b12"><span style="position:absolute;left:18px;top:19px;font:800 24px Montserrat;color:#fff;white-space:nowrap">um ano, a proposta</span></div></div>`);
   gsap.from(ax.querySelectorAll('.evt'),{opacity:0,y:-20,duration:.5,stagger:.3});
   at(1.2,()=>{gsap.to('#b2',{width:2*PX,duration:1.2,ease:'power2.out'});sfx('whoosh',.4)});
   at(2.8,()=>{gsap.to('#b12',{width:12*PX,duration:2.4,ease:'power2.inOut'});sfx('whoosh',.4)});
   const nt=el(`<div style="position:absolute;left:${X}px;top:860px;width:1500px;font:500 22px/1.5 Montserrat;color:#777">Trinta dias antes do fim, ela recebe um aviso para rever as aulas e baixar o material.</div>`);gsap.from(nt,{opacity:0,duration:1,delay:5});
   selo('Dois meses, como a Ana falou, ou um ano?',{x:1180,y:250,rot:3,t:5.4})}},
 {n:'10 o próximo curso',f(){cena(10);
   cap('Depois do curso','A vitrine <em>convida</em> ao próximo',{p:'O que vocês gostam na The Members: os cursos da casa à vista, com cadeado.'});
   const j=janela({url:'<b>PI Academy</b> · endereço próprio/cursos',html:`<div class="ui">${NAV('Cursos')}<div class="pad">
     <div style="font:800 28px Montserrat">Continue aprendendo, Júlia</div><div style="color:#888;margin-bottom:20px">Cursos da PI Academy que você ainda não tem.</div>
     <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px">${VITRINE.map(thumbLk).join('')}</div>
     <div class="card" style="margin-top:26px;padding:22px 24px;display:flex;align-items:center;gap:20px"><div style="flex:1"><b style="font-size:21px">Antropologia para o campo transcultural</b><div style="color:#888;font-size:16px">Ementa aberta · aulas trancadas até a compra</div></div>
      <span class="btn y" id="qb2" style="outline:3px dashed #fe7003;outline-offset:5px">Quero este curso</span></div>
     <span class="nosso nat" style="right:30px;top:100px">cadeado: já vem no LearnHouse</span>
     <span class="nosso" style="right:30px;top:520px">ajuste nosso: compra dentro da plataforma</span></div></div>`});
   const t=j.querySelectorAll('.thumb');t.forEach((e,i)=>gsap.from(e,{opacity:0,y:30,duration:.5,delay:.4+i*.2}));
   gsap.from(j.querySelectorAll('.nosso'),{opacity:0,y:-10,duration:.5,stagger:.6,delay:1.8});pulsa($('#qb2'),3.4)}},

 // ---------- a mesa ----------
 {n:'para decidir hoje',f(){cena(11);
   cap('Para a mesa','O que <em>decidimos hoje</em>',{y:190,w:1700});
   const D=[[2,'O link no direct: ferramenta pronta (tipo ManyChat) ou o próprio agente'],[4,'Em nome de quem saem as mensagens depois da compra'],[7,'Com quantos dias sem aula o agente escreve (proposta: 7)'],[7,'Quem liga se a aluna não voltar, e quando'],[8,'O que o diagnóstico pergunta, e quem lê'],[9,'Quantos encontros de mentoria, de quanto tempo, online ou presencial'],[10,'Tempo de acesso: dois meses ou um ano']];
   const n=el(`<div class="lista" style="left:110px;top:340px;width:1700px;gap:12px">${D.map(([p,t])=>`<div style="padding:15px 22px;align-items:center"><i style="background:#fe7003">Passo ${p}</i><span style="flex:1">${t}</span><span style="width:30px;height:30px;border:3px solid #ccc;border-radius:7px;flex:none"></span></div>`).join('')}
     <div style="padding:13px 22px;align-items:center;background:#2b2b2b;color:#ddd;box-shadow:none"><i style="background:#8a7a5a">Passo 5</i><span style="flex:1;font-size:20px">Com o contador: a nota de cada parte e os 8% de tributos</span></div></div>`);
   gsap.from(n.children,{opacity:0,x:-30,duration:.5,stagger:.18,ease:'power3.out'})}},

 // fim
 {n:'fim',f(){fadeUI(1.5);etapa(0);bast(false);glow(0,2);ambOff(2);dark(1,2.5)}},
];
