// THALASSERY WORLD: one match at a table, from the first throw to the result. Against people of the town or against friends.
// Everybody keeps the same list of moves; the first player still at the table moves the computer's pieces.
import{GAMES,ROLL,replay,cell}from'./w-rules.js?v=1798699492';
import{COL,TOP}from'./w-table.js?v=1798699492';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null&&q!==''));return e};
const ne=n=>n==='നീ'?'നിന്നെ':n+'-നെ';
const TX={ml:{you:'നീ',turn:'നിന്റെ ഊഴം',roll:'പകിട എറിയൂ',pick:'നീക്കേണ്ട കരു തൊടൂ',wait:n=>`${n} കളിക്കുന്നു`,no:'നീക്കാൻ പറ്റില്ല',six:'മൂന്ന് 6! ഊഴം പോയി',again6:'ഒന്നുകൂടി എറിയാം!',hit:(a,b)=>`${a} ${ne(b)} വെട്ടി!`,home:n=>`${n}: ഒരു കരു വീട്ടിലെത്തി!`,left:n=>`${n} പോയി. ഇനി computer കളിക്കും.`,leftX:n=>`${n} കളി നിർത്തി.`,quit:'കളി നിർത്തണോ?',quitP:'ഇപ്പോൾ നിർത്തിയാൽ പൈസ കിട്ടില്ല.',yes:'നിർത്താം',stay:'കളിക്കാം',slow:'സമയം കഴിഞ്ഞു',lost:(n,t)=>`${n}-ന്റെ net മുറിഞ്ഞു. കാത്തിരിക്കുന്നു ${t}`,cut:'Net മുറിഞ്ഞതിനാൽ കളി നിന്നു.',win:n=>`ജയിച്ചാൽ ₹${n}`,say:['ഹായ്!','നന്നായി!','അയ്യോ!','വേഗം!'],c:['ചുവപ്പ്','പച്ച','മഞ്ഞ','നീല'],cpu:'Computer',hl:'രണ്ട് കരുവും നടുക്ക് എത്തിക്കണം. 1 അല്ലെങ്കിൽ 6 കിട്ടിയാൽ പുതിയ കരു ഇറക്കാം.',hl1:'ആദ്യം ഒരു കരു നടുക്ക് എത്തിക്കുന്നയാൾ ജയിക്കും.',hs:'ആദ്യം 100-ൽ എത്തുന്നയാൾ ജയിക്കും. കോണി കയറ്റും, പാമ്പ് ഇറക്കും!',over:n=>`100-ൽ എത്താൻ കൃത്യം ${n} വേണം`,over1:n=>`100-ൽ എത്താൻ ${n} അല്ലെങ്കിൽ കുറവ് വേണം`,up:n=>`${n} കോണി കയറി!`,down:n=>`${ne(n)} പാമ്പ് കടിച്ചു!`,top:n=>`${n} 100-ൽ എത്തി!`},
 en:{you:'You',turn:'Your turn',roll:'Throw',pick:'Tap the piece to move',wait:n=>`${n} is playing`,no:'No move possible',six:'Three sixes! Turn lost',again6:'Throw again!',hit:(a,b)=>`${a} captured ${b}!`,home:n=>`${n}: one piece is home!`,left:n=>`${n} left. The computer plays on.`,leftX:n=>`${n} left the game.`,quit:'Stop the game?',quitP:'You get no money if you stop now.',yes:'Stop',stay:'Keep playing',slow:'Out of time',lost:(n,t)=>`${n} lost the connection. Waiting ${t}`,cut:'The game stopped because your connection was lost.',win:n=>`Win ₹${n}`,say:['Hi!','Well done!','Oh no!','Hurry!'],c:['Red','Green','Yellow','Blue'],cpu:'Computer',hl:'Bring both pieces to the middle. A 1 or a 6 brings a new piece out.',hl1:'The first to bring one piece to the middle wins.',hs:'First to reach 100 wins. Ladders lift you, snakes take you down!',over:n=>`Exactly ${n} is needed to reach 100`,over1:n=>`${n} or less is needed to reach 100`,up:n=>`${n} climbed a ladder!`,down:n=>`A snake bit ${n==='You'?'you':n}!`,top:n=>`${n} reached 100!`}};
const LIMIT=30,AWAY=30;
export function Matches(c,T,Tb){const{G,pl,V,THREE}=c,X=()=>TX[c.lang()]||TX.en,ml=()=>c.lang()==='ml',esc=c.esc;let m=null;const w1=V(0,0,0),ray=new THREE.Raycaster();
 // ---- on the screen: the players, one line of help, the button for the die
 const hud=el('div',{id:'wm',hidden:true}),bar=el('div',{className:'ps'}),line=el('div',{className:'ln'}),btn=el('button',{type:'button',className:'rl',hidden:true,onclick:()=>act()}),out=el('button',{type:'button',className:'qx',textContent:'✕',ariaLabel:'Close',onclick:()=>ask()}),sayB=el('div',{className:'sy'});const prize=el('div',{className:'pz_'});hud.append(bar,prize,line,btn,sayB,out);c.$('hud').append(hud);
 const name=k=>k===m.my?X().you:m.seats[k].name,gn=()=>GAMES[m.g];
 function chips(){bar.replaceChildren(...m.seats.map((s,k)=>{const e=el('div',{className:'p'+(gn().turn(m.s)===k&&!m.end?' on':'')},el('i',{style:`background:${COL[m.cols[k]]}`,textContent:''}),el('b',{},name(k),el('small',{className:'tn',textContent:T.town(s)})),el('small',{textContent:m.g==='snake'?m.s.p[k]:m.s.p[k].filter(q=>q===56).length+(m.s.n>2?'/1':'/2')}),s.k==='cpu'?el('em',{textContent:'PC'}):'');return e}));sayB.replaceChildren(...(m.seats.some((s,k)=>s.k==='peer')?X().say.map((t,i)=>el('button',{type:'button',textContent:t,onclick(){tell({a:'e',e:i});bubble(m.my,t)}})):[]))}
 function msg(s,cl=''){if(line.t===s+cl)return;line.t=s+cl;line.className='ln '+cl;line.textContent=s;line.style.animation='none';void line.offsetWidth;line.style.animation=''}
 const bub=new Map();function bubble(k,s){const P=who(k);if(!P)return;const o=bub.get(k);if(o)o.P.g.remove(o.b);const b=c.tag(s,0xffffff);b.position.y=1.72;P.g.add(b);bub.set(k,{P,b,t:3})}
 // ---- who sits where. Mine is the hero, a friend is the friend's own figure, the rest are made for the match
 const phys=k=>m.cols[k];
 function who(k){const s=m.seats[k];return s.k==='me'?c.hero():s.k==='peer'?c.net.others.get(s.id)?.P:s.P}
 const host=()=>{const k=m.seats.findIndex(s=>s.k!=='cpu');return k===m.my};
 function person(s,k){if(s.k!=='cpu'||s.P)return;if(s.local&&m.t.P){s.P=m.t.P;m.t.busy=true;return}s.P=c.person(c.lookOf(s.av));s.own=true}
 // ---- start. q: {id,g,seed,first,t (table),seats:[{k,id,name,av,lv}],log}
 function start(q){if(m)drop();const g=GAMES[q.g];m={...q,n:q.seats.length,my:q.seats.findIndex(s=>s.k==='me'),log:[],E:[],at:0,wait:.9,clock:0,end:null,cam:0,hand:{},gone:new Set(),out:new Set()};prize.textContent=X().win(T.prize(m));m.s=g.init(m.n,m.seed,m.first);m.cols=g.cols(m.n);m.b=q.g==='ludo'?Tb.Ludo(m.t,m.cols):Tb.Snake(m.t,m.cols,m.cols[m.my]);for(const v of q.log||[]){g.play(m.s,v);m.log.push(v)}m.seats.forEach(person);m.b.place(m.s);
  const s=Tb.seat(m.t,phys(m.my));pl.p.set(s.x,s.y,s.z);pl.v=0;pl.yaw=s.yaw;c.stop?.();c.nav0?.();G.sit=true;hud.hidden=false;document.body.classList.add('match');chips();msg(m.g==='snake'?X().hs:m.n>2?X().hl1:X().hl,'hint');m.wait=1.9;return m}
 const past=new Map();function drop(){if(!m)return;past.set(m.id,m.log.join(''));if(past.size>12)past.delete(past.keys().next().value);for(const[,o]of bub)o.P.g.remove(o.b);bub.clear();m.b.gone();for(const s of m.seats)if(s.own&&s.P)c.dismiss(s.P);m.t.busy=false;m=null;G.sit=false;hud.hidden=true;btn.hidden=true;document.body.classList.remove('match');c.shotOff()}
 // up from the stool, a step back from the table
 function leave(){if(!m)return;const t=m.t,k=phys(m.my),a=Tb.ang(t,k);drop();for(const r of[1.55,1.9,2.3,1.3]){let done=false;for(const d of[0,.4,-.4,.8,-.8]){const x=t.x+Math.sin(a+d)*r,z=t.z+Math.cos(a+d)*r;if(c.clearSpot(x,z)){pl.p.set(x,c.ground(x,z,t.y+.7)+.03,z);pl.yaw=a+Math.PI+d;done=true;break}}if(done)break}c.cv.yaw=pl.yaw+Math.PI+.3;c.cv.pitch=.14;T.moved?.()}
 function ask(){if(!m)return;if(m.end){T.after();return}const x=X();T.lay('ask',el('div',{className:'t5r'},el('h2',{textContent:x.quit}),el('p',{textContent:x.quitP}),el('div',{className:'t5o'},el('button',{className:'go',textContent:x.stay,onclick:T.lift}),el('button',{className:'lk',textContent:x.yes,onclick(){T.lift();quit()}}))))}
 function quit(){if(!m)return;tell({a:'bye',l:m.log.join('')});leave();T.idle()}
 // ---- moves
 const tell=v=>{if(m)for(const s of m.seats)if(s.k==='peer')T.send(s.id,{t:'gm',id:m.id,...v})};
 const mine=()=>m&&!m.end&&gn().turn(m.s)===m.my&&!m.E.length&&m.wait<=0;
 function apply(v){if(!gn().moves(m.s).includes(v))return false;const E=gn().play(m.s,v);m.log.push(v);m.clock=0;m.think=0;btn.hidden=true;m.b.mark([],0,false);for(const e of E)m.E.push({...e,t:0});return true}
 function mv(v){if(!m||!apply(v))return;tell({a:'m',i:m.log.length-1,v})}
 function act(){if(mine()&&m.s.ph==='roll')mv(ROLL)}
 function tap(e){if(!mine())return;ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),c.cam);const o=ray.ray.origin,d=ray.ray.direction,k=(m.t.y+TOP+.04-o.y)/d.y;if(k<=0)return;w1.copy(o).addScaledVector(d,k);if(m.s.ph==='roll')mv(ROLL);else{const i=m.b.hit(w1,gn().moves(m.s),m.my);if(i>=0)mv(i)}}
 let dn=null;c.$('c').addEventListener('pointerdown',e=>{dn=m?[e.clientX,e.clientY]:null});c.$('c').addEventListener('pointerup',e=>{if(m&&dn&&T.closed()&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<14)tap(e)});
 addEventListener('keydown',e=>{if(!m||!T.closed()||e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;if((e.code==='Space'||e.code==='Enter'||e.code==='KeyE')){if(btn.hidden)return;e.preventDefault();e.stopImmediatePropagation();act()}else if(e.code==='Escape')ask();},true);
 // ---- what is said by the others at the table
 function from(id,v){if(!m||v.id!==m.id){if(v.a==='s'||v.a==='m'){if(past.has(v.id))T.send(id,{t:'gm',id:v.id,a:'bye',l:past.get(v.id)});else T.need?.(id,v)}return}
  if(m.out.has(id)){if(v.a==='s'||v.a==='m')T.send(id,{t:'gm',id:m.id,a:'cut'});return}
  if(v.a==='need'){if(m.q)T.send(id,{t:'gm',a:'st',...m.q});return}
  const k=m.seats.findIndex(s=>s.k==='peer'&&s.id===id);if(k<0)return;const s=m.seats[k],n=m.log.length;
  if(v.a==='cut'){if(!m.end){leave();T.idle();c.say(X().cut,null,5200)}return}
  if(v.a==='m'){if(v.i===n){const t=gn().turn(m.s);if(t===k||m.seats[t]?.k==='cpu')apply(v.v)}else if(v.i>n&&!(m.asked>performance.now()-900)){m.asked=performance.now();T.send(id,{t:'gm',id:m.id,a:'q'})}}
  // every two seconds each phone says how far it is; who is behind twice in a row gets the whole list
  else if(v.a==='s'){if(v.i<n&&s.hb===v.i)T.send(id,{t:'gm',id:m.id,a:'log',l:m.log.join('')});else if(v.i>n&&m.hb===n)T.send(id,{t:'gm',id:m.id,a:'q'});s.hb=v.i;m.hb=n}
  else if(v.a==='q')T.send(id,{t:'gm',id:m.id,a:'log',l:m.log.join('')});
  else if(v.a==='log')take(v.l);
  else if(v.a==='e')bubble(k,String(X().say[v.e]||''));else if(v.a==='bye'){take(v.l);if(m.end||gn().over(m.s)){m.byes=(m.byes||new Set()).add(id);T.left?.(m);return}away(k)}}
 function take(l){if(typeof l!=='string'||l.length>=4000||!m)return;const L=[...l].map(Number);if(L.length<=m.log.length||m.log.some((q,i)=>q!==L[i]))return;const st=replay(gn(),m.n,m.seed,m.first,L);if(!st)return;const N=L.slice(m.log.length);if(N.length<7&&!document.hidden){for(const q of N)if(!apply(q))break;if(m.log.length===L.length)return}m.s=st;m.log=L;settle()}
 // no time to show every step: put everything where it now belongs
 function settle(){m.E=[];m.hand={};m.b.place(m.s);chips();check()}
 setInterval(()=>{if(m&&!m.end)for(const s of m.seats)if(s.k==='peer')T.send(s.id,{t:'gm',id:m.id,a:'s',i:m.log.length})},2000);
 // a friend has gone: at Ludo the computer takes the seat over, at XOX the match is yours
 function away(k){const s=m.seats[k];if(s.k!=='peer'||m.end)return;const n=s.name;m.gone.add(k);m.out.add(s.id);T.send(s.id,{t:'gm',id:m.id,a:'cut'});if(m.n===2){msg(X().leftX(n));finish({w:m.my,left:true});return}s.k='cpu';s.lv=1;s.av||='mo0107';person(s,k);msg(X().left(n));chips()}
 function check(){const o=gn().over(m.s);if(o&&!m.end)finish(o)}
 function finish(o){m.end=o;btn.hidden=true;chips();m.res=1.5;const w=o.w===m.my;if(o.w>=0)[0,.1,.2,.36].forEach((t,i)=>c.pluck((w?[784,988,1175,1568]:[392,349,330,262])[i],t,.1,.6))}
 // ---- the clockwork
 const ease=u=>u*u*(3-2*u);
 function anim(e,dt){e.t+=dt;const b=m.b;
  if(e.k==='roll'){const D=.95,W0=.26,u=Math.min(1,Math.max(0,e.t-W0)/D);if(!e.s){e.s=1;c.thud?.(.18,1500)}for(const q of[.30,.55,.76])if(u>q&&!(e.n>=q)){e.n=q;c.thud?.(.16*(1.2-q),2100)}b.roll(e.p,e.d,u);if(e.t<W0)b.die.visible=false;m.hand[e.p]=[e.t<.30?e.t/.30:Math.max(0,1-(e.t-.42)/.50),b.mid(),'dice'];if(u>=1&&!e.f){e.f=1;msg((e.p===m.my?'':name(e.p)+': ')+e.d,'num')}return e.t>D+W0+.42}
  if(e.k==='pass'){if(!e.s){e.s=1;msg(e.why==='six'?X().six:e.why==='over'?e.p===m.my?X().over(e.left):X().no:X().no)}return e.t>(e.why==='over'?1.2:.85)}
  // along a ladder, or down inside a snake
  if(e.k==='up'||e.k==='down'){const o=b.T[e.p][0],U=e.k==='up';if(!e.s){e.s=1;e.P=b.line(e.from,e.to);e.D=U?.5+Math.hypot(e.P[0].x-e.P.at(-1).x,e.P[0].z-e.P.at(-1).z)*1.5:.7+e.P.length*.022;msg((U?X().up:X().down)(name(e.p)),e.p===m.my?U?'good':'bad':U?'':'good');(U?c.chime:c.bad)?.()}const u=Math.min(1,e.t/e.D),k=U?u:u*u*(3-2*u),f=k*(e.P.length-1),i=Math.min(e.P.length-2,Math.floor(f));o.position.lerpVectors(e.P[i],e.P[i+1],f-i);if(U){const st=Math.floor(u*e.D*7);o.position.y+=Math.abs(Math.sin(u*e.D*7*Math.PI))*.014;if(st!==e.st){e.st=st;c.pluck?.(520+st*60,0,.03,.14)}}else{o.position.y+=.004;o.rotation.z=Math.sin(u*Math.PI)*1.15;o.rotation.y=u*6}m.hand[e.p]=null;if(e.t>e.D+.2){b.place(m.s);return true}return false}
  if(e.k==='go'){const o=b.T[e.p][e.i],P=[];const cc=m.cols[e.p],SN=m.g==='snake';if(SN)for(let q=e.from;q<=e.to;q++)P.push(b.base(q));else if(e.from<0)P.push(cell(cc,e.i,-1),cell(cc,e.i,0));else for(let q=e.from;q<=e.to;q++)P.push(cell(cc,e.i,q));const D=.135,n=P.length-1,W0=.30,f=Math.min(n,Math.max(0,e.t-W0)/D),k=Math.min(n-1,Math.floor(f)),u=f-k,A=SN?P[k]:b.xy(P[k]),B=SN?P[k+1]:b.xy(P[k+1]);o.position.lerpVectors(A,B,ease(u));o.position.y=b.H+Math.sin(u*Math.PI)*.022;if(k!==e.st){e.st=k;c.pluck?.(520+k*34,0,.03,.16)}m.hand[e.p]=[Math.min(1,e.t/W0,Math.max(0,(n*D+W0+.38-e.t)/.34)),b.pt(e.p,e.i)];if(f>=n&&!SN){const s=b.spot(m.s,e.p,e.i);if(m.s.p[e.p][e.i]===e.to)o.position.lerp(s,.4)}if(e.t>n*D+W0+.24){m.hand[e.p]=null;const hit=m.E[1];if(!hit||hit.k!=='hit'){if(!hit||hit.k!=='up'&&hit.k!=='down')b.place(m.s)}else{const s=b.spot(m.s,e.p,e.i);o.position.copy(s)}return true}return false}
  if(e.k==='hit'){const o=b.T[e.o][e.i];if(!e.s){e.s=1;e.a=o.position.clone();msg(X().hit(name(e.p),name(e.o)),e.o===m.my?'bad':'good');c.thud?.(.4,700);(e.o===m.my?c.bad:c.chime)?.()}const u=Math.min(1,e.t/.7);o.position.lerpVectors(e.a,b.xy(cell(m.cols[e.o],e.i,-1)),ease(u));o.position.y=b.H+Math.sin(u*Math.PI)*.16;o.rotation.z=u<1?u*12:0;if(u>=1){b.place(m.s);return true}return false}
  if(e.k==='home'){if(!e.s){e.s=1;msg((m.g==='snake'?X().top:X().home)(name(e.p)),e.p===m.my?'good':'');[659,880,1319].forEach((f,i)=>c.pluck(f,i*.08,.07,.4))}return e.t>.5}return true}
 function tick(dt){if(!m)return;const g=gn();for(const[k,o]of bub)if((o.t-=dt)<=0){o.P.g.remove(o.b);bub.delete(k)}
  if(m.wait>0)m.wait-=dt;if(m.E.length>9)settle();
  if(!m.end)for(let k=0;k<m.seats.length;k++){const s=m.seats[k];if(s.k!=='peer')continue;if(c.net.others.has(s.id)||!c.net.room){s.lost=0;continue}s.lost=(s.lost||0)+dt;if(s.lost>AWAY){away(k);if(!m||m.end)return}else if(s.lost>3&&!m.E.length&&gn().turn(m.s)!==m.my){msg(X().lost(s.name,Math.ceil(AWAY-s.lost)),'bad');return}}
  if(m.E.length){const e=m.E[0];if(anim(e,dt)){m.E.shift();if(!m.E.length){chips();check();if(!m.end&&g.turn(m.s)>=0&&e.k!=='pass'&&m.s.ph==='roll'&&e.k!=='roll'&&m.last===g.turn(m.s))msg(X().again6);m.wait=Math.max(m.wait,.12)}}return}
  if(m.end){if(m.res>0){m.res-=dt;if(m.res<=0)T.result(m)}return}
  if(m.wait>0)return;const t=g.turn(m.s);if(t<0){check();return}m.last=t;const s=m.seats[t];m.clock+=dt;
  const left=Math.max(0,Math.ceil(LIMIT-m.clock)),cd=m.clock>12&&left&&m.seats.some(q=>q.k==='peer')?` (${left})`:'';
  if(s.k==='me'){if(m.s.ph==='roll'){if(btn.hidden){btn.hidden=false;btn.textContent=X().roll}msg(X().turn+cd,'me')}else{const M=g.moves(m.s),same=M.length===2&&m.s.p[t][0]===m.s.p[t][1];if(M.length===1||same){if(m.clock>.35)mv(M[0])}else{m.b.mark(M,t,true);msg(X().pick+cd,'me');const k=1+.14*Math.sin(performance.now()/130);for(const i of M)m.b.T[t][i].scale.setScalar(1.18*k)}}
   if(m.seats.some(q=>q.k==='peer')&&m.clock>LIMIT-2){msg(X().slow);mv(g.ai(m.s,1))}return}
  btn.hidden=true;if(s.k==='cpu'){msg(X().wait(s.name));if(!host()){if(m.clock>LIMIT){m.clock=0;away(m.seats.findIndex(q=>q.k!=='cpu'))}return}m.think||=m.s.ph==='roll'?.45+Math.random()*.5:.4+Math.random()*.6;if(m.clock>m.think)mv(g.ai(m.s,s.lv??1));return}
  msg(X().wait(s.name)+cd);if(m.clock>LIMIT+15)away(t)}
 // everybody on their stools, and the eye over the player's shoulder
 function late(dt){if(!m)return;const t=m.t;m.seats.forEach((s,k)=>{const P=who(k);if(!P)return;P.g.visible=true;if(s.k==='peer'){const o=c.net.others.get(s.id);if(o)o.sit=1}const h=m.hand[k];Tb.sit(P,t,phys(k),dt,h?h[0]:0,h?h[1]:null,h?h[2]:'piece')});
  const s=Tb.seat(t,phys(m.my)),f=[Math.sin(s.yaw),Math.cos(s.yaw)],r=[Math.cos(s.yaw),-Math.sin(s.yaw)],pr=innerWidth<innerHeight;pl.p.set(s.x,s.y,s.z);pl.yaw=s.yaw;pl.v=0;m.cam+=dt;
  const P=(a,b,h)=>[t.x+f[0]*a+r[0]*b,t.y+h,t.z+f[1]*a+r[1]*b];
  m.side??=[[-1.55,-1.9],[-1.55,1.9],[-1.0,-2.1],[-1.0,2.1],[-1.1,-1.3],[-1.1,1.3]].find(([a,b])=>c.clear(w1.set(...P(0,0,1.25)).clone(),V(...P(a*1.12,b*1.12,1.8))))||[-.9,.9];
  if(m.end&&m.res<=.4||m.cam<1.5)G.shot={at:P(m.side[0]*(pr?1.2:1),m.side[1]*(pr?.8:1),1.75),to:P(.05,.05,.86),fov:pr?56:44,k:m.cam<.1?60:3.2,ap:.00012};
  else G.shot={at:P(pr?-.62:-.66,0,pr?2.42:1.84),to:P(pr?.0:-.055,0,.76),fov:pr?55:43,k:4,ap:.0011}}
 return{X,start,leave,quit,tick,late,from,tell,get m(){return m},get on(){return!!m},apply:v=>mv(v),act,ask,bubble,_:{away}}}
