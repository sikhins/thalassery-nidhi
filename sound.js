// What you hear: music that follows the game, and a town that sounds like the place you are standing in.
export function Sound(c){
 const{G,pl,au,cam,W}=c,L_='./sound/',ONE=window.TLV?'vaa':'',FIRST=ONE||'evening',SEA=-62,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));let A=null,out=null,on=false,music=null,cur='',t=0,pend=window.TLV?'vaa':'evening',pT=0;
 const SPOT=[[-10,95,30],[196,218,34],[62,128,22],[238,142,24],[95,303,24],[62,336,22],[95,78,20]],PARK=[[0,0,48],[92,-170,40],[110,-140,40],[46,-92,40],[20,-50,30]];
 const beds={sea:0,town:0,crowd:0,birds:0,rain:0,night:0},N={};
 const buf={},get=n=>buf[n]??=fetch(L_+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,q)=>A.decodeAudioData(b,y,q))).catch(()=>{delete buf[n];return null});
 // two decks: one fades out while the other brings in the next piece
 function deck(){const e=new Audio();e.loop=true;e.preload='none';const g=A.createGain();g.gain.value=0;A.createMediaElementSource(e).connect(g).connect(out);return{e,g,v:0,n:''}}
 function put(n){if(n===cur)return;cur=n;let m=music.find(m=>m.n===n);if(!m){m=music.reduce((a,b)=>a.v<=b.v?a:b);m.n=n;m.v=0;m.g.gain.setValueAtTime(0,A.currentTime);m.e.src=L_+n+'.mp3'}m.e.play().catch(()=>{})}
 // called from the first tap, so the phone lets the music play
 function start(ac,o){if(on)return;on=true;A=ac;out=o;music=[deck(),deck()];for(const m of ONE?[music[0]]:music){m.e.src=L_+(m===music[0]?FIRST:'chase')+'.mp3';m.n=m===music[0]?FIRST:'chase';const I=ONE&&window.__intro;if(I){window.__intro=null;const at=I.currentTime;m.e.addEventListener('loadedmetadata',()=>{try{m.e.currentTime=at+.05}catch{}},{once:true});let v=I.volume;const q=setInterval(()=>{v-=.02;if(v<=0){I.pause();I.removeAttribute('src');clearInterval(q)}else I.volume=v},60)}m.e.play().then(()=>{if(m.n!==cur)m.e.pause()}).catch(()=>{})}cur=FIRST;
  for(const k in beds){const g=A.createGain();g.gain.value=0;g.connect(out);N[k]=g;get(k).then(b=>{if(!b)return;const s=A.createBufferSource();s.buffer=b;s.loop=true;s.connect(g);s.start(0,Math.random()*b.duration)})}
  for(const e of['pointerdown','keydown','touchend'])addEventListener(e,()=>{if(A.state!=='running')A.resume().catch(()=>{});for(const m of music)if(m.n===cur&&m.e.paused&&!document.hidden)m.e.play().catch(()=>{})},{passive:true});get('ring');get('pickup');get('hangup');
  document.addEventListener('visibilitychange',()=>{for(const m of music){if(document.hidden)m.e.pause();else if(m.n===cur)m.e.play().catch(()=>{})}})}
 const near=(L,p)=>{let m=0;for(const[x,z,r]of L)m=Math.max(m,Math.exp(-((Math.hypot(p.x-x,p.z-z)/r)**2)*.8));return m};
 // one call or horn, placed where it comes from
 async function shot(n,x,z,g=1,rate=1){const b=await get(n);if(!b||!on)return;const p=cam.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),s=A.createBufferSource(),v=A.createGain(),f=A.createBiquadFilter();s.buffer=b;s.playbackRate.value=rate;f.type='lowpass';f.frequency.value=clamp(9000/(1+d/28),700,9000);v.gain.value=g/(1+(d/13)**1.4);let e=v;if(A.createStereoPanner){const q=A.createStereoPanner(),a=Math.atan2(dx,dz)-Math.atan2(-p.x+c.look().x,-p.z+c.look().z);q.pan.value=clamp(-Math.sin(a)*.8,-1,1);v.connect(q);e=q}s.connect(f).connect(v);e.connect(out);s.start()}
 const CALL=[['bus1',205,212,.9],['bus2',203,228,.9],['tea',188,195,.7],['fish',-19.5,99,.8],['tea',-9.8,91,.7],['station',240,140,.9]];let next=5,train=40;
 async function sfx(n,g=1){if(!on)return null;const b=await get(n);if(!b)return null;const s=A.createBufferSource(),v=A.createGain();s.buffer=b;v.gain.value=g;s.connect(v).connect(out);s.start();return s}
 return{start,shot,sfx,get on(){return on},get now(){return[cur,...Object.values(beds).map(v=>+v.toFixed(2))]},
  tick(dt){if(!on)return;t+=dt;const p=G.auto?au.p:pl.p,ms=c.ms(),chat=window.tlyLoud?.length>0||window.tlyMic?.on&&window.tlyParty?.().size>0,talk=!!(ms?.line||ms?.ringing||G.say||window.tlySay||chat),play=G.mode==='play';
   // the piece belongs to the place: the pier, the bazaar and the gardens have their own, the road has the main theme
   const near1=(x,z,r)=>Math.hypot(p.x-x,p.z-z)<r,place=c.wx?.().in?'m_dusk':G.auto||!play?'evening':near1(-55,95,26)||p.x<-58&&p.x>-165?'m_sea':near1(0,0,46)||near1(92,-170,40)||near1(110,-140,40)?'m_dusk':near1(196,218,36)||near1(-10,95,28)||near1(62,336,24)?'m_bazaar':'evening',want=ONE?ONE:play&&(ms?.stars||ms?.tail||ms?.racing)?'chase':place;
   if(want!==pend){pend=want;pT=want==='chase'||cur==='chase'?0:3.5}if((pT-=dt)<=0)put(pend);
   const T=A.currentTime;for(const m of music){const g=m.n===cur?(cur==='chase'?.42:G.auto?.24:.30)*(window.TLW?.38:1)*(talk?.10:1)*(window.tlyUnder?.05:1):0,o=m.v;m.v+=(g-m.v)*Math.min(1,dt*(g>m.v?(talk?1.2:.9):talk?9:1.4));if(Math.abs(m.v-o)>.0004)m.g.gain.setTargetAtTime(m.v,T,.05);if(m.n!==cur&&m.v<.004&&!m.e.paused){m.e.pause();if(m.n==='chase')m.e.currentTime=0}}
   // the four beds
   const co=p.x<-165?200:p.x-SEA,sea=co<0?1:Math.exp(-co/34),road=c.road?.(p.x,p.z)??40,cr=near(SPOT,p),pk=near(PARK,p),town=clamp(Math.exp(-road/16)*(1-sea*.7)*(1-pk*.75),0,1),q=(G.auto?.6:1)*(talk?.28:1)*(window.tlyUnder?.03:1);
   const x=c.wx?.()||{rain:0,night:0,hr:12},late=x.hr>22||x.hr<5?.4:1,dawn=x.hr>5.3&&x.hr<8.5?1.5:1; // rain hushes the birds, night gives the town to the crickets
   const g={sea:.62*sea*(1+.25*x.rain),town:(.10+.42*town)*late,crowd:.50*cr*(1-pk*.6)*late*(1-.5*x.rain),birds:(.16+.44*Math.max(pk,sea*.3)*(1-town*.6))*dawn*(1-x.night)*(1-.85*x.rain),rain:.46*x.rain,night:x.night*(1-.75*x.rain)*(.13+.20*Math.max(pk,1-town)*(1-sea*.6))};
   if(x.in)for(const k in g)g[k]*=k==='birds'?.25:.12;for(const k in g){const o=beds[k];beds[k]+=(g[k]*q-o)*Math.min(1,dt*(talk?6:1.4));if(Math.abs(beds[k]-o)>.0003)N[k].gain.setTargetAtTime(beds[k],T,.08)}
   if(!play)return;if((next-=dt)<=0){next=9+Math.random()*13;const o=CALL.filter(k=>Math.hypot(k[1]-p.x,k[2]-p.z)<48);if(o.length&&!talk){const k=o[Math.random()*o.length|0];shot(k[0],k[1]+Math.random()*4-2,k[2],k[3],.96+Math.random()*.08);if(k[0]==='station')next+=14}}
   if((train-=dt)<=0){train=100+Math.random()*90;if(Math.hypot(p.x-262,p.z-120)<210)shot('train',285,100,3.2)}}}}
