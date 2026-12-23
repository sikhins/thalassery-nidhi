// Playing together on the public link: Google sign-in, positions, saved profiles, chat and nearby voice.
// It offers the game the same three things the Claude page does (room, db, user), kept in Firebase.
const PROJECT='project-803a7ff9-dccb-449c-ad2',$=i=>document.getElementById(i),el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const T={ml:{in:'Google-ൽ സൈൻ ഇൻ ചെയ്യുക',as:'സൈൻ ഇൻ ചെയ്തു',out:'സൈൻ ഔട്ട്',fail:'സൈൻ ഇൻ നടന്നില്ല. ഒന്നുകൂടി നോക്കൂ.',who:'കൂടെയുള്ളവർ',none:'ഇപ്പോൾ വേറെ ആരുമില്ല.',block:'ബ്ലോക്ക്',un:'ബ്ലോക്ക് മാറ്റുക',rep:'റിപ്പോർട്ട്',done:'റിപ്പോർട്ട് ചെയ്തു',close:'അടയ്ക്കുക',micOn:'മൈക്ക് ഓൺ. അടുത്തുള്ളവർക്ക് കേൾക്കാം.',micOff:'മൈക്ക് ഓഫ്',noMic:'മൈക്ക് ഉപയോഗിക്കാൻ അനുവാദം വേണം',ask:'അടുത്തുള്ളവരോട് സംസാരിക്കാൻ മൈക്ക് ഓൺ ആക്കട്ടേ? ശബ്ദം നേരിട്ട് അവരുടെ ഫോണിലേക്ക് പോകും, അതിനാൽ നിന്റെ ഇന്റർനെറ്റ് വിലാസം (IP) അവരുടെ ഫോണിന് അറിയാം. പരിചയമില്ലാത്തവരോട് സ്വന്തം വിവരങ്ങൾ പറയരുത്.',yes:'മൈക്ക് ഓൺ',mic:'മൈക്ക്',tip:'സൈൻ ഇൻ ചെയ്താൽ കൂട്ടുകാരെ കാണാം, സംസാരിക്കാം'},
 en:{in:'Sign in with Google',as:'Signed in',out:'Sign out',fail:'Sign in did not work. Please try again.',who:'Players here',none:'Nobody else is here right now.',block:'Block',un:'Unblock',rep:'Report',done:'Reported',close:'Close',micOn:'Mic on. People near you can hear you.',micOff:'Mic off',noMic:'The game needs permission to use the mic',ask:'Turn the mic on to talk to people near you? Your voice goes straight to their phones, so their phones can see your internet address (IP). Do not share personal details with strangers.',yes:'Mic on',mic:'Mic',tip:'Sign in to see friends and talk to them'}};
const L=()=>T[$('lang')?.textContent.trim()==='English'?'ml':'en'],say=s=>{const m=$('say');if(!m)return;m.textContent=s;m.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,4200)};
let ready,F,db,auth,me=null;const signedIn=new Promise(r=>ready=r);
const mem=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const blocked=new Set(mem('tly-block',[]));

// ---- the game asks for these
window.tlyOnline=true;
window.claude={...(window.claude||{}),use:async n=>{await signedIn;return n==='room'?room:n==='db'?store:n==='user'?{id:async()=>me.uid}:null}};
const plain=v=>v&&typeof v==='object'?v:{};
const store={collection:c=>({orderBy:(k)=>({limit:n=>({get:async()=>{const s=await F.get(F.query(F.ref(db,c),F.orderByChild(k),F.limitToLast(n))),a=[];s.forEach(q=>{a.unshift({id:q.key,data:()=>plain(q.val())})});return{docs:a}}})})}),
 doc:p=>({get:async()=>{const s=await F.get(F.ref(db,p));return{exists:s.exists(),data:()=>plain(s.val())}},set:v=>F.set(F.ref(db,p),v)})};
let peers={},onP=null,raw='',sent=0,wait=null,last=null;
const push=()=>{onP?.({peers:Object.keys(peers).filter(id=>!blocked.has(id)&&id!==me.uid).map(id=>({kind:'viewer',sameTab:false,peer:id,presence:{g:peers[id]}}))})};
const write=()=>{wait=null;sent=performance.now();if(last)F.set(F.ref(db,'rooms/main/'+me.uid),{...last,m:mic.on?1:0,t:F.serverTimestamp()}).catch(()=>{})};
const room={presence:async({g})=>{last=g;const d=200-(performance.now()-sent);if(d<=0)write();else wait??=setTimeout(write,d)},onPeers(f){onP=f;push()}};
function join(){const mine=F.ref(db,'rooms/main/'+me.uid);
 F.onValue(F.ref(db,'.info/connected'),s=>{if(s.val()===true){F.onDisconnect(mine).remove();if(last)write()}});
 const seen=new Map();F.onValue(F.ref(db,'rooms/main'),s=>{const v=plain(s.val()),now=Date.now();peers={};for(const id in v){const o=seen.get(id);if(!o||o.t!==v[id].t)seen.set(id,{t:v[id].t,at:now});peers[id]=v[id]}push();list()});
 setInterval(()=>{if(last)write();const now=Date.now();let cut=false;for(const id in peers)if(id!==me.uid&&now-(seen.get(id)?.at||0)>40000){delete peers[id];cut=true}if(cut)push()},15000);
 F.onChildAdded(F.ref(db,'voice/'+me.uid),s=>{const from=s.key;F.onChildAdded(s.ref,q=>{const m=q.val();F.remove(q.ref).catch(()=>{});try{signal(from,JSON.parse(m))}catch{}})})}

// ---- nearby voice: phone to phone, louder when you stand closer
const mic={on:false,track:null},V=new Map(),NEAR=24,FAR=34;let AC=null,asked=false;
const send=(to,m)=>F.set(F.push(F.ref(db,`voice/${to}/${me.uid}`)),JSON.stringify(m)).catch(()=>{});
const spot=id=>window.__g?.net.others.get(id)?.p,here=()=>{const g=window.__g;return g?(g.G.auto?g.au.p:g.pl.p):null};
function link(id){let c=V.get(id);if(c)return c;AC??=new(window.AudioContext||window.webkitAudioContext)();const pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]});c={pc,id,ice:[],gain:AC.createGain(),pan:AC.createStereoPanner?.(),at:performance.now(),level:0};c.gain.gain.value=0;(c.pan?(c.gain.connect(c.pan),c.pan):c.gain).connect(AC.destination);V.set(id,c);
 pc.onicecandidate=e=>e.candidate&&send(id,{k:'i',c:e.candidate.toJSON()});pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState))cut(id)};
 pc.ontrack=e=>{const st=e.streams[0]||new MediaStream([e.track]);c.a=el('audio',{autoplay:true,muted:true,srcObject:st});c.a.play?.().catch(()=>{});c.src=AC.createMediaStreamSource(st);c.src.connect(c.gain);c.an=AC.createAnalyser();c.an.fftSize=256;c.src.connect(c.an)};return c}
function cut(id){const c=V.get(id);if(!c)return;V.delete(id);try{c.pc.close();c.src?.disconnect();c.gain.disconnect();c.pan?.disconnect()}catch{}if(c.a)c.a.srcObject=null}
async function call(id){const c=link(id),t=c.pc.addTransceiver('audio',{direction:'sendrecv'});c.out=t.sender;if(mic.track)await t.sender.replaceTrack(mic.track);await c.pc.setLocalDescription();send(id,{k:'o',d:c.pc.localDescription.sdp})}
async function signal(id,m){if(blocked.has(id)||!m)return;if(m.k==='o'){const p=spot(id),q=here();if(!p||!q||Math.hypot(p.x-q.x,p.z-q.z)>60)return;cut(id);const c=link(id);await c.pc.setRemoteDescription({type:'offer',sdp:m.d});const t=c.pc.getTransceivers()[0];t.direction='sendrecv';c.out=t.sender;if(mic.track)await t.sender.replaceTrack(mic.track);await c.pc.setLocalDescription();send(id,{k:'a',d:c.pc.localDescription.sdp});flush(c)}
 else if(m.k==='a'){const c=V.get(id);if(c&&c.pc.signalingState==='have-local-offer'){await c.pc.setRemoteDescription({type:'answer',sdp:m.d});flush(c)}}else if(m.k==='i'){const c=V.get(id);if(!c)return;c.ice.push(m.c);flush(c)}else if(m.k==='x')cut(id)}
function flush(c){if(!c.pc.remoteDescription)return;for(const i of c.ice.splice(0))c.pc.addIceCandidate(i).catch(()=>{})}
const buf=new Uint8Array(128);
function around(){const q=here();if(!me||!q)return;const g=window.__g,near=[];for(const id in peers){if(id===me.uid||blocked.has(id))continue;const p=spot(id);if(!p)continue;const d=Math.hypot(p.x-q.x,p.z-q.z),c=V.get(id),talk=mic.on||peers[id].m===1;if(c&&(d>FAR||!talk)){if(performance.now()-c.at>4000){send(id,{k:'x'});cut(id)}continue}if(talk&&d<NEAR)near.push([d,id,p]);
   if(c){const k=Math.max(0,1-Math.max(0,d-3)/(NEAR-3+6));c.gain.gain.setTargetAtTime(k*k*1.3,AC.currentTime,.12);if(c.pan){const a=Math.atan2(p.x-q.x,p.z-q.z)-g.cv.yaw;c.pan.pan.setTargetAtTime(Math.sin(a)*-.6*Math.min(1,d/4)||0,AC.currentTime,.15)}if(c.an){c.an.getByteTimeDomainData(buf);let m=0;for(const v of buf)m=Math.max(m,Math.abs(v-128));c.level=m}}}
 near.sort((a,b)=>a[0]-b[0]);for(const[,id]of near.slice(0,6))if(!V.has(id)&&me.uid<id&&V.size<6)call(id).catch(()=>cut(id));
 const loud=[...V.values()].filter(c=>c.level>9).map(c=>peers[c.id]?.n||'?');const s=$('spk');if(s){s.hidden=!loud.length;const t='🎙 '+loud.join(', ');if(s.textContent!==t)s.textContent=t}}
setInterval(()=>{try{around()}catch(e){console.warn(e)}},220);
async function toggle(){if(mic.on){mic.on=false;mic.track?.stop();mic.track=null;for(const c of V.values())c.out?.replaceTrack(null);say(L().micOff)}
 else{if(!mem('tly-mic',false)&&!await confirmBox(L().ask,L().yes))return;keep('tly-mic',true);try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});mic.track=s.getAudioTracks()[0]}catch{say(L().noMic);return}mic.on=true;AC??=new(window.AudioContext||window.webkitAudioContext)();AC.resume?.();for(const c of V.values())c.out?.replaceTrack(mic.track);say(L().micOn)}
 $('mic').classList.toggle('on',mic.on);$('mic').setAttribute('aria-pressed',mic.on);if(last)write()}

// ---- small pages: who is here, block, report
const box=el('div',{id:'obx',hidden:true});const shut=()=>{box.hidden=true;box.replaceChildren()};let listing=false;
function sheet(...k){listing=false;box.replaceChildren(el('div',{className:'os',role:'dialog'},...k));box.hidden=false}
const confirmBox=(q,y)=>new Promise(r=>{const a=el('button',{className:'go',textContent:y}),b=el('button',{className:'lk',textContent:L().close});a.onclick=()=>{shut();r(true)};b.onclick=()=>{shut();r(false)};sheet(el('p',{textContent:q}),a,b)});
const told=new Set(),tidy=s=>String(s??'').replace(/[\p{C}]/gu,'').slice(0,14)||'?';
function people(){sheet();listing=true;list()}
function list(){if(!listing||box.hidden)return;const x=L(),ids=[...new Set([...Object.keys(peers).filter(i=>i!==me?.uid),...blocked])],rows=ids.map(id=>{const n=tidy(peers[id]?.n),b=el('button',{className:'lk',textContent:blocked.has(id)?x.un:x.block}),r=el('button',{className:'lk',textContent:told.has(id)?x.done:x.rep,disabled:told.has(id)});
  b.onclick=()=>{if(blocked.has(id))blocked.delete(id);else{blocked.add(id);send(id,{k:'x'});cut(id)}keep('tly-block',[...blocked]);push();list()};
  r.onclick=()=>{told.add(id);F.set(F.ref(db,`reports/${me.uid}/${id}`),{t:F.serverTimestamp(),n,s:String(peers[id]?.c?.s||'').slice(0,70)}).catch(()=>{});if(!blocked.has(id)){blocked.add(id);send(id,{k:'x'});cut(id);keep('tly-block',[...blocked]);push()}list()};return el('div',{className:'or'},el('b',{textContent:n}),b,r)});
 const c=el('button',{className:'go',textContent:x.close});c.onclick=shut;box.firstChild.replaceChildren(el('h2',{textContent:x.who}),...(rows.length?rows:[el('p',{textContent:x.none})]),c)}
document.head.append(el('style',{textContent:`#gs{display:inline-flex;align-items:center;gap:10px;background:#fff;color:#1f1f1f;border-radius:12px;padding:0 16px;min-height:46px;font-weight:700;font-size:15px;margin:0 0 12px}#gs svg{width:20px;height:20px}#gst{font-size:14px;margin:0 0 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}#mic{background:#2a1512c4;border-radius:12px;width:44px;height:44px;display:grid;place-items:center}#mic svg{width:22px;stroke:#fff6e3;fill:none;stroke-width:2;stroke-linecap:round}#mic.on{background:#2f9a4a}#mic:not(.on) .sl{display:block}#mic.on .sl{display:none}
#spk{position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));z-index:9;background:#2f9a4ae6;color:#fff;font-weight:700;border-radius:12px;padding:6px 12px 4px;pointer-events:none}#spk[hidden],#obx[hidden]{display:none}
#obx{position:fixed;inset:0;z-index:30;background:#1a0c0acc;display:grid;place-items:center;padding:16px}.os{background:var(--paper);color:var(--ink);border-radius:16px;padding:20px;width:min(440px,100%);max-height:86vh;overflow:auto;font-size:16px;line-height:1.5}.os h2{font:800 22px/1.1 "Baloo Nidhi",Manjari,sans-serif;color:var(--brick);margin:0 0 12px}.os p{margin:0 0 14px}.or{display:flex;gap:8px;align-items:center;margin:0 0 8px}.or b{flex:1;overflow:hidden;text-overflow:ellipsis}.os .lk{background:#3d1f16;color:#fff6e3;min-height:44px;margin-left:8px;border-radius:12px;padding:0 14px}.os .lk:disabled{opacity:.5}`}));

// ---- the title screen
function title(){let b=$('gs'),s=$('gst');const x=L(),at=$('row');if(!at)return;if(!b){b=el('button',{id:'gs'});b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.500c0-1.600-.2-3.100-.4-4.500H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg><span></span>';s=el('div',{id:'gst',hidden:true});at.before(b,s);
  b.onclick=async()=>{b.disabled=true;try{await F.signInWithPopup(auth,new F.GoogleAuthProvider())}catch(e){if(e?.code!=='auth/popup-closed-by-user'&&e?.code!=='auth/cancelled-popup-request'){s.hidden=false;s.textContent=L().fail+(e?.code?` (${String(e.code).replace('auth/','')})`:'')}}b.disabled=false}}
 b.lastElementChild.textContent=x.in;b.hidden=!!me;b.style.display=me?'none':'';if(me){s.hidden=false;const o=el('button',{className:'lk',textContent:x.out});o.onclick=async()=>{try{await F.remove(F.ref(db,'rooms/main/'+me.uid))}catch{}await F.signOut(auth);location.reload()};s.replaceChildren(el('span',{textContent:'✓ '+x.as}),o)}}
function controls(){if($('mic'))return;const m=el('button',{id:'mic'});m.setAttribute('aria-label','Mic');m.innerHTML='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path class="sl" d="M4 4l16 16"/></svg>';m.onclick=toggle;$('snd').before(m);const o=$('on');o.style.cursor='pointer';o.style.pointerEvents='auto';o.setAttribute('role','button');o.tabIndex=0;o.onclick=people}
document.body.append(box,el('div',{id:'spk',hidden:true}));
addEventListener('click',()=>AC?.resume?.(),true);
$('lang')?.addEventListener('click',()=>setTimeout(title,0));

// ---- start: the public settings come from Google's own address for this project
const settings=()=>window.__tlyConfig?Promise.resolve(window.__tlyConfig):new Promise((r,x)=>{const old=window.firebase;window.firebase={initializeApp:c=>r(c)};const s=el('script',{src:`https://${PROJECT}.firebaseapp.com/__/firebase/init.js`});s.onload=()=>{window.firebase=old;setTimeout(x,50)};s.onerror=x;document.head.append(s)});
(async()=>{try{F=await import('./lib/firebase.js');const app=F.initializeApp(await settings());auth=F.getAuth(app);db=F.getDatabase(app)}catch(e){console.warn('online play is off',e?.message||'');window.tlyOnline=false;return}
 title();new MutationObserver(()=>title()).observe($('lang'),{childList:true});F.onAuthStateChanged(auth,u=>{if(u&&!me){me=u;title();controls();join();ready()}})})();
