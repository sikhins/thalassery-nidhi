// Everyday life in town: jobs, cash, hunger, food, auto rides, profile, leaderboard and chat.
const TXT={
ml:{jobs:'ജോലികൾ',take:'ഏറ്റെടുക്കാം',quit:'ജോലി നിർത്തുക',close:'അടയ്ക്കുക',profile:'പ്രൊഫൈൽ',board:'മുന്നിൽ ആരൊക്കെ',diary:'ഡയറി തുറക്കുക',none:'ജോലിയൊന്നുമില്ല. മുകളിലെ ബാഗ് തൊട്ട് ഒരു ജോലി എടുക്കൂ.',lvl:'ലെവൽ',earned:'ആകെ സമ്പാദിച്ചത്',did:'തീർത്ത ജോലികൾ',cash:'കൈയിലുള്ള കാശ്',food:'വയർ',
 welcome:'തലശ്ശേരിയിലേക്ക് സ്വാഗതം',intro:'കൈയിൽ ₹60 ഉണ്ട്. ജോലി ചെയ്താൽ കാശ് കിട്ടും. ചായ, ഭക്ഷണം, ഓട്ടോ യാത്ര, പെട്രോൾ: ഇതിനൊക്കെ കാശ് പോകും.\n\nവയർ കാലിയായാൽ ഓടാൻ പറ്റില്ല. ഇടയ്ക്ക് കഴിക്കണം.',see:'ജോലികൾ കാണാം',poor:'കാശ് തികയില്ല. ഒരു ജോലി ചെയ്യൂ.',hungry:'വിശക്കുന്നു! ചായക്കടയിലോ ബേക്കറിയിലോ പോയി എന്തെങ്കിലും കഴിക്കൂ.',late:'വൈകിപ്പോയി. കൂലി കുറഞ്ഞു.',tip:'വേഗം എത്തിച്ചതിന് ടിപ്പ്',done:'ജോലി തീർന്നു!',pay:'കൂലി',total:'ആകെ',again:'വീണ്ടും ചെയ്യാം',newl:n=>`ലെവൽ ${n} ആയി!`,petrol:n=>`പെട്രോൾ ₹${n}`,
 tea:'ചായക്കട',bak:'ബേക്കറി',eat:'കഴിക്കാം',ate:'വയർ നിറഞ്ഞു വരുന്നു!',auto:'ഓട്ടോ',ride:'യാത്ര ചെയ്യാം',drive:'സ്വയം ഓടിക്കാം',driven:'പെട്രോളിന് കാശ് പോകും',autoA:'ഓട്ടോ',menu:'മെനു നോക്കുക',where:'എവിടേക്ക്?',go:{fort:'കോട്ട',pier:'കടൽപ്പാലം',bakery:'ബേക്കറി',houses:'കിഴക്കേ വീടുകൾ',beach:'കടൽത്തീരം'},
 item:{tea:'ചായ',vada:'പഴംപൊരി',kall:'കല്ലുമ്മക്കായ നിറച്ചത്',bir:'തലശ്ശേരി ബിരിയാണി',cake:'പ്ലം കേക്ക്',puff:'മുട്ട പഫ്സ്',lime:'നാരങ്ങാവെള്ളം'},
 j:{auto:['ഓട്ടോ ഓടിക്കൽ','യാത്രക്കാരനെ കയറ്റി സ്ഥലത്തെത്തിക്കുക'],fish:['മീൻ എത്തിക്കൽ','കടൽപ്പാലത്തിനരികെ നിന്ന് മീൻകടയിലേക്ക്'],tea:['ചായ എത്തിക്കൽ','ചൂടാറും മുമ്പ് മൂന്ന് പേർക്ക്'],load:['ചുമടെടുക്കൽ','പാണ്ടികശാലയിൽ നിന്ന് മൂന്ന് പെട്ടി അരിക്കടയിലേക്ക്'],clean:['കടപ്പുറം വൃത്തിയാക്കൽ','നടപ്പാതയിലെ ആറ് ചപ്പുകൾ പെറുക്കുക'],hunt:['നിധി വേട്ട','ചന്തു മൂപ്പന്റെ ഡയറിയിലെ സൂചനകൾ പിന്തുടരുക']},
 s:{getauto:'ഓട്ടോയിൽ കയറുക',pick:'യാത്രക്കാരന്റെ അടുത്ത് ഓട്ടോ നിർത്തുക',drop:n=>`${n} വരെ എത്തിക്കുക`,fish1:'മീൻ കുട്ട എടുക്കുക',fish2:'മീൻകടയിൽ കൊടുക്കുക',tea1:'ചായക്കടയിൽ നിന്ന് ചായ എടുക്കുക',tea2:'ചായ കൊടുക്കുക',load1:'പെട്ടി ചുമക്കുക',load2:'അരിക്കടയിൽ ഇറക്കുക',clean:'ചപ്പ് പെറുക്കുക'},
 a:{pick:'കയറ്റുക',drop:'ഇറക്കുക',take:'എടുക്കുക',give:'കൊടുക്കുക',litter:'പെറുക്കുക'},
 say:['കോട്ടയിലേക്ക് പോകുമോ?','പതുക്കെ മതി കേട്ടോ!','നന്ദി, ബാക്കി വെച്ചോ!'],ty:'നന്ദി!',chat:'സന്ദേശം എഴുതൂ',send:'അയയ്ക്കുക',alone:'ഇപ്പോൾ ഇവിടെ വേറെ ആരുമില്ല. ലിങ്ക് അയച്ച് കൂട്ടുകാരെ വിളിക്കൂ.',noroom:'ഈ ലിങ്കിൽ ഒരുമിച്ചുള്ള കളി കിട്ടില്ല.',q:['ഹായ്!','ചായ കുടിക്കാം?','എവിടെയാ?','ഇങ്ങോട്ട് വാ!'],you:'ഞാൻ',load:'നോക്കുന്നു...',nob:'ഇപ്പോൾ പട്ടിക കിട്ടുന്നില്ല.',hot:'ചൂട് പോകും'},
en:{jobs:'Jobs',take:'Take it',quit:'Quit this job',close:'Close',profile:'Profile',board:'Leaderboard',diary:'Open the diary',none:'No job yet. Tap the bag above to pick one.',lvl:'Level',earned:'Total earned',did:'Jobs finished',cash:'Cash in hand',food:'Stomach',
 welcome:'Welcome to Thalassery',intro:'You have ₹60. Work to earn cash. Tea, food, auto rides and petrol all cost money.\n\nOn an empty stomach you cannot run, so eat now and then.',see:'See the jobs',poor:'Not enough cash. Do a job first.',hungry:'You are hungry! Eat something at the tea shop or the bakery.',late:'Too late. Lower pay.',tip:'Tip for being quick',done:'Job done!',pay:'Pay',total:'Total',again:'Do it again',newl:n=>`You reached level ${n}!`,petrol:n=>`Petrol ₹${n}`,
 tea:'Tea shop',bak:'Bakery',eat:'Eat',ate:'That hits the spot!',auto:'Auto',ride:'Take a ride',drive:'Drive it yourself',driven:'You pay for the petrol',autoA:'Auto',menu:'See the menu',where:'Where to?',go:{fort:'Fort',pier:'Kadalpalam',bakery:'Bakery',houses:'East houses',beach:'Beach'},
 item:{tea:'Tea',vada:'Pazhampori',kall:'Stuffed mussels',bir:'Thalassery biriyani',cake:'Plum cake',puff:'Egg puffs',lime:'Lime juice'},
 j:{auto:['Drive the auto','Pick up a passenger and drop them off'],fish:['Deliver fish','From beside the pier to the fish shop'],tea:['Deliver tea','To three people before it goes cold'],load:['Carry loads','Three crates from the warehouse to the rice shop'],clean:['Clean the seafront','Pick up six pieces of litter on the walkway'],hunt:['Treasure hunt','Follow the clues in Chandu Mooppan’s diary']},
 s:{getauto:'Get in the auto',pick:'Stop the auto beside the passenger',drop:n=>`Drive to: ${n}`,fish1:'Pick up the fish basket',fish2:'Hand it over at the fish shop',tea1:'Collect tea from the tea shop',tea2:'Hand over the tea',load1:'Lift a crate',load2:'Put it down at the rice shop',clean:'Pick up the litter'},
 a:{pick:'Pick up',drop:'Drop off',take:'Take',give:'Hand over',litter:'Pick up'},
 say:['Are you free?','No rush, go easy!','Thanks, keep the change!'],ty:'Thank you!',chat:'Write a message',send:'Send',alone:'Nobody else is here now. Send friends the link.',noroom:'Playing together is not available on this link.',q:['Hi!','Tea?','Where are you?','Come here!'],you:'Me',load:'Looking...',nob:'The list is not available now.',hot:'going cold'}};
const PAY={auto:0,fish:45,tea:70,load:90,clean:50,hunt:1000};
const FOOD={tea:[['tea',12,10],['vada',15,18],['kall',45,40],['bir',140,100]],bak:[['lime',20,10],['puff',25,25],['cake',40,38]]};
const STOPS=[['fort',1.5,63],['pier',-43,95.5],['bakery',9.5,97.2],['houses',48.5,34],['houses',48.5,-12],['houses',48.5,72]];
const RIDE=[['pier',30,-46.5,95],['fort',30,2.5,58],['bakery',20,9.5,98],['houses',40,50.5,34],['beach',50,-50,20]];
const PX={fish1:[-51.6,101],fishshop:[-19.5,99.6],teashop:[-9.8,90.8],bakery:[9.5,99.2],sacks:[-36,103.6],rice:[26,91]};
const WALK=[[-51.2,122],[-50.6,115],[-52.6,108.5],[-51,86],[-52.4,79],[-50.9,71]];
const clampN=(a,b,v)=>Math.min(b,Math.max(a,v));
export function Life(c){
 const{G,pl,au,net,V,THREE,scene,$,esc,hgt,ground}=c,X=()=>TXT[c.lang()],el=(t,o={})=>Object.assign(document.createElement(t),o);
 const L={cash:60,food:85,earned:0,jobs:0,n:{},met:false,at:0};let job=null,npc=null,item=null,litter=[],pet=0,petD=0,warn=0,dirty=false,ride=false,last=V(au.p.x,0,au.p.z);
 try{const o=JSON.parse(localStorage.getItem('tly-life'));if(o)merge(o)}catch{}
 function merge(o){for(const k of['cash','food','earned','jobs','at'])if(Number.isFinite(o[k])&&o[k]>=0)L[k]=o[k];if(o.n&&typeof o.n==='object')L.n={...o.n};L.met=!!o.met||L.met}
 const level=()=>1+Math.floor(Math.sqrt(L.earned/120));
 // ---- saving: this device always, the shared store when the page has one
 let doc=null,busy=false,coll=null;const mark=()=>{L.at=Date.now();dirty=true;try{localStorage.setItem('tly-life',JSON.stringify(L))}catch{}chips()};
 async function store(){const k=window.claude;if(!k?.use)return;try{const[db,user]=await Promise.all([k.use('db'),k.use('user')]);if(!db)return;coll=db.collection('players');const id=await user?.id();if(!id)return;const d=db.doc('players/'+id),s=await d.get();if(s.exists&&(s.data().at||0)>L.at){merge(s.data());chips()}doc=d;if(L.at)dirty=true}catch{}}
 async function flush(){if(!doc||busy||!dirty)return;busy=true;dirty=false;try{await doc.set({cash:Math.round(L.cash),food:Math.round(L.food),earned:Math.round(L.earned),jobs:L.jobs,n:L.n,met:L.met,at:L.at,nick:net.name||''})}catch(e){if(e?.code==='invalid_argument'||e?.code==='revoked')doc=null;else dirty=true}busy=false}
 setInterval(flush,8000);addEventListener('visibilitychange',()=>document.hidden&&flush());
 // ---- small helpers
 const chips=()=>{$('coins').lastElementChild.textContent='₹'+Math.round(L.cash);$('fd').style.width=L.food+'%';$('fd').style.background=L.food<25?'#ff6b4a':'#8fd15a'};
 const float=(s,good)=>{const e=el('div',{className:'fl'+(good?'':' bad'),textContent:s});$('hud').append(e);setTimeout(()=>e.remove(),1900)};
 const gain=(n,why)=>{const a=level();L.cash+=n;L.earned+=n;float('+₹'+n,true);mark();if(level()>a)setTimeout(()=>{c.chime();c.say(X().newl(level()))},1800)};
 const spend=n=>{if(L.cash<n){c.bad();c.say(X().poor);return false}L.cash-=n;float('-₹'+n);mark();return true};
 const d2=(x,z)=>Math.hypot(pl.p.x-x,pl.p.z-z);
 function hold(n,s=1,y=1.79){drop();if(!n)return;item=n==='crate1'||n==='basket'||n==='tea'?c.propGroup(n):null;if(!item)return;item.scale.setScalar(s);item.position.set(0,y,0);c.hero().g.add(item)}
 function drop(){if(item)item.parent?.remove(item);item=null}
 function someone(x,z,face=0){if(!npc)npc=c.person({h:'abc'[Math.random()*3|0],top:Math.random()<.5?'shirt':'tee',tint:[0xb8436a,0x3f7fb5,0xd9822b,0x5b9a4a][Math.random()*4|0],low:Math.random()<.5?'mundu':'lungi'});npc.g.visible=true;npc.g.position.set(x,ground(x,z,hgt(x,z)+.5),z);npc.g.rotation.y=face;npc.wt=3;return npc}
 const gone=()=>{if(npc)npc.g.visible=false};
 function clear(){drop();gone();ride=false;for(const m of litter)scene.remove(m);litter=[];job=null}
 // ---- jobs: a job is a list of stops
 const at=(x,z,goal,act,fn,o={})=>({x,z,goal,act,fn,r:2.1,...o});
 function begin(k){clear();G.hunt=k==='hunt';job={k,i:0,t:0,limit:0,st:[],pay:PAY[k]};const s=X().s,a=X().a;
  if(k==='auto')return trip();
  if(k==='fish'){job.limit=60;job.st=[at(...PX.fish1,'fish1','take',()=>hold('basket',1.5)),at(...PX.fishshop,'fish2','give',()=>drop())]}
  if(k==='tea'){job.limit=150;job.st=[at(...PX.teashop,'tea1','take',()=>{hold('tea',.9,1.8);someone(-36,99.5,Math.PI)}),at(-36,99.5,'tea2','give',()=>{thanks();setTimeout(()=>job?.k==='tea'&&someone(-50.4,110.5,-1.6),900)}),at(-50.4,110.5,'tea2','give',()=>{thanks();setTimeout(()=>job?.k==='tea'&&someone(12,91.2,0),900)}),at(12,91.2,'tea2','give',()=>{thanks();drop()})]}
  if(k==='load'){job.limit=0;for(let i=0;i<3;i++)job.st.push(at(...PX.sacks,'load1','take',()=>hold('crate1',1.05,1.8)),at(...PX.rice,'load2','give',()=>drop()))}
  if(k==='clean'){WALK.forEach(([x,z],i)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.17,0),new THREE.MeshStandardMaterial({color:[0xe9e2d0,0x3f7fb5,0xc7543a][i%3],roughness:.7,flatShading:true}));m.scale.set(1.3,.55,1);m.rotation.set(.4*i,i,.2);m.position.set(x,ground(x,z,3.2)+.09,z);m.castShadow=true;scene.add(m);litter.push(m);job.st.push(at(x,z,'clean','litter',()=>{m.visible=false;c.hero().bend=1},{r:1.6}))})}
  c.goal()}
 function thanks(){c.say(X().ty);if(npc)npc.wt=2}
 function trip(){const near=STOPS.map((s,i)=>[i,Math.hypot(s[1]-au.p.x,s[2]-au.p.z)]).filter(q=>q[1]>9).sort((p,q)=>p[1]-q[1]),A=STOPS[near[Math.random()*Math.min(3,near.length)|0][0]],far=STOPS.filter(s=>Math.hypot(s[1]-A[1],s[2]-A[2])>38),B=far[Math.random()*far.length|0],dist=Math.abs(A[1]-B[1])+Math.abs(A[2]-B[2]),side=p=>Math.abs(p[1]-48.5)<1?[p[1]+3.1,p[2]]:p[0]==='fort'?[p[1]+2.6,p[2]]:[p[1],p[2]+(p[2]>95.2?3:-3)],w=side(A);
  job.pay=Math.round((25+dist*.55)/5)*5;job.to=B[0];someone(w[0],w[1],Math.atan2(A[1]-w[0],A[2]-w[1]));
  job.st=[{x:au.p.x,z:au.p.z,goal:'getauto',auto:1},at(A[1],A[2],'pick','pick',()=>{ride=true;c.say(X().say[1]);job.limit=Math.round(18+dist/5);job.t=0},{r:4.6,car:1}),at(B[1],B[2],'drop','drop',()=>{ride=false;const q=side(B);someone(q[0],q[1]);c.say(X().say[2]);setTimeout(()=>{if(!job)gone()},6000)},{r:4.6,car:1})];c.goal()}
 function step(){const q=job.st[job.i];q.fn?.();c.pluck(587,0,.08,.4);c.pluck(784,.08,.08,.5);if(++job.i>=job.st.length)finish();else c.goal()}
 function finish(){const x=X(),k=job.k,late=job.limit&&job.t>job.limit,fast=job.limit&&job.t<job.limit*.62,base=late?Math.round(job.pay*.5):job.pay,tip=fast?Math.round(base*.25):0;L.jobs++;L.n[k]=(L.n[k]||0)+1;job=null;for(const m of litter)scene.remove(m);litter=[];drop();c.chime();gain(base+tip);if(k!=='auto')gone();
  setTimeout(()=>{c.open(`<h2>${x.done}</h2><p class="rw"><span>${x.pay}</span><b>₹${base}</b></p>${late?`<p>${x.late}</p>`:''}${tip?`<p class="rw"><span>${x.tip}</span><b>₹${tip}</b></p>`:''}<p class="rw big"><span>${x.cash}</span><b>₹${Math.round(L.cash)}</b></p><button id="ok">${x.again}</button> <button id="no">${x.close}</button>`);$('ok').onclick=()=>{c.shut();begin(k)};$('no').onclick=c.shut},700);c.goal()}
 // ---- pages
 function jobsPage(){const x=X();c.open(`<h2>${x.jobs}</h2>${job||G.hunt?`<p class="cur">${x.j[G.hunt?'hunt':job.k][0]}</p><button id="qt" class="alt">${x.quit}</button>${G.hunt?`<button id="dy">${x.diary}</button>`:''}`:''}<div class="ls">${Object.keys(x.j).map(k=>`<button class="jb" data-k="${k}"><span><b>${x.j[k][0]}</b><i>${x.j[k][1]}</i></span><em>${k==='auto'?'₹40+':'₹'+PAY[k]}</em></button>`).join('')}</div><button id="pf" class="alt">${x.profile}</button> <button id="no">${x.close}</button>`);
  document.querySelectorAll('.jb').forEach(b=>b.onclick=()=>{c.shut();begin(b.dataset.k);if(b.dataset.k==='hunt')c.diary()});$('no').onclick=c.shut;$('pf').onclick=profile;if($('qt'))$('qt').onclick=()=>{clear();G.hunt=false;c.shut();c.goal()};if($('dy'))$('dy').onclick=()=>c.diary()}
 async function profile(){const x=X(),n=level(),a=120*(n-1)**2,b=120*n**2;c.open(`<h2>${esc(net.name||c.t().anon)}</h2><p class="rw"><span>${x.lvl}</span><b>${n}</b></p><div class="bar"><i style="width:${clampN(0,100,(L.earned-a)/(b-a)*100)}%"></i></div><p class="rw"><span>${x.cash}</span><b>₹${Math.round(L.cash)}</b></p><p class="rw"><span>${x.earned}</span><b>₹${Math.round(L.earned)}</b></p><p class="rw"><span>${x.did}</span><b>${L.jobs}</b></p><h3>${x.board}</h3><ol id="lb"><li>${x.load}</li></ol><button id="ok">${x.close}</button>`);$('ok').onclick=c.shut;const box=$('lb');
  try{if(!coll)throw 0;await flush();const s=await Promise.race([coll.orderBy('earned','desc').limit(10).get(),new Promise((_,r)=>setTimeout(r,9000))]);if(!box.isConnected)return;box.textContent='';for(const q of s.docs){const v=q.data(),li=el('li'),m=el('b',{textContent:'₹'+(Number(v.earned)||0)});li.append(c.clean(v.nick)||c.t().anon,m);if(doc&&q.id===doc.id)li.className='me';box.append(li)}if(!s.docs.length)throw 0}catch{if(box.isConnected)box.textContent=x.nob}}
 function menu(k){const x=X();c.open(`<h2>${x[k]}</h2><p class="rw"><span>${x.cash}</span><b>₹${Math.round(L.cash)}</b></p><div class="ls">${FOOD[k].map(([n,p,f],i)=>`<button class="jb" data-i="${i}"><span><b>${x.item[n]}</b><i>${x.food} +${f}</i></span><em>₹${p}</em></button>`).join('')}</div><button id="no">${x.close}</button>`);$('no').onclick=c.shut;
  document.querySelectorAll('.jb').forEach(b=>b.onclick=()=>{const[n,p,f]=FOOD[k][b.dataset.i];c.shut();if(!spend(p))return;L.food=Math.min(100,L.food+f);mark();if(n==='tea')G.tea=45;c.chime();c.say(n==='tea'?c.t().tea:X().ate)})}
 function autoPage(){const x=X();c.open(`<h2>${x.auto}</h2><p>${x.where}</p><div class="ls">${RIDE.map(([k,p],i)=>`<button class="jb" data-i="${i}"><span><b>${x.go[k]}</b></span><em>₹${p}</em></button>`).join('')}<button class="jb" id="dr"><span><b>${x.drive}</b><i>${x.driven}</i></span></button></div><button id="no">${x.close}</button>`);$('no').onclick=c.shut;$('dr').onclick=()=>{c.shut();wheel()};
  document.querySelectorAll('.jb[data-i]').forEach(b=>b.onclick=()=>{const[,p,x0,z0]=RIDE[b.dataset.i];c.shut();if(!spend(p))return;const F=$('fade');F.style.opacity=1;for(let i=0;i<5;i++)c.thud&&setTimeout(()=>c.thud(.3,300),i*260);setTimeout(()=>{pl.p.set(x0,ground(x0,z0,hgt(x0,z0)+.6)+.1,z0);pl.v=0;if(Math.abs(z0-20)>1){au.p.set(x0+(z0>90?3:0),0,z0+(z0>90?0:3.4));au.p.y=ground(au.p.x,au.p.z,hgt(au.p.x,au.p.z)+.4)}F.style.opacity=0},1500)})}
 function wheel(){G.auto=true;c.cv.yaw=au.yaw+Math.PI;last.copy(au.p);if(job?.k==='auto'&&job.i===0)step()}
 // ---- chat: the newest line travels with your position, so it reaches everyone in the room
 const log=$('log'),heads=new Map();let lastSay=0;
 function bubble(P,s){const o=heads.get(P);if(o)P.g.remove(o.m);const m=c.tag(s,0xffffff);m.position.y=2.42;P.g.add(m);heads.set(P,{m,t:6})}
 function line(who,s){const e=el('div'),b=el('b',{textContent:who+': '});e.append(b,s);log.append(e);while(log.children.length>5)log.firstChild.remove();setTimeout(()=>e.classList.add('old'),12000)}
 const tidy=s=>String(s??'').replace(/[\p{C}]/gu,q=>q==='\u200d'||q==='\u200c'?q:' ').trim().slice(0,70);
 function send(s){s=tidy(s);const now=performance.now();if(!s||now-lastSay<700)return;lastSay=now;net.chat={i:((net.chat?.i||0)+1)%9999,s};bubble(c.hero(),s);line(X().you,s);if(!net.room)c.say(X().noroom);else if(!net.others.size)c.say(X().alone)}
 function heard(o,g,fresh){const q=g.c;if(!q||typeof q!=='object'||!Number.isFinite(q.i))return;if(o.ci!==q.i){const s=tidy(q.s);if(!fresh&&s){bubble(o.P,s);line(o.name||c.t().anon,s);c.pluck(880,0,.05,.3)}o.ci=q.i}}
 const bar=$('cb'),inp=$('ci');function chat(on=bar.hidden){bar.hidden=!on;$('act').style.visibility=$('stick').style.visibility=$('jump').style.visibility=on?'hidden':'';if(on){const Q=$('cq');Q.textContent='';for(const s of X().q){const b=el('button',{type:'button',textContent:s});b.onclick=()=>{send(s);chat(false)};Q.append(b)}inp.placeholder=X().chat;$('cs').textContent=X().send;if(matchMedia('(hover:hover)').matches)inp.focus()}else inp.blur()}
 $('ch').onclick=()=>chat();bar.onsubmit=e=>{e.preventDefault();send(inp.value);inp.value='';chat(false)};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')chat(false)};inp.onkeyup=e=>e.stopPropagation();
 addEventListener('keydown',e=>{if(e.code==='KeyT'&&bar.hidden&&$('modal').hidden&&G.mode==='play'&&!e.repeat){e.preventDefault();chat(true)}if(e.code==='KeyJ'&&bar.hidden&&$('modal').hidden&&G.mode==='play')jobsPage()});
 $('bd').onclick=jobsPage;$('coins').onclick=profile;chips();store();
 return{L,begin,jobsPage,profile,menu,autoPage,send,heard,chat,gain,get job(){return job},level,
  welcome(){const x=X();if(L.met)return;L.met=true;mark();c.open(`<h2>${x.welcome}</h2><p class="h">${x.intro}</p><button id="ok">${x.see}</button>`);$('ok').onclick=()=>{c.shut();jobsPage()}},
  chips,speed:()=>(item?.72:1),tired:()=>L.food<8,
  target(){if(G.hunt||!job)return null;const q=job.st[job.i];if(!q)return null;const x=q.auto?au.p.x:q.x,z=q.auto?au.p.z:q.z;return V(x,ground(x,z,hgt(x,z)+.8),z)},
  goal(){if(G.hunt)return null;if(!job)return X().none;const q=job.st[job.i];if(!q)return'';const s=X().s[q.goal],n=job.limit?Math.ceil(job.limit-job.t):0;return(typeof s==='function'?s(X().go[job.to]):s)+(job.k==='clean'||job.k==='load'?` ${job.i}/${job.st.length}`:'')+(n>0?` <b>${n}s</b>`:'')},
  find(){const q=!G.hunt&&job?.st[job.i];if(q&&q.act&&d2(q.x,q.z)<q.r&&!!q.car===!!G.auto){if(q.car&&Math.abs(au.v)>2.2)return null;return{l:X().a[q.act],f:step}}
   if(G.auto)return null;if(d2(...PX.teashop)<2.2)return{l:X().tea+': '+X().menu,f:()=>menu('tea')};if(d2(...PX.bakery)<2.4)return{l:X().bak+': '+X().menu,f:()=>menu('bak')};
   if(d2(au.p.x,au.p.z)<2.5&&Math.abs(pl.p.y-au.p.y)<1.5)return job?.k==='auto'?{l:c.t().a.drive,f:wheel}:{l:X().autoA,f:autoPage};return null},
  tick(dt){for(const[P,o]of heads){o.t-=dt;if(o.t<=0){P.g.remove(o.m);heads.delete(P)}}
   if(npc?.g.visible){c.pose(npc,0,dt);if(npc.wt>0)npc.wt-=dt;if(ride)c.seat(npc,V(au.p.x-Math.sin(au.yaw)*.62,au.p.y+.02,au.p.z-Math.cos(au.yaw)*.62),au.yaw)}
   if(G.mode!=='play'||!$('modal').hidden)return;
   if(job?.limit)job.t+=dt;const moving=pl.v>.5||G.auto;const f0=L.food;L.food=Math.max(0,L.food-dt*(moving?.11:.05));if((f0|0)!==(L.food|0))chips();if(L.food<25&&f0>=25||L.food<8&&(warn-=dt)<=0){warn=25;c.say(X().hungry)}
   if(G.auto){petD+=Math.hypot(au.p.x-last.x,au.p.z-last.z);last.copy(au.p);if(petD>70){petD-=70;if(L.cash>=2){L.cash-=2;pet+=2;chips()}}}else if(pet){float(X().petrol(pet));pet=0;mark()}}}
}
