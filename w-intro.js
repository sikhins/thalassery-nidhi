// The first time in town: Leela shows the places in half a minute, from pictures of the town itself (nothing has to be loaded for it), then the guide begins.
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(Boolean));return e};
// picture, line, how long without a voice, where she stands, which of her three pictures
const S_=[['t0','i0',4.2,1,0,'വാ വാ! ഞാൻ ലീല. നമ്മുടെ തലശ്ശേരി ഒന്ന് വേഗം കണ്ടിട്ട് വരാം!','Come, come! I am Leela. Let us take a quick look at our Thalassery!',''],
 ['t1','i1',3.1,0,1,'ഇത് ബസ് സ്റ്റാൻഡ്. ഇവിടന്ന് എങ്ങോട്ടും പോകാം.','This is the bus stand. From here you can go anywhere.',['ബസ് സ്റ്റാൻഡ്','Bus stand']],
 ['t2','i2',4.1,1,1,'ദാ, കടൽപ്പാലം! മീൻ പിടിക്കാം, സൂര്യാസ്തമയം കാണാം.','There, Kadalpalam! You can fish, and watch the sun go down.',['കടൽപ്പാലം','Kadalpalam']],
 ['t3','i3',3.9,0,1,'ഇത് തലശ്ശേരി കോട്ട. മുന്നൂറ് കൊല്ലത്തിലേറെ പഴക്കമുണ്ട്.','This is Thalassery Fort. It is more than three hundred years old.',['തലശ്ശേരി കോട്ട','Thalassery Fort']],
 ['t4','i4',2.6,1,1,'സ്റ്റേഡിയത്തിൽ cricket കളിക്കാം, ഓടാം.','At the stadium you can play cricket, or run.',['സ്റ്റേഡിയം','Stadium']],
 ['t5','i5',2.8,0,1,'വിശന്നാൽ നല്ല തലശ്ശേരി ബിരിയാണി!','And when you are hungry: Thalassery biryani!',['തട്ടുകട','Food stall']],
 ['t0','i6',2.6,1,2,'ഇനി എങ്ങനെ കളിക്കണം എന്ന് നോക്കാം. വാ!','Now let us see how to play. Come!','']];
export function Intro(c,H){let on=null,box=null;const ml=()=>c.lang()!=='en',src=n=>`./brand/${n}.webp`,got={};
 const load=n=>got[n]??=new Promise(r=>{const i=new Image();i.onload=()=>{(i.decode?.()||Promise.resolve()).catch(()=>{}).then(()=>r(true))};i.onerror=()=>r(false);i.src=src(n)});
 function preload(){for(const s of S_)load(s[0]);for(const k of[0,1,2])load('leela'+k)}
 function end(){if(!on)return;const f=on.f,b=box;clearTimeout(on.tm);on=null;box=null;H.voice.stop();document.body.classList.remove('intro_');b.classList.add('out');setTimeout(()=>b.remove(),600);f?.()}
 function show(i){const o=on;if(!o)return;if(i>=S_.length){end();return}o.i=i;const[p,v,d,side,pose,a,e,nm]=S_[i],I=box.children[0],old=I.lastChild,n=el('i');n.style.backgroundImage=`url(${src(p)})`;n.className=i%2?'b':'a';I.append(n);if(old)setTimeout(()=>old.remove(),520);
  const L=box.children[1];L.className=side?'r':'l';L.src=src('leela'+pose);const T=box.children[2];T.className='tx'+(side?'':' q');T.replaceChildren(p==='t5'?el('i',{className:'fd'}):'',nm?el('h2',{textContent:nm[ml()?0:1]}):'',el('p',{},el('b',{textContent:ml()?'ലീലേച്ചി':'Leela'}),el('span',{textContent:ml()?a:e})));[...box.children[3].children].forEach((u,k)=>u.className=k<i?'d':k===i?'c':'');
  clearTimeout(o.tm);const t0=performance.now(),said=H.voice.say(v,true);const go=()=>{if(on===o&&o.i===i)show(i+1)};if(said){H.voice.then(()=>{if(on===o&&o.i===i)o.tm=setTimeout(go,Math.max(260,1500-(performance.now()-t0)))});o.tm=setTimeout(go,9000)}else o.tm=setTimeout(go,(d+.9)*1000)}
 async function play(f){if(on)return;on={i:-1,f};document.body.classList.add('intro_');box=el('div',{id:'win_',onclick:e=>{if(!e.target.closest('button')&&on&&performance.now()-on.t>400){on.t=performance.now();H.voice.stop();show(on.i+1)}}},el('div',{className:'im'}),el('img',{alt:''}),el('div',{className:'tx'}),el('div',{className:'dt'},...S_.map(()=>el('u'))),el('button',{type:'button',className:'sk',textContent:ml()?'ഒഴിവാക്കൂ':'Skip',onclick:end}));on.t=performance.now();document.body.append(box);preload();
  const o=on,ok=await Promise.race([Promise.all([load('t0'),load('leela0')]).then(r=>r[0]),new Promise(r=>setTimeout(()=>r(false),6000))]);if(on!==o)return;if(!ok){end();return}show(0)}
 return{play,end,preload,get on(){return!!on}}}
