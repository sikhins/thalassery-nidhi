// THALASSERY 50: the first minutes, step by step. One thing at a time: what to do, why, where, and which button.
// It looks only at what is so (a card in the hand, fish in the basket, a room, a plot), so nothing breaks when a player runs ahead.
import*as K from './t50-core.js';
import{SPOT}from './fish.js';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null&&q!==''));return e};
export const END=99,STEPS=8;
const TX={ml:{skip:'ഒഴിവാക്കൂ',ok:'ശരിയായി!',at:n=>`${n}/${STEPS}`,
  walk:['പെട്ടിയുടെ അടുത്തേക്ക് നടക്കൂ',t=>t?'ഇടത്തെ വട്ടം മുകളിലേക്ക് നീക്കൂ. വലതുവശത്ത് വിരൽ നീക്കിയാൽ ചുറ്റും കാണാം.':'W അമർത്തൂ. Mouse നീക്കിയാൽ ചുറ്റും കാണാം.'],
  box:['3 തവണ വെള്ളം ചീറ്റൂ',t=>'പെട്ടി പൊട്ടും. ഉള്ളിൽ ഒരു സ്ഥലത്തിന്റെ card ഉണ്ട്.'+(t?'':' (F)')],
  card:['അടുത്ത പെട്ടിയും പൊട്ടിക്കൂ','ഈ card നിന്റെ കയ്യിലിരിക്കും. 50 സ്ഥലം തികയ്ക്കണം.'],
  thief:['കള്ളനെ 3 തവണ ചീറ്റൂ','കയ്യിലുള്ള card കള്ളൻ തട്ടിയെടുക്കും. നനച്ചാൽ ഓടിപ്പോകും.'],
  fish:['കടൽപ്പാലത്തിൽ മീൻ പിടിക്കൂ','പൈസ ഉണ്ടാക്കാനുള്ള എളുപ്പവഴി. പാലത്തിന്റെ അറ്റത്ത് ചെന്ന് വല വീശൂ.'],
  sell:['മീൻ കടയിൽ വിൽക്കൂ','കിട്ടുന്ന പൈസ ഭക്ഷണത്തിനും ബസിനും സ്ഥലം വാങ്ങാനും.'],
  eat:['തട്ടുകടയിൽ ചായ കുടിക്കൂ','ഓടിയാൽ health കുറയും. കഴിച്ചാൽ കൂടും.'],
  shop:['Card കടയിൽ ഒരു card വാങ്ങൂ','ഇഷ്ടമുള്ള നാട് ചോദിക്കൂ. 3 card ആയാൽ സ്വന്തം മുറി പണിയാം.'],
  room:['നിന്റെ മുറി പണിയൂ','മാപ്പിൽ ഇഷ്ടമുള്ള സ്ഥലം തൊട്ടാൽ മതി. പൈസ വേണ്ട.'],
  paste:['മുറിയിൽ കയറി card ഒട്ടിക്കൂ','ഒട്ടിച്ച card കള്ളന് എടുക്കാൻ പറ്റില്ല. ഒട്ടിച്ചാൽ പൈസയും കിട്ടും.'],
  drop:['വേണ്ടാത്ത card Box-ൽ ഇടൂ','കയ്യിൽ ഇടം വേണം. ചുവന്ന Card Box-ൽ ഇട്ടത് ആർക്കും എടുക്കാം.'],
  out:['ഇനി പുറത്തിറങ്ങൂ','ഒട്ടിച്ചതിന്റെ പൈസ പുറത്തിറങ്ങുമ്പോൾ കിട്ടും.'],
  need:['₹110 ഉണ്ടാക്കൂ','നാട്ടിൽ സ്ഥലം വാങ്ങാൻ ₹100, ബസിന് ₹10. മീൻ പിടിച്ച് വിൽക്കൂ.'],
  bus:['ബസ് സ്റ്റോപ്പിലേക്ക് നടക്കൂ','ബസിൽ കയറി ഒരു നാട്ടിൽ പോയി സ്വന്തം സ്ഥലം വാങ്ങാം.'],
  wave:['ബസ് വരുമ്പോൾ കൈ കാണിക്കൂ','നീല വട്ടത്തിൽ നിന്നാൽ മതി. നിർത്തിയാൽ വേഗം കയറൂ.'],
  board:['ബസ് നിർത്തി! വാതിലിലേക്ക് ചെല്ലൂ','"ബസിൽ കയറൂ" തൊട്ടാൽ ഉള്ളിലെത്തും.'],
  ride:['ബസിൽ ഇരിക്കൂ','Board-ൽ എഴുതിയ നാട്ടിലേക്കാണ് പോകുന്നത്. എത്തുമ്പോൾ തനിയെ ഇറങ്ങും.'],
  buy:['വിൽപ്പന board ഉള്ള സ്ഥലം വാങ്ങൂ','₹100. നിന്റെ പേര് board-ൽ വരും. പിന്നെ അത് എന്നും നിന്റേത്.'],
  poor:['പൈസ തികയില്ല','വഴിയുടെ അറ്റത്തെ ബസ് സ്റ്റോപ്പിൽ നിന്ന് മടങ്ങി മീൻ പിടിക്കൂ.'],
  end:'ഇനി എല്ലാം നിനക്ക് അറിയാം!',endL:[['50','card തികയ്ക്കണം. വഴിയിലെ പെട്ടി പൊട്ടിക്കാം, card കടയിൽ വാങ്ങാം. മുകളിലെ "Card വേണോ?" തൊട്ടാൽ വഴി കാണിക്കും'],['10','card ഒട്ടിച്ചാൽ സ്വന്തം hotel തുടങ്ങാം'],['5','മിനിറ്റിൽ ഒരു പൊൻപെട്ടി വരും. ആദ്യം പൊട്ടിക്കുന്നയാൾക്ക് കിട്ടും']],play:'കളിക്കാം',inv:'കൂട്ടുകാരെ വിളിക്കൂ',skd:'ശരി. സഹായം വേണമെങ്കിൽ My Room-ൽ "എങ്ങനെ കളിക്കാം?" തൊടൂ.'},
 en:{skip:'Skip',ok:'Well done!',at:n=>`${n}/${STEPS}`,
  walk:['Walk to the crate',t=>t?'Push the left circle up. Slide a finger on the right to look around.':'Press W. Move the mouse to look around.'],
  box:['Squirt it 3 times',t=>'The crate breaks. Inside is a card of one place.'+(t?'':' (F)')],
  card:['Break the next crate too','This card stays in your hand. You need all 50 places.'],
  thief:['Squirt the thief 3 times','Thieves take cards from your hand. Soak them and they run.'],
  fish:['Catch fish at Kadalpalam','The easy way to money. Go to the end of the pier and cast the net.'],
  sell:['Sell at the fish counter','Money pays for food, the bus and your own plot.'],
  eat:['Drink tea at the stall','Running costs health. Food brings it back.'],
  shop:['Buy a card at the card shop','Ask for any place. With 3 cards you can build your own room.'],
  room:['Build your room','Tap the place you like on the map. It costs nothing.'],
  paste:['Go in and paste your cards','A pasted card is safe from thieves, and it pays.'],
  drop:['Put a spare card in the box','You need room in your hand. Anybody may take what is in the red Card Box.'],
  out:['Now go outside','You are paid for the pasted cards when you step out.'],
  need:['Earn ₹110','₹100 for a plot, ₹10 for the bus. Catch fish and sell them.'],
  bus:['Walk to the bus stop','Ride to a village and buy a plot of your own.'],
  wave:['Wave when the bus comes','Stand in the blue ring. Get in quickly when it stops.'],
  board:['It stopped! Go to the door','Then tap "Get in".'],
  ride:['Sit back','The bus goes to the place on its board. You get off by yourself.'],
  buy:['Buy a plot with a sale board','₹100. Your name goes on the board and it stays yours.'],
  poor:['Not enough money','Go back from the bus stop at the end of the lane and catch fish.'],
  end:'Now you know it all!',endL:[['50','cards to fill the map. Break the crates or buy at the card shop. Tap "Need a card?" at the top and it shows you the way'],['10','pasted cards and you can open a hotel'],['5','minutes between golden chests. First to break it wins']],play:'Play',inv:'Invite friends',skd:'Fine. For help, tap "How to play?" in My Room.'}};
const VOICE={walk:'walk',box:'box',card:'card',thief:'thief',fish:'fish',sell:'sell',eat:'eat',shop:'shop',wave:'v_bus',board:'v_halt',ride:'v_ride',out:'v_out',need:'v_poor',room:'room',paste:'paste',bus:'bus',buy:'buy',end:'end'};
export function Guide(c,T,S){const{G,pl,$,V,hgt,ground}=c,X=()=>TX[c.lang()]||TX.en,W=()=>T.work,touch=()=>document.body.classList.contains('tc'),d2=(x,z)=>Math.hypot(pl.p.x-x,pl.p.z-z);
 let live=false,key='',won=false,ate=false,eating=false,okT=0,retry=0,box=null,q3=null;
 const on=()=>{if(live&&(S.gs>=END||S.gs>1&&K.done(S)>4))stop();return live};
 const can=()=>S.hand.some(q=>q&&!S.wall[q.p]),home=()=>K.okHome(S.home);
 // what the player should do now, read from how things are
 function cur(){const g=S.gs;if(g<2)return g?'box':'walk';
  if(T.land?.on)return g===7&&!S.pl?S.cash<100?'poor':'buy':'ride';if(G.bus){const b=T.bs.bus;return 'ride'}
  if(S.fish.length)return'sell';if(T.inRoom)return can()?'paste':'out';if(K.full(S))return home()?can()?'paste':'drop':'room';
  return['','','card','thief','fish',S.cash<10?'fish':'eat',home()&&can()?'paste':S.cash<30?'fish':'shop',S.cash<110?'need':halt()?'board':T.bs.atRing()?'wave':'bus'][g]}
 const halt=()=>{const t=T.bs.best();return t?.halt&&d2(t.x,t.z)<17?t:null};
 function done(){const g=S.gs;return[()=>{const f=W().raid.first;return S.got>0||!!f&&d2(f.x,f.z)<5.2},()=>S.tu>=9&&S.got>0,()=>S.got>=2,()=>won,()=>S.fn>0&&!S.fish.length,()=>ate,()=>home()&&K.done(S)>=2,()=>!!S.pl][g]?.()}
 // a clear place a few steps off, one you can walk to, best straight ahead
 function place(a,b){const f=c.cv.yaw+Math.PI,h=hgt(pl.p.x,pl.p.z);for(let r=a;r<=b;r+=1.5)for(let k=0;k<16;k++){const n=f+(k%2?1:-1)*Math.ceil(k/2)*.39,x=pl.p.x+Math.sin(n)*r,z=pl.p.z+Math.cos(n)*r;if(!c.clearSpot(x,z)||Math.abs(hgt(x,z)-h)>1.4||c.drive.roadAt(x,z)<4)continue;const w=c.navFind(pl.p.x,pl.p.z,x,z);if(!w||w.hit===false||(w.at(-1)?.s||r)>r*1.6)continue;return[x,z]}return null}
 function at(k=key){const R=W().raid,v=(x,z,y,n)=>({x,z,y:y??hgt(x,z),l:'',n,self:true});if(k==='walk'||k==='box'){const f=R.first;return f?v(f.x,f.z,f.g.position.y,R.X().box):null}
  if(k==='shop'){const s=T.shop.near();return s?v(s.x,s.z,s.y,T.shop.X().n):null}if(k==='card'){const q=R.Q.find(q=>q.guide&&!q.done);return q?v(q.x,q.z,null,R.X().box):null}
  if(k==='thief')return null;if(k==='drop'){const q=T.cbox.near();return q?v(q.x,q.z,q.y,T.cbox.X().n):null}if(k==='fish'||k==='need')return{x:SPOT[0],z:SPOT[1],y:null,l:'',n:W().X().here};
  if(k==='sell'){const s=W().built.find(s=>s.kind==='fish');return s?v(s.fx,s.fz,s.y,W().X().fst):null}if(k==='eat'){const q=W().town.near();return v(q[0],q[1],null,W().town.X().menu)}
  if(k==='paste'&&!T.inRoom){const q=T.door();return v(q[0],q[1],null,T.X().room)}if(k==='board'){const q=T.bs.target();return q?v(q.x,q.z,q.y,T.bs.X().on):null}if(k==='bus'){const s=T.bs.near;return s?v(s.wx,s.wz,s.gy,T.bs.X().stand):null}return null}
 // ---- the voice
 const bufs={};let src=null,vt=0;const load=(k,A=c.ac())=>A&&c.lang()==='ml'?bufs[k]??=fetch(`./voice/g_${k}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>A.decodeAudioData(b,y,n))).catch(()=>{delete bufs[k];return null}):null;
 async function speak(k){hush();const A=c.ac(),t=vt;if(A&&A.state!=='running')A.resume?.().catch(()=>{});const b=await load(k);if(!b||t!==vt||document.hidden)return;const s=A.createBufferSource(),g=A.createGain();s.buffer=b;g.gain.value=1.25;s.connect(g).connect(c.out());G.say=true;s.onended=()=>{if(src===s){src=null;G.say=false}};src=s;s.start()}
 function hush(){vt++;try{src?.stop()}catch{}src=null;G.say=false}
 // ---- the card at the top left
 function draw(){box??=(()=>{const e=el('div',{id:'t5gd',role:'status'});c.hud.append(e);return e})();const x=X(),n=Math.min(STEPS,S.gs+1),t=x[key];if(!t)return;box.replaceChildren(el('div',{className:'n'},el('b',{textContent:x.at(n)}),el('i',{},...Array.from({length:STEPS},(_,i)=>el('u',{className:i<S.gs?'on':i===S.gs?'now':''}))),el('button',{type:'button',textContent:x.skip,onclick:skip})),el('h4',{textContent:t[0]}),el('p',{textContent:typeof t[1]==='function'?t[1](touch()):t[1]}),key==='walk'&&!touch()?el('div',{className:'wasd'},...'WASD'.split('').map(q=>el('kbd',{className:q,textContent:q}))):'');box.classList.remove('in','ok');void box.offsetWidth;box.classList.add('in')}
 function stop(){live=false;S.gs=END;T.keep();hush();box?.remove();box=null;document.body.classList.remove('gd')}
 function skip(){c.stop?.();W().raid.clear();if(S.tu<9)T.first.put(9);stop();T.chips();c.say(X().skd,null,5200)}
 function finish(){stop();for(const k of['land','far'])T.first.tip(k);speak('end');[523,659,784,1047].forEach((f,i)=>c.pluck(f,i*.11,.09,.7));const x=X();T.lay('ask gend',el('div',{className:'t5r'},el('h2',{textContent:x.end}),el('div',{className:'ge'},...x.endL.map(([a,b])=>el('div',{},el('b',{textContent:a}),el('span',{textContent:b})))),el('div',{className:'t5o'},el('button',{className:'go',textContent:x.play,onclick:T.lift}),el('button',{className:'lk',textContent:x.inv,onclick:()=>T.tour().share()}))))}
 function next(){S.gs++;won=ate=false;if(S.gs===5&&S.en>45){S.en=45;W().town.bar()}T.keep();okT=1.1;c.chime();if(box){box.classList.add('ok');box.querySelector('h4').textContent='✓ '+X().ok;box.querySelector('p').textContent=''}if(S.gs>=STEPS)okT=2.6}
 return{X,speak,hush,load,get on(){return on()},get key(){return live?key:''},get walking(){return on()&&S.gs===0},
  // while it teaches, nobody robs you: for the first cards only, so that it is no place to hide
  get calm(){return on()&&S.gs<7&&S.got<6},
  begin(){live=true;key='';document.body.classList.add('gd')},
  beat(){won=true},at(){return on()&&key?at():undefined},skip,place,
  // the button a finger should go to
  point(){if(!on()||okT>0)return null;const k=key;if(T.inRoom&&(k==='paste'||k==='out')&&T.closed()&&!T.chart.on)return document.querySelector(k==='out'?'#t5b button:last-child':'#t5b .go');if(k==='walk')return touch()&&pl.v<.3?$('stick'):null;if(!T.free()&&!T.inRoom&&!T.land?.on)return null;const R=W().raid,b=R.btn;if(k==='box'||k==='card'||k==='thief')return!b.hidden&&b.classList.contains('on')?b:null;
   const a=$('act');if(a.hidden||T.inRoom)return null;const s=a.textContent,w={fish:W().X().fishB,need:W().X().fishB,sell:'₹',eat:W().town.X().menu,room:T.home().X().go,paste:T.X().door,wave:T.bs.X().hail,board:T.bs.X().on,shop:T.shop.X().buy,buy:T.land?.X().buy,drop:T.cbox?.X().f}[k];return w&&s.includes(w)?a:null},
  tick(dt){if(!on())return;document.body.classList.toggle('gbus',S.gs===7);
   const e=!!W().town.on;if(eating&&!e&&S.gs===5)ate=true;eating=e;
   const open=G.mode==='play'&&T.closed()&&!T.chart.on&&!T.home().on&&!W().on&&!c.cine.list;if(box)box.hidden=!open;
   if(okT>0){if((okT-=dt)<=0)key='';return}
   if(S.gs>=STEPS){if(open)finish();return}
   if((T.free()||T.land?.on&&T.closed()&&!T.land.busy)&&done()){next();return}
   const k=cur();if(k!==key&&(open||k==='room'&&!T.home().on)){key=k;draw();VOICE[k]?speak(VOICE[k]):hush()}
   if(!T.free()||G.auto||(retry-=dt)>0)return;retry=.8;const R=W().raid;
   if(k==='card'&&!R.Q.some(q=>q.guide&&!q.done&&d2(q.x,q.z)<70)){const p=place(11,22);if(p)R.crate(...p)}
   if(k==='thief'&&!won&&!R.L.some(t=>t.drill&&t.st!=='gone')){const p=place(15,26);if(p)R.drill(...p)}}}}
