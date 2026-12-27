// The opening, every time the game is opened. While the town is loading: a short film of what one can do here, with the list of it; then the letters of the logo fall and lock over it.
// The first FULL times in a day the film plays to its end. After that it plays only for as long as the town is loading. If the town needs longer, the film starts again.
(()=>{const FULL=3,SH=[[0,'വണ്ടി ഓടിക്കാം','Drive around'],[1.583,'മീൻ പിടിക്കാം','Go fishing'],[3.5,'ക്രിക്കറ്റ് കളിക്കാം','Play cricket'],[5.083,'ലൂഡോ കളിക്കാം','Play Ludo'],[6.583,'തലശ്ശേരി ചുറ്റാം','See Thalassery']],END=8.7,B='./brand/',Q=(document.currentScript?.src.match(/\?.*/)||[''])[0];
const T=document.getElementById('title'),h=document.getElementById('tt'),P=document.getElementById('play'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,E=(t,c,x='')=>{const e=document.createElement(t);e.className=c;e.textContent=x;return e},now=()=>performance.now();
const d=new Date(),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');let seen=0;try{const[a,n]=(localStorage.getItem('tlw-op')||'').split(',');if(a===day)seen=+n||0;localStorage.setItem('tlw-op',day+','+(seen+1))}catch{}
const full=seen<FULL,V=document.createElement('video'),pv=E('section',''),nm=SH.map((q,k)=>{const u=E('ul','nm');SH.forEach((w,n)=>{const l=E('li',n===k?'on':'');l.append(E('b','',w[1]),E('i','',w[2]));u.append(l)});u.setAttribute('aria-hidden','true');return u}),sk=E('button','sk','ഒഴിവാക്കൂ'),st=SH.map(()=>E('span','s'));
pv.id='pv';sk.type='button';sk.hidden=true;V.muted=V.defaultMuted=true;V.playsInline=true;V.setAttribute('playsinline','');V.setAttribute('muted','');V.setAttribute('aria-hidden','true');V.tabIndex=-1;V.preload='auto';V.disableRemotePlayback=true;V.poster=B+'intro1.webp'+Q;
pv.append(V,...st,...nm,sk);T.prepend(pv);T.classList.add('op','film');window.__film=1;
let on=0,t0=0,tL=0,mv=0,lt=-1,again=false,done=false,still=false;const ready=()=>!P.hidden,at=()=>still?(now()-t0)/1000%END:V.currentTime;
// the list keeps time with the film by itself, also while the phone is busy with loading; loop() only puts it right
let an=[];const show=(e,i)=>{if(!e.animate){e.style.opacity=i?0:1;return}const a=SH[i][0]/END,z=(SH[i+1]?.[0]??END)/END,h=.012,K=[];if(i)K.push([0,0],[0,a]);else K.push([1,0]);if(i)K.push([1,a+h]);if(i<SH.length-1)K.push([1,z],[0,z+h],[0,1]);else K.push([1,1]);an.push(e.animate(K.map(([opacity,offset])=>({opacity,offset})),{duration:END*1000,iterations:Infinity,fill:'both'}))};
const sync=t=>an.forEach(a=>{const n=(a.currentTime||0)%(END*1000),q=Math.abs(n-t*1000);if(Math.min(q,END*1000-q)>140)a.currentTime=t*1000});
function film(){if(on)return;on=1;t0=mv=now();nm.forEach(show);if(still)st.forEach(show);loop()}
// a phone that will not play a film by itself, or a player who wants less movement, gets the same places as pictures
function stills(){if(on)return;still=true;V.remove();pv.classList.add('st');st.forEach((e,i)=>e.style.backgroundImage=`url(${B}intro${i+1}.webp${Q})`);film()}
function loop(){if(on!==1)return;const t=at(),n=now(),r=ready();
 if(t!==lt){if(t<lt-1)again=true;lt=t;mv=n}else if(!document.hidden&&n-mv>2500){if(r){logo();return}}
 sync(t);if(r&&sk.hidden){sk.hidden=false;warm(2)}
 if(r&&(again||(!full&&n-t0>1700))){logo();return}
 if(!still&&(V.ended||t>=END-.1)){if(r){logo();return}again=true;V.currentTime=0;V.play()?.catch(()=>{})}
 setTimeout(loop,60)}
// the town draws its first pictures behind the film, so that nothing has to wait for them afterwards; then it rests until the logo
function warm(n){window.__film=0;const f=()=>{if(on!==1)return;if(n-->0)requestAnimationFrame(f);else window.__film=1};f()}
function logo(){if(on===2)return;on=2;tL=now();sk.hidden=true;T.classList.remove('film');T.classList.add('lgo');an.forEach(a=>a.pause());if(!still)V.pause();next()}
function next(){if(done)return;if(!ready()){setTimeout(next,80);return}window.__film=0;const w=calm?700:2150-(now()-tL);if(w>0&&!(calm&&now()-tL>650)){setTimeout(next,calm?120:w);return}done=true;const a=h.getBoundingClientRect();T.classList.add('ot');T.classList.remove('op','lgo');const b=h.getBoundingClientRect();
 if(!calm&&a.width&&b.width)h.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`},{transform:'none'}],{duration:950,easing:'cubic-bezier(.7,0,.16,1)'});
 setTimeout(()=>{T.classList.remove('ot');V.removeAttribute('src');try{V.load()}catch{}pv.remove()},calm?0:1500)}
pv.addEventListener('click',()=>{if(on===1&&ready())logo()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on===1&&!still){mv=now();V.play()?.catch(()=>{})}});
if(calm){stills();return}V.addEventListener('playing',film,{once:true});V.addEventListener('error',stills,{once:true});V.src=B+'intro.mp4'+Q;V.play()?.catch(e=>{if(e.name==='NotAllowedError')stills()});setTimeout(()=>{if(!on)stills()},4000)})();
