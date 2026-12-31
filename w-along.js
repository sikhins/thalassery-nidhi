// Going together: call friends into the auto or the bus that is taking you somewhere. Over the same line as a call to a game: {t:'gm',a:'rd'|'rdy'|'rdn'|'rdx'|'rdq'|'rde'}.
// In an auto the friend's auto is where mine is, and each phone shows the other on the seat. A bus runs on each phone by itself, on the same road to the same stop; the friend's bus keeps up with mine.
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(Boolean));return e};
const TX={ml:{h:{bus:'ബസിൽ ഒരുമിച്ച് പോകാം',auto:'Auto-യിൽ ഒരുമിച്ച് പോകാം'},call:'വിളിക്കൂ',called:'വിളിച്ചു',none:'ഇപ്പോൾ വേറെ ആരും online ഇല്ല. WhatsApp-ൽ വിളിക്കൂ.',head:n=>`${n} വിളിക്കുന്നു!`,sub:{bus:p=>`ബസിൽ ${p}-ലേക്ക് ഒരുമിച്ച് പോകാം`,auto:p=>`Auto-യിൽ ${p}-ലേക്ക് ഒരുമിച്ച് പോകാം`},ok:n=>`${n} കയറുന്നുണ്ട്!`,no:n=>`${n} ഇപ്പോൾ വരുന്നില്ല.`,busy:n=>`${n} ഇപ്പോൾ തിരക്കിലാണ്.`,on:n=>`${n} കൂടെയുണ്ട്`,off:n=>`${n} ഇറങ്ങി.`,over:n=>`${n}-ന്റെ യാത്ര കഴിഞ്ഞു.`,full:'സീറ്റ് ഒഴിവില്ല.'},
 en:{h:{bus:'Go together by bus',auto:'Go together by auto'},call:'Call',called:'Called',none:'Nobody else is online now. Call on WhatsApp.',head:n=>`${n} is calling you!`,sub:{bus:p=>`By bus to ${p}, together`,auto:p=>`By auto to ${p}, together`},ok:n=>`${n} is getting in!`,no:n=>`${n} is not coming now.`,busy:n=>`${n} is busy now.`,on:n=>`${n} is with you`,off:n=>`${n} got off.`,over:n=>`${n}'s trip is over.`,full:'No seat is free.'}};
export function Along(c,H){const{G,au,pl}=c,X=()=>TX[c.lang()==='en'?'en':'ml'],mates=new Map(),out=new Map(),nm=id=>H.name(id),say=s=>c.say(s,null,3400),MAX=2;let host=null,t=0,lost=0;
 const mine=()=>{const q=H.town().trip();return q&&(q.mode==='bus'||q.mode==='auto')&&!host?{t:'gm',a:'rd',k:q.mode,n:String(q.q.n||'').slice(0,60),x:+q.q.x.toFixed(1),z:+q.q.z.toFixed(1),s:G.bus||G.ride?1:0,d:0}:G.auto&&!G.ride&&!au.two?{t:'gm',a:'rd',k:'auto',n:'',x:0,z:0,s:1,d:1}:null};
 // 'k' is taken on the line: there it says whom the message is for
 const wire=({k,...m})=>({...m,md:k});
 function call(id){const m=mine();if(!m)return;if(mates.size>=MAX){say(X().full);return}H.send(id,wire(m));out.set(id,Date.now());c.pluck?.(784,0,.06,.4)}
 function sheet(){const m=mine();if(!m)return;if(!H.online()){H.sign(()=>sheet());return}const x=X(),L=H.peers();
  H.lay('box wsf',el('div',{className:'t5p'},H.close(),el('h2',{textContent:x.h[m.k]}),L.length?el('div',{className:'on'},...L.map(p=>{const w=mates.has(p.id),o=H.btn(w?'✓':x.call,()=>{call(p.id);o.disabled=true;o.textContent=x.called},'go');o.disabled=w;return el('div',{className:'rw'},el('span',{className:'nm'},H.face('',p.name),el('b',{textContent:H.full(p)}),el('small',{textContent:w?x.on(p.name):m.n})),o)})):el('p',{textContent:x.none}),H.wa()))}
 // getting in with a friend
 async function join(id,v){H.free();host={id,k:v.k,t0:performance.now(),n:v.n,x:v.x,z:v.z};lost=0;c.net.pin?.add(id);mates.clear();mates.set(id,{k:v.k,d:v.d});
  if(v.k==='bus'){H.town().joinBus({x:v.x,z:v.z,n:v.n},()=>{const o=c.net.others.get(id);return o?[o.to.x,o.to.z]:null},v.s);return}
  await H.dark(true);for(let i=0;i<60&&!c.net.others.get(id)?.car;i++)await new Promise(r=>setTimeout(r,150));const o=c.net.others.get(id);if(!o?.car||host?.id!==id){host=null;mates.clear();await H.dark(false);say(X().over(c.esc(nm(id))));return}
  if(G.auto)c.exit();au.p.copy(o.to);au.yaw=o.ty;au.v=0;au.kind='auto';au.two=null;c.ride?.();G.auto=true;G.ride={along:id,x:v.x||o.to.x,z:v.z||o.to.z,P:null,s:0,v:0,d:v.d,follow};c.drive.chauffeur(!v.d);if(v.n)H.town().with_({x:v.x,z:v.z,n:v.n});try{await Promise.race([c.zoneReady(au.p.x,au.p.z),new Promise(r=>setTimeout(r,5000))])}catch{}await H.dark(false);say(X().on(c.esc(nm(id))))}
 // every frame: the auto is where the friend's is
 function follow(dt){const o=c.net.others.get(host?.id),k=Math.min(1,dt*9);if(o?.car){lost=0;const x=au.p.x,z=au.p.z;if(au.p.distanceTo(o.p)>25)au.p.copy(o.p);else au.p.lerp(o.p,Math.min(1,k*1.6));au.yaw+=Math.atan2(Math.sin(o.yaw-au.yaw),Math.cos(o.yaw-au.yaw))*k;au.v+=(Math.hypot(au.p.x-x,au.p.z-z)/Math.max(dt,.001)-au.v)*k}else{au.v*=.9;if((lost+=dt)>1.6)leave(false)}pl.p.copy(au.p)}
 function leave(tell=true){const h=host;if(!h)return;host=null;mates.clear();if(tell)H.send(h.id,{t:'gm',a:'rdx'});if(G.ride?.along){G.ride=null;c.drive.chauffeur(false);c.exit();H.town().with_(null)}}
 function on(id,v){const x=X(),n=c.esc(nm(id));if(typeof v.a!=='string'||!/^rd[a-z]?$/.test(v.a))return false;
  if(v.a==='rd'){const k=v.md==='bus'?'bus':'auto',p=c.clean(String(v.n||'')).slice(0,60)||(c.lang()==='en'?'a ride':'നാട് കാണാൻ');if(![v.x,v.z].every(Number.isFinite)||Math.abs(v.x)>1600||Math.abs(v.z)>1600)return true;const q={k,n:p,x:v.x,z:v.z,s:v.s?1:0,d:v.d?1:0};if(host?.id===id)return true;
   if(v.q&&asked_&&asked_.id===id){asked_=null;H.send(id,{t:'gm',a:'rdy'});join(id,q);return true}
   if(H.busy()||host||G.ride||G.bus){H.send(id,{t:'gm',a:'rdn',b:1});return true}H.ask(id,nm(id),x.head(nm(id)),v.d&&!v.n?x.h.auto:x.sub[k](p),()=>{H.send(id,{t:'gm',a:'rdy'});join(id,q)},()=>H.send(id,{t:'gm',a:'rdn'}));return true}
  if(v.a==='rdy'){out.delete(id);const m=mine();if(!m){H.send(id,{t:'gm',a:'rde'});return true}if(mates.size>=MAX)return true;mates.set(id,{k:m.k,at:performance.now()});c.net.pin?.add(id);say(x.ok(n));c.pluck?.(988,0,.07,.5);H.hit?.();return true}
  if(v.a==='rdn'){if(out.delete(id))say(v.b?x.busy(n):x.no(n));return true}
  if(v.a==='rdx'){if(mates.delete(id))say(x.off(n));return true}
  if(v.a==='rde'){if(host?.id===id)leave(false);asked_=null;say(x.over(n));return true}
  // somebody has come through my link: take him along, or tell him what I do now
  if(v.a==='rdq'){const m=mine();if(m&&mates.size<MAX)H.send(id,{...wire(m),q:1});else H.came(id);return true}return true}
 // I came through a friend's link
 let asked_=null;async function byLink(id){asked_={id};for(let i=0;i<14&&asked_;i++){if(c.net.others.has(id)||i>2)H.send(id,{t:'gm',a:'rdq'});await new Promise(r=>setTimeout(r,1800))}if(asked_){asked_=null;say(X().over(c.esc(nm(id))))}}
 function tick(dt){if((t-=dt)>0)return;t=.6;for(const[id,q]of out)if(Date.now()-q>32000)out.delete(id);if(host){if(host.k==='bus'&&performance.now()-host.t0>9000&&!G.bus&&H.town().trip()?.mode!=='bus'){host=null;mates.clear()}return}
  if(!mates.size)return;if(!mine()&&!G.bus){mates.clear();return}for(const[id,m]of mates){const o=c.net.others.get(id);if(o)m.miss=0;else if((m.miss=(m.miss||0)+1)>14)mates.delete(id)}}
 return{sheet,on,tick,leave,byLink,met(){asked_=null},mine,mates,can:()=>!!mine()&&!host,
  // for the auto: who else sits in it. d: at the handlebar
  seat:id=>{const m=mates.get(id);return m&&m.k==='auto'&&G.auto?{d:!!(host&&m.d)}:null},
  // for the bus: the friends who sit in it too
  inBus:()=>[...mates].filter(([,m])=>m.k==='bus').map(([id])=>[id,c.net.others.get(id)]).filter(([,o])=>o?.away),
  // the friend whose bus mine keeps up with
  lead:()=>{const o=host?.k==='bus'&&c.net.others.get(host.id);return o?.away?[o.to.x,o.to.z]:null}}}
