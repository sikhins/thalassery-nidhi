// THALASSERY 50: the first minutes, step by step. One thing at a time: what to do, why, where, and which button.
// It looks only at what is so (a card in the hand, fish in the basket, a room, a plot), so nothing breaks when a player runs ahead.
import*as K from './t50-core.js?v=1798286268';
import{SPOT}from './fish.js?v=1798286268';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null&&q!==''));return e};
export const END=99,STEPS=5;
const TX={ml:{skip:'ഒഴിവാക്കൂ',ok:'ശരിയായി!',at:n=>`${n}/${STEPS}`,
  walk:['പെട്ടിയുടെ അടുത്തേക്ക് നടക്കൂ',t=>t?'ഇടത്തെ വട്ടം മുകളിലേക്ക് നീക്കൂ.':'W അമർത്തൂ. Mouse നീക്കിയാൽ ചുറ്റും കാണാം.'],
  box:['പെട്ടി തുറക്കൂ',t=>'സൂചി പച്ചയിൽ എത്തുമ്പോൾ തൊടൂ.'+(t?'':' (E)')],
  fly:['പറക്കുന്ന card പിടിക്കൂ','ഓടിച്ചെന്ന് അടുത്തെത്തുമ്പോൾ തൊടൂ.'],
  card:['രണ്ട് പെട്ടി കൂടി തുറക്കൂ','പച്ചയിൽ തൊട്ടാൽ പൈസയും കിട്ടും.'],
  room:['നിന്റെ മുറി പണിയൂ','മാപ്പിൽ ഇഷ്ടമുള്ള സ്ഥലം തൊട്ടാൽ മതി.'],
  paste:['മുറിയിൽ കയറി card ഒട്ടിക്കൂ','മുത്തശ്ശന്റെ മാപ്പ് അവിടെയാണ്.'],
  drop:['വേണ്ടാത്ത card Box-ൽ ഇടൂ','ചുവന്ന Card Box-ൽ.'],
  out:['ഇനി പുറത്തിറങ്ങൂ','ഒട്ടിച്ചതിന്റെ പൈസ കിട്ടും.'],
  end:'അടിപൊളി! ഇനി കളിക്കാം',endL:[['1','ഓരോ level-ലും ഒരു പുതിയ കാര്യം. മുകളിൽ ഇടത്ത് കാണാം'],['3','ചെറിയ പണികൾ ദിവസവും. തീർത്താൽ സമ്മാനം'],['50','card തികഞ്ഞാൽ മുത്തശ്ശന്റെ രഹസ്യം']],play:'Level 1 തുടങ്ങാം',inv:'കൂട്ടുകാരെ വിളിക്കൂ',skd:'ശരി. മുകളിൽ ഇടത്ത് കാണുന്ന level തൊട്ടാൽ എന്ത് ചെയ്യണമെന്ന് കാണാം.'},
 en:{skip:'Skip',ok:'Well done!',at:n=>`${n}/${STEPS}`,
  walk:['Walk to the crate',t=>t?'Push the left circle up.':'Press W. Move the mouse to look around.'],
  box:['Open the crate',t=>'Tap when the needle is in the green.'+(t?'':' (E)')],
  fly:['Catch the flying card','Run up to it and tap when you are close.'],
  card:['Open two more crates','A tap in the green pays money too.'],
  room:['Build your room','Tap the place you like on the map.'],
  paste:['Go in and paste your cards',"Grandfather's map is in there."],
  drop:['Put a spare card in the box','In the red Card Box.'],
  out:['Now go outside','You are paid for the pasted cards.'],
  end:'Great! Now play',endL:[['1','new thing in every level. See it at the top left'],['3','small jobs every day, with a gift'],['50',"cards and you learn Grandfather's secret"]],play:'Start level 1',inv:'Invite friends',skd:'Fine. Tap the level at the top left to see what to do.'}};
const VOICE={walk:'walk',box:'box',fly:'v_fly',card:'card',out:'v_out',room:'room',paste:'paste',drop:'drop',end:'end'};
export function Guide(c,T,S){const{G,pl,$,V,hgt,ground}=c,X=()=>TX[c.lang()]||TX.en,W=()=>T.work,touch=()=>document.body.classList.contains('tc'),d2=(x,z)=>Math.hypot(pl.p.x-x,pl.p.z-z);
 let live=false,key='',okT=0,retry=0,box=null;
 const on=()=>{if(live&&(S.gs>=END||S.gs>1&&K.done(S)>5))stop();return live};
 const can=()=>S.hand.some(q=>q&&!S.wall[q.p]),home=()=>K.okHome(S.home);
 // what the player should do now, read from how things are
 function cur(){const g=S.gs;if(g<2)return g?'box':'walk';
  if(T.inRoom)return can()?'paste':'out';if(K.full(S))return home()?can()?'paste':'drop':'room';if(g===4&&home()&&can())return'paste';return g===2?'fly':'card'}
 function done(){const g=S.gs;return[()=>{const f=W().raid.first;return S.got>0||!!f&&d2(f.x,f.z)<2.7},()=>S.tu>=9&&S.got>0,()=>S.got>=2,()=>S.got>=4||K.full(S),()=>home()&&K.done(S)>=2&&!can()][g]?.()}
 // a clear place a few steps off, one you can walk to, best straight ahead
 function place(a,b){const f=c.cv.yaw+Math.PI,h=hgt(pl.p.x,pl.p.z);for(let r=a;r<=b;r+=1.5)for(let k=0;k<16;k++){const n=f+(k%2?1:-1)*Math.ceil(k/2)*.39,x=pl.p.x+Math.sin(n)*r,z=pl.p.z+Math.cos(n)*r;if(!c.clearSpot(x,z)||Math.abs(hgt(x,z)-h)>1.4||c.drive.roadAt(x,z)<4)continue;const w=c.navFind(pl.p.x,pl.p.z,x,z);if(!w||w.hit===false||(w.at(-1)?.s||r)>r*1.6)continue;return[x,z]}return null}
 function at(k=key){const R=W().raid,v=(x,z,y,n)=>({x,z,y:y??hgt(x,z),l:'',n,self:true});if(k==='walk'||k==='box'){const f=R.first;return f?v(f.x,f.z,f.g.position.y,R.X().box):null}
  if(k==='card'){const q=R.Q.find(q=>q.guide&&!q.done);return q?v(q.x,q.z,null,R.X().box):null}if(k==='fly'){const q=R.card;return q?v(q.x,q.z,q.y,R.X().fly):null}
  if(k==='drop'){const q=T.cbox.near();return q?v(q.x,q.z,q.y,T.cbox.X().n):null}
  if(k==='paste'&&!T.inRoom){const q=T.door();return v(q[0],q[1],null,T.X().room)}return null}
 // ---- the voice
 const bufs={};let src=null,vt=0;const load=(k,A=c.ac())=>A&&c.lang()==='ml'?bufs[k]??=fetch(`./voice/g_${k}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>A.decodeAudioData(b,y,n))).catch(()=>{delete bufs[k];return null}):null;
 async function speak(k){hush();const A=c.ac(),t=vt;if(A&&A.state!=='running')A.resume?.().catch(()=>{});const b=await load(k);if(!b||t!==vt||document.hidden)return;const s=A.createBufferSource(),g=A.createGain();s.buffer=b;g.gain.value=1.25;s.connect(g).connect(c.out());G.say=true;s.onended=()=>{if(src===s){src=null;G.say=false}};src=s;s.start()}
 function hush(){vt++;try{src?.stop()}catch{}src=null;G.say=false}
 // ---- the card at the top left
 function draw(){box??=(()=>{const e=el('div',{id:'t5gd',role:'status'});c.hud.append(e);return e})();const x=X(),n=Math.min(STEPS,S.gs+1),t=x[key];if(!t)return;box.replaceChildren(el('div',{className:'n'},el('b',{textContent:x.at(n)}),el('i',{},...Array.from({length:STEPS},(_,i)=>el('u',{className:i<S.gs?'on':i===S.gs?'now':''}))),el('button',{type:'button',textContent:x.skip,onclick:skip})),el('h4',{textContent:t[0]}),el('p',{textContent:typeof t[1]==='function'?t[1](touch()):t[1]}),key==='walk'&&!touch()?el('div',{className:'wasd'},...'WASD'.split('').map(q=>el('kbd',{className:q,textContent:q}))):'');box.classList.remove('in','ok');void box.offsetWidth;box.classList.add('in')}
 function stop(){live=false;S.gs=END;T.keep();hush();box?.remove();box=null;document.body.classList.remove('gd')}
 function skip(){c.stop?.();W().raid.clear();if(S.tu<9)T.first.put(9);stop();T.chips();c.say(X().skd,null,5200)}
 function finish(){stop();speak('end');[523,659,784,1047].forEach((f,i)=>c.pluck(f,i*.11,.09,.7));const x=X();T.lay('ask gend',el('div',{className:'t5r'},el('h2',{textContent:x.end}),el('div',{className:'ge'},...x.endL.map(([a,b])=>el('div',{},el('b',{textContent:a}),el('span',{textContent:b})))),el('div',{className:'t5o'},el('button',{className:'go',textContent:x.play,onclick(){T.lift();T.level.say()}}),el('button',{className:'lk',textContent:x.inv,onclick:()=>T.tour().share()}))))}
 function next(){S.gs++;T.keep();okT=1.1;c.chime();if(box){box.classList.add('ok');box.querySelector('h4').textContent='✓ '+X().ok;box.querySelector('p').textContent=''}if(S.gs>=STEPS)okT=1.8}
 return{X,speak,hush,load,get on(){return on()},get key(){return live?key:''},get walking(){return on()&&S.gs===0},
  begin(){live=true;key='';document.body.classList.add('gd')},
  at(){return on()&&key?at():undefined},skip,place,
  // the button a finger should go to
  point(){if(!on()||okT>0)return null;const k=key;if(T.inRoom&&(k==='paste'||k==='out')&&T.closed()&&!T.chart.on)return document.querySelector(k==='out'?'#t5b button:last-child':'#t5b .go');if(k==='walk')return touch()&&pl.v<.3?$('stick'):null;if(!T.free()&&!T.inRoom&&!T.land?.on)return null;const R=W().raid,b=R.btn;if(k==='box'||k==='card'||k==='fly')return!b.hidden&&b.classList.contains('on')?b:null;
   const a=$('act');if(a.hidden||T.inRoom)return null;const s=a.textContent,w={room:T.home().X().go,paste:T.X().door,drop:T.cbox?.X().f}[k];return w&&s.includes(w)?a:null},
  tick(dt){if(!on())return;
   const open=G.mode==='play'&&T.closed()&&!T.chart.on&&!T.home().on&&!W().on&&!c.cine.list;if(box)box.hidden=!open;
   if(okT>0){if((okT-=dt)<=0)key='';return}
   if(S.gs>=STEPS){if(open)finish();return}
   if(T.free()&&done()){next();return}
   const k=cur();if(k!==key&&(open||k==='room'&&!T.home().on)){key=k;draw();VOICE[k]?speak(VOICE[k]):hush()}
   if(!T.free()||G.auto||(retry-=dt)>0)return;retry=.8;const R=W().raid;
   if(k==='card'&&!R.Q.some(q=>q.guide&&!q.done&&d2(q.x,q.z)<70)){const p=place(9,20);if(p)R.crate(...p)}
   if(k==='fly'&&!R.card&&!R.busy){const p=place(9,16);if(p)R.fly(...p,true)}}}}
