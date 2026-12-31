// The town after dark, made for phones first: nothing here draws the scene a second time.
// One small picture of the whole town from above holds every lamp and every lit shop front (R lamps, soft; B shop fronts; A height of the ground).
// The ground, the walls and the people take their light from it, and wet roads and the sea look their reflections up in it.
import*as THREE from 'three';
const one=new THREE.DataTexture(new Uint8Array(4),1,1),box=new Float32Array([0,0,1,1]),near=new Float32Array([0,0,90,0]),MN=8,mir=new Float32Array(MN*4);let map=one;one.needsUpdate=true;
// a uniform that every material shares, also the ones that make copies of theirs
const LM={value:one},U={uLM:LM,uLB:{value:box},uLQ:{value:near},uMl:{value:mir}};
const FN=`
uniform sampler2D uLM;uniform vec4 uLB,uLQ,uMl[LMN];
vec2 luv(vec2 p){return(vec2(p.x,-p.y)-uLB.xy)/uLB.zw;}
// Lamps and lit boards seen in a mirror that lies at w. Each is drawn out towards the eye, as on wet asphalt: narrow across, long the other way. uMl: where, and how strong; whole metres in .w are the width of a board
vec3 lmir(vec3 w,vec3 r,float wide){vec2 h=r.xz;float hl=max(length(h),1e-4);h/=hl;float el=max(abs(r.y),.004)/hl;vec2 s=vec2(0.);for(int i=0;i<LMU;i++){vec4 l=uMl[i];if(l.w<=0.)continue;vec3 d=l.xyz-w;float f=dot(d.xz,h);if(f<.4)continue;float bw=floor(l.w),st=l.w-bw,sg=wide*(.20+f*.013)+bw*.36,la=(d.x*h.y-d.z*h.x)/sg,lg=log(el*f/max(d.y,.3));float v=st*exp(-la*la-lg*lg*1.5);if(bw>.5)s.y+=v;else s.x+=v;}return vec3(1.,.62,.30)*s.x/(1.+s.x*1.5)+vec3(1.,.74,.46)*s.y/(1.+s.y*7.);}
`;
export function field({LOW,LITE}){const C=THREE.ShaderChunk,k=Object.keys(C).find(k=>C[k].includes('if(uS[6].w>.01){for(int i=0;i<'));if(!k)throw new Error('night');
 C[k]=C[k].replace('if(uS[6].w>.01){for(int i=0;i<',`#ifdef USE_FOG
	if(uS[6].w>.01){vec3 wq_=vFogW+cameraPosition,wn_=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);vec4 lf_=texture2D(uLM,luv(wq_.xz));float dy_=1.-.45*uS[3].w*step(.6,wn_.y),hg_=wq_.y-(lf_.a*51.-1.),fw_=smoothstep(uLQ.z-14.,uLQ.z,distance(wq_.xz,uLQ.xy)),nu_=.34+.66*max(wn_.y,0.);
	 irradiance+=dy_*uS[6].w*(uS[10].rgb*fw_*lf_.r*2.*nu_*(1.-smoothstep(5.,11.,hg_))+vec3(6.6,4.7,2.7)*lf_.b*(.55+.45*wn_.y*wn_.y)*(1.-smoothstep(2.2,6.,hg_)));
	 float wt_=uS[3].w;
	#ifndef DULL_
	 if(wt_>.01&&wn_.y>.75&&hg_<.45){vec3 vd_=normalize(vFogW),mn_=normalize(mix(vec3(0.,1.,0.),wn_,.42));float cs_=max(dot(mn_,-vd_),0.),sh_=smoothstep(.12,.72,1.-material.roughness);float F_=.03+.97*pow(max(1.-cs_,0.),5.);reflectedLight.directSpecular+=lmir(wq_,reflect(vd_,mn_),mix(1.9,1.,sh_))*uS[6].w*wt_*(.12+.88*sh_)*min(F_+.05,.42)*6.5;}
	#endif
	}
	#endif
	if(uS[6].w>.01){for(int i=0;i<`);
 C.lights_pars_begin+=`\n#ifdef USE_FOG\n#define LMN ${MN}\n#define LMU ${LITE?4:MN}\n${FN}\n#endif\n`;
 for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u&&u.uLp)Object.assign(u,U)}
 // the copies of a material's uniforms keep pointing at the one picture
 one.clone=()=>one}
export const SEA=n=>`\n#define LMN ${MN}\n#define LMU ${n<4?4:MN}\n${FN}`,seaU=U;
const boards=[];
// a painted board that somebody switches on in the evening
export function board(m,T,w){m.emissiveMap=T;m.emissive=new THREE.Color(1,.93,.80);m.emissiveIntensity=0;boards.push(m)}
let bl=-1;
export function Town({scene,W:W0,L:L0_,uS,LOW,LITE,hgt,signs:signs0}){const maps=new Map(),MI=[];let cur=W0;
 const part=(W,L,signs)=>{const made=[];
 // ---- the picture from above
 const S=LOW?1:2,w=W.w*W.gs*S,h=W.h*W.gs*S,R=new Float32Array(w*h),B=new Float32Array(w*h),px=x=>(x-W.gx0)*S-.5,py=z=>(-z-W.gy0)*S-.5;
 const put=(A,x,z,rad,f)=>{const cx=px(x),cy=py(z),r=rad*S;for(let j=Math.max(0,Math.ceil(cy-r));j<=Math.min(h-1,cy+r);j++)for(let i=Math.max(0,Math.ceil(cx-r));i<=Math.min(w-1,cx+r);i++){const d=Math.hypot(i-cx,j-cy)/S;if(d<rad)A[j*w+i]+=f(d)}};
 for(const l of L){const y=l[1]-hgt(l[0],l[2]),y2=y*y,p=l[3];if(y<-20||y>40)continue;put(R,l[0],l[2],26,d=>{const q=d*d+y2,t=Math.min(1,Math.max(0,(q-300)/600));return p/(1+q*.03)*(1-t*t*(3-2*t))*(.15+.85*y/Math.sqrt(q))});}
 for(const[x,z,a,sw,,y]of signs){const nx=Math.sin(a),nz=Math.cos(a),n=Math.max(1,Math.round(sw/3));for(let i=0;i<n;i++){const o=((i+.5)/n-.5)*sw;put(B,x+nx*1.3+nz*o,z+nz*1.3-nx*o,8.5,d=>.42*Math.exp(-d*d/9.5))}}
 const D=new Uint8Array(w*h*4),q=v=>v<0?0:v>1?255:v*255+.5|0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i,a=o*4,hm=W.hm[Math.min(W.h-1,j/S/W.gs|0)*W.w+Math.min(W.w-1,i/S/W.gs|0)]/100;D[a]=q(R[o]/2);D[a+2]=q(B[o]);D[a+3]=q((hm+1)/51)}
 maps.set(W,{data:D,width:w,height:h,box:[W.gx0,W.gy0,W.w*W.gs,W.h*W.gs]});
 // ---- light round a board that is switched on (on a phone this stands in for the bloom of a camera)
 const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uS}},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
 {const n=signs.length,I=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({...add,vertexShader:'#include <common>\nattribute vec2 sz;varying vec2 p,s;varying float f;void main(){s=sz;p=position.xy*(sz+2.6);vec4 w=instanceMatrix*vec4(position.xy*(sz+2.6),0.,1.);vec3 c=instanceMatrix[3].xyz;float d=distance(c,cameraPosition),fc=dot(normalize(cameraPosition-c),instanceMatrix[2].xyz);f=smoothstep(85.,45.,d)*smoothstep(.02,.35,fc);gl_Position=f<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*w;}',fragmentShader:'#include <common>\nvarying vec2 p,s;varying float f;void main(){vec2 q=max(abs(p)-s*.5,0.);float d=length(q)/1.3,a=d<=0.?.10:pow(max(1.-d,0.),2.4)*.34;gl_FragColor=vec4(vec3(1.,.66,.34)*a*f*uS[6].w*'+(LOW?'.62':'.34')+',1.);}'}),n),sz=new Float32Array(n*2);signs.forEach(([x,z,a,sw,sh,y],i)=>{I.setMatrixAt(i,M.compose(V(x+Math.sin(a)*.05,y,z+Math.cos(a)*.05),Q.setFromEuler(E.set(0,a,0)),V(1,1,1)));sz.set([sw,sh],i*2)});I.geometry.setAttribute('sz',new THREE.InstancedBufferAttribute(sz,2));I.frustumCulled=false;I.renderOrder=6;I.name='boards';scene.add(I);made.push(I)}
 // ---- the light under a street lamp hangs in the air; in rain and mist one sees it well
 {const T=L.filter(l=>!l[4]),g=new THREE.ConeGeometry(1,1,LITE?10:18,1,true).translate(0,-.5,0),I=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({...add,side:THREE.DoubleSide,vertexShader:'#include <common>\nvarying float t,e,f;void main(){vec4 w=instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(instanceMatrix)*vec3(normal.x,0.,normal.z)),v=cameraPosition-w.xyz;t=-position.y;float d=length(v);v.y=0.;e=abs(dot(n,normalize(v)));f=smoothstep(75.,35.,d)*smoothstep(1.5,5.,d);gl_Position=f<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*w;}',fragmentShader:'#include <common>\nvarying float t,e,f;void main(){float a=pow(clamp(1.-t,0.,1.),1.7)*e*e*e*f*uS[6].w*(.055+.16*uS[2].w+.05*uS[4].w+.05*uS[3].w);gl_FragColor=vec4(vec3(1.,.66,.34)*a,1.);}'}),T.length);T.forEach((l,i)=>{const y=l[1]-hgt(l[0],l[2]);I.setMatrixAt(i,M.compose(V(l[0],l[1],l[2]),Q.identity(),V(y*.42,y+.2,y*.42)))});I.frustumCulled=false;I.renderOrder=7;I.name='beams';scene.add(I);made.push(I)}
  const mi=[...L.filter(l=>l[1]>-20&&l[1]<40).map(l=>({x:l[0],y:l[1],z:l[2],p:Math.min(.95,l[3]*.9),b:0,n:0})),...signs.map(([x,z,a,sw,sh,y])=>({x:x+Math.sin(a)*.4,y,z:z+Math.cos(a)*.4,p:.11,b:Math.max(1,Math.min(6,Math.round(sw))),nx:Math.sin(a),nz:Math.cos(a),n:0}))];MI.push(...mi);
  return()=>{maps.delete(W);for(const o of made){scene.remove(o);o.geometry.dispose();o.material.dispose()}for(const m of mi){const i=MI.indexOf(m);if(i>=0)MI.splice(i,1)}}};
 const show=W=>{const m=maps.get(W);if(!m)return;cur=W;map=one;one.image=m;one.dispose();one.magFilter=THREE.LinearFilter;one.minFilter=THREE.LinearMipmapLinearFilter;one.generateMipmaps=true;one.anisotropy=LOW?8:16;one.needsUpdate=true;box.set(m.box)};
 const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uS}},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);part(W0,L0_,signs0);show(W0);
 // ---- lamps of the vehicles: white in front, red behind, and the light they throw on the road
 const N=LOW?9:14,P=new Float32Array(N*12),K=new Float32Array(N*12),F=new Float32Array(N*8),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));pg.setAttribute('k',new THREE.BufferAttribute(K,3));pg.setAttribute('q',new THREE.BufferAttribute(F,2));
 const pt=new THREE.Points(pg,new THREE.ShaderMaterial({...add,uniforms:{uS,h:{value:700}},vertexShader:'#include <common>\nattribute vec3 k;attribute vec2 q;uniform float h;varying vec3 c;void main(){vec4 p=viewMatrix*vec4(position,1.);vec3 v=normalize(cameraPosition-position);float fc=dot(v.xz,q),d=-p.z;c=k*smoothstep(.05,.8,fc)*smoothstep(110.,60.,d);p.xyz*=1.-min(.55/max(d,1.),.4);gl_Position=projectionMatrix*p;gl_PointSize=min(h*(k.b>.3?2.6:1.3)/max(d,.6),h*.30);}',fragmentShader:'#include <common>\nvarying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(max(1.-r,0.),2.4)*.62+pow(max(1.-r,0.),9.)*2.4;gl_FragColor=vec4(c*a*uS[6].w,1.);}'}));pt.frustumCulled=false;pt.renderOrder=8;pt.visible=false;pt.name='heads';scene.add(pt);
 const pool=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({...add,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'#include <common>\nvarying vec2 u;void main(){float t=u.y,w=abs(u.x-.5)*2.,s=mix(.34,1.,t);float a=smoothstep(s,s*.25,w)*smoothstep(0.,.12,t)*pow(clamp(1.-t,0.,1.),1.3);gl_FragColor=vec4(vec3(1.,.84,.58)*a*.46*uS[6].w,1.);}'}),N);pool.frustumCulled=false;pool.renderOrder=2;pool.visible=false;pool.name='pools';scene.add(pool);
 const SZ={auto:[1.4,.12,.86,1.3,.5,.55],scooter:[.75,0,.92,.7,0,.6],bike:[.85,0,.90,.9,0,.62],busb:[4.9,.82,.92,4.9,.9,.95],busr:[4.9,.82,.92,4.9,.9,.95],car:[2.12,.62,.66,2.12,.62,.78]},f2=V(),up=V();
 // ---- which lamps and boards the wet road and the sea show just now: the strongest in front of the eye, coming and going gently
 let mt=0,ml=0;const fw=V();
 function mirrors(cam,now){const dt=Math.min(.2,(now-ml)/1000);ml=now;if(now-mt>180){mt=now;cam.getWorldDirection(fw);const c=cam.position,A=[];for(const m of MI){m.t=0;const dx=m.x-c.x,dz=m.z-c.z,d=Math.hypot(dx,dz);if(d>95||d<1)continue;const f=(dx*fw.x+dz*fw.z)/(d*Math.hypot(fw.x,fw.z)||1);if(f<.45)continue;if(m.b&&(dx*m.nx+dz*m.nz)>0)continue;m.s=m.p*(m.b?1.5:1)/(6+d)*Math.min(1,(95-d)/25);A.push(m)}A.sort((a,b)=>b.s-a.s);for(let i=0;i<MN&&i<A.length;i++)A[i].t=A[i].p*Math.min(1,(95-Math.hypot(A[i].x-c.x,A[i].z-c.z))/25)}
  const B=MI.filter(m=>{m.n+=((m.t||0)-m.n)*Math.min(1,dt*3.5);return m.n>.01}).sort((a,b)=>b.n-a.n);for(let i=0;i<MN;i++){const m=B[i];if(m)mir.set([m.x,m.y,m.z,m.b+m.n],i*4);else mir[i*4+3]=0}}
 return{pt,pool,mirrors,part,show,
  // far: how far the nearest lamps, which each surface works out one by one, reach
  tick(cars,vh,p,far,x,z){const on=uS.value[27]>.02;if(Math.abs(uS.value[27]-bl)>.02){bl=uS.value[27];for(const m of boards)m.emissiveIntensity=bl*.62}near[0]=x;near[1]=z;near[2]=far;if(!(pt.visible=pool.visible=on))return;pt.material.uniforms.h.value=vh;let n=0;
   for(const t of cars){if(n>=N)break;const s=SZ[t.k]||SZ.car,fx=Math.sin(t.y),fz=Math.cos(t.y),rx=fz,rz=-fx,y=t.h;for(let i=0;i<4;i++){const b=i>1,sd=i%2?1:-1,o=(n*4+i),l=b?-s[3]:s[0],a=(b?s[4]:s[1])*sd;P.set([t.x+fx*l+rx*a,y+(b?s[5]:s[2]),t.z+fz*l+rz*a],o*3);const one_=s[b?4:1]===0&&sd>0?0:1;K.set(b?[.85*one_,.06*one_,.03*one_]:[1.15*one_,.98*one_,.72*one_],o*3);F.set(b?[-fx,-fz]:[fx,fz],o*2)}
    const l=9,a=s[0]+.15,cx=t.x+fx*(a+l/2),cz=t.z+fz*(a+l/2),y0=hgt(t.x+fx*a,t.z+fz*a),y1=hgt(t.x+fx*(a+l),t.z+fz*(a+l));f2.set(fx*l,y1-y0,fz*l).normalize();up.set(0,1,0).addScaledVector(f2,-f2.y).normalize();const r=V().crossVectors(f2,up);M.makeBasis(r.multiplyScalar(s[1]>.5?6.5:4.6),up,f2.clone().multiplyScalar(-l)).setPosition(cx,Math.max((y0+y1)/2,hgt(cx,cz))+.05,cz);pool.setMatrixAt(n,M);n++}
   pg.setDrawRange(0,n*4);pool.count=n;if(n){for(const k of['position','k','q'])pg.attributes[k].needsUpdate=true;pool.instanceMatrix.needsUpdate=true}}}}
