// Driving the auto for money: people by the road raise a hand, you stop, they get in, you take them where they want to go.
// And friends: whoever stands beside your auto can get in and ride with you.
import{SN}from'./t50-bus.js?v=1798370120';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const TX={ml:{tip:'കൈ കാണിക്കുന്നവരെ കയറ്റൂ, പൈസ കിട്ടും.',here:'അടുത്ത് നിർത്തൂ',get:'ആളെ കയറ്റാം',put:'ഇവിടെ ഇറക്കാം',to:n=>`${n}`,go:['വേഗം പോകാമോ?','പതുക്കെ മതി, സൂക്ഷിച്ച്!','നല്ല കാറ്റ്!'],ask:n=>`${n} വരെ പോകുമോ?`,ty:['നന്ദി! ബാക്കി വെച്ചോ.','നല്ല driving!','സമയത്തിന് എത്തി, നന്ദി!'],late:'വൈകിയെങ്കിലും എത്തിയല്ലോ. നന്ദി!',left:'യാത്രക്കാരൻ ഇറങ്ങിപ്പോയി.',s:n=>`${n} സെക്കൻഡ്`,tip2:n=>`വേഗത്തിന് tip ₹${n}`,ride:n=>`${n}-ന്റെ auto-യിൽ കയറാം`,off:'ഇറങ്ങാം',on:n=>`${n} നിന്റെ auto-യിൽ കയറി`,stop:'നിർത്തൂ'},
 en:{tip:'Pick up people who raise a hand and earn cash.',here:'Stop beside them',get:'Pick up',put:'Drop off here',to:n=>n,go:['Can we go a bit faster?','No hurry, drive safely!','What a nice breeze!'],ask:n=>`Will you go to ${n}?`,ty:['Thank you! Keep the change.','You drive well!','Right on time, thank you!'],late:'Late, but we are here. Thank you!',left:'The passenger got off.',s:n=>`${n} s`,tip2:n=>`Tip for being quick ₹${n}`,ride:n=>`Get in ${n}'s auto`,off:'Get off',on:n=>`${n} got in your auto`,stop:'Stop'}};
const SIDE=.27;
export function Taxi(c,H){const{G,au,pl,hgt,ground}=c,S=H.S,X=()=>TX[c.lang()==='en'?'en':'ml'],D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[Math.random()*a.length|0],nm=i=>SN[i][c.lang()==='en'?1:0];
 let W=null,R=null,L=null,sp=2,idle=0,pin=null,done=0;
 const bar=el('div',{id:'wtx',hidden:true},el('b'),el('span'),el('em'));document.body.append(bar);
 const mine=()=>G.auto&&!au.two&&!G.ride&&!G.bus&&G.mode==='play';
 // ---- somebody waits by the road, ahead if possible
 function spawn(){const dr=c.drive,st=H.bs()?.stops;if(!dr?.N?.length||!st?.length)return;const f=[Math.sin(au.yaw),Math.cos(au.yaw)],A=dr.N.map(n=>({n,d:D(n,au.p),k:(n.x-au.p.x)*f[0]+(n.z-au.p.z)*f[1]})).filter(q=>q.d>26&&q.d<85);
  for(let t=0;t<14&&A.length;t++){const q=pick(A);if(q.k<0&&t<9)continue;const s=dr.stopAt(q.n.x,q.n.z);if(!s||!s.free||!c.clearSpot(s.x,s.z)||Math.abs(hgt(s.x,s.z)-hgt(s.cx,s.cz))>.6)continue;
   const far=st.map((b,i)=>({i,x:b.cx,z:b.cz,d:Math.hypot(b.cx-s.x,b.cz-s.z)})).filter(b=>b.d>95&&b.d<330);if(!far.length)continue;const b=pick(far),way=dr.path(s.cx,s.cz,b.x,b.z);if(!way?.length)continue;const m=Math.max(b.d,way[way.length-1].s);if(m>480)continue;
   const P=c.person(c.lookOf(c.someAv(Math.random()*4294967296>>>0))),y=ground(s.x,s.z,hgt(s.x,s.z)+.6);P.g.position.set(s.x,y,s.z);P.g.visible=true;W={P,x:s.x,y,z:s.z,to:b,m,fare:Math.round((20+m*.17)/5)*5,in:0,wv:0};return}}
 const free=o=>{if(o?.P)c.dismiss(o.P)};
 function board(){const w=W;if(!w||w.in)return;w.in=.001;G.nav=false;c.pluck?.(784,0,.06,.4);c.say(X().ask(nm(w.to.i)),null,2600)}
 function start(){const w=W;W=null;R={P:w.P,to:w.to,fare:w.fare,t:0,lim:Math.round(w.m/5.6+14),said:0};c.goTo(w.to.x,w.to.z,nm(w.to.i),false);c.pluck?.(988,0,.07,.4)}
 function drop(){const r=R;if(!r)return;R=null;au.v=0;c.nav0?.();const tip=r.t<r.lim?Math.max(5,Math.round(r.fare*.3/5)*5):0;H.gain(r.fare+tip);done++;c.say(tip?`${pick(X().ty)} ${X().tip2(tip)}`:X().late,null,3600);c.chime?.();
  // out on the left, and away
  const a=au.yaw,x=au.p.x+Math.cos(a)*1.5,z=au.p.z-Math.sin(a)*1.5;r.P.g.position.set(x,ground(x,z,au.p.y+.6),z);L={P:r.P,x,z,a:a+Math.PI/2,t:0};sp=5;H.after?.()}
 // when the driver leaves the auto the passenger does not wait for ever
 function leave(){if(R){c.say(X().left,null,2800);free(R);R=null;c.nav0?.()}if(W?.in){W.in=0}}
 // ---- riding in a friend's auto
 let F=null;const fine=o=>o&&o.car&&!o.two&&!o.away,seatAt=(p,y,s)=>({x:p.x+Math.cos(y)*s,y:p.y,z:p.z-Math.sin(y)*s});
 const nearCar=()=>{let b=null,m=3.1;for(const[id,o]of c.net.others)if(fine(o)&&Math.abs(o.v||0)<1.4){const d=D(o.p,pl.p);if(d<m&&![...H.peers()].some(p=>p.s===5&&p.id!==id&&D(p.o.p,o.p)<1.6)){m=d;b={id,o}}}return b};
 function getIn(id){F={id,miss:0};pl.v=0;c.nav0?.();c.stop?.();G.sit=true;H.mark(true);c.pluck?.(784,0,.06,.4)}
 function getOut(){if(!F)return;const o=c.net.others.get(F.id),p=o?.p||pl.p,a=o?.yaw||pl.yaw;F=null;G.sit=false;H.mark(false);for(const k of[1.6,-1.6,2.3,-2.3]){const x=p.x+Math.cos(a)*k,z=p.z-Math.sin(a)*k;if(c.clearSpot(x,z)){pl.p.set(x,ground(x,z,p.y+.6)+.02,z);return}}pl.p.y=ground(pl.p.x,pl.p.z,pl.p.y+.6)}
 const inMine=()=>mine()?H.peers().find(p=>p.s===5&&D(p.o.p,au.p)<2.4):null;let was=null;
 return{get on(){return!!F},get R(){return R},get W(){return W},board,drop,getIn,getOut,spawn,
  find(){if(F)return{l:X().off,f:getOut};if(!G.auto&&!G.bus&&!G.ride){const q=nearCar();if(q)return{l:X().ride(H.name(q.id)),f:()=>getIn(q.id)};return null}if(!mine())return null;const v=Math.abs(au.v);
   if(R&&D(R.to,au.p)<12)return{l:X().put,f:drop};if(W&&!W.in&&D(W,au.p)<11&&v<9)return{l:X().get,f(){au.v=0;board()}};return null},
  tick(dt){if(L){L.t+=dt;L.x+=Math.sin(L.a)*1.2*dt*(L.t<3?1:0);L.z+=Math.cos(L.a)*1.2*dt*(L.t<3?1:0);if(L.t>4||L.t>1&&!c.clearSpot(L.x,L.z)&&(L.t=5)){free(L);L=null}else{const g=L.P.g;g.position.set(L.x,ground(L.x,L.z,hgt(L.x,L.z)+.6),L.z);g.rotation.y=L.a;c.pose(L.P,L.t<3?1.2:0,dt)}}
   if(F){const o=c.net.others.get(F.id);if(G.auto||G.bus){F=null;G.sit=false;H.mark(false)}else if(!fine(o)){if((F.miss+=dt)>2.5||o&&!o.car)getOut()}else F.miss=0}
   const g=inMine();if(g?.id!==was){was=g?.id;if(g){c.say(X().on(c.esc(g.name)),null,3000);c.chime?.()}}
   if(!mine()||H.busy()){bar.hidden=true;if((idle+=dt)>1.2){leave();if(W&&(D(W,G.auto?au.p:pl.p)>90||idle>40)){free(W);W=null}}if(W){c.pose(W.P,0,dt)}return}idle=0;
   if(!S.tx){S.tx=1;H.keep();setTimeout(()=>c.say(X().tip,null,5600),900)}
   if(R){R.t+=dt;const d=D(R.to,au.p),l=Math.max(0,Math.ceil(R.lim-R.t));if(R.t>7&&!R.said){R.said=1;c.say(pick(X().go),null,2400)}bar.hidden=false;bar.children[0].textContent=nm(R.to.i);bar.children[1].textContent='₹'+R.fare;bar.children[2].textContent=l?X().s(l):'';if(d<7.5&&Math.abs(au.v)<.8)drop();return}
   bar.hidden=true;if(!W){if((sp-=dt)<0&&!H.trip()){sp=1.5;spawn()}return}
   const w=W,d=D(w,au.p),p=w.P.g.position;if(d>150){free(w);W=null;sp=1;return}
   if(w.in){au.v=0;w.in+=dt;const s=Math.cos(au.yaw)*(p.x-au.p.x)-Math.sin(au.yaw)*(p.z-au.p.z)>0?1:-1,tx=au.p.x+Math.cos(au.yaw)*.85*s,tz=au.p.z-Math.sin(au.yaw)*.85*s,e=Math.hypot(tx-p.x,tz-p.z);if(e<.25||w.in>3.4){start();return}const k=Math.min(1,2.4*dt/e);p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k;p.y=ground(p.x,p.z,p.y+.5);w.P.g.rotation.y=Math.atan2(tx-p.x,tz-p.z);c.pose(w.P,1.6,dt);return}
   // looks at the auto and waves while it is coming
   w.P.g.rotation.y=Math.atan2(au.p.x-p.x,au.p.z-p.z);if(d<70&&(w.wv-=dt)<0){w.wv=2.6;w.P.wt=2.2}if(w.P.wt>0)w.P.wt-=dt;c.pose(w.P,0,dt);if(d<6.2&&Math.abs(au.v)<.7)board()},
  late(dt){if(R&&mine()){const g=!!inMine();R.P.g.visible=true;c.pose(R.P,0,dt);c.body.sit(R.P,seatAt(au.p,au.yaw,g?-SIDE:0),au.yaw,'ride')}
   // friends who ride with somebody: put them on the back seat of the nearest auto
   for(const p of H.peers()){if(p.s!==5||!p.o.P)continue;let q=null,m=9;if(mine()&&D(au.p,p.o.p)<m){m=D(au.p,p.o.p);q={p:au.p,yaw:au.yaw}}for(const[id,o]of c.net.others)if(id!==p.id&&fine(o)){const d=D(o.p,p.o.p);if(d<m){m=d;q=o}}if(q){p.o.sit=1;p.o.P.g.visible=true;c.body.sit(p.o.P,seatAt(q.p,q.yaw,SIDE),q.yaw,'ride')}}
   if(F){const o=c.net.others.get(F.id);if(fine(o)){const s=seatAt(o.p,o.yaw,SIDE),h=c.hero();pl.p.set(o.p.x,o.p.y,o.p.z);pl.yaw=o.yaw;pl.v=0;h.g.visible=true;c.pose(h,0,dt);c.body.sit(h,s,o.yaw,'ride')}}},
  signs(bs,hush){pin??=bs.mkS();if(hush||!mine()||!c.$('say').hidden){pin.hidden=true;return}if(W&&!W.in){bs.pin(pin,W.x,W.y+2.05,W.z,nm(W.to.i),D(W,au.p)<24?X().here:'₹'+W.fare);return}if(R&&D(R.to,au.p)<75){bs.pin(pin,R.to.x,hgt(R.to.x,R.to.z)+2.4,R.to.z,nm(R.to.i),'₹'+R.fare);return}pin.hidden=true}}}
