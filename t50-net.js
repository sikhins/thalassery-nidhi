// THALASSERY 50 with friends: the collection kept online, exchanges both sides agree to, and visits by invitation.
// Only runs where online.js has signed the player in; without it the game is the same, alone.
import*as K from './t50-core.js';import{PLACES}from './t50-data.js';import{artOf}from './t50-map.js';
const TX={ml:{show:n=>`${n} ഒരു Card കാണിക്കുന്നു`,see:'നോക്കാം',no:'വേണ്ട',call:n=>`${n} മുറി കാണാൻ വിളിക്കുന്നു`,go:'പോകാം',give:'നീ കൊടുക്കുന്നത്',get:n=>`${n} തരുന്നത്`,pick:'ഒരു Card തൊടൂ',none:'ഒന്നുമില്ല (സമ്മാനം)',wait:'കാത്തിരിക്കുന്നു...',yes:'സമ്മതം',gift:'വെറുതെ കൊടുക്കാം',take:'സമ്മാനം സ്വീകരിക്കാം',ok:'സമ്മതിച്ചു ✓',need:'നിനക്കില്ലാത്തത്!',have:'നിന്റെ Map-ൽ ഉണ്ട്',end:'വേണ്ടെന്ന് വെക്കാം',done:'കൈമാറി!',gone:n=>`${n} കൈമാറ്റം നിർത്തി.`,fail:'കൈമാറ്റം നടന്നില്ല. Card രണ്ടു പേരുടെയും കയ്യിൽ പഴയപോലെ ഉണ്ട്.',room:'സമ്മാനം വാങ്ങാൻ കയ്യിൽ ഒരു സ്ഥലം ഒഴിയണം.',empty:'കയ്യിൽ Card ഇല്ല. Box-ൽ നിന്ന് എടുത്തിട്ട് വരൂ.',busy:n=>`${n} ഇപ്പോൾ തിരക്കിലാണ്.`,asked:n=>`${n}-നെ വിളിച്ചു.`,offl:'Internet ഇല്ല. ഒന്നുകൂടി നോക്കൂ.',guest:n=>`${n}-ന്റെ മുറി`,nov:'ഇപ്പോൾ ആ മുറി കാണാൻ പറ്റില്ല.',sync:'Card online-ൽ save ആയി',trade:'Card കൈമാറാം',visit:'എന്റെ മുറി കാണിക്കാം'},
en:{show:n=>`${n} is showing you a card`,see:'Look',no:'No thanks',call:n=>`${n} invites you to their room`,go:'Go in',give:'You give',get:n=>`${n} gives`,pick:'Tap a card',none:'Nothing (a gift)',wait:'Waiting...',yes:'Agree',gift:'Give as a gift',take:'Accept the gift',ok:'Agreed ✓',need:'You need this!',have:'On your map already',end:'Cancel',done:'Exchanged!',gone:n=>`${n} stopped the exchange.`,fail:'The exchange did not happen. Both of you still have your cards.',room:'You need an empty hand slot for a gift.',empty:'No cards in your hand. Take some from your box first.',busy:n=>`${n} is busy right now.`,asked:n=>`${n} was invited.`,offl:'No internet. Please try again.',guest:n=>`${n}'s room`,nov:'That room cannot be visited now.',sync:'Cards saved online',trade:'Swap cards',visit:'Show my room'}};
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null&&q!==''));return e};
const enc=c=>`${c.p}|${c.u}|${String(c.f).replace(/[|\p{C}]/gu,'').slice(0,14)}|${c.d}`,dec=s=>{const[p,u,f,d]=String(s||'').split('|');return s&&+p>=1&&+p<=50&&u?{p:+p,u,f:f||'?',d:d||''}:null};
// where every copy is: 'h0', 'box' or 'wall'
const places=S=>{const m=new Map();S.hand.forEach((c,i)=>c&&m.set(c.u,['h'+i,c]));for(const c of S.box)m.set(c.u,['box',c]);for(const p in S.wall)m.set(S.wall[p].u,['wall',S.wall[p]]);return m};
const hm=h=>K.okHome(h)?h.join(','):null,unhm=s=>{const h=typeof s==='string'?s.split(',').map(Number):null;return K.okHome(h)?h:null};
const flat=S=>{const o={k:S.run,n:S.got};if(hm(S.home))o.m=hm(S.home);o.c=S.cash;S.hand.forEach((c,i)=>{if(c)o['h/h'+i]=enc(c)});for(const c of S.box)o['s/'+c.u]=enc(c);for(const p in S.wall)o['w/p'+p]=enc(S.wall[p]);return o};
export const unflat=v=>{const m=new Map();v=v||{};for(const k in v.h||{}){const c=dec(v.h[k]);if(c)m.set(c.u,[k,c])}for(const k in v.s||{}){const c=dec(v.s[k]);if(c)m.set(c.u,['box',c])}for(const k in v.w||{}){const c=dec(v.w[k]);if(c)m.set(c.u,['wall',c])}return m};
// three stories of the same collection: mine now (L), what we last agreed on (B), what the server says (R).
// The server decides who owns a copy. Where I put it since then still counts, and cards I found since then are added.
export function merge(L,B,R){const out=new Map();for(const[u,[w,c]]of R){const l=L.get(u),b=B.get(u);out.set(u,[l&&b&&l[0]!==b[0]&&b[0]===w?l[0]:w,c])}for(const[u,q]of L)if(!B.has(u)&&!R.has(u))out.set(u,q);
 const S={hand:[null,null,null],box:[],wall:{}},rest=[];for(const[,[w,c]]of out){if(w==='wall'&&!S.wall[c.p])S.wall[c.p]=c;else if(w[0]==='h'&&+w[1]<3&&!S.hand[+w[1]])S.hand[+w[1]]=c;else if(w==='box')S.box.push(c);else rest.push([w,c])}
 for(const[w,c]of rest){const i=w[0]==='h'?S.hand.indexOf(null):-1;if(i>=0)S.hand[i]=c;else S.box.push(c)}return S}
export function Net(T,O){const{F,db,uid}=O,x=()=>TX[T.lang()]||TX.en,S=T.S,ref=p=>F.ref(db,p),KEY='tly-50:'+uid,ls=(k,v)=>{try{return v===undefined?JSON.parse(localStorage.getItem(k)):localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
 let base={},baseR=0,flight=null,live=false,waitFor=[],shut=false;
 const placesOf=o=>{const v={h:{},s:{},w:{}};for(const k in o){const[a,b]=k.split('/');if(b)v[a][b]=o[k]}return unflat(v)};
 const take=N=>{S.hand.splice(0,3,...N.hand);S.box.splice(0,1e4,...N.box);for(const p in S.wall)delete S.wall[p];Object.assign(S.wall,N.wall)};
 const cache=()=>ls(KEY,{S,base,baseR});
 // this phone may have been played on before signing in: those cards come along, once
 {const me=ls(KEY),g=K.load(JSON.parse(JSON.stringify(S)));if(me?.S){const mine=K.load(me.S);base=me.base||{};baseR=me.baseR|0;const L=places(mine);for(const[u,q]of places(g))if(!L.has(u))L.set(u,q);take(merge(L,new Map(),new Map()));S.run=mine.run;S.got=Math.max(mine.got,g.got);S.id=mine.id;if(mine.home)S.home=mine.home;S.cash=Math.max(mine.cash,g.cash);S.fish.splice(0,99,...(g.fish.length?g.fish:mine.fish));S.fn=Math.max(mine.fn,g.fn);setTimeout(()=>T.gate())}T.bind(KEY);cache();try{localStorage.removeItem('tly-50')}catch{}}
 const idle=()=>new Promise(r=>{const t=()=>!flight&&!Object.keys(diff()).length;t()?r():waitFor.push([t,r])}),settle=()=>{waitFor=waitFor.filter(([t,r])=>t()?(r(),false):true)};
 function diff(){const c=flat(S),d={};for(const k in c)if(c[k]!==base[k])d[k]=c[k];for(const k in base)if(!(k in c))d[k]=null;return d}
 function push(){if(!live||flight||shut)return;const d=diff();if(!Object.keys(d).length){settle();return}const cur=flat(S),r=baseR+1;flight={r};F.update(ref('t50/u/'+uid),{...d,r}).then(()=>{base=cur;baseR=r;flight=null;cache();push();settle()}).catch(async()=>{try{const s=await F.get(ref('t50/u/'+uid));flight=null;adopt(s.val())}catch{flight=null;setTimeout(push,6000)}})}
 function adopt(v){const R=unflat(v),B=placesOf(base),before=JSON.stringify([S.hand,S.box,S.wall]);take(merge(places(S),B,R));{const h=unhm(v?.m);if(h&&(!K.okHome(S.home)||hm(S.home)===base.m||!base.m)&&hm(S.home)!==v.m){S.home=h;T.gate()}}if(v&&Number.isFinite(v.c)){S.cash=Math.max(0,v.c+(Number.isFinite(base.c)?S.cash-base.c:0))}if(v){if((v.n|0)>S.got){S.got=v.n|0;S.run=v.k|0}}
  base={};if(v){base={k:v.k,n:v.n};if(v.m)base.m=v.m;if(Number.isFinite(v.c))base.c=v.c;for(const a of['h','s','w'])for(const k in v[a]||{})base[a+'/'+k]=v[a][k]}baseR=v?.r|0;live=true;cache();if(before!==JSON.stringify([S.hand,S.box,S.wall]))T.refresh();push()}
 F.onValue(ref('t50/u/'+uid),s=>{const v=s.val();if(flight){return}if(!live||(v?.r|0)!==baseR)adopt(v)},()=>{shut=true});
 let pt=0;T.onChange=()=>{cache();clearTimeout(pt);pt=setTimeout(push,350)};
 // ---- a small question at the top of the screen
 const ask=el('div',{id:'t5q',hidden:true});document.body.append(ask);let at=0;function hush(){ask.hidden=true;clearTimeout(at)}
 function question(text,yes,f,no){ask.replaceChildren(el('span',{textContent:text}),el('button',{className:'go',textContent:yes,onclick(){hush();f()}}),el('button',{className:'lk',textContent:x().no,onclick(){hush();no?.()}}));ask.hidden=false;clearTimeout(at);at=setTimeout(()=>{hush();no?.()},30000);T.pluck(880)}
 // ---- an exchange
 let X=null;const other=()=>X.me==='a'?'b':'a',tell=(id,m)=>O.send(id,{k:'c',n:T.name(),...m});
 function open(id,tid,name){X={id,tid,name,me:tid?'b':'a',d:null,off:null,sel:-1,busy:false,end:false};draw();T.lay('box trade',X.box,()=>quit());if(tid)watch()}
 function watch(){const q=X;q.cut=F.onDisconnect(ref(`t50/x/${q.tid}/st`));q.cut.set('no').catch(()=>{});q.off=F.onValue(ref('t50/x/'+q.tid),s=>{if(X!==q)return;const v=s.val();if(!v){if(q.d)over('gone');return}q.d=v;if(v.st==='no'){over('gone');return}if(v.st==='done'){finish(v);return}draw();if(v.oa===v.v&&v.ob===v.v)setTimeout(()=>commit(q),q.last?0:900)},()=>{if(X===q)over('fail')});
  q.timer=setTimeout(()=>{if(X===q)quit()},240000)}
 const mineOf=v=>v&&(X.me==='a'?v.ca:v.cb),theirsOf=v=>v&&(X.me==='a'?v.cb:v.ca);
 async function choose(i){const q=X;if(!q||q.busy||q.end)return;const c=S.hand[i];if(!c&&i>=0)return;q.busy=true;const same=q.sel===i;const card=i<0||same?null:enc(c);try{await idle();if(X!==q)return;
   if(!q.tid){if(!card){q.busy=false;return}const tid=F.push(ref('t50/x')).key;await F.set(ref('t50/x/'+tid),{a:uid,b:q.id,st:'open',v:1,sa:'h'+i,ca:card,t:F.serverTimestamp()});if(X!==q){F.set(ref(`t50/x/${tid}/st`),'no').catch(()=>{});return}q.tid=tid;q.sel=i;tell(q.id,{t:'x',id:tid});watch()}
   else{const v=q.d;if(!v||v.st!=='open')return;if(q.me==='a'&&!card){q.busy=false;return}const s=q.me==='a'?'a':'b',u={v:v.v+1};u['c'+s]=card;u['s'+s]=card?'h'+i:null;u['o'+s]=null;await F.update(ref('t50/x/'+q.tid),u);q.sel=card?i:-1}
  }catch{if(X===q)T.say(x().offl)}q.busy=false;if(X===q)draw()}
 async function agree(){const q=X,v=q?.d;if(!v||q.busy||v.st!=='open')return;const s=q.me,o=v['c'+other()],u={};let slot=v['s'+s];if(!v['c'+s]){if(!o)return;const f=K.free(S);if(f<0){q.note=x().room;draw();return}slot='h'+f;u['s'+s]=slot}q.busy=true;q.last=true;draw();try{await idle();u['o'+s]=v.v;u['r'+s]=baseR;await F.update(ref('t50/x/'+q.tid),u)}catch{T.say(x().offl)}q.busy=false;if(X===q)draw()}
 // one write moves both cards, or nothing moves
 async function commit(q){if(X!==q||q.end||q.sent||q.d?.st!=='open')return;const v=q.d;if(v.oa!==v.v||v.ob!==v.v||!v.sa||!v.sb)return;q.sent=true;const A='t50/u/'+v.a,B='t50/u/'+v.b,t='t50/x/'+q.tid;
  try{await F.update(ref('/'),{[t+'/st']:'done',[`${A}/h/${v.sa}`]:v.cb||null,[`${B}/h/${v.sb}`]:v.ca,[A+'/r']:v.ra+1,[B+'/r']:v.rb+1,[A+'/x']:q.tid,[B+'/x']:q.tid})}
  catch{if(X!==q)return;const s=await F.get(ref(t)).catch(()=>null),n=s?.val?.();if(X!==q)return;if(n?.st==='done')finish(n);else{F.set(ref(t+'/st'),'no').catch(()=>{});over('fail')}}}
 function stop(){const q=X;if(!q)return null;q.end=true;clearTimeout(q.timer);q.off?.();q.cut?.cancel?.().catch?.(()=>{});X=null;return q}
 function quit(){const q=stop();if(q?.tid&&q.d?.st==='open'&&!q.sent)F.set(ref(`t50/x/${q.tid}/st`),'no').catch(()=>{})}
 function over(why){const q=stop();if(!q)return;T.lift();T.bad();T.say(why==='gone'?x().gone(q.name):x().fail)}
 function finish(v){const q=stop();if(!q)return;T.lift();const got=dec(q.me==='a'?v.cb:v.ca);T.chime();if(got)T.show(got,null,[x().done]);else T.say(x().done);if(q.me==='a')setTimeout(()=>F.remove(ref('t50/x/'+q.tid)).catch(()=>{}),20000)}
 function tile(c,o={}){const a=artOf(c.p),P=PLACES[c.p-1],b=el(o.f?'button':'div',{className:'t5c'+(o.on?' sel':'')+(o.dim?' has':'')},el('i',{style:`background-image:${a.url};background-position:${a.pos}`}),el('b',{textContent:K.two(c.p)}),el('span',{textContent:T.lang()==='ml'?P.m:P.e}),o.s?el('small',{className:o.hot?'hot':'',textContent:o.s}):'');b.style.setProperty('--pp',a.pp);if(o.f)b.onclick=o.f;return b}
 function draw(){const q=X;if(!q)return;const t=x(),v=q.d,s=q.me,th=dec(theirsOf(v)),my=dec(mineOf(v)),iOk=v&&v['o'+s]===v.v,oOk=v&&v['o'+other()]===v.v;q.box??=el('div',{className:'t5p t5t'});const can=v&&(my||th);
  q.box.replaceChildren(el('button',{className:'t5x',textContent:'✕',ariaLabel:'Close',onclick:()=>T.lift()}),
   el('div',{},el('h3',{textContent:t.give}),el('div',{className:'t5g'},...S.hand.map((c,i)=>c?tile(c,{f:()=>choose(i),on:my&&c.u===my.u,dim:my&&c.u!==my.u,s:S.wall[c.p]?t.have:''}):el('div',{className:'t5e'}))),el('p',{className:'t5hint',textContent:q.note||(!S.hand.some(Boolean)&&!th?t.empty:my?'':s==='b'?t.none:t.pick)}),iOk?el('em',{className:'t5ok',textContent:t.ok}):''),
   el('div',{},el('h3',{textContent:t.get(q.name)}),el('div',{className:'t5g one'},th?tile(th,{s:S.wall[th.p]?t.have:t.need,hot:!S.wall[th.p]}):el('div',{className:'t5e'})),el('p',{className:'t5hint',textContent:th?'':q.tid?(s==='a'?t.none:t.wait):''}),oOk?el('em',{className:'t5ok',textContent:t.ok}):''),
   el('div',{className:'t5o'},el('button',{className:'go',disabled:!can||iOk||q.busy,textContent:iOk?t.wait:!th?t.gift:!my?t.take:t.yes,onclick:agree}),el('button',{className:'lk',textContent:t.end,onclick:()=>T.lift()})));q.note=''}
 // ---- visits
 const guests=ref('t50/g/'+uid);F.onDisconnect(guests).remove().catch(()=>{});let gone=null;
 async function invite(id,name){try{await F.set(ref(`t50/g/${uid}/${id}`),true);tell(id,{t:'v',c:K.done(S)});T.say(x().asked(name))}catch{T.say(x().offl)}}
 function visit(id,name){let first=true;gone?.();const off=F.onValue(ref(`t50/u/${id}/w`),s=>{const w={};for(const[,[,c]]of unflat({w:s.val()}))w[c.p]=c;T.visit({name,wall:w,label:x().guest(name),leave(){off();gone=null}},first);first=false},()=>{T.say(x().nov);T.unvisit()});gone=off}
 return{ready:()=>live,label:()=>[x().trade,x().visit],
  trade(id,name){if(X||T.busy()){T.say(x().busy(T.name()));return}if(!S.hand.some(Boolean)){T.say(x().empty);return}hush();open(id,null,name)},invite,
  on(from,v){if(!live)return;const n=O.nameOf(from);if(v.t==='x'&&typeof v.id==='string'&&/^[\w-]{6,40}$/.test(v.id)){const no=t=>{F.set(ref(`t50/x/${v.id}/st`),'no').catch(()=>{});if(t)tell(from,{t:'b'})};if(X||T.busy()||!ask.hidden){no(true);return}question(x().show(n),x().see,()=>{if(X||T.busy()){no(true);return}open(from,v.id,n)},()=>no(false))}
   else if(v.t==='v'){if(X||T.busy()||!ask.hidden)return;question(`${x().call(n)} (${Math.min(50,v.c|0)}/50)`,x().go,()=>visit(from,n))}
   else if(v.t==='b'&&X?.id===from)T.say(x().busy(n))},
  get open(){return!!X},_:{idle,push,choose,agree,get X(){return X},get base(){return[base,baseR]},hush,ask}}}
