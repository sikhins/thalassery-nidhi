import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
import {Life} from './life.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {TX} from './text.js';
const $=i=>document.getElementById(i), V=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp, sst=THREE.MathUtils.smoothstep;
const touch=matchMedia('(pointer:coarse)').matches, LOW=touch||/lite/.test(location.hash);
let lang='ml', t=TX.ml;

// ---------- renderer, light, sky
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.CustomToneMapping;
// film grade: soft shoulder, teal shadows, warm highlights
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) {
 color=ACESFilmicToneMapping(color); float l=dot(color,vec3(.2126,.7152,.0722));
 color=mix(color,color*color*(3.-2.*color),.42); color=color*.965+.004;              // contrast with lifted film blacks
 float lo=1.-smoothstep(.0,.42,l), hi=smoothstep(.28,.85,l);
 vec3 warm=color*vec3(1.13,1.0,.80), cool=color*vec3(.70,1.02,1.14)+vec3(.0,.007,.011);
 color=mix(color,cool,lo*.62); color=mix(color,warm,hi*.62);                           // teal shadows, amber highlights
 float sk=clamp((color.r-color.b)*2.2,0.,1.); float m=dot(color,vec3(.2126,.7152,.0722));
 color=mix(vec3(m),color,mix(.80,1.10,sk));                                            // calm greens, rich skin and brick
 return clamp(color,0.,1.); }`); R.toneMappingExposure=1.18;
R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap;
let pr=Math.min(devicePixelRatio||1,LOW?1.6:2); R.setPixelRatio(pr);
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(58,1,.1,2600);
const AZ=243*Math.PI/180, EL=17*Math.PI/180;
const SUN=V(Math.sin(AZ)*Math.cos(EL),Math.sin(EL),-Math.cos(AZ)*Math.cos(EL)).normalize();
// the disc sits where the sun is in the sky photo
const DISC=V(Math.sin(AZ)*Math.cos(.043),Math.sin(.043),-Math.cos(AZ)*Math.cos(.043)).normalize();
const SKY=`
uniform vec3 uDisc;
// smooth stand-in for the photo sky: used for haze
vec3 skyCol(vec3 d){ float h=max(d.y,0.); float a=clamp(dot(normalize(d.xz+1e-4),normalize(uDisc.xz))*.5+.5,0.,1.);
 vec3 hor=mix(vec3(.36,.33,.42),vec3(.92,.70,.66),smoothstep(0.,.55,a)); hor=mix(hor,vec3(1.75,1.12,.74),pow(a,9.));
 vec3 up=mix(vec3(.78,.76,1.1),vec3(1.5,1.35,1.8),a*a); vec3 c=mix(hor,up,smoothstep(0.,.35,h)); c=mix(c,vec3(.75,.83,1.32),smoothstep(.35,.95,h)); return c*.55;}`;
const SKYT=`
uniform sampler2D uSky; uniform float uAz;
vec3 skyTex(vec3 d){ float u=.6045+(atan(d.x,-d.z)-uAz)/6.2831853; float e=max(asin(clamp(d.y,-1.,1.)),.006); vec3 c=pow(textureLod(uSky,vec2(fract(u),.5+e/3.14159265),0.).rgb,vec3(2.2)); c=min(c/(1.-min(c,.97)),14.); c/=1.+.42*max(c.r,max(c.g,c.b)); return c*vec3(.92,.76,.68);}`;
const skyT=await new Promise((r,x)=>new THREE.TextureLoader().load('./tex/sky.jpg',r,undefined,x)); skyT.wrapS=THREE.RepeatWrapping; skyT.generateMipmaps=false; skyT.minFilter=THREE.LinearFilter;
const SKU={uSky:{value:skyT},uAz:{value:Math.atan2(DISC.x,-DISC.z)}};
const FOGD=.0026;
// fog that takes the colour of the sky behind it
THREE.ShaderChunk.fog_pars_vertex=`#ifdef USE_FOG
varying float vFogDepth; varying vec3 vFogW;
#endif`;
THREE.ShaderChunk.fog_vertex=`#ifdef USE_FOG
vFogDepth=-mvPosition.z; vec4 fw=vec4(transformed,1.);
#ifdef USE_INSTANCING
fw=instanceMatrix*fw;
#endif
vFogW=(modelMatrix*fw).xyz-cameraPosition;
#endif`;
const SKYF=SKY.replace('uniform vec3 uDisc;',`const vec3 uDisc=vec3(${DISC.toArray().map(v=>v.toFixed(5))});`);
THREE.ShaderChunk.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW; uniform float fogDensity;
${SKYF}
#endif`;
THREE.ShaderChunk.fog_fragment=`#ifdef USE_FOG
float ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*.75-fogDensity*vFogDepth*.10); vec3 fd=normalize(vFogW); fd.y=max(fd.y,.0)*.6; vec3 skc=skyCol(normalize(fd));
#ifdef TONE_MAPPING
skc=toneMapping(skc);
#endif
skc=linearToOutputTexel(vec4(skc,1.)).rgb;
gl_FragColor.rgb=mix(gl_FragColor.rgb,skc,clamp(ff,0.,.9));
#endif`;
scene.fog=new THREE.FogExp2(0xe09a68,FOGD);
const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uDisc:{value:DISC},uT:{value:0},...SKU},vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
fragmentShader:`varying vec3 d;uniform float uT;uniform vec3 uDisc;${SKYT}
void main(){vec3 v=normalize(d);vec3 c=skyTex(v);float s=max(dot(v,uDisc),0.);c+=vec3(14.,8.,3.6)*smoothstep(.99982,.99990,s)*step(0.,v.y);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),skyM); sky.frustumCulled=false; sky.renderOrder=-5; scene.add(sky);
const sun=new THREE.DirectionalLight(new THREE.Color().setRGB(1,.68,.42),5.4); sun.castShadow=true;
{const S=sun.shadow;S.mapSize.set(4096,4096);if(LOW&&R.capabilities.maxTextureSize<8192)S.mapSize.set(2048,2048);const c=S.camera;c.left=-150;c.right=150;c.top=75;c.bottom=-75;c.near=10;c.far=620;S.bias=-.0006;S.normalBias=.06;sun.position.copy(SUN).multiplyScalar(300).add(V(-20,0,10));sun.target.position.set(-20,0,10);scene.add(sun,sun.target);}

// ---------- loading
const LM=new THREE.LoadingManager(), TL=new THREE.TextureLoader(LM), bar=$('ld').firstElementChild;
LM.onProgress=(u,a,b)=>bar.style.width=Math.max(4,a/b*100)+'%';
const aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
const tex=(f,o={})=>{const x=TL.load('./tex/'+f,o.on);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=aniso;x.flipY=o.flip??false;if(o.srgb!==0)x.colorSpace=THREE.SRGBColorSpace;return x};
const unpack=j=>{const s=atob(j.glb),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);return new GLTFLoader().parseAsync(u.buffer,'')};
const peopleP=fetch('./people.json').then(r=>r.json()).then(unpack),propsP=fetch('./props.json').then(r=>r.json()).then(unpack);let PEOPLE,PROP={};
let splatT,idle=()=>{};LM.onLoad=()=>idle();
const world=fetch('./world.json').then(r=>r.json()), glb=fetch('./models.json').then(r=>r.json()).then(j=>{const s=atob(j.glb),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);return new GLTFLoader().parseAsync(u.buffer,'')});
const splat=new Promise(r=>splatT=tex('splat.png',{flip:true,srgb:0,on:r}));
let W, terrainMat, waterM; const N={}; // N: dynamic node templates
const lmS=tex('lm_static.jpg'), lmT=tex('lm_terrain.jpg',{flip:true}); lmS.channel=1; for(const l of[lmS,lmT]){l.wrapS=l.wrapT=THREE.ClampToEdgeWrapping}
const LMI=Math.PI*1.4*2.35; // the baked light is stored divided by 1.4

// ---------- materials
const PM=new THREE.PMREMGenerator(R); const es=new THREE.Scene(); es.add(new THREE.Mesh(sky.geometry,skyM)); 
const ENV=PM.fromScene(es,0,.1,100).texture;
const FLAT={iron:[0x2c2a2c,.55,.6],coat:[0xd9a91e,.6],dome:[0x7d4524,.62,.15],white:[0xe9e2d0,.8],red:[0xa5301f,.6],glass:[0x9db4b8,.15,.1],cloth:[0xd8d0bb,.95],skin:[0x8a5636,.65],hair:[0x17120f,.6],black:[0x1c1a1b,.45],yellow:[0xe9b21f,.4],brass:[0xc4923f,.3,.9],navy:[0x31506f,.95],pepper:[0x2b231f,.9],cardamom:[0x8c9f4a,.9],cinnamon:[0x91532e,.9],turmeric:[0xe0a21d,.9],ginger:[0xc3a274,.9],gold:[0xffc24a,.25,1],khaki:[0x9b8558,.95]};
const TINT={rose:0xffd2de,cream:0xffe0a6,laterite:0xffffff,rust:0x9c7a68,concrete:0xe6ddd0,green:0xc4d4c8,wood:0xe4d2c0};
const BASE={}, REP={jute:3.2,laterite:.56,plaster:.75,ochre:.9,pink:1.2,cream:1.1,blue:1.1,roof:.85,concrete:.8,rust:.8}, NRM={mural1:0,mural2:0,mural3:0,mural4:0,mural5:0,paver:1.4,laterite:1.5,roof:1.5,stone:1.3,rust:0};
// break up tiling with a second, much larger sample of the same photo
function detail(m,k){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec4 sm=texture2D(map,vMapUv);float m1=dot(texture2D(map,vMapUv.yx*.131+.37).rgb,vec3(.333)),m2=dot(texture2D(map,vMapUv*.043+.11).rgb,vec3(.333)),m0=dot(textureLod(map,vMapUv,9.).rgb,vec3(.333));sm.rgb*=mix(1.,clamp(m1/m0,.5,1.35)*clamp(m2/m0,.6,1.3),${k.toFixed(2)});diffuseColor*=sm;`)};m.customProgramCacheKey=()=>'detail'+k}
const mats={}, tc={};
function mat(n,st){const k=n+(st?'_s':'');if(mats[k])return mats[k];let m;
 if(n==='glow')m=new THREE.MeshBasicMaterial({color:new THREE.Color(5,2.6,1)});
 else if(n==='fr'||n==='lf'){const f=n==='fr'?'frond.png':'leaf.png',x=tc[f]??=tex(f);m=new THREE.MeshStandardMaterial({map:x,alphaTest:.42,side:THREE.DoubleSide,roughness:.75,emissiveMap:x,color:0xc2c8a6,emissive:new THREE.Color(.17,.15,.05),envMap:ENV,envMapIntensity:.55});sway(m,n==='fr'?.05:.025)}
 else if(!st&&/^(yellow|black|red)$/.test(n)){m=new THREE.MeshPhysicalMaterial({color:FLAT[n][0],roughness:.45,clearcoat:.9,clearcoatRoughness:.18,envMap:ENV,envMapIntensity:.9})}
 else if(FLAT[n]){const[c,r,me=0]=FLAT[n];m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:me,envMap:ENV,envMapIntensity:st?.35:.8})}
 else{const b=BASE[n]||n;const rp=REP[b]||1,t1=tc[b]??=tex(b+'.jpg'),nk=NRM[b]??1.1,t2=nk?tc[b+'n']??=tex(b+'_n.jpg',{srgb:0}):null;t1.repeat.set(b==='laterite'?.36:rp,rp);t2?.repeat.copy(t1.repeat);m=new THREE.MeshStandardMaterial({map:t1,normalMap:t2,roughness:.88,envMap:ENV,envMapIntensity:st?.22:.7});m.normalScale.set(nk,-nk);detail(m,b==='roof'||b==='laterite'?.62:.45);if(TINT[n])m.color.set(TINT[n])}
 if(st&&m.isMeshStandardMaterial){m.lightMap=lmS;m.lightMapIntensity=LMI}
 return mats[k]=m}
const uT={value:0};
function sway(m,a){m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.4;
 #else
 float ph=0.;
 #endif
 float sw=max(position.y-1.,0.)*${a.toFixed(3)};transformed.x+=sin(uT*1.3+ph+position.z*.6)*sw;transformed.z+=cos(uT*1.05+ph+position.x*.6)*sw;transformed.y+=sin(uT*3.1+position.x*2.+position.z*2.+ph)*sw*.22;`)}}

// ---------- ground and collisions (x east, y up, z south)
const grid=new Map(), gk=(a,b)=>a*1000+b, C=8; let cols=[];
function hgt(x,z){const gx=clamp(x-W.gx0,0,W.w-1.001),gy=clamp(-z-W.gy0,0,W.h-1.001),i=gx|0,j=gy|0,a=gx-i,b=gy-j,q=j*W.w+i,h=W.hm;return((h[q]*(1-a)+h[q+1]*a)*(1-b)+(h[q+W.w]*(1-a)+h[q+W.w+1]*a)*b)/100}
function near(x,z){return grid.get(gk(Math.floor(x/C),Math.floor(z/C)))||[]}
function addCol(c){cols.push(c);for(let a=Math.floor((c.x0-1.2)/C);a<=Math.floor((c.x1+1.2)/C);a++)for(let b=Math.floor((c.z0-1.2)/C);b<=Math.floor((c.z1+1.2)/C);b++){const k=gk(a,b);grid.has(k)||grid.set(k,[]);grid.get(k).push(c)}}
const inside=(c,x,z,r=0)=>c.r?Math.hypot(x-c.cx,z-c.cz)<c.r+r:x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r;
function ground(x,z,f){let g=hgt(x,z);for(const c of near(x,z))if(c.hi<=f+.5&&c.hi>g&&inside(c,x,z,.12))g=c.hi;return g}
function push(p,r,tall=1.65){for(let k=0;k<3;k++)for(const c of near(p.x,p.z)){if(c.off||c.hi<=p.y+.5||c.lo>=p.y+tall||!inside(c,p.x,p.z,r))continue;
 if(c.r){const dx=p.x-c.cx,dz=p.z-c.cz,d=Math.hypot(dx,dz)||.01;p.x=c.cx+dx/d*(c.r+r);p.z=c.cz+dz/d*(c.r+r)}
 else{const e=[p.x-c.x0+r,c.x1+r-p.x,p.z-c.z0+r,c.z1+r-p.z],m=Math.min(...e);if(m===e[0])p.x=c.x0-r;else if(m===e[1])p.x=c.x1+r;else if(m===e[2])p.z=c.z0-r;else p.z=c.z1+r}}}
const okay=(x,z,f)=>x<113&&z<130&&z>-116&&ground(x,z,f)>-.55;

// ---------- world building
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function terrain(){const g=new THREE.PlaneGeometry(1,1,W.w-1,W.h-1),p=g.attributes.position,u=g.attributes.uv;
 for(let j=0,k=0;j<W.h;j++)for(let i=0;i<W.w;i++,k++){const x=W.gx0+i,y=W.gy0+W.h-1-j;p.setXYZ(k,x,W.hm[(W.h-1-j)*W.w+i]/100,-y);u.setXY(k,i/(W.w-1),1-j/(W.h-1))}
 g.computeVertexNormals(); const T=n=>({value:tex(n)});
 terrainMat=new THREE.MeshStandardMaterial({map:splatT,roughness:.96,lightMap:lmT,lightMapIntensity:LMI,envMap:ENV,envMapIntensity:.08});
 terrainMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:T('grass.jpg'),tS:T('sand.jpg'),tD:T('dirt.jpg'),tA:T('asphalt.jpg'),tL:T('laterite.jpg'),tK:T('brick.jpg')});
  s.vertexShader='varying vec3 vW;varying vec3 vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vN=normal;');
  s.fragmentShader='varying vec3 vW;varying vec3 vN;uniform sampler2D tG,tS,tD,tA,tL,tK;\nvec3 tw(sampler2D t,vec2 p,float s){return mix(texture2D(t,p/s).rgb,texture2D(t,p.yx/(s*3.7)+.31).rgb,.42);}\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 k=texture2D(map,vMapUv).bgr;vec2 q=vW.xz;
  float st=1.-smoothstep(.80,.93,vN.y);vec3 g=tw(tG,q,2.6);g*=mix(vec3(.62,.80,.40),vec3(.95,.92,.62),smoothstep(.25,.6,texture2D(tG,q/41.).g));vec3 c=mix(g,mix(vec3(dot(tw(tD,q,2.6),vec3(.45,.45,.1))),tw(tD,q,2.6),.68)*vec3(1.15,1.05,.95),clamp(k.r+st*.8,0.,1.));c=mix(c,tw(tS,q,2.8)*vec3(1.12,1.0,.86),k.g*(1.-st*.6));float pr=step(vW.x,43.5)*step(-48.5,vW.x)*(1.-smoothstep(4.2,4.3,abs(vW.z-95.)));c=mix(c,tw(tA,q,3.6)*1.15,k.b*(1.-pr));vec3 bk=texture2D(tK,q.yx/2.4).rgb;bk*=.72+.5*texture2D(tG,q/17.).g/.35*.5;c=mix(c,bk*1.12,pr);
  float wet=1.-smoothstep(.15,.75,vW.y);c*=mix(1.,.52,wet);diffuseColor.rgb=c;float hB=dot(c,vec3(1.4));`)
  .replace('#include <normal_fragment_maps>',`{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);float fade=1.-smoothstep(12.,45.,length(vViewPosition));vec3 gr=sign(dt)*(dFdx(hB)*r1+dFdy(hB)*r2)*.045*fade;normal=normalize((abs(dt)+1e-7)*normal-gr);}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.35,wet);')};
 const m=new THREE.Mesh(g,terrainMat);m.receiveShadow=true;scene.add(m)}
function water(){const n=W.w*W.h,d=new Uint8Array(n);for(let i=0;i<n;i++)d[i]=clamp((W.hm[i]/100+5)/7*255,0,255);
 const ht=new THREE.DataTexture(d,W.w,W.h,THREE.RedFormat);ht.magFilter=ht.minFilter=THREE.LinearFilter;ht.unpackAlignment=1;ht.needsUpdate=true;
 waterM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT,...SKU,uDisc:{value:DISC},hT:{value:ht},nT:{value:tex('wave_n.jpg',{srgb:0})},b:{value:new THREE.Vector4(W.gx0,W.gy0,W.w,W.h)}},
 vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:`varying vec3 w;uniform float uT;uniform sampler2D hT,nT;uniform vec4 b;${SKY}${SKYT}
 void main(){vec2 u=(vec2(w.x,-w.z)-b.xy)/b.zw;float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);float h=mix(-5.,texture2D(hT,u).r*7.-5.,in_);if(u.x>1.||(in_<.5&&w.x>-60.))h=-1.;
 float dist=length(cameraPosition-w);vec3 a=texture2D(nT,w.xz/9.+uT*vec2(.022,.013)).rgb,c=texture2D(nT,w.zx/23.-uT*vec2(.010,.014)).rgb,e=texture2D(nT,w.xz/71.+uT*vec2(.004,-.003)).rgb;vec3 a2=texture2D(nT,w.xz/3.1-uT*vec2(.03,.041)).rgb;vec3 s=(a+c*1.3+e*1.5+a2*.7)/4.5*2.-1.;
 float fl=1./(1.+dist*.012);vec3 n=normalize(vec3(s.x*(.45+.75*fl),1.,s.y*(.45+.75*fl)));vec3 v=normalize(cameraPosition-w);float dep=max(-h,0.);
 float F=.03+.97*pow(1.-max(dot(n,v),0.),5.);F=min(F,.86);vec3 r=reflect(-v,n);r.y=abs(r.y)*.9+.02;r=normalize(r);vec3 sk=(skyTex(r)*2.+skyTex(normalize(r+vec3(.05,.03,0.)))+skyTex(normalize(r+vec3(-.04,.05,.04))))*.25;
 vec3 body=mix(vec3(.17,.20,.16),vec3(.020,.055,.070),smoothstep(0.,3.2,dep));vec3 col=mix(body,sk,F);
 float sp=pow(max(dot(normalize(r),normalize(uDisc)),0.),220.);col+=vec3(7.,4.2,2.)*sp;
 float wv=sin(dep*5.2-uT*1.05+a.x*3.+w.z*.12)*.5+.5;float fo=smoothstep(.62,1.,wv)*smoothstep(1.5,.15,dep)*smoothstep(.28,.62,a.y*.6+c.x*.55)+smoothstep(.22,.02,dep)*.75;fo*=smoothstep(-.02,.03,-h);
 col=mix(col,vec3(.95,.86,.82),clamp(fo,0.,.92));float al=smoothstep(0.,.9,dep)*.55+.42;al=max(al,fo);al*=smoothstep(.02,-.03,h);
 vec3 fd=normalize(w-cameraPosition);fd.y=0.;float ff=1.-exp(-dist*.00125);col=mix(col,skyCol(normalize(fd)),ff*.8);
 gl_FragColor=vec4(col,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000).rotateX(-Math.PI/2),waterM);m.position.set(-300,.02,0);m.renderOrder=1;scene.add(m)}
function inst(geo,m,list,fn,cast=true){const o=new THREE.InstancedMesh(geo,m,list.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();list.forEach((p,i)=>{const[pos,rot,s]=fn(p);M.compose(pos,q.setFromEuler(e.set(0,rot,0)),V(s,s,s));o.setMatrixAt(i,M)});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o}
function softNormals(g,c){const p=g.attributes.position,n=g.attributes.normal,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).sub(c);v.y=Math.abs(v.y)*.6+.5;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}}
const partOf=(n)=>{const a=[];N[n].traverse(o=>o.isMesh&&a.push(o));return a};
function plants(){const f=p=>[V(p[0],p[2],-p[1]),p[3],p[4]];
 for(let v=0;v<3;v++){const L=W.inst.palm.filter(p=>p[5]===v);for(const o of[...partOf(`palm${v}_trunk`),...partOf(`palm${v}_leaf`)]){if(o.material.name==='fr')softNormals(o.geometry,V([1.2,.5,2.4][v],[8.5,10.5,7.2][v]-2,0));inst(o.geometry,mat(o.material.name),L,f)}}
 for(const o of[...partOf('tree_trunk'),...partOf('tree_leaf')]){if(o.material.name==='lf')softNormals(o.geometry,V(0,4.6,0));inst(o.geometry,mat(o.material.name),W.inst.tree,f)}
 for(const o of partOf('bush_leaf')){softNormals(o.geometry,V(0,-.2,0));inst(o.geometry,mat('lf'),W.inst.bush,f,!LOW)}
 // grass tufts where the ground is grass
 const im=terrainMat.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data,r=rng(77),L=[];
 for(let i=0;i<120000&&L.length<(LOW?12000:24000);i++){const px=-56+r()*150,pz=-92+r()*218,h=hgt(px,pz);if(h<1.3)continue;const a=((px-W.gx0)/(W.w-1)*im.width|0),b=((pz+W.gy0+W.h-1)/(W.h-1)*im.height|0),k=(b*im.width+a)*4;if(d[k]+d[k+1]+d[k+2]>95+r()*70)continue;if(near(px,pz).some(c=>c.hi>h&&inside(c,px,pz,.15)))continue;L.push([px,h-.04,pz,r()*6.3,.2+r()*r()*.42])}
 const g=new THREE.BufferGeometry(),P=[],U=[],Nn=[];for(const a of[0,1.05,2.1]){const c=Math.cos(a)*.55,s=Math.sin(a)*.55;for(const[k,y]of[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){P.push(c*k,y,s*k);U.push((k+1)/2,1-y);Nn.push(0,1,0)}}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
 const tt=tufT;const m=new THREE.MeshStandardMaterial({map:tt,alphaTest:.35,side:THREE.DoubleSide,roughness:1,emissiveMap:tt,color:0xffffff,emissive:new THREE.Color(.42,.44,.26),envMap:ENV,envMapIntensity:.4});
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.6+instanceMatrix[3].z*.5;transformed.x+=sin(uT*1.7+ph)*.16*position.y;transformed.z+=cos(uT*1.3+ph)*.1*position.y;');s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;')};
 inst(g,m,L,p=>[V(p[0],p[1],p[2]),p[3],p[4]],false)}
const tufT=tex('tuft.png');
function gunHoles(){const L=[];for(const r of[0,1,2,3])for(const c of[-13.5,13.5]){for(let k=0;k<4;k++){if(r===0)continue;const a=r*Math.PI/2,x=c+(k-1.5)*1.15,y=9.4,z=27.5+2.3*(13-y)/12.6-.02;L.push([x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a),a,1])}}
 const b=new THREE.BoxGeometry(.52,.52,.5).translate(0,0,-.2);const o=inst(b,new THREE.MeshStandardMaterial({color:0x0b0806,roughness:1}),L,p=>[V(p[0],p[1],p[2]),p[3],1],false);o.receiveShadow=false}
// Dharmadam island + far hills
const ISL=V(-330,0,-350);
function far(){const r=rng(12),G=new THREE.SphereGeometry(1,28,10,0,Math.PI*2,0,Math.PI/2),p=G.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.1*Math.sin(a*3)+.06*Math.sin(a*7);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}G.computeVertexNormals();
 const m=new THREE.Mesh(G,mat('laterite'));m.position.copy(ISL).setY(-1);m.scale.set(46,7,34);scene.add(m);
 const L=[],T=[[],[],[]];for(let i=0;i<64;i++){const a=r()*6.28,q=Math.sqrt(r())*.86,x=Math.cos(a)*q,z=Math.sin(a)*q;const o=[ISL.x+x*42,7*Math.sqrt(1-q*q)-1.6,ISL.z+z*31,r()*6,1+r()*.6];i%3?L.push(o):T[i%9/3|0].push(o)}
 const f=o=>[V(o[0],o[1],o[2]),o[3],o[4]];for(const o of partOf('tree_leaf'))inst(o.geometry,mat('lf'),L,f,false);for(let v=0;v<3;v++)for(const o of[...partOf(`palm${v}_trunk`),...partOf(`palm${v}_leaf`)])T[v].length&&inst(o.geometry,mat(o.material.name),T[v],f,false);
 const hm=new THREE.MeshStandardMaterial({color:0x39442c,roughness:1,envMap:ENV,envMapIntensity:.5});for(let i=0;i<16;i++){const a=-1.75+i*.235,d=330+r()*160,h=new THREE.Mesh(G,hm);h.position.set(Math.cos(a)*d+40,-4,Math.sin(a)*d);h.scale.set(110+r()*60,26+r()*34,110+r()*50);scene.add(h)}
 // treeline that hides the map edge
 const E=[];for(let i=0;i<150;i++){const s=r();let x,z;if(s<.42){x=116+r()*26;z=-150+r()*300}else if(s<.7){x=-30+r()*150;z=-119-r()*24}else{x=-40+r()*160;z=132+r()*20}E.push([x,(x>129||z>149||z<-129)?hgt(clamp(x,-100,128),clamp(z,-128,148))-1:hgt(x,z)-.6,z,r()*6,1.1+r()*.9])}for(const o of partOf('tree_leaf'))inst(o.geometry,mat('lf'),E,f,false);
 const pad=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),hm);pad.position.set(127+450,2,0);scene.add(pad);for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(700,500).rotateX(-Math.PI/2),hm);q.position.set(-38+350,1.6,s<0?-129-250:149+250);scene.add(q)}
 // two boats on the horizon
 }
function signs(){for(let[s,x,y,z,rot,w,h]of W.signs){const aw=/^(ചായക്കട|ബേക്കറി|പലചരക്ക്)$/.test(s);if(aw){const a=rot*Math.PI/180;x+=Math.sin(a)*1.98;y-=Math.cos(a)*1.98;z-=1.22;w*=.9;h*=.8}const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w);const g=c.getContext('2d'),P=['#8f2f20','#1f5a5c','#e2b04a','#24476b','#f0dfba'],i=(s.length*7+x*3|0)%5&7,k=Math.abs(i)%5;g.fillStyle=P[k];g.fillRect(0,0,c.width,c.height);g.strokeStyle=k===2||k===4?'#5c2415':'#f3dda6';g.lineWidth=7;g.strokeRect(12,12,c.width-24,c.height-24);g.fillStyle=g.strokeStyle;g.textAlign='center';g.textBaseline='middle';let f=c.height*.6;do{g.font=`800 ${f}px "Baloo Chettan 2",Manjari,"Noto Sans Malayalam",sans-serif`;f-=3}while(g.measureText(s).width>c.width*.86);g.fillText(s,c.width/2,c.height*.55);
  g.globalAlpha=.12;g.fillStyle='#000';const r=rng(9+Math.abs(x|0));for(let q=0;q<70;q++)g.fillRect(r()*768,0,1+r()*5,r()*c.height);
  const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=aniso;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:T,roughness:.8,envMap:ENV,envMapIntensity:.75}));const a=rot*Math.PI/180;m.position.set(x+Math.sin(a)*.0,y,-z*0-0);m.position.set(x,z,-y);m.rotation.y=a;m.receiveShadow=true;scene.add(m)}}
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.25,'#ffffff66');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
function glow(p,s,c,o=.5){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));m.position.copy(p);m.scale.setScalar(s);scene.add(m);return m}

// ---------- characters
// ---------- scanned props
const PMAT={p_pot1:{metalness:.75,roughness:.38},p_pot2:{metalness:.75,roughness:.34},p_vintage_oil_lamp:{metalness:.35,roughness:.35},p_street_lamp_01:{metalness:.5,roughness:.5},p_chair:{roughness:.42},p_tea:{roughness:.22},p_cannon:{metalness:.25,roughness:.62},p_chest:{metalness:.15,roughness:.6},p_barrel:{roughness:.68},p_fernA:{side:THREE.DoubleSide,roughness:.6},p_dutch_ship_medium_sails:{side:THREE.DoubleSide}};
const pm={};function pmat(n){if(pm[n])return pm[n];if(/bulb/.test(n))return pm[n]=mat('glow');if(/glass/.test(n))return pm[n]=new THREE.MeshStandardMaterial({color:0xfff2dc,transparent:true,opacity:.28,roughness:.08,envMap:ENV,envMapIntensity:1.4,depthWrite:false});
 const m=new THREE.MeshStandardMaterial({map:tex(n+'.jpg'),normalMap:tex(n+'_n.jpg',{srgb:0}),roughness:.8,envMap:ENV,envMapIntensity:.75,...PMAT[n]});m.normalScale.set(1,-1);if(n==='p_doorL')m.color.set(0xd8c4b0);return pm[n]=m}
const SHADE=new Set(['oil','basket','pot2','crate2','table']); // things that also stand indoors stay lit by the lamps there
function placeProps(D){for(const o of D.scene.children){if(!o.name.startsWith('prop_'))continue;const a=[];o.traverse(m=>m.isMesh&&a.push(m));PROP[o.name.slice(5)]=a}
 for(const n in W.props)for(const m of PROP[n]){const i=inst(m.geometry,pmat(m.material.name),W.props[n],p=>[V(p[0],p[2],-p[1]),p[3]*Math.PI/180,p[4]],n!=='fernA');i.name=n}
 // ferns among the bushes, and a trading ship riding at anchor
 const L=W.inst.bush.filter((p,i)=>i%2).concat(W.inst.tree.slice(0,28).map((p,i)=>[p[0]+1.1*Math.cos(i),p[1]+1.1*Math.sin(i),p[2]+.05,p[3],1]));for(const[n,k]of[['fernA',0],['fernB',1]])for(const m of PROP[n])inst(m.geometry,pmat(m.material.name),L.filter((p,i)=>i%2===k),p=>[V(p[0],hgt(p[0],-p[1])-.04,-p[1]),p[3],1.25+p[4]*.5]);
 ship=new THREE.Group();for(const m of PROP.ship)ship.add(new THREE.Mesh(m.geometry,pmat(m.material.name)));ship.position.set(-262,-.3,34);ship.rotation.y=2.5;ship.scale.setScalar(1.75);scene.add(ship)}
let ship;const propGroup=n=>{const g=new THREE.Group();for(const m of PROP[n]){const o=new THREE.Mesh(m.geometry,pmat(m.material.name));o.castShadow=o.receiveShadow=true;g.add(o)}return g};
function clone(n){const o=N[n].clone(true);o.position.set(0,0,0);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o}
// ---------- people: motion-captured, dressed for Thalassery
const SK={a:0xc4aa98,b:0x9a7a62,c:0x5f4436};
const LOOK={hero:{h:'a',top:'shirt',tint:0x9fb6c4,low:'mundu'},guard:{h:'b',top:'shirt',tint:0x8d7c58,low:'trousers',lt:0x73613f},fisher:{h:'c',top:'tee',tint:0x6d7f8a,low:'lungi'}};
const hm={};function hmat(n,tint=0xffffff,o={}){const k=n+tint;if(hm[k])return hm[k];const nr=n==='mundu'||n==='lungi'?'cloth_n':n+'_n',m=new THREE.MeshPhysicalMaterial({map:tex('h_'+n+'.jpg'),normalMap:tex('h_'+nr+'.jpg',{srgb:0}),color:tint,roughness:.82,envMap:ENV,envMapIntensity:.85,...o});{const v=nr==='cloth_n'?.45:1.25;m.normalScale.set(v,-v)}return hm[k]=m}
const CLOTH={sheen:.35,sheenRoughness:.7,sheenColor:new THREE.Color(.5,.5,.48),side:THREE.DoubleSide},SKIN={roughness:.52,sheen:.15,sheenRoughness:.45,sheenColor:new THREE.Color(.4,.2,.14)};
function person(look){const L=typeof look==='string'?LOOK[look]:look,g=new THREE.Group(),m=cloneSkinned(PEOPLE.scene),P={g,m,b:{}};g.add(m);scene.add(g);
 const use={['head_'+L.h]:hmat('head_'+L.h,L.h==='a'?0xcdb9aa:0xffffff,SKIN),[L.top]:hmat(L.top,L.tint,CLOTH),shoes:hmat('shoes',0x8a6f5c,{roughness:.6})};
 use[L.low==='trousers'?'trousers':'mundu']=hmat(L.low,L.lt||0xffffff,CLOTH);use[L.top==='tee'?'skin_tee':'skin_shirt']=hmat(L.top==='tee'?'skin_tee':'skin_shirt',SK[L.h],SKIN);
 const kill=[];m.traverse(o=>{if(o.isBone)P.b[o.name.replace('mixamorig','')]=o;if(o.isMesh){const u=use[o.material.name];if(!u)kill.push(o);else{o.material=u;o.castShadow=o.receiveShadow=true;o.frustumCulled=false}}});kill.forEach(o=>o.removeFromParent());
 P.mx=new THREE.AnimationMixer(m);P.a={};for(const c of PEOPLE.animations){const a=P.a[c.name]=P.mx.clipAction(c);a.play();a.setEffectiveWeight(c.name==='Idle'?1:0)}P.a.Idle.time=Math.random()*8;P.w={Idle:1,Walk:0,Run:0,Talk:0,Wave:0};P.bend=0;return P}
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),ax=V();
function turn(P,n,axis,a){const b=P.b[n];if(!b)return;ax.copy(axis).applyQuaternion(P.g.quaternion);q1.setFromAxisAngle(ax,a);b.parent.getWorldQuaternion(q2);b.quaternion.premultiply(q2.clone().invert().multiply(q1).multiply(q2));b.updateMatrixWorld(true)}
const AX=V(1,0,0);
function pose(P,sp,dt,air){const r=sst(sp,2.1,3.6),mv=sst(sp,.12,.7),w=P.w,k=Math.min(1,dt*9),wave=P.wt>0?1:0,talk=P.tk>0&&!wave?1:0;if(P.tk>0)P.tk-=dt;const T={Run:mv*r,Walk:mv*(1-r),Wave:(1-mv)*wave,Talk:(1-mv)*talk};T.Idle=Math.max(0,1-T.Run-T.Walk-T.Wave-T.Talk);
 for(const n in w){w[n]=lerp(w[n],T[n],k);P.a[n].setEffectiveWeight(w[n])}const A=P.a;A.Walk.timeScale=clamp(sp/1.42,.6,1.7);A.Run.timeScale=clamp(sp/4.1,.7,1.5);if(w.Walk>.01&&w.Run>.01)A.Run.time=(A.Walk.time/A.Walk.getClip().duration)*A.Run.getClip().duration;
 P.mx.update(air?dt*.25:dt);if(P.bend>0){P.bend=Math.max(0,P.bend-dt*1.8);P.g.updateMatrixWorld(true);const s=Math.sin(Math.min(1,P.bend)*Math.PI);turn(P,'Spine',AX,s*.75);turn(P,'RightArm',AX,-s*.8);turn(P,'LeftArm',AX,-s*.6)}}
function seat(P,p,y){P.g.position.set(p.x+Math.sin(y)*.12,p.y-.42,p.z+Math.cos(y)*.12);P.g.rotation.y=y;P.g.updateMatrixWorld(true);for(const s of['Left','Right']){turn(P,s+'UpLeg',AX,-1.42);turn(P,s+'Leg',AX,1.3);turn(P,s+'Arm',AX,-.75);turn(P,s+'ForeArm',AX,-.55)}}
let plateT;function autoTrim(){const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle='#1b1a18';x.fillRect(0,0,512,512);x.fillStyle='#e8b52a';x.fillRect(28,352,456,120);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(36,360,440,104);x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';x.font='800 76px "Baloo Chettan 2",Arial,sans-serif';x.fillText('KL 58 T 1708',256,418);
 const g=x.createLinearGradient(0,30,0,250);g.addColorStop(0,'#49535a');g.addColorStop(1,'#1c2226');x.fillStyle=g;x.beginPath();x.roundRect(60,36,392,200,26);x.fill();x.strokeStyle='#0b0b0b';x.lineWidth=12;x.stroke();x.fillStyle='#e9d9a0';x.font='800 58px "Baloo Chettan 2",Manjari,sans-serif';x.fillText('തലശ്ശേരി',256,296);const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=aniso;return T}
function newAuto(ws){const a=new THREE.Group();a.add(clone('auto'));plateT??=autoTrim();const tr=new THREE.Mesh(new THREE.PlaneGeometry(1.06,1.06),new THREE.MeshPhysicalMaterial({map:plateT,roughness:.5,clearcoat:.4,envMap:ENV,envMapIntensity:.8}));tr.position.set(0,1.02,-1.035);tr.rotation.set(0,Math.PI,0);a.add(tr);for(const[x,z]of[[0,.93],[-.56,-.6],[.56,-.6]]){const w=clone('wheel');w.position.set(x,.24,z);a.add(w);ws.push(w)}scene.add(a);return a}

// ---------- other players: everyone with the page open, through the page's live room
const net={room:null,others:new Map(),wave:0,last:'',t:0},SHIRTS=[0x3f7fb5,0xd9822b,0x5b9a4a,0xb8436a,0x7c5bb0,0xd8b23a,0x2f9a94,0xc7543a];
const clean=s=>String(s??'').replace(/[\p{C}]/gu,c=>c==='\u200d'||c==='\u200c'?c:'').trim().slice(0,14);
function tag(name,col){const c=document.createElement('canvas'),g=c.getContext('2d'),f='700 44px Manjari,"Noto Sans Malayalam",sans-serif';g.font=f;c.width=Math.ceil(g.measureText(name).width)+48;c.height=76;g.font=f;g.fillStyle='#2a1512cc';g.beginPath();g.roundRect(0,0,c.width,76,20);g.fill();g.fillStyle='#'+new THREE.Color(col).lerp(new THREE.Color(0xffffff),.45).getHexString();g.textBaseline='middle';g.fillText(name,24,42);const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(c.width/76*.3,.3,1);s.position.y=2.08;return s}
function addOther(id){let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;const col=SHIRTS[h%SHIRTS.length],P=person({h:'abc'[(h>>4)%3],top:h&256?'shirt':'tee',tint:col,low:h&512?'mundu':'lungi'});const o={P,col,p:V(),to:V(),yaw:0,ty:0,v:0,wave:0,wt:0,name:null,fresh:true,wh:[]};net.others.set(id,o);return o}
function dropOther(id){const o=net.others.get(id);if(!o)return;scene.remove(o.P.g);if(o.au)scene.remove(o.au);net.others.delete(id)}
function onPeers(peers){const seen=new Set();for(const q of peers){if(q.sameTab||q.kind!=='viewer')continue;const g=q.presence?.g;if(!g||typeof g!=='object'||![g.x,g.y,g.z,g.r].every(Number.isFinite))continue;if(seen.size>=16)break;seen.add(q.peer);
  const o=net.others.get(q.peer)??addOther(q.peer),n=clean(g.n)||t.anon;if(o.name!==n){if(o.lab)o.P.g.remove(o.lab);const first=o.name===null;o.name=n;o.lab=tag(n,o.col);o.P.g.add(o.lab);if(first&&G.mode!=='title')say(t.joined(esc(n)),null,2600)}
  o.to.set(clamp(g.x,-160,115),clamp(g.y,-1,20),clamp(g.z,-125,135));o.ty=g.r;o.car=!!g.a;if(Number.isFinite(g.w)&&g.w!==o.wave){if(!o.fresh)o.wt=2.4;o.wave=g.w}life?.heard(o,g,o.fresh);if(o.fresh||o.p.distanceTo(o.to)>14){o.p.copy(o.to);o.yaw=o.ty}o.fresh=false}
 for(const id of[...net.others.keys()])if(!seen.has(id))dropOther(id);$('on').hidden=false;$('on').lastElementChild.textContent=seen.size+1}
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
function netTick(dt){for(const o of net.others.values()){const k=Math.min(1,dt*9),x=o.p.x,z=o.p.z;o.p.lerp(o.to,k);o.v=lerp(o.v,Math.hypot(o.p.x-x,o.p.z-z)/Math.max(dt,.001),Math.min(1,dt*8));let d=o.ty-o.yaw;o.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k;
  pose(o.P,o.car?0:o.v,dt,false);if(o.car){o.au??=newAuto(o.wh);o.au.visible=true;o.au.position.copy(o.p);o.au.rotation.y=o.yaw;for(const w of o.wh)w.rotation.x+=o.v*dt/.24;seat(o.P,o.p,o.yaw)}else{if(o.au)o.au.visible=false;o.P.g.position.copy(o.p);o.P.g.rotation.y=o.yaw}
  o.P.wt=o.wt;if(o.wt>0)o.wt-=dt}
 hero.wt=net.wt;if(net.wt>0)net.wt-=dt;
 net.t+=dt;if(net.room&&G.mode!=='title'&&net.t>.08){net.t=0;const q=G.auto?au.p:pl.p,g={x:+q.x.toFixed(2),y:+q.y.toFixed(2),z:+q.z.toFixed(2),r:+(G.auto?au.yaw:pl.yaw).toFixed(2),a:G.auto?1:0,w:net.wave,n:net.name,...(net.chat?{c:net.chat}:{})},s=JSON.stringify(g);if(s!==net.last){net.last=s;net.room.presence({g}).catch(()=>{})}}}
async function connect(){const c=window.claude;if(!c?.use)return;try{const r=await c.use('room');if(!r)return;net.room=r;$('wv').hidden=false;const off=()=>{net.room=null;$('on').hidden=$('wv').hidden=true;for(const id of[...net.others.keys()])dropOther(id)};r.onPeers(e=>onPeers(e.peers),off)}catch{}}

// ---------- state
let life=null;
const G={hunt:false,step:0,coins:[],time:0,seq:[],dig:0,mode:'title',tea:0,auto:false};
const pl={p:V(1.2,0,60),v:0,vy:0,yaw:Math.PI,air:false}, cv={yaw:0,pitch:.12,d:3.5,y:0};
let hero,guard,fisher,auto,scope,chestA,chestB,scroll,coins=[],halos=[],mark,wheels=[],au={p:V(5.5,0,94.2),yaw:-Math.PI/2,v:0};
const COINS=[[-26,-26,14],[26,26,14],[26,-26,14],[-26,26,14],[-6,17,9],[-20,12,9],[-141,-92,4],[-100,-96,4],[-51,-72,3],[-34.2,-109.5,4],[14,-77.6,3],[48,20,3],[31,-109.6,3],[-53,2,3],[-11,-6,9]];
const QP=[()=>V(9.4,9.4,7.7),()=>V(0,8.3,-18.6),()=>V(-36,2.9,109.3),()=>V(-151.4,3.4,95),()=>V(-51.5,hgt(-51.5,-34),-34),null];
const save=()=>{const s={hunt:G.hunt,step:G.step,coins:G.coins,time:Math.round(G.time),lang,p:[pl.p.x,pl.p.y,pl.p.z]};try{localStorage.setItem('tly-nidhi',JSON.stringify(s))}catch{}return s};
let old=null;try{old=JSON.parse(localStorage.getItem('tly-nidhi'))}catch{}
window.claude?.hot?.snapshot?.(()=>G.mode==='title'?null:save());

// ---------- sound (all synthesised)
let AC,master,sea,muted=false;
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch{return}master=AC.createGain();master.gain.value=muted?0:.8;master.connect(AC.destination);const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6}audio.n=b;
 const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=700;sea=AC.createGain();sea.gain.value=.2;const o=AC.createOscillator(),og=AC.createGain();o.frequency.value=.13;og.gain.value=330;o.connect(og).connect(f.frequency);o.start();s.connect(f).connect(sea).connect(master);s.start();setInterval(music,2600)}
function pluck(f,at,g=.09,l=1.6,ty='triangle'){if(!AC||!(f>0))return;const o=AC.createOscillator(),a=AC.createGain(),T=AC.currentTime+at;o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(0,T);a.gain.linearRampToValueAtTime(g,T+.012);a.gain.exponentialRampToValueAtTime(.0005,T+l);o.connect(a).connect(master);o.start(T);o.stop(T+l+.05)}
const RAGA=[196,220,246.9,293.7,329.6,392,440,493.9]; // Mohanam
function music(){if(!AC||muted||document.hidden||G.mode==='title')return;let i=2+Math.random()*4|0;pluck(98,0,.05,3,'sine');for(let k=0;k<3+Math.random()*3;k++){pluck(RAGA[i],k*.42+Math.random()*.03,.035,1.9);i=clamp(i+(Math.random()*3|0)-1,0,7)}}
const chime=()=>[0,2,4,5,7].forEach((k,i)=>pluck(RAGA[k]*2,i*.09,.08,1.2)), bad=()=>{pluck(140,0,.12,.4,'sawtooth');pluck(120,.14,.12,.5,'sawtooth')};
function thud(v=.12,f=900){if(!AC)return;const s=AC.createBufferSource(),q=AC.createBiquadFilter(),a=AC.createGain(),T=AC.currentTime;s.buffer=audio.n;q.type='lowpass';q.frequency.value=f;a.gain.setValueAtTime(v,T);a.gain.exponentialRampToValueAtTime(.001,T+.11);s.connect(q).connect(a).connect(master);s.start(T,Math.random()*3,.13)}

// ---------- UI
const modal=$('modal'),pg=$('pg');let after=null;
function open(h,fn){pg.innerHTML=h;modal.hidden=false;keys.clear();st.x=st.y=0;after=fn;pg.scrollTop=0;pg.querySelector('button')?.focus({preventScroll:true})}
function shut(){modal.hidden=true;const f=after;after=null;f?.()}
const page=(i,fn)=>{open(`<h2>${t.dt[i]}</h2><p class="h">${t.d[i]}</p><button id="ok">${t.ok}</button>`,fn);$('ok').onclick=shut};
let sayT;function say(s,who,ms=4200){$('say').innerHTML=(who?`<b>${who}: </b>`:'')+s;$('say').hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>$('say').hidden=true,ms)}
function mapPage(){open(`<h2>${t.map}</h2><div class="m"><canvas width="900" height="900"></canvas></div><p style="margin:0 0 14px;font-size:15px">${t.mapn}</p><button id="ok">${t.close}</button>`);$('ok').onclick=shut;
 const c=pg.querySelector('canvas').getContext('2d'),X=x=>(x+165)/250*900,Z=z=>(z+110)/250*900,im=new Image();im.onload=()=>{c.drawImage(im,0,0,900,900);const L=(s,x,z)=>{c.font='800 40px "Baloo Chettan 2",Manjari,sans-serif';c.textAlign='center';c.lineWidth=9;c.strokeStyle='#f0dfba';c.lineJoin='round';c.strokeText(s,X(x),Z(z));c.fillStyle='#7a2c1a';c.fillText(s,X(x),Z(z))};L(t.pl.fort,0,-34);L(t.pl.pier,-104,84);L(t.pl.road,10,122);
  if(G.step>=4){c.strokeStyle='#c4201a';c.lineWidth=11;c.lineCap='round';const x=X(-51.5),z=Z(-34);c.beginPath();c.moveTo(x-18,z-18);c.lineTo(x+18,z+18);c.moveTo(x+18,z-18);c.lineTo(x-18,z+18);c.stroke()}
  for(const o of net.others.values()){c.beginPath();c.arc(X(o.p.x),Z(o.p.z),13,0,7);c.fillStyle='#'+new THREE.Color(o.col).getHexString();c.fill();c.lineWidth=5;c.strokeStyle='#fff6e3';c.stroke()}
  const p=G.auto?au.p:pl.p,y=G.auto?au.yaw:pl.yaw;c.save();c.translate(X(p.x),Z(p.z));c.rotate(Math.PI-y);c.scale(1.7,1.7);c.beginPath();c.moveTo(0,-26);c.lineTo(18,20);c.lineTo(0,10);c.lineTo(-18,20);c.closePath();c.fillStyle='#ffc35c';c.strokeStyle='#2a1512';c.lineWidth=5;c.fill();c.stroke();c.restore()};im.src='./tex/map.jpg'}
function lockPage(){const n=[0,0,0];open(`<h2>${t.lock}</h2><p>${t.lockp}</p><div class="dials">${n.map((_,i)=>`<div><button data-i="${i}" data-d="1" aria-label="+">+</button><b>0</b><button data-i="${i}" data-d="9" aria-label="-">-</button></div>`).join('')}</div><p class="er" aria-live="polite"></p><button id="ok">${t.try}</button> <button id="no">${t.close}</button>`);
 pg.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;n[i]=(n[i]+ +b.dataset.d)%10;pg.querySelectorAll('.dials b')[i].textContent=n[i];thud(.2,2600)});$('no').onclick=shut;
 $('ok').onclick=()=>{if(n.join('')==='364'){chime();shut();G.step=2;chestA.open=1;setTimeout(()=>page(2,save),1500);hud()}else{bad();pg.querySelector('.er').textContent=t.bad}}}
function hud(){life?.chips();goalT();$('tt').innerHTML=t.title;$('tp').textContent=t.tag;$('play').textContent=t.play;$('cont').textContent=t.cont;$('lang').textContent=t.lang;$('nm').placeholder=t.name;$('nl').textContent=t.namel;$('wv').ariaLabel=t.wave;$('keys').textContent=touch?'':t.keys;document.documentElement.lang=lang}
const aimAt=()=>G.hunt?QP[G.step]?.():life?.target();
function goalT(){const q=aimAt(),p=G.auto?au.p:pl.p;const d=q?Math.round(Math.hypot(q.x-p.x,q.z-p.z)):0,h=(life?.goal()??t.goals[G.step])+(q?` <b>${d} ${t.m}</b>`:'');if(goalT.h!==h){goalT.h=h;$('goal').innerHTML=h}}
function start(cont){audio();if(cont&&old){G.hunt=!!old.hunt;G.step=clamp(old.step|0,0,5);G.coins=(old.coins||[]).filter(i=>COINS[i]);G.time=old.time||0;if(old.p?.every(Number.isFinite))pl.p.fromArray(old.p)}else{G.hunt=false;G.step=0;G.coins=[];G.time=0;pl.p.set(1.2,hgt(1.2,60)+.1,60);pl.yaw=Math.PI}
 G.seq=[];G.dig=0;G.auto=false;G.mode='play';G.tea=0;hero.g.visible=true;coins.forEach((c,i)=>c.visible=!G.coins.includes(i));chestA.open=G.step>=2?1:0;chestB.g.visible=G.step>=5;chestB.open=G.step>=5?1:0;chestB.g.position.y=hgt(-51.5,-34)-(G.step>=5?.12:.7);cv.yaw=0;$('title').hidden=true;$('hud').hidden=false;$('hud').style.display='';cine.list=null;cine.loop=false;hud();if(!cont||!old){$('hud').hidden=true;hero.g.position.copy(pl.p);film([...S3(),closeUp()],()=>{$('hud').hidden=false;life.welcome();save()})}else{fit();life.welcome()}}
function win(){const c=chestB.g.position;film([[V(c.x+2.6,c.y+1.7,c.z+1.7),V(c.x+1.5,c.y+1.15,c.z+.9),V(c.x,c.y+.45,c.z),V(c.x,c.y+.4,c.z),30,2.5,.001]],null);G.step=5;chestB.open=1;chime();setTimeout(chime,700);life.gain(1000);save();hud();setTimeout(()=>{const m=Math.floor(G.time/60),s=String(Math.floor(G.time%60)).padStart(2,'0');open(`<h2>${t.wt}</h2><p class="h">${t.w(m+':'+s,G.coins.length,COINS.length)}</p><button id="ok">${t.wb}</button> <button id="no">${t.again}</button>`);$('ok').onclick=shut;$('no').onclick=()=>{shut();G.step=0;G.coins=[];coins.forEach(c=>c.visible=true);chestA.open=chestB.open=0;chestB.g.visible=false;G.dig=0;G.seq=[];hud();save();page(0)}},2600)}

// ---------- telescope
const sc={yaw:0,pitch:0,hold:0};
function look(on){if(on){G.mode='scope';sc.yaw=Math.atan2(DISC.x,DISC.z)-.12;sc.pitch=.06;sc.hold=0;hero.g.visible=false;$('lens').hidden=false;$('stick').style.visibility=$('jump').style.visibility='hidden';say(t.aim,null,6000)}else{G.mode='play';hero.g.visible=true;$('lens').hidden=true;$('stick').style.visibility=$('jump').style.visibility='';fit()}}
// ---------- interactions
let cur=null;
function find(){const hs=G.hunt?G.step:-1;const p=pl.p,d=(x,y,z,r)=>Math.hypot(p.x-x,p.z-z)<r&&Math.abs(p.y-y)<2.6;
 if(G.mode==='scope')return{l:t.a.leave,f:()=>look(false)};
 {const w=life?.find();if(w)return w}
 if(G.auto)return Math.abs(au.v)<2.5?{l:t.a.exit,f:()=>{G.auto=false;const s=V(Math.cos(au.yaw),0,-Math.sin(au.yaw));for(const k of[1.5,-1.5]){const x=au.p.x+s.x*k,z=au.p.z+s.z*k;if(!near(x,z).some(c=>c.hi>au.p.y+.5&&c.lo<au.p.y+1.6&&inside(c,x,z,.35))){pl.p.set(x,au.p.y+.1,z);break}}au.v=0}}:null;
 if(hs===0&&d(9.4,8,7.7,2.3))return{l:t.a.scroll,f:()=>{chime();G.step=1;scroll.visible=false;hud();page(1,save)}};
 if(hs===1&&d(0,8.3,-18.6,2.4))return{l:t.a.chest,f:lockPage};
 if(hs===2)for(const[n,x,y]of W.pt.sacks.slice().sort((a,b)=>Math.abs(p.x-a[1])-Math.abs(p.x-b[1])).slice(0,1))if(Math.hypot(p.x-x,p.z+y)<2.3)return{l:`${t.sp[n]}: ${t.a.sack}`,f:()=>sackTap(n)};
 if(G.step>=3&&d(-151.4,3.4,95,2.1))return{l:t.a.scope,f:()=>look(true)};
 if(hs===4&&Math.hypot(p.x+51.5,p.z+34)<2.2)return{l:G.dig<5?`${t.a.dig} ${G.dig}/5`:t.a.open,f:dig};
 if(d(guard.g.position.x,8,guard.g.position.z,2.4))return{l:t.a.talk,f:()=>{say(t.g[G.step],t.guard,5500);talkTo(guard);pluck(220,0,.06,.3)}};
 if(d(fisher.g.position.x,3,fisher.g.position.z,2.4))return{l:t.a.talk,f:()=>{say(t.f[G.step],t.fisher,5500);talkTo(fisher);pluck(196,0,.06,.3)}};
 return null}
const ORDER=['pepper','cardamom','cinnamon'];
function sackTap(n){thud(.35,500);if(ORDER[G.seq.length]===n){G.seq.push(n);pluck(RAGA[1+G.seq.length*2]*1.5,0,.12,1);if(G.seq.length===3){G.step=3;chime();hud();setTimeout(()=>page(3,save),700)}else say(t.right+' '+G.seq.map(k=>t.sp[k]).join(', '))}else{G.seq=[];bad();say(t.wrong)}}
const dust=[];function puff(p,n,c,v=2.4,g=9){for(let i=0;i<n;i++){const m=new THREE.Mesh(puff.g??=new THREE.TetrahedronGeometry(.07),puff[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.8,emissive:c,emissiveIntensity:c===0xffc24a?.7:.12}));m.position.copy(p);m.userData={v:V((Math.random()-.5)*v,Math.random()*v*1.3+1,(Math.random()-.5)*v),l:.9+Math.random()*.6,g};scene.add(m);dust.push(m)}}
function dig(){const q=QP[4]();if(G.dig<5){G.dig++;thud(.5,1400);puff(q,14,0xcda878);hero.bend=1;chestB.g.visible=G.dig>1;chestB.g.position.y=q.y-.7+G.dig*.116;if(G.dig<5)say(t.digmore,null,1200)}else{puff(V(q.x,q.y+.7,q.z),46,0xffc24a,3.4,5);win()}}

// ---------- input
const keys=new Set(),st={x:0,y:0};let drag=null,sid=null;
addEventListener('keydown',e=>{if(!modal.hidden){if(e.code==='Escape'&&after===null)shut();return}if(G.mode==='title'||e.target.id==='ci')return;if(cine.list){filmEnd();return}keys.add(e.code);if(e.code==='KeyE'&&!e.repeat){e.preventDefault();cur?.f()}if(e.code==='Space'){e.preventDefault();jump()}if(e.code==='KeyM'&&!e.repeat)mapPage()});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
const stick=$('stick'),kn=stick.firstElementChild;
function stk(e){const b=stick.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/50,y=(e.clientY-b.top-b.height/2)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}st.x=x;st.y=y;kn.style.transform=`translate(${x*46}px,${y*46}px)`}
stick.style.pointerEvents='auto';stick.onpointerdown=e=>{e.preventDefault();sid=e.pointerId;stick.setPointerCapture(sid);stk(e)};stick.onpointermove=e=>e.pointerId===sid&&stk(e);stick.onpointerup=stick.onpointercancel=()=>{sid=null;st.x=st.y=0;kn.style.transform=''};
$('c').onpointerdown=e=>{if(cine.list&&!cine.loop){if(cine.t>.4||cine.i)filmEnd();return}if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};$('c').setPointerCapture(e.pointerId)};
$('c').onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.t=performance.now();if(G.mode==='scope'){sc.yaw-=dx*.0022;sc.pitch=clamp(sc.pitch-dy*.0014,-.05,.35)}else{cv.yaw-=dx*.0056;cv.pitch=clamp(cv.pitch+dy*.004,-.32,1.1)}cv.free=performance.now()};
$('c').onpointerup=$('c').onpointercancel=()=>drag=null;
$('c').addEventListener('wheel',e=>{cv.d=clamp(cv.d+e.deltaY*.004,2.4,8)},{passive:true});
const jump=()=>{if(G.mode==='play'&&!G.auto&&!pl.air){pl.vy=4.6;pl.air=true}};
$('jump').onclick=jump;$('act').onclick=()=>cur?.f();$('bm').onclick=mapPage;
$('wv').onclick=()=>{net.wave=(net.wave+1)%1000;net.wt=2.4};
$('nm').value=net.name=(()=>{try{return clean(localStorage.getItem('tly-name'))}catch{return''}})();$('nm').oninput=()=>{net.name=clean($('nm').value);try{localStorage.setItem('tly-name',net.name)}catch{}};
$('snd').onclick=()=>{muted=!muted;$('snd').classList.toggle('off',muted);if(master)master.gain.value=muted?0:.8};
$('lang').onclick=()=>{lang=lang==='ml'?'en':'ml';t=TX[lang];hud()};$('play').onclick=()=>start(false);$('cont').onclick=()=>start(true);
let comp=null,bokeh=null,film_=null;if(!LOW){comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(scene,cam));bokeh=new BokehPass(scene,cam,{focus:3,aperture:.0006,maxblur:.007});bokeh.enabled=false;comp.addPass(bokeh);comp.addPass(new UnrealBloomPass(new THREE.Vector2(256,256),.09,.55,1.3));comp.addPass(new OutputPass());film_=new ShaderPass({uniforms:{tDiffuse:{value:null},uT,r:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float uT,r;float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 d=u-.5;float q=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u+d*q*.006).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d*q*.006).b);
 vec3 h=vec3(0.);for(int i=-6;i<=6;i++){float f=float(i);vec3 s=texture2D(tDiffuse,u+vec2(f*.011,0.)).rgb;h+=max(s-.90,0.)*exp(-f*f*.06);}c+=h*vec3(.20,.42,.75)*.22; /* anamorphic streak */
 float l=dot(c,vec3(.3,.6,.1));c+=(n(u*vec2(1920.,1080.)*.5+fract(uT)*91.)-.5)*.045*(1.-l*.7);c*=1.-smoothstep(.16,.62,q)*.42;gl_FragColor=vec4(c,1.);}`});comp.addPass(film_)}
const draw=()=>comp?(film_.uniforms.uT.value=uT.value,comp.render()):R.render(scene,cam);
function fit(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);if(comp){comp.setPixelRatio(pr);comp.setSize(w,h)}cam.aspect=w/h;if(G.mode!=='scope')cam.fov=w<h?62:48;cam.updateProjectionMatrix()}addEventListener('resize',fit);

// ---------- film camera: opening shots, conversations, the discovery
const cine={list:null,i:0,t:0,end:null},talk={P:null,t:0},ez=k=>k*k*(3-2*k);
const S3=()=>[[V(-196,3.2,66),V(-172,4.6,74),V(-262,15,34),V(-262,13,34),30,5.2],[V(-9,3.6,97.5),V(-17,3.9,96.4),V(-46,5.2,94),V(-60,5,95),34,4.8],[V(13,3.9,53),V(3.5,7.6,45),V(-1,8.6,29),V(0,13.6,28),38,5.6]];
function film(list,end){cine.list=list;cine.i=0;cine.t=0;cine.end=end;document.body.classList.add('film')}
function filmEnd(){const f=cine.end;cine.list=null;document.body.classList.remove('film');if(bokeh)bokeh.enabled=false;fit();f?.()}
function filmTick(dt){const s=cine.list[cine.i];cine.t+=dt;const k=ez(clamp(cine.t/s[5],0,1));cam.position.lerpVectors(s[0],s[1],k);want.lerpVectors(s[2],s[3],k);cam.lookAt(want);const f=innerWidth<innerHeight?s[4]*1.55:s[4];if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}
 if(bokeh){const d=cam.position.distanceTo(want);bokeh.enabled=!!s[6];bokeh.uniforms.focus.value=d;bokeh.uniforms.aperture.value=s[6]||0}
 if(cine.t>=s[5]){cine.t=0;cine.i++;if(cine.i>=cine.list.length){if(cine.loop)cine.i=0;else return filmEnd()}}}
const closeUp=()=>{const p=pl.p,h=p.y+1.62;return[V(p.x+.75,h+.02,p.z-1.55),V(p.x+.35,h+.03,p.z-1.25),V(p.x,h,p.z),V(p.x,h,p.z),24,4.2,.0011]};
const talkOff=()=>{if(bokeh)bokeh.enabled=false;fit()};
function talkTo(P){P.tk=5;talk.P=P;talk.t=4.6;pl.v=0}
// ---------- loop
const hd=V(),want=V(),sp=V();let far_=4.4,stepT=0,T0=0;
function camHit(a,b){const n=14;for(let i=2;i<=n;i++){const k=i/n,x=lerp(a.x,b.x,k),y=lerp(a.y,b.y,k),z=lerp(a.z,b.z,k);if(y<hgt(x,z)+.25)return(i-1)/n;for(const c of near(x,z))if((!c.r||c.r>.6)&&y>c.lo-.1&&y<c.hi+.15&&inside(c,x,z,.27))return(i-1)/n}return 1}
function move(dt){let ix=st.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),iy=st.y+(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0);if(!modal.hidden||cine.list)ix=iy=0;
 if(G.auto){const a=au;a.v+=(-iy*(iy>0?4:7)-a.v*.62)*dt;if(!iy)a.v*=1-dt*.6;a.yaw-=ix*dt*1.5*clamp(a.v/3.5,-1,1);const q=a.p.clone();q.x+=Math.sin(a.yaw)*a.v*dt;q.z+=Math.cos(a.yaw)*a.v*dt;const ox=q.x,oz=q.z;push(q,.95);if(Math.hypot(q.x-ox,q.z-oz)>.02)a.v*=.82;const g=ground(q.x,q.z,a.p.y+.0);if(okay(q.x,q.z,a.p.y)&&g-a.p.y<.5&&g-a.p.y>-1.2){a.p.copy(q);a.p.y=lerp(a.p.y,g,Math.min(1,dt*12))}else a.v=0;pl.p.copy(a.p);if(performance.now()-(cv.free||0)>900){let d=a.yaw+Math.PI-cv.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));cv.yaw+=d*Math.min(1,dt*2.2)}return}
 const m=Math.min(1,Math.hypot(ix,iy)),run=keys.has('ShiftLeft')||keys.has('ShiftRight')||(touch&&m>.9),top=(run&&!life?.tired()?5.2:1.75)*(G.tea?1.4:1)*(life?.speed()??1);pl.v=lerp(pl.v,m>.08?top*(m<.9?Math.max(.45,m):1):0,Math.min(1,dt*9));
 if(m>.08){const a=Math.atan2(ix,iy)+cv.yaw;let d=a-pl.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));pl.yaw+=d*Math.min(1,dt*11)}
 const p=pl.p,ox=p.x,oz=p.z;p.x+=Math.sin(pl.yaw)*pl.v*dt;p.z+=Math.cos(pl.yaw)*pl.v*dt;push(p,.3);
 if(!G.auto&&Math.hypot(p.x-au.p.x,p.z-au.p.z)<1.15&&Math.abs(p.y-au.p.y)<1.3){const dx=p.x-au.p.x,dz=p.z-au.p.z,l=Math.hypot(dx,dz)||1;p.x=au.p.x+dx/l*1.15;p.z=au.p.z+dz/l*1.15}
 if(!okay(p.x,p.z,p.y)){p.x=ox;p.z=oz}
 const g=ground(p.x,p.z,p.y);pl.vy-=13*dt;p.y+=pl.vy*dt;if(p.y<=g||(!pl.air&&p.y-g<.42&&pl.vy<=0)){if(pl.air&&pl.vy<-3)thud(.3);p.y=pl.air||p.y<g-.6?g:lerp(p.y,g,Math.min(1,dt*18));if(p.y<g)p.y=lerp(p.y,g,.5);pl.vy=0;pl.air=false}else if(p.y-g>.42)pl.air=true;
 if(!pl.air&&pl.v>.6){stepT+=dt*(1.0+pl.v*.40);if(stepT>1){stepT=0;thud(.05+pl.v*.012,p.x<-50.4&&p.z>80?2200:800)}}}
function tick(dt){G.time+=G.mode==='play'||G.mode==='scope'?(modal.hidden&&G.step<5?dt:0):0;uT.value+=dt;skyM.uniforms.uT.value=uT.value;if(G.tea)G.tea=Math.max(0,G.tea-dt);
 if(G.mode==='play')move(dt);
 pose(hero,G.auto?0:pl.v,dt,pl.air&&!G.auto);hero.g.position.copy(pl.p);hero.g.rotation.y=pl.yaw;
 if(G.auto){seat(hero,au.p,au.yaw)}
 auto.position.copy(au.p);auto.rotation.y=au.yaw;auto.position.y+=Math.abs(au.v)>.3?Math.sin(uT.value*31)*.006:0;for(const w of wheels)w.rotation.x+=au.v*dt/.24;
 netTick(dt);life?.tick(dt);pose(guard,0,dt);pose(fisher,0,dt);for(const P of[guard,fisher]){const dx=pl.p.x-P.g.position.x,dz=pl.p.z-P.g.position.z;if(Math.hypot(dx,dz)<6){let d=Math.atan2(dx,dz)-P.g.rotation.y;P.g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*3)}}
 coins.forEach((c,i)=>{if(!c.visible)return;c.rotation.y+=dt*2.2;c.position.y=c.userData.y+Math.sin(uT.value*2+i)*.08;if(G.mode==='play'&&!G.coins.includes(i)&&c.position.distanceTo(sp.copy(pl.p).setY(pl.p.y+.9))<1.35){G.coins.push(i);c.visible=false;puff(c.position,10,0xffc24a,2,6);pluck(784,0,.09,.4);pluck(1175,.07,.09,.7);life?.gain(10);hud();save()}});
 for(const c of[chestA,chestB]){c.a=lerp(c.a,c.open?-1.9:0,Math.min(1,dt*2.2));c.lid.rotation.x=c.a;c.gold.visible=c===chestB||c.a>-9;c.h.material.opacity=-c.a*.28}
 scroll.visible=G.step===0;scroll.rotation.y+=dt;scroll.position.y=9.62+Math.sin(uT.value*2)*.05;
 for(let i=dust.length;i--;){const m=dust[i],u=m.userData;u.l-=dt;u.v.y-=u.g*dt;m.position.addScaledVector(u.v,dt);m.rotation.x+=dt*7;m.scale.setScalar(Math.min(1,u.l*2));if(u.l<=0){scene.remove(m);dust.splice(i,1)}}
 const q=aimAt();mark.visible=!!q&&G.mode!=='title'&&G.mode!=='scope';if(q){mark.position.set(q.x,q.y+2.7+Math.sin(uT.value*2.4)*.12,q.z);mark.rotation.y+=dt*1.6}
 // camera
 if(ship){ship.position.y=-.3+Math.sin(uT.value*.7)*.22;ship.rotation.z=Math.sin(uT.value*.55)*.018}
 if(G.mode==='title'&&!cine.list){cine.loop=true;film(S3());document.body.classList.remove('film')}
 if(cine.list){filmTick(dt);sky.position.copy(cam.position);$('act').hidden=true;$('ptr').hidden=true;mark.visible=false;hero.g.visible=true;return}
 if(G.mode==='scope'){cam.fov=lerp(cam.fov,13,Math.min(1,dt*4));cam.updateProjectionMatrix();cam.position.set(-152.2,5.05,95);cam.lookAt(cam.position.x+Math.sin(sc.yaw),cam.position.y+Math.sin(sc.pitch-.03),cam.position.z+Math.cos(sc.yaw));scope.rotation.y=sc.yaw;
  if(G.step===3){sp.set(ISL.x,4,ISL.z).sub(cam.position).normalize();const a=cam.getWorldDirection(hd).angleTo(sp);sc.hold=a<.036&&modal.hidden?sc.hold+dt:Math.max(0,sc.hold-dt*2);$('lens').querySelector('circle').setAttribute('stroke-dasharray',`${clamp(sc.hold/1.6,0,1)*188.5} 200`);if(sc.hold>1.6){G.step=4;chime();hud();$('fade').style.opacity=.9;setTimeout(()=>{look(false);$('fade').style.opacity=0;page(4,save)},900)}}
 }else if(talk.t>0&&pl.v<.4&&!G.auto&&talk.P.g.position.distanceTo(pl.p)<4){talk.t-=dt;const n=talk.P.g.position;sp.set(pl.p.x-n.x,0,pl.p.z-n.z).normalize();const y=n.y+1.6;want.set(n.x+sp.x*1.35+sp.z*.42,y+.04,n.z+sp.z*1.35-sp.x*.42);cam.position.lerp(want,Math.min(1,dt*5));hd.set(n.x,y-.03,n.z);cam.lookAt(hd);if(cam.fov!==34){cam.fov=34;cam.updateProjectionMatrix()}hero.g.visible=cam.position.distanceTo(pl.p)>1.9;if(bokeh){bokeh.enabled=true;bokeh.uniforms.focus.value=1.35;bokeh.uniforms.aperture.value=.0012}if(talk.t<=0)talkOff()
 }else{if(talk.t>0){talk.t=0;talkOff()}const yy=G.auto?1.7:1.55;cv.y=Math.abs(pl.p.y-cv.y)>3?pl.p.y:lerp(cv.y,pl.p.y,Math.min(1,dt*10));hd.set(pl.p.x,cv.y+yy,pl.p.z);const D=cv.d+(G.auto?2.2:0)+(innerWidth<innerHeight?.5:0),c=Math.cos(cv.pitch);const side=G.auto?0:.34;hd.x+=Math.cos(cv.yaw)*side;hd.z-=Math.sin(cv.yaw)*side;want.set(hd.x+Math.sin(cv.yaw)*c*D,hd.y+Math.sin(cv.pitch)*D,hd.z+Math.cos(cv.yaw)*c*D);const k=camHit(hd,want)*D;far_=k<far_?k:lerp(far_,k,Math.min(1,dt*4));cam.position.lerpVectors(hd,want,far_/D);cam.lookAt(hd);hero.g.visible=far_>.75}
 sky.position.copy(cam.position);
 cur=modal.hidden&&(G.mode==='play'||G.mode==='scope')?find():null;const A=$('act');A.hidden=!cur;if(cur&&A.textContent!==cur.l)A.textContent=cur.l;
 goalT();
 const P=$('ptr');if(q&&G.mode==='play'){sp.copy(mark.position).project(cam);const b=sp.z>1,x=b?-sp.x:sp.x,y=b?-sp.y:sp.y,on=!b&&Math.abs(x)<.9&&Math.abs(y)<.85;P.hidden=on;if(!on){const a=Math.atan2(x*innerWidth,y*innerHeight),r=Math.min(innerWidth*.40,innerHeight*.27);P.style.transform=`translate(${Math.sin(a)*r}px,${-Math.cos(a)*r-20}px) rotate(${a}rad)`}}else P.hidden=true;
 if(sea){const c=pl.p.x+62;sea.gain.value=clamp(.34-c*.0035,.05,.36)}}
let slow=0,cnt=0;
function frame(now){if(!T.stop)requestAnimationFrame(frame);const raw=(now-T0)/1000,dt=Math.min(.05,raw);T0=now;if(document.hidden)return;tick(dt);if(LOW)R.shadowMap.needsUpdate=(cnt++&1)===0;draw();
 if(G.mode==='play'&&raw<.5){slow=lerp(slow,raw,.02);if(slow>.036&&pr>.8){pr=Math.max(.75,pr*.85);R.setPixelRatio(pr);fit();slow=.02}}}
const T={stop:false};

// ---------- start
(async()=>{hud();$('ld').hidden=false;fit();W=await world;const D=await glb;
 for(const c of W.col)addCol(c[0]==='b'?{x0:c[1],x1:c[3],z0:-c[4],z1:-c[2],lo:c[5],hi:c[6]}:{r:c[3],cx:c[1],cz:-c[2],x0:c[1]-c[3],x1:c[1]+c[3],z0:-c[2]-c[3],z1:-c[2]+c[3],lo:c[4],hi:c[5]});
 for(const o of[...D.scene.children]){if(o.name.startsWith('dyn_'))N[o.name.slice(4)]=o;else{o.traverse(m=>{if(m.isMesh){m.material=mat(m.material.name,true);m.castShadow=m.receiveShadow=true}});scene.add(o)}}
 for(const k in N)if(!/^(palm|tree|bush)/.test(k))N[k].traverse(m=>{if(m.isMesh)m.material=mat(m.material.name)});
 terrain();water();PEOPLE=await peopleP;placeProps(await propsP);
 hero=person('hero');guard=person('guard');fisher=person('fisher');guard.g.position.set(3.4,8.03,18.5);guard.g.rotation.y=.2;fisher.g.position.set(-45.6,hgt(-45.6,91.6),91.6);fisher.g.rotation.y=1.3;
 auto=newAuto(wheels);au.p.y=hgt(au.p.x,au.p.z);
 scope=new THREE.Group();scope.add(clone('scope'));scope.position.set(-151.4,4.72,95);scope.rotation.y=-1.9;scene.add(scope);
 const chest=(x,y,z,r)=>{const g=new THREE.Group(),lid=new THREE.Group(),gold=clone('gold');gold.scale.set(.82,.9,.72);gold.position.y=.0;g.add(propGroup('chest'),gold,lid);lid.add(propGroup('lid'));lid.position.set(0,.42,-.24);g.scale.setScalar(1.15);g.position.set(x,y,z);g.rotation.y=r;scene.add(g);const h=glow(V(x,y+.8,z),3.4,0xffb040,0);return{g,lid,gold,h,a:0,open:0}};
 chestA=chest(0,8.3,-18.6,0);chestA.gold.scale.setScalar(.001);addCol({x0:-.6,x1:.6,z0:-19,z1:-18.2,lo:8,hi:9});chestB=chest(-51.5,hgt(-51.5,-34)-.7,-34,1.9);chestB.g.visible=false;
 scroll=clone('scroll');scroll.position.set(9.4,9.62,7.7);scene.add(scroll);
 COINS.forEach(([x,y,z],i)=>{const c=clone('coin');c.rotation.x=0;const g=new THREE.Group();c.rotation.x=Math.PI/2;g.add(c);g.userData.y=ground(x,-y,z)+1;g.position.set(x,g.userData.y,-y);scene.add(g);coins.push(g)});
 mark=new THREE.Mesh(new THREE.OctahedronGeometry(.24).scale(.75,1.35,.75),new THREE.MeshStandardMaterial({color:0xffc24a,emissive:0xff9a20,emissiveIntensity:1.1,roughness:.3,envMap:ENV}));scene.add(mark);
 const lamp=0xff9a4a;for(const z of[138.5,124.5,110.5,82.5,68.5])glow(V(-49.1,6.2,z),1.7,lamp,.5);glow(V(13,18.8,9),5,0xffc070,.6);glow(V(-36,5.4,107),2.4,lamp,.5);glow(V(0,11.2,-17.7),2.2,lamp,.45);
 const fl=glow(DISC.clone().multiplyScalar(900),520,0xff8a3a,.34);fl.material.depthTest=true;const u0=fl.onBeforeRender;
 try{await Promise.race([Promise.all(['800 40px "Baloo Chettan 2"','20px Chilanka','16px Manjari'].map(f=>document.fonts.load(f,'തല'))),new Promise(r=>setTimeout(r,3500))])}catch{}
 signs();await splat;plants();far();gunHoles();await new Promise(r=>{idle=r;tex('tuft.png')});if(LOW)R.shadowMap.autoUpdate=false,R.shadowMap.needsUpdate=true;
 pl.p.y=hgt(1.2,60);hero.g.visible=true;$('ld').hidden=true;$('play').hidden=false;if(old?.step>0||old?.coins?.length)$('cont').hidden=false;fit();
 window.__g={film,filmEnd,cine,talkTo,person,hero:()=>hero,guard:()=>guard,fisher:()=>fisher,scene3:S3,closeUp,draw,net,connect,G,pl,cv,au,sc,tick,R,scene,cam,T,start,find:()=>cur,hgt,ground,look,shut,keys,okay,uT};
 life=Life({G,pl,au,net,V,THREE,scene,$,esc,hgt,ground,lang:()=>lang,t:()=>t,open,shut,say,chime,bad,pluck,thud,person,pose,seat,propGroup,tag,clean,cv,hero:()=>hero,goal:goalT,diary:()=>page(Math.min(G.step,4))});window.__g.life=life;connect();hud();
 const hot=window.claude?.hot?.data;if(hot?.p){old=hot;lang=hot.lang||'ml';t=TX[lang];start(true)}
 requestAnimationFrame(frame)})().catch(e=>{console.error(e);$('tp').textContent='Error: '+e.message});
