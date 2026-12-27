// A reel of your own play: up to 30 seconds, upright as Instagram wants it, with the name of the game and thalasserivaa.in in the picture.
// The picture is taken straight from the game as it is drawn, without the buttons; the sound is the sound of the game.
const DOMAIN='thalasserivaa.in',MAX=30,END=2.6,W=720,H=1280;
const TX={ml:{b:'Reel',a:'30 സെക്കൻഡ് reel എടുക്കാം',go:'Reel എടുക്കുന്നു. കളിച്ചോളൂ!',h:'നിന്റെ reel റെഡി!',mk:'Reel തയ്യാറാകുന്നു...',sh:'Share ചെയ്യാം',sv:'Phone-ൽ save ചെയ്യാം',re:'വേറെ എടുക്കാം',x:'അടയ്ക്കാം',no:'ഈ browser-ൽ reel എടുക്കാൻ പറ്റില്ല. Chrome അല്ലെങ്കിൽ Safari update ചെയ്ത് നോക്കൂ.',bad:'Reel കിട്ടിയില്ല. ഒന്നുകൂടി എടുക്കൂ.',wm:'ഈ video Instagram-ൽ എടുക്കാതെ വന്നാൽ Chrome-ൽ നിന്ന് എടുക്കൂ.',tag:'വാ, ഒരുമിച്ച് കളിക്കാം',txt:'ഞാൻ തലശ്ശേരിയിലുണ്ട്. വാ, കളിക്കാം! '},
 en:{b:'Reel',a:'Record a 30 second reel',go:'Recording. Keep playing!',h:'Your reel is ready!',mk:'Getting your reel ready...',sh:'Share',sv:'Save to phone',re:'Record another',x:'Close',no:'This browser cannot record a reel. Try an up to date Chrome or Safari.',bad:'That reel did not work. Please record again.',wm:'If Instagram does not take this video, record it in Chrome.',tag:'Come and play with me',txt:'I am in Thalassery. Come and play! '}};
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(Boolean));return e};
export function Reel(c,H_){const X=()=>TX[c.lang()==='en'?'en':'ml'],G=c.G;
 const type=()=>{if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return null;for(const t of['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])if(MediaRecorder.isTypeSupported(t))return t;return null};
 const logo=new Image();let lr=false;const CIRC=2*Math.PI*17;
 const btn=el('button',{id:'wrl',type:'button',hidden:true,onclick:()=>rec?finish():start()});btn.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" class="t"/><circle cx="20" cy="20" r="17" class="p" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/><rect x="12.500" y="12.500" width="15" height="15" rx="7.500" class="d"/></svg><span></span>`;
 const box=el('div',{id:'wrv',hidden:true});document.body.append(btn,box);box.setAttribute('role','dialog');
 const ring=btn.querySelector('.p'),lab=btn.querySelector('span');let rec=null,url=null,said='';
 function paint(){const s=rec?rec.end?'...':String(Math.max(0,Math.ceil(MAX-END-rec.t))):X().b;if(s!==said){said=s;lab.textContent=s;btn.ariaLabel=rec?'Stop':X().a}btn.classList.toggle('on',!!rec);ring.style.strokeDashoffset=rec?CIRC*(1-Math.min(1,rec.t/(MAX-END))):CIRC}
 function start(){const t=type();if(!t){c.say(X().no,null,5200);return}if(!lr){lr=true;logo.src='./brand/logo.svg'}
  const cv=el('canvas',{width:W,height:H}),g=cv.getContext('2d',{alpha:false});g.imageSmoothingQuality='medium';sceneOf(true);sceneOf(false);g.fillStyle='#0b0c0f';g.fillRect(0,0,W,H);
  let st,mr,au=null;try{st=cv.captureStream(30);const A=c.ac?.(),out=c.out?.();if(A&&out){au=A.createMediaStreamDestination();out.connect(au);for(const k of au.stream.getAudioTracks())st.addTrack(k)}mr=new MediaRecorder(st,{mimeType:t,videoBitsPerSecond:6e6,audioBitsPerSecond:128e3})}catch(e){console.warn('reel',e);try{c.out?.()?.disconnect(au)}catch{}c.say(X().no,null,5200);return}
  const R=rec={cv,g,st,mr,au,mt:t,L:[],t:0,t0:performance.now(),last:-1e9,end:0};mr.ondataavailable=e=>{if(e.data?.size)R.L.push(e.data)};mr.onstop=()=>done(R);mr.onerror=()=>{R.err=true;halt(R)};document.body.classList.add('reel');c.cam.layers.disable(1);c.pluck?.(880,0,.05,.3);c.say(X().go,null,2200);paint()}
 function finish(){if(!rec||rec.end)return;rec.end=performance.now();c.pluck?.(660,0,.05,.3);paint()}
 function halt(R){if(R.off)return;R.off=true;try{if(R.mr.state!=='inactive')R.mr.stop();else done(R)}catch{done(R)}}
 function done(R){if(R.fin)return;R.fin=true;clearTimeout(R.stop);const ig=!/webm|vp0?[89]|av01|opus/.test(R.mr.mimeType||R.mt);for(const k of R.st.getTracks())k.stop();if(R.au)try{c.out().disconnect(R.au)}catch{}if(rec===R)rec=null;document.body.classList.remove('reel');c.cam.layers.enable(1);paint();const b=new Blob(R.L,{type:R.mt.split(';')[0]});if(R.err||b.size<2e4){c.say(X().bad,null,4200);return}show(b,ig)}
 // ---- the picture: the game in a window with round corners; around it the evening sea, the pier and the name of the game
 const WX=30,WY=216,WW=660,WH=836,SEA=1212,TAU=Math.PI*2;
 const rr=(g,x,y,w,h,q)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,q);else g.rect(x,y,w,h)};
 const pill=(g,s,x,y,z,bg,fg,wt=800,line)=>{g.font=`${wt} ${z}px Anek,"Noto Sans Malayalam",sans-serif`;const w=g.measureText(s).width+z*1.7,h=z*1.85;if(bg){rr(g,x-w/2,y-h/2,w,h,h/2);g.fillStyle=bg;g.fill();if(line){g.lineWidth=5;g.strokeStyle=line;g.stroke()}}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+z*.09)};
 function scenery(g,cut){let q=g.createLinearGradient(0,0,0,SEA);q.addColorStop(0,'#06222c');q.addColorStop(.5,'#0c4350');q.addColorStop(.82,'#b8541c');q.addColorStop(1,'#ffb52e');g.fillStyle=q;g.fillRect(0,0,W,H);
  // rays behind the name
  const ray=g.createRadialGradient(0,0,0,0,0,760);ray.addColorStop(0,'rgba(254,206,3,.09)');ray.addColorStop(1,'rgba(254,206,3,0)');g.save();g.translate(W/2,140);for(let i=0;i<28;i++){g.rotate(TAU/28);g.beginPath();g.moveTo(0,0);g.lineTo(-62,-1130);g.lineTo(62,-1130);g.fillStyle=ray;g.fill()}g.restore();
  // the sun on the water
  q=g.createRadialGradient(584,SEA,20,584,SEA,230);q.addColorStop(0,'rgba(255,236,150,.95)');q.addColorStop(.3,'rgba(255,200,60,.5)');q.addColorStop(1,'rgba(255,170,40,0)');g.fillStyle=q;g.fillRect(340,960,380,300);g.fillStyle='#fff0a8';g.beginPath();g.arc(584,SEA,58,0,TAU);g.fill();
  // the pier: deck, legs, braces, lamps, two friends at the end
  g.save();g.translate(0,18);g.fillStyle=g.strokeStyle='#0a2a33';g.fillRect(0,1118,474,11);g.lineWidth=7;g.lineCap='round';for(let x=22;x<470;x+=64){g.beginPath();g.moveTo(x,1124);g.lineTo(x,1240);g.stroke();if(x<400){g.lineWidth=3;g.beginPath();g.moveTo(x,1136);g.lineTo(x+64,1186);g.moveTo(x+64,1136);g.lineTo(x,1186);g.stroke();g.lineWidth=7}}
  g.lineWidth=3;for(let x=8;x<474;x+=22){g.beginPath();g.moveTo(x,1118);g.lineTo(x,1104);g.stroke()}g.beginPath();g.moveTo(0,1104);g.lineTo(474,1104);g.stroke();
  for(const x of[86,214,342]){g.lineWidth=4;g.beginPath();g.moveTo(x,1118);g.lineTo(x,1070);g.stroke();g.fillStyle='#ffe07a';g.beginPath();g.arc(x,1068,6,0,TAU);g.fill();g.fillStyle='#0a2a33'}
  for(const x of[424,446]){g.beginPath();g.arc(x,1080,6.500,0,TAU);g.fill();rr(g,x-6.500,1088,13,30,5);g.fill()}g.restore();
  if(cut){g.save();g.globalCompositeOperation='destination-out';rr(g,WX,WY,WW,WH,38);g.fillStyle='#000';g.fill();g.restore();rr(g,WX,WY,WW,WH,38);g.lineWidth=12;g.strokeStyle='#fece03';g.stroke();rr(g,WX+8,WY+8,WW-16,WH-16,31);g.lineWidth=3;g.strokeStyle='rgba(6,34,44,.75)';g.stroke()}}
 const frames={};const sceneOf=cut=>{const k=cut?'a':'b';if(!frames[k]){const v=frames[k]=el('canvas',{width:W,height:H});scenery(v.getContext('2d'),cut)}return frames[k]};
 // the sea moves
 function waves(g,t){for(const[y,h,l,v,c]of[[SEA,5,150,26,'#0f6470'],[SEA+22,6,190,-34,'#0b4c58'],[SEA+48,7,230,44,'#07323d']]){g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=24)g.lineTo(x,y+Math.sin((x+t*v)/l*TAU)*h);g.lineTo(W,H);g.fill()}g.fillStyle='rgba(255,226,130,.75)';for(let i=0;i<4;i++){const w=78-i*13+Math.sin(t*2+i)*12;rr(g,584-w/2,SEA+10+i*17,w,4,2);g.fill()}}
 function shot(R,src){const g=R.g,sw=src.width,sh=src.height;if(!sw||!sh)return;const k=WW/WH,cw=Math.min(sw,sh*k),ch=Math.min(sh,sw/k);g.drawImage(src,(sw-cw)/2,(sh-ch)*.56,cw,ch,WX,WY,WW,WH)}
 function mark(R,big){const g=R.g,ok=logo.complete&&logo.naturalWidth,t=(performance.now()-R.t0)/1000;g.drawImage(sceneOf(true),0,0);
  if(big>0){const k=1-Math.pow(1-Math.min(1,big/.4),3);g.globalAlpha=k;g.drawImage(sceneOf(false),0,0);g.globalAlpha=1;waves(g,t);g.globalAlpha=k;const w=580*(1.12-.12*k),h=w*.8;if(ok)g.drawImage(logo,(W-w)/2,500-h/2,w,h);pill(g,X().tag,W/2,800,38,null,'#fff',700);pill(g,DOMAIN,W/2,900,50,'#fece03','#0a2a33');g.globalAlpha=1;return}
  waves(g,t);if(ok)g.drawImage(logo,W/2-112,24,224,179);pill(g,DOMAIN,W/2,WY+WH-4,38,'#fece03','#0a2a33',800,'#0a2a33')}
 // called right after each picture of the game is drawn
 function frame(src){const R=rec;if(!R||R.off)return;const now=performance.now();if(now-R.last<30)return;R.last=now;if(R.mr.state==='inactive'){shot(R,src);mark(R,0);try{R.mr.start(1000)}catch{R.err=true;halt(R);return}R.t0=now;R.stop=setTimeout(()=>halt(R),MAX*1000-40)}
  if(!R.end){R.t=(now-R.t0)/1000;shot(R,src);mark(R,0);if(R.t>=MAX-END)finish()}
  else{const e=(now-R.end)/1000;shot(R,src);mark(R,Math.max(.001,e));if(e>=END)halt(R)}paint()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec)halt(rec)});
 // ---- look at it, share it, keep it
 function show(b,ig){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const x=X(),mp4=/mp4/.test(b.type),name='thalasseri-vaa-reel.'+(mp4?'mp4':'webm'),f=(()=>{try{return new File([b],name,{type:b.type})}catch{return null}})(),can=!!(f&&navigator.canShare&&(()=>{try{return navigator.canShare({files:[f]})}catch{return false}})());
  const v=el('video',{src:url,controls:true,playsInline:true,loop:true,autoplay:true,muted:true});v.setAttribute('playsinline','');const shut=()=>{v.pause();box.hidden=true;box.replaceChildren()};
  const save=el('a',{href:url,download:name,className:can?'':'go',textContent:x.sv}),share=can&&el('button',{type:'button',className:'go',textContent:x.sh,onclick:()=>navigator.share({files:[f],text:x.txt+'https://'+DOMAIN+'/'}).catch(()=>{})});
  box.replaceChildren(el('div',{},v,el('section',{},el('h2',{textContent:x.h}),share,save,el('button',{type:'button',textContent:x.re,onclick(){shut();setTimeout(start,250)}}),el('button',{type:'button',textContent:x.x,onclick:shut}),!ig&&el('small',{textContent:x.wm}))));box.hidden=false;v.play().catch(()=>{});c.chime?.()}
 return{start,finish,frame,get on(){return!!rec},get rec(){return rec},tick(){const h=G.mode!=='play'||!box.hidden;if(btn.hidden!==h)btn.hidden=h;if(!rec)paint()}}}
