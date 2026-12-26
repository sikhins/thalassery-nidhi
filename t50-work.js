// THALASSERY 50: work and money. Catch fish at Kadalpalam, sell them at the counter by the sea road. Cards are not for sale: they are in the crates (t50-raid.js).
import*as K from './t50-core.js';
import{PLACES}from './t50-data.js';
import{tier}from './t50-price.js';
import{paperOf}from './t50-map.js';
import{Raid}from './t50-raid.js';
import{Clean}from './t50-clean.js';
import{Hotel}from './t50-hotel.js';
import{Fishing,SPOT}from './fish.js';
import{CastNet}from './net.js';
import{Town}from './t50-town.js';
import{Boat}from './boat.js';
import{SHOPS}from './t50-shop.js';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null));return e};
export const FSTALL={at:[-50,90,.68],av:'fo2134'};
const TX={ml:{fish:'മീൻ പിടിച്ച് പൈസ ഉണ്ടാക്കൂ',fishB:'വല വീശാം',sell:'മീൻ കടയിൽ വിറ്റ് പൈസ വാങ്ങൂ',sellB:n=>`മീൻ കൊടുക്കൂ ₹${n}`,fst:'മീൻ കട',sold:n=>`₹${n} കിട്ടി! ഭക്ഷണം കഴിക്കാം, auto പിടിക്കാം.`,cash:'കയ്യിൽ',got:'മീൻ കിട്ടി! ഇനി മീൻ കടയിൽ വിൽക്കൂ.',here:'കടൽപ്പാലം',eat:'Health കുറവ്: ഭക്ഷണം കഴിക്കൂ',eatN:'ഭക്ഷണം',hungry:'പൈസയ്ക്ക് മീൻ പിടിക്കൂ'},
 en:{fish:'Catch fish',fishB:'Cast the net',sell:'Sell the fish',sellB:n=>`Sell the fish ₹${n}`,fst:'Fish counter',sold:n=>`You got ₹${n}! Eat something, or take the auto.`,cash:'You have',got:'Fish caught! Now sell them at the fish counter.',here:'Kadalpalam',eat:'Low health: eat something',eatN:'Food',hungry:'Catch fish for money'}};
export function Work(c,T){const{THREE,V,scene,G,pl,au,hgt,ground,S,$}=c,X=()=>TX[c.lang()]||TX.en,ml=()=>c.lang()==='ml',now=()=>T.bs.now(),front=(a,d)=>[a[0]+Math.sin(a[2])*d,a[1]+Math.cos(a[2])*d],d2=(x,z)=>{const p=G.auto?au.p:pl.p;return Math.hypot(p.x-x,p.z-z)};
 const worth=()=>S.fish.reduce((a,f)=>a+f.rs,0);
 // ---- fishing, as it was, a shorter round
 const fishing=CastNet({...c,fish:Fishing(c).fish,basket:()=>basket(),heap:(m,i,k)=>heap(m,i,k)});
 function begin(){fishing.begin(g=>{if(!g)return;S.fn=(S.fn||0)+1;S.fish.push(...g.map(f=>({k:f.k,rs:f.rs})));T.keep();hold();T.chips();c.say(X().got,null,5000)},!S.fn)}
 // the basket you carry, with your own fish in it
 // the cane basket (build/dress/basket.py), and a heap of fish on its leaf
 let bm=null;const bkP=Promise.all([fetch('./t50/basket.json').then(r=>r.json()),new THREE.TextureLoader().loadAsync('./t50/basket.jpg')]).then(async([j,t])=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const D=await c.unpack(j),m=new THREE.MeshStandardMaterial({map:t,roughness:.62,envMap:c.ENV,envMapIntensity:.75,side:THREE.DoubleSide});D.scene.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=o.receiveShadow=true}});bm=D.scene;hold()}).catch(e=>console.warn('basket',e));
 const basket=()=>{const g=new THREE.Group();if(bm)g.add(bm.clone(true));else bkP.then(()=>bm&&g.add(bm.clone(true)));return g};
 const heap=(m,i,k)=>{const a=i*2.4,r=i?.035+.05*((i*7%5)/5):0,z=k==='king'?.60:k==='chem'?.72:.95;m.scale.setScalar(z);m.position.set(Math.cos(a)*r,.135+Math.min(14,i)*.0085,Math.sin(a)*r);m.rotation.set((i%3-1)*.10,i*1.9+.4,1.35+(i%2)*.25,'YXZ')};
 let bk=null;function hold(){if(bk){scene.remove(bk);bk=null}if(!S.fish.length)return;bk=basket();S.fish.slice(0,12).forEach((f,i)=>{const m=fishing.fish(f.k);heap(m,i,f.k);bk.add(m)});scene.add(bk)}
 let boat=null;const w1=V(),w2=V();function late(){fishing.late();boat?.late();raid?.late();clean?.late();hotel?.late();if(!bk)return;const v=!G.auto&&!G.bus&&!G.room&&!fishing.on&&!town.on&&!boat?.on;bk.visible=v&&c.hero().g.visible;if(!v)return;const P=c.hero(),y=pl.yaw,f=[Math.sin(y),Math.cos(y)],r=[Math.cos(y),-Math.sin(y)];bk.position.set(pl.p.x+f[0]*.37,pl.p.y+.80,pl.p.z+f[1]*.37);bk.rotation.y=y;P.g.updateMatrixWorld(true);const sw=pl.v>.3?Math.sin(performance.now()/160)*.008:0;bk.position.y+=sw;for(const[s,k]of[['Left',1],['Right',-1]]){w1.set(bk.position.x+r[0]*k*.268-f[0]*.075,bk.position.y+.205,bk.position.z+r[1]*k*.268-f[1]*.075);c.body.reach(P,s+'Arm',s+'ForeArm',s+'Hand',w1,w2.set(r[0]*k*.7,-1,r[1]*k*.7));c.body.hand(P,s,w2.set(f[0]-r[0]*k*.28,-.10,f[1]-r[1]*k*.28).clone(),V(-r[0]*k,-.25,-r[1]*k));c.body.curl(P,s,1.15,.55)}}
 // ---- the shops themselves, baked in Blender (build/t50/kiosk.py)
 const TL=new THREE.TextureLoader(),tex=f=>new Promise((r,x)=>TL.load(f,r,undefined,x)),mats=[];
 async function model(k){const[j,t]=await Promise.all([fetch(`./t50/k_${k}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}),tex(`./t50/k_${k}${c.LOW?'_m':''}.jpg`)]);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const D=await c.unpack(j),m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0x000000,roughness:.75,envMap:c.ENV,envMapIntensity:.55,side:THREE.DoubleSide});mats.push(m);D.scene.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=o.receiveShadow=true}});return D.scene}
 function signT(a,b,bg,fg){const e=el('canvas',{width:1024,height:176}),g=e.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,176);g.strokeStyle=fg;g.lineWidth=7;g.strokeRect(12,12,1000,152);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let z=104;do g.font=`800 ${z}px Anek,"Noto Sans Malayalam",sans-serif`;while(g.measureText(a).width>(b?620:900)&&(z-=3)>30);g.textAlign=b?'left':'center';g.fillText(a,b?44:512,96);if(b){g.textAlign='right';g.font='750 58px Anek,"Noto Sans Malayalam",sans-serif';g.fillText(b,984,96)}const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.42,roughness:.6})}
 // a card on the front of the counter
 const sheets={},sheet=p=>sheets[Math.floor((p-1)/10)]??=new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=`./t50/art${Math.floor((p-1)/10)+1}.jpg`});
 async function paint(cv,p){const i=await sheet(p).catch(()=>null),g=cv.getContext('2d'),w=cv.width,h=cv.height,k=(p-1)%10,ink='#2b2350';g.globalCompositeOperation='source-over';g.fillStyle=paperOf(p);g.fillRect(0,0,w,h);if(i){g.globalCompositeOperation='luminosity';g.drawImage(i,k%5*480+40,Math.floor(k/5)*352,400,352,14,62,w-28,h-172);g.globalCompositeOperation='source-over'}g.fillStyle=ink;g.textBaseline='middle';g.textAlign='left';g.font='800 50px Anek,sans-serif';g.fillText(K.two(p),16,36);g.textAlign='right';g.font='800 46px Anek,sans-serif';g.fillText('★'.repeat(tier(p)+1),w-16,36);g.textAlign='center';let z=46;do g.font=`800 ${z}px Anek,"Noto Sans Malayalam",sans-serif`;while(g.measureText(PLACES[p-1].m).width>w-24&&(z-=2)>14);g.fillText(PLACES[p-1].m,w/2,h-72);g.font='700 25px Anek,sans-serif';g.fillText(PLACES[p-1].e.toUpperCase().slice(0,18),w/2,h-28)}
 const built=[];
 // no bush grows through a counter
 function sweep(){const M=new THREE.Matrix4(),O=new THREE.Matrix4().makeScale(0,0,0),e=M.elements;for(const m of scene.children)if(m.isInstancedMesh){let ch=false;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);const x=e[12],z=e[14];for(const s of built)if(Math.abs(x-s.at[0])<3.2&&Math.abs(z-s.at[1])<3.2&&Math.hypot(x-(s.at[0]+s.fx)/2,z-(s.at[1]+s.fz)/2)<2.6){M.copy(O);M.elements[12]=x;M.elements[14]=z;M.elements[13]=-50;m.setMatrixAt(i,M);ch=true;break}}if(ch)m.instanceMatrix.needsUpdate=true}}
 function person(av,x,y,z,r){const q=c.person(c.lookOf(av));q.g.position.set(x,y,z);q.g.rotation.y=r;return q}
 async function build(){const L=[...SHOPS.map(s=>({...s,kind:'card'})),{...FSTALL,kind:'fish'}];for(const s of L){const[x,z,r]=s.at,y=ground(x,z,hgt(x,z)+.5);s.y=y;[s.fx,s.fz]=front(s.at,s.kind==='card'?1.75:1.55);const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=r;scene.add(g);s.g=g;const card=s.kind==='card',sm=card?signT(ml()?'TICKET കട':'TICKETS','50','#6d1420','#ffd766'):signT(ml()?'മീൻ കട':'FISH','FRESH','#0f4d7a','#fff3d0'),sg=new THREE.Mesh(new THREE.PlaneGeometry(2.22,.385),sm);sg.position.set(0,card?2.555:2.50,card?1.02:1.045);g.add(sg);if(card)[0,1,2].forEach(j=>{const e=el('canvas',{width:264,height:352}),t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.56),new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.3,roughness:.7}));m.position.set((j-1)*.68,.695,.715);g.add(m);paint(e,1+(built.length*17+j*7)%50).then(()=>t.needsUpdate=true)});
   const C=Math.abs(Math.cos(r)),N=Math.abs(Math.sin(r)),a=1.2*C+.72*N,b=1.2*N+.72*C;c.addCol({x0:x-a,x1:x+a,z0:z-b,z1:z+b,lo:y-1,hi:y+2.7});const[qx,qz]=front(s.at,card?.02:-.62),sd=card?-.30:0;s.q=person(s.av,qx+Math.cos(r)*sd,y+(card?.39:0),qz-Math.sin(r)*sd,r);built.push(s);c.sky.addLamp(x+Math.sin(r)*.6,y+2.0,z+Math.cos(r)*.6,.22)}sweep();
  for(const k of['card','fish'])model(k).then(m=>{for(const s of built)if(s.kind===k)s.g.add(m.clone(true))}).catch(e=>console.warn('shop',e))}
 // ---- the money on the screen
 const chip=el('button',{type:'button',onclick:()=>earn()},el('i',{textContent:'₹'}),el('b')),town=Town(c,T);T.town=town;c.hud.append(el('div',{id:'t5c1'},chip,town.chip));let shown=S.cash;
 function chips(){town.bar();chip.ariaLabel=`${X().cash} ₹${S.cash}`}
 function float(n){const e=el('div',{className:'t5fl',textContent:(n>0?'+₹':'-₹')+Math.abs(n)});c.hud.append(e);setTimeout(()=>e.remove(),1700)}
 function pay(n){S.cash+=n;float(n);if(n>0)[0,.09,.18,.30].forEach((t,i)=>c.pluck([1568,2093,2637,3136][i],t,.05,.35));T.keep();chips()}
 function sell(){const n=worth();if(!n)return;S.fish=[];hold();pay(n);const s=built.find(s=>s.kind==='fish');s.give=1.6;c.say(X().sold(n),null,4600)}
 // a touch on the money: the way to more of it
 function earn(){if(!T.free()||T.first.on)return;if(S.fish.length){c.goTo(fs().fx,fs().fz,X().fst);return}clean.sheet({x:SPOT[0],z:SPOT[1]})}
 // ---- what to do next: sell what you carry, eat when you are weak, otherwise the crates
 const fs=()=>built.find(s=>s.kind==='fish');
 let raid=null,clean=null,hotel=null;const jobs=()=>[{x:SPOT[0],z:SPOT[1],y:null,l:X().hungry,n:X().here},clean?.way(),S.en>=8?clean?.fort():null].filter(Boolean).sort((a,b)=>d2(a.x,a.z)-d2(b.x,b.z));
 function step(){if(!built.length)return null;{const q=T.guide.at();if(q!==undefined)return q}if(S.fish.length){const s=fs();return{x:s.fx,z:s.fz,y:s.y,l:X().sell,n:X().fst}}const r=raid?.step();if(S.en<22&&!T.first.on&&!r?.now){if(S.cash>=10||S.ho){const q=town.near();return{x:q[0],z:q[1],y:hgt(...q),l:X().eat,n:X().eatN}}return jobs()[0]}if(S.sk>=10&&!r?.now){const q=clean.way();if(d2(q.x,q.z)<90)return q}if(!r?.now&&!S.fish.length&&S.cash>=30&&!K.full(S)&&S.got>=3&&K.owned(S).size<50&&(!r||d2(r.x,r.z)>30)){const s=T.shop.near();if(s)return{x:s.x,z:s.z,y:s.y,l:T.why.X().tk,n:T.shop.X().n}}return r||{x:SPOT[0],z:SPOT[1],y:null,l:X().fish,n:X().here}}
 const cardGeo=new THREE.PlaneGeometry(.34,.453);
 return{X,town,off(){},fishing,built,step,sell,begin,hold,late,chips,pay,paint,cardGeo,build,worth,get raid(){return raid},get clean(){return clean},get hotel(){return hotel},get on(){return fishing.on||town.on||!!boat?.on},get boat(){return boat},
  start(){build();hold();chips();boat=Boat(c,T,{basket,heap,fish:k=>fishing.fish(k),pay});boat.start();raid=Raid(c,T,this);clean=Clean(c,T,this);clean.build();hotel=Hotel(c,T,this);hotel.build();chip.after(clean.chip)},
  find(){if(G.auto||fishing.on||town.on)return null;{const q=boat?.find()||clean?.find()||hotel?.find()||town.find();if(q)return q}if(d2(SPOT[0],SPOT[1])<4.5&&!S.fish.length)return{l:X().fishB,f:begin};for(const s of built)if(d2(s.fx,s.fz)<2.3){if(s.kind==='card')return{l:T.shop.X().buy,f:()=>T.shop.open(s)};return S.fish.length?{l:X().sellB(worth()),f:sell}:null}return null},
  dots:()=>[...(boat?.dots()||[]),...town.dots(),...built.map(s=>[s.fx,s.fz,'#35b6c4']).filter(q=>d2(q[0],q[1])<(G.auto?80:46)),...(clean?.dots()||[]),...(hotel?.dots()||[]),...(raid?.dots()||[])],
  tick(dt){fishing.tick(dt);town.tick(dt);boat?.tick(dt);raid?.tick(dt);clean?.tick(dt);hotel?.tick(dt);this.money(dt);const n=c.sky.st.night;for(const m of mats)m.emissive.setScalar(.05+.32*n);
   for(const s of built)if(s.q&&d2(s.fx,s.fz)<60){c.pose(s.q,0,dt);if(s.give>0){s.give-=dt;const a=s.q.g.rotation.y,p=s.q.g.position;s.q.g.updateMatrixWorld(true);c.body.reach(s.q,'RightArm','RightForeArm','RightHand',w1.set(p.x+Math.sin(a)*.55-Math.cos(a)*.12,p.y+1.15,p.z+Math.cos(a)*.55+Math.sin(a)*.12),w2.set(0,-1,0))}}},
  money(dt){if(shown!==S.cash){const d=S.cash-shown;shown+=Math.sign(d)*Math.max(1,Math.ceil(Math.abs(d)*Math.min(1,dt*5)));if(Math.sign(S.cash-shown)!==Math.sign(d))shown=S.cash}const t=String(shown);if(chip.lastChild.textContent!==t)chip.lastChild.textContent=t;}}}
