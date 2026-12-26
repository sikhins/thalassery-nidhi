// The people of Thalassery World: whole bodies from one library (Microsoft Rocketbox, MIT), dressed for Kerala.
// what each person wears: name of the piece in the pack -> cloth
export function Folk({mat,mulc,TONE,THREE,CLOTH,SKIN,HAIR,GOLD}){
 const W=0xffffff,CREAM=0xfff3dc,dk=(c,k=.62)=>new THREE.Color(c).multiplyScalar(k).getHex(),BOOT={roughness:.6};
 const PACK=L=>!L.av?'men':L.age==='k'?(L.x==='m'?'boy':'girl'):L.x==='m'?'men':'women';
 function outfit(L){const u={},T=L.tint??W,t=TONE[L.tone||0],old=L.age==='o',
  cl=(n,map,c=W)=>u[n]=mat(map,'cloth_n.jpg',c,CLOTH),                          // woven cloth of its own
  bd=(n,b,c=W)=>u[n]=mat(`@${b}.jpg`,`@${b}_n.jpg`,c,CLOTH),                      // cloth on a body
  sk=(n,b,c=W)=>u[n]=mat(`@${b}.jpg`,`@${b}_n.jpg`,mulc(c,t),SKIN),
  hd=(n,f)=>u[n]=mat(`@${f}${old?'_g':''}.jpg`,`@${f}_n.jpg`,mulc(W,t),SKIN),
  hr=(n,f)=>u[n]=mat(`@${f}_h${old?'_g':''}.webp`,null,W,HAIR);
  const p=PACK(L);
  if(p==='men'){const f=L.av?'abcdefg'.indexOf(L.h):{a:0,b:1,c:2,d:3,e:4,f:5,g:6}[L.h]||0,d=L.av?L.dress:L.low==='trousers'?4:L.top==='tee'?2:0;hd('h'+f,'m'+f);
   if(d<4){cl('mun',d<2?'mundu.jpg':'lungi.jpg');sk('shin','bare');sk('sand','jubba')}
   if(d===0){bd('shirt','shirt',T);sk('shirt_s','shirt')}else if(d===1){bd('jub','jubba',0xf2e6cc);sk('jub_s','jubba')}else if(d===2){bd('vest','vest',T);sk('vest_s','vest')}else if(d===3){bd('half','half',T);sk('half_s','half')}
   else{bd('form','formal',T);sk('form_s','formal');bd('pant','formal',L.lt||0x5d6470);u.shoe=mat('@formal.jpg','@formal_n.jpg',0x9a8474,BOOT)}return u}
  if(p==='women'){const d=L.dress,f='hij'.indexOf(L.h);
   if(d===3){bd('kur','kurta',T);sk('kur_s','kurta');bd('kpant','kurta',CREAM);sk('t_h','f3');u.t_c=mat('@f3_h.webp',null,W,HAIR);u.kshoe=mat('@kurta.jpg','@kurta_n.jpg',W,BOOT);return u}
   if(d===4){bd('par','pardha',0x8a8a92);sk('par_s','pardha');sk('par_f','pardha');sk('par_h','f4');return u}
   hd('h'+f,'f'+f);hr('c'+f,'f'+f);sk('neck','fn');
   if(d===2){bd('kur2','kurta',T);bd('yoke','top',T);sk('kur_s','kurta');bd('kpant','kurta',CREAM);sk('chest','top');u.kshoe=mat('@kurta.jpg','@kurta_n.jpg',W,BOOT);cl('dup','silk.jpg',CREAM);cl('dupz','silk.jpg',dk(T))}
   else{const s=d===0;bd('top','top',s?T:dk(T));sk('skin','top');sk('feet','top');cl('sk',s?'silk.jpg':'butta.jpg',s?CREAM:T);cl('skz','zari.jpg');cl('pal',s?'silk.jpg':'butta.jpg',s?CREAM:T);cl('palz','zari.jpg')}return u}
  const d=L.dress;
  if(p==='boy'){const f=L.h==='o'?1:0;sk('h'+f,'b'+f);bd('top','boy',T);sk('hand','boy');if(d===0){cl('mun','mundu.jpg');sk('shin','boy2');sk('sand','boy2')}else{bd('jean','boy');u.shoe=mat('@boy.jpg','@boy_n.jpg',W,BOOT)}return u}
  if(d===1){sk('h1','g1');bd('kur','girl2',T);sk('hand2','girl2');bd('kpant','girl2',CREAM);u.sho2=mat('@girl2.jpg','@girl2_n.jpg',W,BOOT);return u}
  sk('h0','g0');bd('top','girl',d===0?dk(T):T);sk('hand','girl');if(d===0){cl('sk','butta.jpg',T);cl('skz','zari.jpg');sk('sho2','girl2')}else{bd('jean','girl');u.shoe=mat('@girl.jpg','@girl_n.jpg',W,BOOT)}return u}
 // how fast each set of people walks and runs in its own recording, metres a second
 const PACE={men:[1.33,4.1],women:[1.40,3.9],boy:[1.05,3.24],girl:[1.15,3.2]};
 return{outfit,PACK,PACE}}
