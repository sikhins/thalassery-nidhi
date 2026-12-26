// THALASSERY 50: why the cards are out there. Grandfather was a bus conductor in Thalassery; his map lost its cards in the rain.
// An opening of half a minute, a letter from him at 10, 25, 40 and 50 cards, and at the end the player's own card, number 51.
import*as K from './t50-core.js';
import{okMine}from './t50-mine.js';
import{PLACES}from './t50-data.js';
import{paint,map,drawCard}from './t50-title.js';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null&&q!==''));return e};
export const AT=[10,25,40,50];
const TX={ml:{who:'ലീലേച്ചി',skip:'ഒഴിവാക്കൂ',
  s:['പണ്ട് തലശ്ശേരിയിൽ ഒരു bus conductor ഉണ്ടായിരുന്നു. നിന്റെ മുത്തശ്ശൻ.','തലശ്ശേരിക്ക് ചുറ്റുമുള്ള 50 നാടിനും ഓരോ card ഉണ്ടാക്കി, വീട്ടിലെ വലിയ മാപ്പിൽ ഒട്ടിച്ചു വച്ചു.','ഒരു മഴക്കാലത്ത് ആ വീട് തകർന്നു. Card എല്ലാം തലശ്ശേരി മുഴുവൻ ചിതറിപ്പോയി.','ഇന്ന് നീ തലശ്ശേരിയിൽ തിരിച്ചെത്തി. കയ്യിൽ ₹20, ഒഴിഞ്ഞ ഒരു മാപ്പും.','ആ മാപ്പ് നിറയ്ക്കണം കുഞ്ഞേ. അവസാനത്തെ card കിട്ടുമ്പോൾ, മുത്തശ്ശൻ എഴുതിയ രഹസ്യം നിനക്ക് വായിക്കാം.'],
  h:n=>`മുത്തശ്ശന്റെ കത്ത് · ${n}/50`,
  l:['കുഞ്ഞേ, 10 നാട് ആയല്ലോ! തലശ്ശേരി bus stand-ൽ നിന്നാണ് ഞാൻ എന്നും തുടങ്ങിയത്. ഓരോ നാട്ടിലും ഇറങ്ങി ഒരു ചായ കുടിക്കും. നാടിനെ അറിയാൻ അതാണ് നല്ല വഴി.','പകുതി ആയി! ഒരു ദിവസം കടൽപ്പാലത്തിൽ വച്ച് ഞാൻ ഒരാളെ കണ്ടു. അവൾക്ക് എല്ലാ നാടും കാണണം. അന്നു മുതൽ എന്റെ ബസിൽ ഒരു seat അവൾക്കായിരുന്നു.','ഇനി 10 മാത്രം. നിന്റെ മുത്തശ്ശിയും ഞാനും ഒരുമിച്ചാണ് ഈ card എല്ലാം ഉണ്ടാക്കിയത്. ഞാൻ പേര് എഴുതും, അവൾ പടം വരയ്ക്കും. ബാക്കിയുള്ളത് നീ കണ്ടെത്തും, എനിക്ക് ഉറപ്പാണ്.','50-ഉം ആയി! ഇനി രഹസ്യം പറയാം. ഈ 50 സ്ഥലത്തും ഞാനും നിന്റെ മുത്തശ്ശിയും ഒരുമിച്ച് പോയതാണ്. 51-ാമത്തെ സ്ഥലം ഞാൻ ഒഴിച്ചിട്ടു. അത് നിന്റേതാണ്. തലശ്ശേരിയിൽ നിനക്ക് ഏറ്റവും ഇഷ്ടമുള്ള സ്ഥലത്ത് ചെന്ന്, സ്വന്തം card ഉണ്ടാക്കൂ.'],
  sig:'സ്നേഹത്തോടെ, മുത്തശ്ശൻ',ok:'തുടരാം',next:n=>`അടുത്ത കത്ത് ${n} card ആകുമ്പോൾ`,btn:'മുത്തശ്ശന്റെ കഥ',one:'തലശ്ശേരിയിലെ മുത്തശ്ശൻ',mine:'എന്റെ card',mh:'നിന്റെ 51-ാമത്തെ card',mp:'ഈ കാണുന്ന സ്ഥലം card-ന്റെ പടമാകും.',ph:'സ്ഥലത്തിന്റെ പേര്',make:'Card ഉണ്ടാക്കൂ',no:'വേറെ സ്ഥലം നോക്കാം',how:'ഇഷ്ടമുള്ള സ്ഥലത്ത് ചെന്ന് My Room തുറന്ന് "എന്റെ card" തൊടൂ.',done:'51-ാമത്തെ card മുറിയിലെ മാപ്പിൽ ഒട്ടിച്ചു!',again:'മാറ്റാം',by:'കണ്ടെത്തിയത്'},
 en:{who:'Leela',skip:'Skip',
  s:['Long ago in Thalassery there was a bus conductor. Your grandfather.','He made a card for each of the 50 places around Thalassery and pasted them on a big map at home.','One monsoon the house fell. The cards were scattered all over Thalassery.','Today you are back in Thalassery, with ₹20 and an empty map.','Fill that map again, my dear. When you find the last card you can read the secret he wrote for you.'],
  h:n=>`Grandfather's letter · ${n}/50`,
  l:['My dear, 10 places already! I began every day at Thalassery bus stand. In every village I got off and had a tea. It is the best way to know a place.','Half way! One day on Kadalpalam I met someone. She wanted to see every place. From then on one seat in my bus was hers.','Only 10 to go. Your grandmother and I made all these cards together. I wrote the names, she drew the pictures. You will find the rest, I am sure.','All 50! Now the secret. Your grandmother and I went to all these 50 places together. The 51st I left empty. It is yours. Go to the place you love most in Thalassery and make your own card.'],
  sig:'With love, Grandfather',ok:'Continue',next:n=>`Next letter at ${n} cards`,btn:"Grandfather's story",one:'The grandfather of Thalassery',mine:'My card',mh:'Your card number 51',mp:'The view you see becomes the picture.',ph:'Name of the place',make:'Make the card',no:'Look for another place',how:'Go to a place you love, open My Room and tap "My card".',done:'Card 51 is on the map in your room!',again:'Change it',by:'Found by'}};
const SEC=[4.0,6.5,5.6,5.1,6.4];
export function Story(c,T,S){const{G,pl,$,V,THREE,scene,hgt,ground,cine}=c,X=()=>TX[c.lang()]||TX.en,speak=k=>T.guide.speak(k);let on=null,box=null,cool=2,leela=null;
 // ---- the opening
 async function open(end){const x=X(),mv=el('canvas',{width:1050,height:700}),fl=el('i',{className:'fl'}),sub=el('p',{},el('b',{textContent:x.who}),el('span')),sk=el('button',{type:'button',textContent:x.skip,onclick:()=>on&&c.filmEnd()});box=el('div',{id:'t5st'},el('div',{className:'mv'},mv),fl,sub,sk);document.body.append(box);
  const hud=$('hud'),y=hgt(-43,99),P=pl.p,s=Math.sin(pl.yaw),q=Math.cos(pl.yaw),at=(f,r,h)=>V(P.x+s*f-q*r,P.y+h,P.z+q*f+s*r);
  // Leela stands by the way, a step ahead of you
  if(!leela){const[lx,lz]=[P.x+s*1.5+q*.75,P.z+q*1.5-s*.75];leela=c.person(c.lookOf('fo0123'));leela.g.position.set(lx,ground(lx,lz,P.y+.8),lz);leela.g.rotation.y=pl.yaw+Math.PI+.35}
  const img=await Promise.race([map(),new Promise(r=>setTimeout(r,2500))]);for(let i=0;i<5;i++)T.guide.load('s'+(i+1));
  on={i:-1,t:0,mv,img,sub,fl,end,fly:null,flash:0,ord:PLACES.map(p=>p.n).sort((a,b)=>(a*37%53)-(b*37%53))};hud.hidden=true;
  c.film([[V(-152,4.6,84),V(-138,8.5,77),V(-62,5,95),V(-50,5.5,95),25,SEC[0]+.9],[V(-120,9,80),V(-119,9,80),V(-50,5.5,95),V(-50,5.5,95),25,SEC[1]+.7],
   [V(-40.5,y+1.5,88.5),V(-42.2,y+2.6,93),V(-47.5,y+3.2,112),V(-48.5,y+4.4,116),46,SEC[2]+.9],[at(3.4,-1.3,1.5),at(2.5,-.9,1.62),at(0,0,1.35),at(0,0,1.48),40,SEC[3]+.6],[at(-.95,-1.75,1.62),at(-.7,-1.6,1.6),at(1.5,-.62,1.38),at(1.5,-.66,1.42),36,SEC[4]+.9]],close);
  box.classList.add('in');tick(0)}
 function wx(o){try{c.sky.force(o);c.sky.wake?.()}catch{}}
 function close(){if(!on)return;const e=on.end;on.fly&&drop();on=null;T.guide.hush();wx(null);box.classList.remove('in');const b=box;box=null;setTimeout(()=>b.remove(),500);$('hud').hidden=false;c.hero().g.scale.setScalar(1);if(leela)leela.g.visible=true;c.cv.pitch=.13;e?.()}
 // the cards in the wind
 function wind(){const M=[],g=new THREE.PlaneGeometry(.42,.305),L=[1,5,9,14,20,27,33,38,44,50];for(const p of L){const e=el('canvas',{width:176,height:128});drawCard(e.getContext('2d'),p,88,64,1);const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;M.push(new THREE.MeshBasicMaterial({map:t,color:0x9a9a9a,side:THREE.DoubleSide,transparent:true,alphaTest:.5}))}
  const G_=new THREE.Group(),n=c.LOW?46:80;for(let i=0;i<n;i++){const m=new THREE.Mesh(g,M[i%M.length]),r=(a,b)=>a+(b-a)*(i*.6180339*(a+7.13)%1+1)%1;m.userData={x:-55+(i*.618%1)*17,y:1+(i*.381%1)*5.5,z:97+(i*.7548%1)*24,a:i*1.7,w:2+(i*.27%1)*4,v:1.6+(i*.43%1)*2.4};G_.add(m)}scene.add(G_);return{g:G_,M,geo:g,b:hgt(-47,105)}}
 function drop(){const f=on.fly;scene.remove(f.g);f.geo.dispose();for(const m of f.M){m.map.dispose();m.dispose()}on.fly=null}
 function tick(dt){if(leela&&!on){const d=Math.hypot(leela.g.position.x-pl.p.x,leela.g.position.z-pl.p.z);if(d<60)c.pose(leela,0,dt);if(d>75){leela.g.removeFromParent();leela=null}}
  if(on){const i=cine.i;if(!cine.list){close();return}if(i!==on.i){on.i=i;on.t=0;on.sub.lastChild.textContent=X().s[i];on.sub.classList.remove('in');void on.sub.offsetWidth;on.sub.classList.add('in');box.className='in s'+i;speak('s'+(i+1));
     if(i===0)wx({wx:{rain:0,cov:.2,mist:0}});if(i===2){wx({wx:{rain:.95,cov:1,mist:.25}});on.fly=wind();on.flash=.9;c.thud?.(.9,60)}if(i===3){if(on.fly)drop();wx({wx:{rain:0,cov:.25,mist:0}})}}
    on.t+=dt;const t=on.t;if(leela){c.pose(leela,0,dt);leela.g.visible=i>=4}c.hero().g.scale.setScalar(i>=3?1:.001);
    if(i===1){const n=on.ord.length,k=(t-.4)/(SEC[1]-1.2),A=new Set(),F=[];for(let j=0;j<n;j++){const u=(k-j/n*.82)/.18;if(u>=1)A.add(on.ord[j]);else if(u>0)F.push([on.ord[j],u])}paint(on.mv,on.img,A,F)}
    if(on.fly){const f=on.fly;for(const m of f.g.children){const u=m.userData;m.position.set(u.x+Math.sin(t*u.v+u.a)*1.1-t*1.3,f.b+u.y+Math.sin(t*1.7+u.a)*.6+t*.35,u.z-t*u.v*.9);m.rotation.set(u.a+t*u.w,u.a*2+t*u.w*.7,t*u.w*.5)}}
    on.flash=Math.max(0,on.flash-dt*2.6);const f2=i===2&&t>2.9&&t<3.15?.6:0;on.fl.style.opacity=Math.max(on.flash,f2).toFixed(2);return}
  // ---- a letter when enough is pasted
  if((cool-=dt)>0||!T.free()||T.guide.on||G.auto||G.bus)return;cool=.7;const k=S.le|0;if(k<4&&K.done(S)>=AT[k]){cool=8;S.le=k+1;T.keep();c.chime();letter(k)}}
 const paper=(k,x)=>el('div',{className:'ltp'},el('small',{textContent:x.h(AT[k])}),el('p',{textContent:x.l[k]}),el('em',{textContent:x.sig}));
 function letter(k){const x=X();speak('m'+AT[k]);T.lay('ltr',el('div',{className:'t5r'},paper(k,x),el('div',{className:'t5o'},el('button',{className:'go',textContent:x.ok,onclick:T.lift}))),()=>{T.guide.hush();if(k===3)c.say(X().how,null,9000)})}
 // the whole story so far, from My Room
 function book(){const x=X(),n=S.le|0;T.lay('ltr all',el('div',{className:'t5p'},el('button',{className:'t5x',textContent:'✕',ariaLabel:'Close',onclick:T.lift}),el('div',{className:'ltp'},el('small',{textContent:x.one}),el('p',{textContent:x.s.join(' ')})),...Array.from({length:n},(_,k)=>paper(k,x)),n<4?el('p',{className:'nx',textContent:x.next(AT[n])}):null),()=>T.guide.hush())}
 // ---- card 51: a picture of where you stand, and the name you give it
 function snap(){c.draw();const a=c.R.domElement,e=el('canvas',{width:336,height:200}),r=336/200,w=Math.min(a.width,a.height*r),h=w/r;e.getContext('2d').drawImage(a,(a.width-w)/2,(a.height-h)*.45,w,h,0,0,336,200);return e.toDataURL('image/jpeg',.72)}
 function own(m){const x=X();return el('div',{className:'my51'},el('div',{className:'a'},el('b',{textContent:'51'}),el('span',{textContent:'MY CARD'}),el('strong',{textContent:'★★★★'})),el('img',{src:m.i,alt:''}),el('h3',{textContent:m.n||x.ph}),el('div',{className:'a'},el('span',{textContent:T.name()}),el('span',{textContent:m.d.split('-').reverse().join('.')})))}
 function make(){const x=X(),m={n:'',d:new Date(Date.now()+198e5).toISOString().slice(0,10),i:snap()},cd=own(m),inp=el('input',{type:'text',maxLength:20,placeholder:x.ph,ariaLabel:x.ph,autocomplete:'off'}),go=el('button',{className:'go',textContent:x.make,disabled:true,onclick(){m.n=inp.value.trim().slice(0,20);if(!okMine(m))return;S.my=m;T.keep();T.lift();c.chime();c.say(x.done,null,6000)}});
  inp.oninput=()=>{const v=inp.value.trim();cd.querySelector('h3').textContent=v||x.ph;go.disabled=!v};for(const e of['keydown','keyup'])inp.addEventListener(e,q=>{q.stopPropagation();if(e==='keydown'&&q.key==='Enter'&&!go.disabled)go.click()});
  T.lay('ltr mk',el('div',{className:'t5r'},cd,el('div',{className:'fm'},el('h2',{textContent:x.mh}),el('p',{textContent:x.mp}),inp,el('div',{className:'t5o'},go,el('button',{className:'lk',textContent:x.no,onclick:T.lift})))))}
 function mine(){if((S.le|0)<4)return;if(!S.my){make();return}const x=X();T.lay('ltr mk',el('div',{className:'t5r'},own(S.my),el('div',{className:'t5o'},el('button',{className:'go',textContent:x.ok,onclick:T.lift}),T.inRoom?null:el('button',{className:'lk',textContent:x.again,onclick(){T.lift();make()}}))))}
 return{X,open,tick,book,mine,letter,get on(){return!!on},get last(){return(S.le|0)>=4}}}
