// The duel at Ezharakandam, Ponniyam: sword and round shield on the high platform. He shows where he will strike, above or below:
// put the shield there in time, then he is open for a moment. The first to touch five times wins. Nobody is hurt.
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(Boolean));return e};
const TX={ml:{find:'കളരി അങ്കം',n:'ഏഴരക്കണ്ടം',hint:'അവൻ വാൾ ഓങ്ങുന്നത് നോക്കൂ: മുകളിലോ താഴെയോ?',up:'മുകളിൽ തട്ട്',dn:'താഴെ തട്ട്',cut:'വെട്ട്!',ok:'തട്ടി!',hit:'തൊട്ടു!',ouch:'കൊണ്ടു!',shut:'അവൻ തടുത്തു',set:['ഒരുങ്ങിക്കോ!','അങ്കം!'],win:'അങ്കം ജയിച്ചു!',lose:'തോറ്റു. ഒന്നുകൂടി നോക്കൂ!',again:'ഒന്നുകൂടി',home:'ഇറങ്ങാം',cap:'ഇന്നത്തെ അങ്കത്തിന്റെ പൈസ മുഴുവൻ കിട്ടി.',me:'നീ',he:'ചേകവൻ',w:n=>`${n} അങ്കം ജയിച്ചു`},
 en:{find:'Fight a kalari duel',n:'Ezharakandam',hint:'Watch his sword: above or below?',up:'Shield up',dn:'Shield down',cut:'Strike!',ok:'Blocked!',hit:'A touch!',ouch:'He got you!',shut:'He blocked it',set:['Ready!','Fight!'],win:'You won the duel!',lose:'You lost. Try again!',again:'Again',home:'Get down',cap:'You have earned all the duel cash for today.',me:'You',he:'Chekavan',w:n=>`${n} duels won`}};
const CX=716,CZ=514,NEED=5,PAY=50,CAP=5;
// where the body is, seen from the fighter: forward, to his right, up. hip | turn, bend, twist | right hand, way of the blade | left hand, way of the shield | right foot, left foot
const PO={
 stand:[0,0,.95, 0,.02,0, .06,.30,.82, .35,.1,-.92, .10,-.30,.88, .6,-.7,.1, -.08,.12,0, .08,-.12,0],
 guard:[-.04,0,.80, .55,.20,-.10, .02,.40,1.06, .50,.05,.86, .44,-.10,1.14, 1,-.15,.10, -.40,.20,0, .36,-.10,0],
 upW:[-.12,0,.86, .75,.05,-.25, -.20,.34,1.74, -.42,.10,.90, .40,-.22,1.10, 1,-.2,.1, -.44,.22,0, .28,-.10,0],
 upC:[.36,0,.74, .05,.46,.30, .82,.06,1.24, .97,-.05,-.22, .10,-.36,.98, .7,-.7,.1, -.30,.20,0, .74,-.08,0],
 dnW:[-.14,0,.66, .85,.30,-.20, -.30,.50,.56, -.25,.55,-.80, .42,-.14,1.02, 1,-.1,.1, -.50,.24,0, .30,-.12,0],
 dnC:[.34,0,.62, .10,.58,.30, .78,.16,.60, .95,-.28,.02, .06,-.38,.86, .6,-.8,.1, -.34,.22,0, .74,-.08,0],
 upB:[-.06,0,.72, .35,.10,.05, -.05,.46,.92, .30,.45,.84, .40,.02,1.58, .72,0,.70, -.42,.20,0, .34,-.10,0],
 dnB:[-.04,0,.60, .35,.42,.05, -.12,.48,1.02, .25,.35,.90, .46,.04,.62, 1,0,-.15, -.46,.22,0, .38,-.12,0],
 open:[-.20,0,.84, .95,-.02,-.30, -.05,.72,1.02, -.1,.85,.5, .10,-.52,1.24, .3,-.95,.1, -.46,.24,0, .22,-.14,0],
 hurt:[-.38,0,.82, .30,-.22,.10, -.16,.58,.92, .1,.7,-.7, -.06,-.56,1.02, .2,-1,0, -.62,.22,0, -.02,-.14,0],
 joy:[0,0,.94, 0,-.08,0, .10,.24,2.02, .05,.05,1, .24,-.34,1.10, 1,-.2,.2, -.10,.13,0, .12,-.13,0]};
export function Kalari(c,H){const{THREE,scene,G,pl,V,ground,hgt,LOW,ENV}=c,B=c.body,X=()=>TX[c.lang()==='en'?'en':'ml'],S=H.S,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));let on=null,K=null;const yTop=()=>ground(CX,CZ,hgt(CX,CZ)+2);
 // ---- a curved sword with a brass hilt, a round shield of red leather with bosses
 const std=o=>new THREE.MeshStandardMaterial({envMap:ENV,envMapIntensity:1,...o});
 function kit(){if(K)return K;const steel=std({color:0xd7dde0,metalness:.92,roughness:.22,side:THREE.DoubleSide}),brass=std({color:0xc9973c,metalness:.85,roughness:.3}),wood=std({color:0x5a3420,roughness:.6}),red=std({color:0x8c1a16,roughness:.5});
  const sword=()=>{const g=new THREE.Group(),P=[],I=[],n=16;for(let i=0;i<=n;i++){const t=i/n,y=.10+t*.74,x=.055*t*t-.012*t,w=.017*(1-t*.25)*(t>.9?Math.sqrt((1-t)/.1+.02):1);P.push(x-w,y,0, x,y,.0042*(1-t*.6), x+w,y,0, x,y,-.0042*(1-t*.6))}for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;I.push(a,b,a+4,b,b+4,a+4)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();g.add(new THREE.Mesh(q,steel));const h=new THREE.Mesh(new THREE.CylinderGeometry(.0135,.0145,.13,10).translate(0,.01,0),wood),u=new THREE.Mesh(new THREE.SphereGeometry(.042,16,8,0,6.3,0,1.35).rotateX(Math.PI).scale(1.15,.45,.9).translate(0,.095,0),brass),e=new THREE.Mesh(new THREE.SphereGeometry(.021,12,10).translate(0,-.062,0),brass);g.add(h,u,e);return g};
  const shield=()=>{const g=new THREE.Group(),f=new THREE.Mesh(new THREE.SphereGeometry(.42,30,10,0,6.2832,0,.56).translate(0,-.36,0),red),r=new THREE.Mesh(new THREE.TorusGeometry(.222,.010,8,36).rotateX(Math.PI/2).translate(0,-.002,0),brass);f.material.side=THREE.DoubleSide;g.add(f,r);const b=(x,z,s)=>g.add(new THREE.Mesh(new THREE.SphereGeometry(s,12,8).scale(1,.55,1).translate(x,.060-(x*x+z*z)*1.25,z),brass));b(0,0,.034);for(let i=0;i<6;i++)b(Math.sin(i*1.0472)*.12,Math.cos(i*1.0472)*.12,.017);return g};
  const all=o=>{o.traverse(q=>{if(q.isMesh)q.castShadow=true});o.userData.dyn=true;return o};return K={sword:()=>all(sword()),shield:()=>all(shield())}}
 const hipH=P=>{if(P.hk_)return P.hk_;const v=V(0,0,0);P.g.updateMatrixWorld(true);P.b.Hips.getWorldPosition(v);const h=v.y-P.g.position.y;return P.hk_=(h>.4&&h<1.3?h:.95)/.97};
 // ---- a fighter: he goes from one stance to the next, quickly for a cut, softly for the rest
 function man(P,x,yaw){const k=kit(),o={P,x,yaw,q:PO.stand.slice(),to:'stand',sp:6,t:0,sw:k.sword(),sh:k.shield(),lean:0};scene.add(o.sw,o.sh);return o}
 const set=(o,k,sp=9)=>{o.to=k;o.sp=sp;o.t=0},a1=V(0,0,0),a2=V(0,0,0),Q=new THREE.Quaternion(),U=V(0,1,0),M=new THREE.Matrix4();
 function draw(o,dt){if(!o.P.b?.Hips)return;c.pose(o.P,0,dt);const T=PO[o.to],k=1-Math.exp(-dt*o.sp);o.t+=dt;for(let i=0;i<T.length;i++)o.q[i]+=(T[i]-o.q[i])*k;const q=o.q,s=hipH(o.P),f=[Math.sin(o.yaw),Math.cos(o.yaw)],r=[-f[1],f[0]],br=Math.sin(performance.now()/380+o.x)*.010,Y=on.y,at=(i,h=1)=>V(o.x+f[0]*q[i]*s+r[0]*q[i+1]*s,Y+q[i+2]*s*h,CZ+f[1]*q[i]*s+r[1]*q[i+1]*s),di=i=>V(f[0]*q[i]+r[0]*q[i+1],q[i+2],f[1]*q[i]+r[1]*q[i+1]).normalize(),ft=i=>{const p=at(i);p.y=Y+.092*s;return p};
  const R=at(6),L=at(12),d=di(9),n=di(15);R.y+=br;L.y+=br;const y=o.yaw-q[3];
  // the fist lies round the hilt: the fingers across the blade, the palm to the inside
  const fi=a1.set(f[0],0,f[1]).addScaledVector(d,-(f[0]*d.x+f[1]*d.z)).normalize().clone(),pa=V(0,0,0).crossVectors(d,fi).normalize();
  B.act(o.P,{hip:at(0).add(V(0,br*.5,0)),yaw:y,bend:q[4],twist:q[5],look:cl(q[3]-q[5],-1.1,1.1),nod:.04,feet:[{p:ft(21),yaw:o.yaw-.05},{p:ft(18),yaw:o.yaw-.95}],hands:[{p:L.clone().addScaledVector(n,-.07),f:V(0,1,0).addScaledVector(n,-n.y).normalize(),n:n.clone().multiplyScalar(-1),c:1.1,th:.7},{p:R.clone().addScaledVector(fi,-.075),f:fi,n:pa,c:1.25,th:.8}]});
  o.P.g.updateMatrixWorld(true);const h=o.P.b.RightHandMiddle1||o.P.b.RightHand,w=o.P.b.LeftHandMiddle1||o.P.b.LeftHand;h.getWorldPosition(a1);o.sw.position.copy(a1).addScaledVector(fi,.012).addScaledVector(pa,.02);M.makeBasis(V(0,0,0).crossVectors(d,pa),d,pa.clone());o.sw.quaternion.setFromRotationMatrix(M);w.getWorldPosition(a2);o.sh.position.copy(a2).addScaledVector(n,.035);o.sh.quaternion.setFromUnitVectors(U,n)}
 // ---- sparks where steel meets
 let sp=null;function spark(x,y,z,hot){if(!sp){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(26*3),3));sp=new THREE.Points(g,new THREE.PointsMaterial({color:0xffd884,size:.045,transparent:true,depthWrite:false}));sp.frustumCulled=false;sp.userData.dyn=true;sp.v=[];scene.add(sp)}sp.t=.5;sp.visible=true;sp.material.color.set(hot?0xffd884:0xffffff);const a=sp.geometry.attributes.position;for(let i=0;i<26;i++){a.setXYZ(i,x,y,z);sp.v[i]=[(Math.random()-.5)*3.4,Math.random()*2.6-.4,(Math.random()-.5)*3.4]}}
 const clash=()=>{c.pluck?.(2350,0,.10,.22);c.pluck?.(3130,.012,.06,.30);c.thud?.(.25,3800)},drum=()=>{for(const t of[0,140,280,360])setTimeout(()=>c.thud?.(.35,420),t)};
 // ---- the screen
 const ui=el('div',{id:'wkl',hidden:true}),sc=[0,1].map(i=>el('div',{className:'s s'+i},el('b'),el('span'))),big=el('div',{className:'bg_'}),hint=el('div',{className:'hn'}),end=el('div',{className:'nd',hidden:true}),
  ar=i=>`<svg viewBox="0 0 40 40"><path d="${i===2?'M31 5L16 20M12 16l9 9M7 33l8-8M29 5h4v4':i?'M20 6v24M10 21l10 11 10-11':'M20 34V10M10 19L20 8l10 11'}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  bt=[0,1,2].map(i=>el('button',{type:'button',className:'k k'+i,onpointerdown:e=>{e.preventDefault();act(i)}},el('i',{innerHTML:ar(i)}),el('b')));
 ui.append(sc[0],sc[1],big,hint,...bt,el('button',{type:'button',className:'qx',textContent:'✕',ariaLabel:'Close',onclick:()=>stop()}),end);document.body.append(ui);
 const shout=(t,k='')=>{big.className='bg_ '+k;big.textContent=t;big.style.animation='none';big.offsetWidth;big.style.animation=''};
 const marks=()=>{const x=X();sc.forEach((e,i)=>{e.firstChild.textContent=i?x.he:x.me;e.lastChild.innerHTML=Array.from({length:NEED},(_,k)=>`<i class="${k<on.p[i]?'on':''}"></i>`).join('')})};
 addEventListener('keydown',e=>{if(!on||e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k={ArrowUp:0,KeyW:0,ArrowDown:1,KeyS:1,Space:2,Enter:2,ArrowRight:2}[e.code];if(k!=null){e.preventDefault();e.stopImmediatePropagation();act(k)}else if(e.code==='Escape')stop()},true);
 // ---- the fight
 const lv=()=>Math.min(1,(S.kw||0)/12);
 function begin(){if(on)end_();c.nav0?.();const x=X(),P=c.person(c.lookOf(['my6234','my4232','my1331','mo3239'][Math.random()*4|0])),y=yTop();on={y,st:'set',t:0,p:[0,0],me:null,he:null,n:0,cool:0};pl.v=0;G.sit=true;on.me=man(c.hero(),CX-.98,Math.PI/2);on.he=man(P,CX+.98,-Math.PI/2);ui.hidden=false;end.hidden=true;bt.forEach((b,i)=>{b.hidden=false;b.lastChild.textContent=[x.up,x.dn,x.cut][i];b.classList.remove('nx')});hint.textContent=x.hint;hint.hidden=false;marks();shout(x.set[0]);drum();document.body.classList.add('match','duel')}
 const go=(st,t=0)=>{on.st=st;on.t=-t};
 function threat(){const o=on,v=lv(),q=Math.min(.35,o.n*.02);o.n++;o.low=Math.random()<.5;go('wind');o.wt=Math.max(.48,1.15-v*.38-q);set(o.he,o.low?'dnW':'upW',7+v*4);bt[o.low?1:0].classList.add('nx');c.pluck?.(o.low?196:392,0,.09,.25)}
 function point(i){const o=on;o.p[i]++;marks();if(o.p[i]>=NEED){done(i===0);return true}return false}
 function act(i){const o=on;if(!o||o.cool>0||!/^(wind|open|wait)$/.test(o.st))return;const x=X();
  if(i<2){set(o.me,i?'dnB':'upB',22);o.sh=i;o.sT=.62;return}
  if(o.st==='open'){o.cool=.5;set(o.me,Math.random()<.5?'upC':'dnC',20);go('mine');o.good=true;return}
  // a cut out of turn: mostly he is ready for it
  o.cool=.75;const w=o.st==='wind';set(o.me,'upC',20);bt.forEach(b=>b.classList.remove('nx'));o.good=!w&&Math.random()<.22;if(!o.good&&!w)set(o.he,'upB',20);go('mine')}
 function done(w){const o=on,x=X();go('end');o.won=w;set(w?o.me:o.he,'joy',5);set(w?o.he:o.me,'hurt',6);bt.forEach(b=>b.hidden=true);hint.hidden=true;shout(w?x.win:x.lose,w?'big':'');(w?[784,988,1175,1568]:[392,330]).forEach((h,i)=>c.pluck?.(h,i*.1,.1,.6));for(let i=0;i<(w?46:16);i++)setTimeout(()=>c.thud?.(.02+Math.random()*.035,1800+Math.random()*2600),i*28);if(w){S.kw=Math.min(99,(S.kw||0)+1);H.keep()}const r=w?H.paid(PAY,CAP):0;
  end.replaceChildren(el('h2',{textContent:w?x.win:x.lose}),r?el('strong',{textContent:`+₹${r} game cash`}):w?el('p',{textContent:x.cap}):null,S.kw?el('p',{textContent:x.w(S.kw)}):null,el('div',{className:'t5o'},el('button',{type:'button',className:'go',textContent:x.again,onclick:begin}),el('button',{type:'button',textContent:x.home,onclick:()=>stop()})))}
 function end_(){if(!on)return;for(const o of[on.me,on.he])scene.remove(o.sw,o.sh);c.dismiss(on.he.P);on=null;G.sit=false;ui.hidden=true;document.body.classList.remove('match','duel');if(sp)sp.visible=false;c.shotOff()}
 function stop(){if(!on)return;const y=on.y;end_();pl.p.set(CX-1.4,y+.03,CZ+1.2);pl.yaw=Math.PI/2;pl.v=0;c.cv.yaw=-Math.PI/2}
 return{begin,stop,act,get on(){return on},
  find(){if(on||G.auto||G.bus||G.ride)return null;const dx=Math.abs(pl.p.x-CX),dz=pl.p.z-CZ;return dx<4.6&&dz<4.8&&dz>-4.6||dx<3.4&&dz>=4.8&&dz<9?{l:X().find,f:begin}:null},
  tick(dt){if(!on)return;const o=on,x=X();if(G.auto||G.bus||G.mode!=='play'||H.busy()){stop();return}
   o.t+=dt;o.cool=Math.max(0,o.cool-dt);if(o.sT>0&&(o.sT-=dt)<=0&&/^(wind|open|wait)$/.test(o.st))set(o.me,'guard',9);
   if(o.st==='set'){if(o.t>.5&&o.me.to==='stand'){set(o.me,'guard',5);set(o.he,'guard',5)}if(o.t>1.7){shout(x.set[1],'big');c.pluck?.(880,0,.14,.5);go('wait',.5);o.w=.5}}
   else if(o.st==='wait'){if(o.t>o.w)threat()}
   else if(o.st==='wind'){if(o.t>o.wt){set(o.he,o.low?'dnC':'upC',24);go('fall')}}
   else if(o.st==='fall'){if(o.t>.13){const ok=o.sT>0&&o.sh===(o.low?1:0);bt.forEach(b=>b.classList.remove('nx'));if(ok){clash();spark(CX-.35,o.y+(o.low?.62:1.45),CZ,true);shout(x.ok);set(o.he,'open',11);set(o.me,'guard',7);o.sT=0;bt[2].classList.add('nx');go('open');o.ot=1.15-lv()*.35}else{c.thud?.(.5,700);try{navigator.vibrate?.(60)}catch{}set(o.me,'hurt',14);shout(x.ouch,'bad');o.sT=0;if(!point(1))go('rest')}}}
   else if(o.st==='open'){if(o.t>o.ot){bt[2].classList.remove('nx');set(o.he,'guard',8);go('wait');o.w=.35+Math.random()*.5}}
   else if(o.st==='mine'){if(o.t>.15&&!o.dn){o.dn=1;bt[2].classList.remove('nx');if(o.good){c.thud?.(.45,900);c.pluck?.(1568,0,.08,.25);spark(CX+.55,o.y+1.1,CZ,false);set(o.he,'hurt',14);shout(x.hit,'big');o.dn=0;if(!point(0))go('rest')}else{clash();spark(CX+.35,o.y+1.4,CZ,true);shout(x.shut);o.dn=0;go('rest')}}}
   else if(o.st==='rest'){if(o.t>.55&&o.me.to!=='guard')set(o.me,'guard',7);if(o.t>.55&&o.he.to!=='guard')set(o.he,'guard',7);if(o.t>.95){go('wait');o.w=.2+Math.random()*(.8-lv()*.4)}}
   else if(o.st==='end'&&o.t>1.4&&end.hidden)end.hidden=false;
   if(sp?.visible){sp.t-=dt;const a=sp.geometry.attributes.position;for(let i=0;i<26;i++){const v=sp.v[i];v[1]-=7*dt;a.setXYZ(i,a.getX(i)+v[0]*dt,a.getY(i)+v[1]*dt,a.getZ(i)+v[2]*dt)}a.needsUpdate=true;sp.material.opacity=Math.max(0,sp.t/.5);if(sp.t<=0)sp.visible=false}
   // the picture: from the side of the steps, a little lower than the eyes
   const up=innerWidth<innerHeight,sw=Math.sin(o.t*.3)*.12;pl.p.set(o.me.x,o.y+.02,CZ);pl.yaw=Math.PI/2;G.shot={at:[CX+sw,o.y+(up?1.75:1.5),CZ+(up?5.9:4.1)],to:[CX,o.y+(up?.62:.92),CZ],fov:up?55:38,k:5,ap:0}},
  late(dt=.016){if(!on)return;draw(on.me,dt);draw(on.he,dt)}}}
