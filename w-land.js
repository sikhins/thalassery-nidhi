// The country round the town: Dharmadam and Muzhappilangad in the north, Mahe in the south, Kathirur and Koothuparamba,
// Koppalam, Chokli and Panoor inland. Each part (W.regs) has its own ground, walls, trees and lamps, fetched when one comes near.
// Coordinates in the files are x east, y north; in the game z = -y.
export const SPOTS=[
 ['dhar','ധർമ്മടം','Dharmadam',126,540],['dbch','ധർമ്മടം ബീച്ച്','Dharmadam Beach',33,656],['isle','ധർമ്മടം തുരുത്ത്','Dharmadam Island',-80,648],['bren','ബ്രണ്ണൻ കോളേജ്','Brennen College',222,640],['anda','അണ്ടലൂർ കാവ്','Andalur Kavu',240,746],['moid','മൊയ്തു പാലം','Moidu Bridge',112,786],
 ['mzbc','മുഴപ്പിലങ്ങാട് ബീച്ച്','Muzhappilangad Beach',58,942],['edak','എടക്കാട്','Edakkad',82,1300],
 ['nmah','ന്യൂ മാഹി','New Mahe',16,-752],['mahe','മാഹി','Mahe',7,-1060],['mchu','മാഹി പള്ളി','Mahe Basilica',5.5,-1012],['mwal','മാഹി Walkway','Mahe Walkway',-20,-941],['tago','ടാഗോർ പാർക്ക്','Tagore Park',-20,-962],['mlig','മാഹി Lighthouse','Mahe Lighthouse',-24,-985],['mstn','മാഹി Station','Mahe Station',64,-1096],
 ['eran','എരഞ്ഞോളി പാലം','Eranholi Bridge',410,-448],['nala','നാലാം മൈൽ','Fourth Mile',606,-362],['kund','കുണ്ടൂർമല','Kundoor Hill',560,-196],['kath','കതിരൂർ','Kathirur',745,-314],['surya','സൂര്യനാരായണ ക്ഷേത്രം','Surya Temple',747,-406],['anch','അഞ്ചാം മൈൽ','Fifth Mile',845,-290],
 ['trik','തൃക്കൈക്കുന്ന് ക്ഷേത്രം','Thrikkaikunnu Temple',976,-338],['kuth','കൂത്തുപറമ്പ്','Koothuparamba',1112,-250],['kubs','കൂത്തുപറമ്പ് ബസ് സ്റ്റാൻഡ്','Koothuparamba Bus Stand',1180,-228],['tsqu','ടൗൺ സ്ക്വയർ','Town Square',1100,-201],['pala','പാലാപ്പറമ്പ്','Palaparamba',1311,-150],['pook','പൂക്കോട്','Pookode',1166,-470],
 ['patt','പാട്യം','Pattiam',1160.5,-546],['koor','കൂരാറ','Koorara',934.6,-585.5],['kunj','കുഞ്ഞിപ്പള്ളി','Kunhipalli',961,-697],['pano','പാനൂർ','Panoor',968,-761.4],['pabs','പാനൂർ ബസ് സ്റ്റാൻഡ്','Panoor Bus Stand',1021,-893.5],['peri','പെരിങ്ങത്തൂർ','Peringathur',1005,-1120],
 ['kutt','കുട്ടിമാക്കൂൽ','Kuttimakool',420,-656.8],['kopp','കോപ്പാലം','Koppalam',612,-726.8],['cham','ചമ്പാട്','Champad',784,-762.5],['chok','ചൊക്ലി','Chokli',590,-1004],
 ['kunn','കുന്നോത്ത് മുക്ക്','Kunnoth Mukku',953,-656],['moke','മൊകേരി','Mokeri',1030,-665.5],['makk','മാക്കൂൽ പീടിക','Makkool Peedika',1096,-647],['path','പാത്തിപ്പാലം','Pathippalam',1137,-600],['ponn','പൊന്ന്യം','Ponniyam',705,-486],['kodi','കൊടിയേരി','Kodiyeri',404,-925],['pina','പിണറായി','Pinarayi',447,680],['kdch','കുണ്ടുചിറ','Kunduchira',541,300],['erpz','എരഞ്ഞോളി പുഴയോരം','Eranholi River Front',491,-388]].map(([k,ml,en,x,y])=>[k,ml,en,x,-y]);
// ---- how far it really is. The game draws the country together; these are the true places (north, east), so that the way can be told in the kilometres of the map
const TRUE_=[[1.5,58,11.7485,75.4860],[62,128,11.7497,75.4892],[190,205,11.7508,75.4930],[205,540,11.7440,75.5050],[4,600,11.7370,75.4990],[152,-262,11.7630,75.4790],[126,-540,11.7745,75.4660],[112,-786,11.7850,75.4590],[58,-942,11.7960,75.4470],[82,-1300,11.8110,75.4330],[21,755,11.7130,75.5270],[7,1060,11.7015,75.5345],[410,448,11.7670,75.5060],[606,362,11.7745,75.5150],[745,314,11.7830,75.5270],[845,290,11.7920,75.5350],[1112,250,11.8310,75.5640],[1166,470,11.8160,75.5730],[1163,548,11.7990,75.5680],[938,597,11.7750,75.5600],[953,656,11.7720,75.5580],[1024,665,11.7750,75.5730],[1118,622,11.7870,75.5730],[712,486,11.7700,75.5420],[405,926,11.7420,75.5280],[447,-680,11.8110,75.4920],[540,-300,11.7800,75.5050],[980,762,11.7590,75.5790],[1005,1120,11.7300,75.5860],[420,650,11.7480,75.5130],[612,722,11.7556,75.5309],[800,760,11.7630,75.5540],[590,1004,11.7300,75.5580]];
const true_=(x,z)=>{let a=0,b=0,w=0;for(const[u,v,n,e]of TRUE_){const d=(x-u)**2+(z-v)**2+400,k=1/(d*d);a+=n*k;b+=e*k;w+=k}return[a/w,b/w]};
// metres along a road of the game [{x,z}..]; short ways inside one place stay as they are
export function realKm(P,m){if(!P?.length||m<140)return m;let s=0,l=null,q=null;const add=p=>{const t=true_(p.x,p.z);if(l)s+=Math.hypot((t[0]-l[0])*111.2,(t[1]-l[1])*108.9)*1000;l=t;q=p};add(P[0]);for(const p of P)if(Math.hypot(p.x-q.x,p.z-q.z)>45)add(p);add(P[P.length-1]);const r=Math.max(m,s*1.02),k=Math.min(1,(m-140)/220);return m+(r-m)*k}
export const outside=(x,z)=>x>340||z<-400||z>690;
// ---- places on the wire: the store takes x from -400 to 600 and z from -400 to 700, so a far place is sent moved, and the last digits of the height say how
export const pack=o=>{if(!o||!(o.x>560||o.z<-360||o.z>680))return o;const i=o.x>560?1:0,j=o.z<-360?1:o.z>680?2:0;return{...o,x:+(o.x-i*900).toFixed(2),z:+(o.z+[0,1040,-1000][j]).toFixed(2),y:+((+(o.y||0).toFixed(2))+(i+2*j)*1e-4).toFixed(4)}};
export const unpack=o=>{if(!o||typeof o.y!=='number')return o;const h=Math.round(o.y*100)/100,t=Math.round((o.y-h)*1e4);if(t<1||t>5)return o;const i=t%2,j=t>>1;return{...o,x:o.x+i*900,z:o.z-[0,1040,-1000][j],y:h}};
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return T?new T(u.buffer):u};
// the shallow water between the beach of Muzhappilangad and the black rock: here one wades
export const wade=(x,z)=>x>-15.5&&x<16&&z>-989&&z<-947;
export function Land(c){const{THREE,V,scene,W,LOW,LITE}=c,R={},K=Object.keys(W.regs),B={};for(const k of K){const[a,b,d,e]=W.regs[k];B[k]={k,x0:a,x1:d,z0:-e,z1:-b}}
 let A=null,on='',busy=0;const base={h:null,m:null};
 const box=(x,z)=>{if(!outside(x,z))return'';for(const k of K){const b=B[k];if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return k}return null};
 const far=(x,z)=>{if(!A)return 2.6;const u=Math.min(A.w-1.001,Math.max(0,(x-A.x)/A.s)),v=Math.min(A.h-1.001,Math.max(0,(-z-A.y)/A.s)),i=u|0,j=v|0,a=u-i,b=v-j,q=j*A.w+i,d=A.d;return((d[q]*(1-a)+d[q+1]*a)*(1-b)+(d[q+A.w]*(1-a)+d[q+A.w+1]*a)*b)/10-5};
 function hgt(x,z){const o=R[box(x,z)];if(!o?.hm)return far(x,z);const u=Math.min(o.w-1.001,Math.max(0,(x-o.gx0)/2)),v=Math.min(o.h-1.001,Math.max(0,(-z-o.gy0)/2)),i=u|0,j=v|0,a=u-i,b=v-j,q=j*o.w+i,h=o.hm;return((h[q]*(1-a)+h[q+1]*a)*(1-b)+(h[q+o.w]*(1-a)+h[q+o.w+1]*a)*b)/100}
 // may one stand here? Not in the sea, not where nothing has been fetched yet, not over the edge of the country
 const has=(x,z)=>{const k=box(x,z);return k!==null&&(k===''||!!R[k]?.ok)},sea=(x,z,y)=>{const h=hgt(x,z);return h<(wade(x,z)?-.5:.42)&&c.ground(x,z,y)<h+.25};
 const inside=(x,z)=>{if(!has(x,z))return false;for(const[a,b]of[[5,0],[-5,0],[0,5],[0,-5]])if(box(x+a,z+b)===null)return false;return true};
 const dist=(k,x,z)=>{const b=B[k];return Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.z0-z,0,z-b.z1))};
 // ---- everything that is far: one plain mesh a little lower than the real ground, and trees along the edges that nobody can cross
 async function open(){const j=await fetch('./reg/land.json').then(r=>r.json());A={...j,d:b64(j.d)};
  const S=16,nx=Math.floor((A.w-1)*4/S)+1,nz=Math.floor((A.h-1)*4/S)+1,P=[],I=[],low=(x,z)=>{let m=99;for(let a=-12;a<=12;a+=6)for(let b=-12;b<=12;b+=6)m=Math.min(m,far(x+a,z+b));return m};
  for(let j2=0;j2<nz;j2++)for(let i=0;i<nx;i++){const x=A.x+i*S,z=-A.y-j2*S;P.push(x,low(x,z)-.55,z)}
  for(let j2=0;j2<nz-1;j2++)for(let i=0;i<nx-1;i++){const o=j2*nx+i,x=A.x+(i+.5)*S,z=-A.y-(j2+.5)*S;if(!outside(x-S,z)&&!outside(x+S,z+S)&&!outside(x,z-S))continue;if([o,o+1,o+nx,o+nx+1].every(q=>P[q*3+1]<-2))continue;I.push(o,o+1,o+nx,o+1,o+nx+1,o+nx)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,c.plain());m.receiveShadow=true;m.frustumCulled=false;scene.add(m);
  // beyond the last field
  for(const[w,d,x,z]of[[900,3600,1420+446,70],[1500,900,1200,-1420-446],[2000,900,1000,1270+446]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),c.plain());q.position.set(x,1.9,z);scene.add(q)}
  let s=77;const r=()=>(s=s*16807%2147483647)/2147483647,E=[];for(let i=0;i<60000&&E.length<(LOW?620:1100);i++){const x=-60+r()*1470,z=-1410+r()*2670;if(box(x,z)!==null)continue;let e=99;for(const[a,b]of[[14,0],[-14,0],[0,14],[0,-14],[10,10],[-10,-10],[10,-10],[-10,10]])if(box(x+a,z+b)!==null)e=1;if(e>1&&r()>.05)continue;const h=far(x,z);if(h<1.6)continue;E.push([x,h-.7,z,r()*6,1.1+r()*.9])}
  // the old edge of the town in the east, where no part joins it
  for(let i=0;i<(LOW?60:120);i++){const z=-395+r()*440;E.push([328+r()*11,far(330,z)-.6,z,r()*6,1.1+r()*.8])}
  c.trees(E)}
 // ---- one part of the country
 function need(k){if(R[k])return R[k].p;const b=B[k],o=R[k]={k,ok:false,gone:false};const pic=c.pic;busy++;
  return o.p=(async()=>{const D=await fetch(`./reg/${k}.json`).then(r=>{if(!r.ok)throw r.status;return r.json()});if(R[k]!==o)return;Object.assign(o,{gx0:b.x0,gy0:-b.z1,gs:2,w:D.w,h:D.h,D});const hm=b64(D.hm,Int16Array);await pic();
   const tx=(n,srgb,flip)=>new Promise((ok,no)=>{const t=new THREE.TextureLoader().load(`./reg/${k}_${n}`,()=>ok(t),undefined,no);t.flipY=flip;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.anisotropy=c.aniso});
   const[sp,lm]=await Promise.all([tx('s.webp',false,true),tx('l.jpg',true,true)]);if(R[k]!==o)return;o.tex=[sp,lm];o.hm=hm;o.cols=D.col.map(c.col);await pic();
   o.rd=c.roads(o);o.tex.push(o.rd);o.mat=c.groundMat(sp,lm,{value:o.rd},o);o.tiles=c.tiles(o,o.mat);await pic();
   o.gh=c.heights(o);o.tex.push(o.gh);await pic();if(c.turf()){o.mask=c.mask(o,sp.image,o.cols);o.tex.push(o.mask.t)}await pic();
   const n0=c.cells.length;c.plants(D.inst);await pic();c.props(D.props);c.tufts(o,sp.image);c.dress(D.dress);o.cells=c.cells.slice(n0);await pic();
   c.autos(Object.values(D.zones).flatMap(z=>z.auto||[])).then(L=>{if(o.gone)for(const q of L){scene.remove(q[0]);q[0].dispose?.();const i=c.cells.indexOf(q);if(i>=0)c.cells.splice(i,1)}else o.cells.push(...L)});o.lamps=c.lamps({col:D.col,props:D.props});const sg=c.sg(Object.values(D.zones).map(z=>z.s||[]));o.night=c.night()?.part(o,o.lamps.L,sg);
   Object.assign(W.zones,D.zones);for(const q in D.zones)W.zones[q].reg=k;o.ok=true;c.ready?.(k,b);here(...last)})().catch(e=>{console.warn('part',k,e);if(R[k]===o)drop(k)}).finally(()=>busy--)}
 function drop(k){const o=R[k];if(!o)return;delete R[k];o.ok=false;o.gone=true;for(const q in o.D?.zones||{}){c.zoneDrop(q);delete W.zones[q]}for(const q of o.cols||[])c.delCol(q);for(const q of o.cells||[]){scene.remove(q[0]);q[0].dispose?.();const i=c.cells.indexOf(q);if(i>=0)c.cells.splice(i,1)}for(const q of o.tiles||[]){scene.remove(q);q.geometry.dispose()}o.mat?.dispose();for(const t of o.tex||[])t.dispose();o.lamps?.drop();o.night?.();if(on===k)here(...last)}
 // which part one stands in: grass, damp on the walls and the lights from above are looked up there
 let last=[0,0];function here(x,z){last=[x,z];const k=box(x,z)||'',o=R[k],q=k&&o?.ok?k:'';if(q===on&&R[on]||q===''&&on===''||k&&!o?.ok&&on!==''&&R[on])return;on=q;if(q){c.use(o,o.gh,o.mask?.t);c.night()?.show(o)}else{c.use(null);c.night()?.show(W)}}
 let t=0;const hold=[];return{hold,R,B,K,box,far,hgt,has,inside,sea,open,need,drop,dist,here,get on(){return on},get A(){return A},get busy(){return busy},
  ready:(x,z,r=40)=>Promise.all(K.filter(k=>dist(k,x,z)<r).map(need)),
  wait:(x,z)=>K.some(k=>dist(k,x,z)<26&&!R[k]?.ok),
  tick(dt,p){if((t-=dt)>0)return;t=.5;here(p.x,p.z);const L=K.map(k=>[Math.min(dist(k,p.x,p.z),...hold.map(q=>dist(k,q.x,q.z))),k]).sort((a,b)=>a[0]-b[0]);for(const[d,k]of L){if(d<(LITE?110:LOW?150:240)&&!R[k]&&!busy){need(k);break}if(d>(LOW?330:520)&&R[k]?.ok)drop(k)}}}}
