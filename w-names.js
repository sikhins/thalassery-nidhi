// The streets of the town by their real names (as Google Maps gives them for these places) and what the boards say.
// The game's town is drawn smaller than the real one, so a name stands where its street runs between the same landmarks.
import{SPOTS,outside}from'./w-land.js?v=1798678071';
const R=(ml,en,...P)=>({ml,en,P:P.map(([x,y])=>[x,-y])});
export const ROADS=[
 R('ഗുണ്ടർട്ട് റോഡ്','Gundert Road',[134,188],[112,130],[80,74],[48,42]),
 R('എം.ജി. റോഡ്','M G Road',[48,42],[48,-90]),
 R('കോഴിക്കോട് റോഡ്','Kozhikode Road (NH 66)',[48,-118],[23,-170],[-7,-226],[-31,-278],[-40,-345],[-41,-385],[-38,-425],[-30,-462]),
 R('ഒ.വി. റോഡ്','O V Road',[48,-95],[112,-97],[205,-139]),
 R('ലോഗൻസ് റോഡ്','Logans Road',[49,-110],[111,-186],[125,-212],[146,-268],[166,-312],[176,-343],[151,-386],[150,-452]),
 R('എൻ.സി.സി. റോഡ്','N C C Road',[153,-167],[172,-203]),
 R('ഓൾഡ് ടി.സി. റോഡ്','Old T C Road',[111,-186],[153,-167],[200,-137]),
 R('ഗുഡ്സ് ഷെഡ് റോഡ്','Goods Shed Road',[200,-141],[252,-146]),
 R('എ.വി.കെ. നായർ റോഡ്','A V K Nair Road',[146,-268],[108,-293],[77,-312],[59,-323]),
 R('ജൂബിലി റോഡ്','Jubilee Road',[142,-258],[172,-244]),
 R('മട്ടാമ്പ്രം റോഡ്','Mattampram Road',[111,-186],[76,-216],[26,-261],[-25,-268]),
 R('എം.എം. റോഡ്','M M Road',[-1,-214],[24,-228],[51,-246],[60,-300],[62,-323],[64,-380],[82,-462]),
 R('പാണ്ടികശാല തെരുവ്','Pandikasala Street',[-40,-95],[44,-95]),
 // beyond the old edge of the map: Koduvally in the north, Manjodi and Temple Gate in the south
 R('കണ്ണൂർ റോഡ്','Kannur Road (NH 66)',[134,188],[148,212],[158,244],[160,278],[158,300],[156,332],[154,364],[148,384]),
 R('ഇല്ലിക്കുന്ന് റോഡ്','Illikkunnu Road',[158,244],[118,258],[80,272],[56,292],[50,312],[50,352],[62,374],[100,380],[148,384]),
 R('കോഴിക്കോട് റോഡ്','Kozhikode Road (NH 66)',[-30,-462],[-26,-500],[-18,-540],[-6,-580],[4,-620],[10,-656],[14,-686]),
 R('ടെമ്പിൾ ഗേറ്റ് റോഡ്','Temple Gate Road',[82,-462],[78,-480],[70,-505],[58,-535],[40,-560],[24,-574],[-6,-580]),
 R('മഞ്ഞോടി റോഡ്','Manjodi Road',[150,-452],[158,-486],[176,-516],[200,-540],[226,-566],[244,-600]),
 R('പാലിശ്ശേരി റോഡ്','Palissery Road',[200,-540],[170,-566],[150,-600],[146,-640],[190,-654],[230,-634],[244,-600]),
 R('കൂത്തുപറമ്പ് റോഡ്','Koothuparamba Road',[200,-540],[240,-520],[290,-502])];
const OLD_=ROADS.length;
// the country round the town, in the order of world2.json (from its 20th road on)
const FAR=[['കണ്ണൂർ റോഡ്','Kannur Road (NH 66)'],['ധർമ്മടം ബീച്ച് റോഡ്','Dharmadam Beach Road'],['ബ്രണ്ണൻ കോളേജ് റോഡ്','Brennen College Road'],['അണ്ടലൂർ റോഡ്','Andalur Road'],['മുഴപ്പിലങ്ങാട് ബീച്ച് റോഡ്','Muzhappilangad Beach Road'],['തീരദേശ റോഡ്','Coastal Road'],['ബീച്ച് ലിങ്ക് റോഡ്','Beach Link Road'],['എടക്കാട് ബീച്ച് റോഡ്','Edakkad Beach Road'],['മാഹി റോഡ്','Mahe Road (NH 66)'],['ചൊക്ലി റോഡ്','Chokli Road'],['മാഹി ബീച്ച് റോഡ്','Mahe Beach Road'],['മാഹി സ്റ്റേഷൻ റോഡ്','Mahe Station Road'],['കൂത്തുപറമ്പ് റോഡ്','Koothuparamba Road (SH 30)'],['കുണ്ടൂർമല റോഡ്','Kundoormala Road'],['കതിരൂർ ക്ഷേത്രം റോഡ്','Kathirur Temple Road'],['പൊന്ന്യം റോഡ്','Ponniam Road'],['ബസ് സ്റ്റാൻഡ് റോഡ്','Bus Stand Road'],['തൃക്കൈക്കുന്ന് റോഡ്','Thrikkaikunnu Road'],['പാലാപ്പറമ്പ് റോഡ്','Palaparamba Road'],['സ്റ്റേഡിയം റോഡ്','Stadium Road'],['പാട്യം റോഡ്','Pattiam Road'],['പാനൂർ റോഡ്','Panoor Road'],['കോപ്പാലം റോഡ്','Koppalam Road'],['പെരിങ്ങത്തൂർ റോഡ്','Peringathur Road'],['പെരിങ്ങത്തൂർ - പാനൂർ റോഡ്','Peringathur Panoor Road'],['കണ്ണൂർ റോഡ്','Kannur Road (SH 38)'],['നാദാപുരം റോഡ്','Nadapuram Road (SH 38)']];
export function country(W){if(ROADS.length>OLD_)return;W.roads.slice(19).forEach((L,i)=>ROADS.push(R(...(FAR[i]||['','']),...L)))}
const BODY={dh:'ധർമ്മടം പഞ്ചായത്ത്',mz:'മുഴപ്പിലങ്ങാട് പഞ്ചായത്ത്',mh:'മാഹി നഗരസഭ',kt:'കതിരൂർ പഞ്ചായത്ത്',ko:'കൂത്തുപറമ്പ് നഗരസഭ',kp:'തലശ്ശേരി താലൂക്ക്',pn:'പാനൂർ നഗരസഭ'};
const townAt=(x,z)=>{let b=null,m=1e9;for(const q of SPOTS)if(!SKIP.test(q[0])){const d=(q[3]-x)**2+(q[4]-z)**2;if(d<m){m=d;b=q[1]}}return b},SKIP=/^(dbch|isle|bren|anda|moid|mzbc|mchu|mwal|tago|mlig|mstn|eran|kund|surya|trik|kubs|tsqu|pala|kunj|pabs)$/,GEN=/^(മെഡിക്കൽസ്|ടെക്സ്റ്റൈൽസ്|മൊബൈൽസ്|ബുക്സ്|ഹാർഡ്‌വെയർ|സ്റ്റുഡിയോ|ഫുട്‌വെയർ|ജ്വല്ലറി|കൂൾബാർ|ഹോട്ടൽ|ഫർണിച്ചർ|ഇലക്ട്രിക്കൽസ്|ടെയിലേഴ്സ്|സ്റ്റോർസ്|ഫ്രൂട്സ്|ഒപ്റ്റിക്കൽസ്)$/u,PF=['മലബാർ','ന്യൂ','നാട്ടുകാരുടെ','ഗ്രാമീണ','സിറ്റി','ഫാമിലി','പുഴയോരം','നന്മ'];
export function roadAt(x,z,max=1e9){let b=null,m=max;for(const r of ROADS)for(let i=1;i<r.P.length;i++){const[a,c]=r.P[i-1],[e,f]=r.P[i],ux=e-a,uz=f-c,t=Math.max(0,Math.min(1,((x-a)*ux+(z-c)*uz)/(ux*ux+uz*uz))),d=Math.hypot(x-a-ux*t,z-c-uz*t);if(d<m){m=d;b=r}}return b&&{r:b,d:m}}
// places that are not shops keep their board as it is
const NOT=/^(.|തലശ്ശേരി.*|THALASSERY|DOWN TOWN MALL|SEA VIEW PARK|സീ വ്യൂ പാർക്ക്|ഓവർബറീസ് ഫോളി|പഴയ ബസ് സ്റ്റാൻഡ്|പുതിയ ബസ് സ്റ്റാൻഡ്|ലോഗൻസ് റോഡ്|ഇന്ന് മുതൽ|സിനിമ|ഫുഡ് കോർട്ട്|ഫാഷൻ|കൊടുവള്ളി പുഴ|ഗുണ്ടർട്ട് ബംഗ്ലാവ്|ജഗന്നാഥ ക്ഷേത്രം|ടെമ്പിൾ ഗേറ്റ്|മഞ്ഞോടി|സൂപ്പർമാർക്കറ്റ്|ഡൗൺ ടൗൺ മാൾ|സൈദാർ പള്ളി|തിരുവങ്ങാട് ക്ഷേത്രം)$/u,OWN=/^(ബിരിയാണി മുക്ക്|ടൗൺ ലോഡ്ജ്|കയർ|പാണ്ടികശാല)/u,
 PRE=['മലബാർ','തലശ്ശേരി','കടലോരം','നാരങ്ങാപ്പുറം','പിലാക്കൂൽ','ചാലിൽ','ധർമ്മടം','കോട്ട','തിരുവങ്ങാട്','കൊടുവള്ളി','മഞ്ഞോടി','പാലിശ്ശേരി'];
// a shop: its name with something of the town in it, and below it the street and the town
export function shop(s,x,z){if(outside(x,z)){if(!GEN.test(s))return null;const t=townAt(x,z),q=roadAt(x,z,60),k=Math.abs(Math.round(x*3.1+z*7.7));return[(k%3?PF[k%PF.length]:t)+' '+s,(q?q.r.ml+', ':'')+t]}if(NOT.test(s))return null;const q=roadAt(x,z);return[OWN.test(s)||/ തട്ടുകട$/.test(s)?s:PRE[Math.abs(Math.round(x*3.1+z*7.7))%PRE.length]+' '+s,(q.d<60?q.r.ml+', ':'')+'തലശ്ശേരി']}
// ---- name boards at the ends of the streets and along them
export function Names(c,reg=null,B=null){const{THREE:_T}=c,LIST=reg?ROADS.slice(OLD_).filter(r=>r.P.some(([x,z])=>x>B.x0-9&&x<B.x1+9&&z>B.z0-9&&z<B.z1+9)):ROADS.slice(0,OLD_),{THREE,scene,LOW,pl,au,G,hgt}=c,L=[];let mesh=null;
 let seen=0;
 function spots(){const free=(x,z)=>c.clearSpot(x,z)&&!c.real.wallAt?.(x,z)&&(q=>q.d>4.4||q.r===ROADS[12]&&q.d>3)(roadAt(x,z));LIST.forEach((r,k)=>{const A=[];let l=0;for(let i=1;i<r.P.length;i++){const[a,b]=r.P[i-1],[e,f]=r.P[i],s=Math.hypot(e-a,f-b);A.push([a,b,e,f,l,s]);l+=s}const at=[[13,1],[l-13,-1]];for(let u=95;u<l-60;u+=95)at.push([u,1]);if(l<60)at.length=1;
   for(const[u0,d]of at)look:for(const du of[0,5,-5,10,-9,16,-14])for(const off of k===12&&!reg?[3.3,3.7,4]:[5.6,6.4,7.2,8.2])for(const sd of[1,-1]){const u=Math.max(3,Math.min(l-3,u0+du*d)),q=A.find(q=>u<=q[4]+q[5]+.01)||A[A.length-1],m=(u-q[4])/q[5],ux=(q[2]-q[0])/q[5],uz=(q[3]-q[1])/q[5],x=q[0]+(q[2]-q[0])*m-uz*off*sd,z=q[1]+(q[3]-q[1])*m+ux*off*sd;if(!free(x,z)||!free(x-uz*.8,z+ux*.8)||!free(x+uz*.8,z-ux*.8)||L.some(p=>Math.hypot(p.x-x,p.z-z)<9))continue;L.push({k,x,z,a:Math.atan2(ux*d,uz*d)+Math.PI});break look}})}
 function build(){spots();const W=LOW?384:640,H=W*.36|0,cv=document.createElement('canvas'),n=LIST.length;cv.width=W*2;cv.height=H*Math.ceil(n/2);const g=cv.getContext('2d');LIST.forEach((r,i)=>{const X=(i%2)*W,Y=(i>>1)*H,u=W/640,fit=(s,wt,z,mx)=>{do{g.font=`${wt} ${z}px Anek,"Noto Sans Malayalam",sans-serif`;z-=1}while(g.measureText(s).width>mx)};g.save();g.translate(X,Y);g.fillStyle='#0b6a3c';g.fillRect(0,0,W,H);g.strokeStyle='#f6f3e8';g.lineWidth=7*u;g.strokeRect(9*u,9*u,W-18*u,H-18*u);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';fit(r.ml,800,74*u,W-60*u);g.fillText(r.ml,W/2,72*u);fit(r.en,700,40*u,W-60*u);g.fillText(r.en,W/2,136*u);g.fillStyle='#fece03';g.fillRect(9*u,168*u,W-18*u,H-177*u);g.fillStyle='#14100a';fit(BODY[reg]||'തലശ്ശേരി നഗരസഭ',800,34*u,W);g.fillText(BODY[reg]||'തലശ്ശേരി നഗരസഭ',W/2,199*u);for(let q=0;q<34;q++){g.fillStyle=`rgba(40,26,14,${.03+Math.random()*.08})`;g.fillRect(Math.random()*W,Math.random()*H*.5,1+Math.random()*3,H)}g.restore()});
  const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=c.real.aniso;const P=[],N=[],U=[],I=[],PP=[],PN=[],PI=[],rows=Math.ceil(n/2),bx=(cx,cy,cz,hx,hy,hz,a)=>{const g=new THREE.BoxGeometry(hx*2,hy*2,hz*2).rotateY(a).translate(cx,cy,cz),o=PP.length/3;PP.push(...g.attributes.position.array);PN.push(...g.attributes.normal.array);for(const i of g.index.array)PI.push(i+o)};
  for(const q of L){const y=hgt(q.x,q.z),r=[Math.cos(q.a),-Math.sin(q.a)],f=[Math.sin(q.a),Math.cos(q.a)],w2=.80,h2=.288,cy=y+2.12;for(const s of[-1,1])bx(q.x+r[0]*s*.62,y+1.2,q.z+r[1]*s*.62,.028,1.25,.028,q.a);bx(q.x,cy,q.z,w2+.015,h2+.015,.014,q.a);
   for(const s of[1,-1]){const o=P.length/3,i=q.k%2,j=q.k>>1;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(q.x+r[0]*a*s*w2+f[0]*s*.034,cy+b*h2,q.z+r[1]*a*s*w2+f[1]*s*.034);N.push(f[0]*s,0,f[1]*s);U.push((i+(a+1)/2)/2,1-(j+(1-b)/2)/rows)}I.push(o,o+1,o+2,o,o+2,o+3)}
   for(const s of[-1,1])c.real.newCol(q.x+r[0]*s*.62,q.z+r[1]*s*.62,y,.09,2.4)}
  const geo=(p,n_,i,u)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n_,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(i);return g},o=new THREE.Group(),a=new THREE.Mesh(geo(P,N,I,U),new THREE.MeshStandardMaterial({map,roughness:.5,envMap:c.ENV,envMapIntensity:.7})),b=new THREE.Mesh(geo(PP,PN,PI),new THREE.MeshStandardMaterial({color:0x6c7276,roughness:.45,metalness:.55,envMap:c.ENV,envMapIntensity:.8}));b.castShadow=true;a.receiveShadow=b.receiveShadow=true;o.add(b,a);mesh=o;scene.add(o)}
 return{L,ROADS,tick(dt){if(!mesh&&(seen+=dt)>2.5)build()},off(){if(mesh){scene.remove(mesh);mesh.traverse(m=>m.geometry?.dispose())}}}}
