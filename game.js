import {Pace} from './pace.js';
import {steps} from './bag.js';
import {Body} from './body.js';
import {Sound} from './sound.js';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';
import {Life} from './life.js';
import {Drive} from './drive.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {TX} from './text.js';import {Nav} from './nav.js';
const $=i=>document.getElementById(i), V=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp, sst=THREE.MathUtils.smoothstep;
const touch=matchMedia('(pointer:coarse)').matches, LOW=touch||/lite/.test(location.hash);
let lang='ml', t=TX.ml;
const LS={g:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},s:(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const died=LS.g('tly-run');LS.s('tly-run',null);const fell=!!died&&Date.now()-died.t<36e5;if(LOW&&fell)LS.s('tly-lite',1);
const LITE=LOW&&(!!LS.g('tly-lite')||(navigator.deviceMemory||8)<4);
const beat=()=>{if(G.mode==='title'||document.hidden)return;const p=G.auto?au.p:pl.p;LS.s('tly-run',{t:Date.now(),p:[+pl.p.x.toFixed(1),+pl.p.y.toFixed(1),+pl.p.z.toFixed(1)]})};
if(LOW){setInterval(()=>beat(),5000);addEventListener('pagehide',()=>LS.s('tly-run',null));document.addEventListener('visibilitychange',()=>{if(document.hidden)LS.s('tly-run',null);else beat()})}
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();LS.s('tly-lite',1);T.stop=true;const l=LS.g('tly-lost')||0;LS.s('tly-lost',Date.now());if(document.hidden){addEventListener('visibilitychange',()=>location.reload(),{once:true});return}if(Date.now()-l>30000){beat();setTimeout(()=>{beat();removeEventListener('pagehide',beat);location.reload()},60)}else{$('say').textContent=lang==='ml'?'ഫോണിൽ മെമ്മറി തികയുന്നില്ല. മറ്റ് ആപ്പുകൾ അടച്ച് പേജ് വീണ്ടും തുറക്കൂ.':'The phone ran out of memory. Close other apps and open the page again.';$('say').hidden=false}});

// ---------- renderer, light, sky
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.CustomToneMapping;
// film grade: soft shoulder, teal shadows, warm highlights
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) {
 color=ACESFilmicToneMapping(color); float l=dot(color,vec3(.2126,.7152,.0722));
 color=mix(color,color*color*(3.-2.*color),.46); color=color*.965+.004;              // contrast with lifted film blacks
 float lo=1.-smoothstep(.0,.42,l), hi=smoothstep(.28,.85,l);
 vec3 warm=color*vec3(1.16,1.01,.74), cool=color*vec3(.62,1.0,1.10)+vec3(.0,.008,.012);
 color=mix(color,cool,lo*.62); color=mix(color,warm,hi*.62);                           // teal shadows, amber highlights
 float sk=clamp((color.r-color.b)*2.2,0.,1.); float m=dot(color,vec3(.2126,.7152,.0722));
 color=mix(vec3(m),color,mix(.92,1.20,sk));                                            // calm greens, rich skin and brick
 return clamp(color,0.,1.); }`); R.toneMappingExposure=1.30;
R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false; R.shadowMap.type=LOW?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
let pr=Math.min(devicePixelRatio||1,LITE?1:LOW?1.3:1.5); R.setPixelRatio(pr);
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
vec3 skyRaw(vec3 d){ float u=.6045+(atan(d.x,-d.z)-uAz)/6.2831853; float e=max(asin(clamp(d.y,-1.,1.)),.006); vec3 c=pow(textureLod(uSky,vec2(fract(u),.5+e/3.14159265),0.).rgb,vec3(2.2)); c=min(c/(1.-min(c,.97)),14.); c/=1.+.42*max(c.r,max(c.g,c.b)); return c*vec3(.92,.76,.68);}
vec3 skyTex(vec3 d_){vec3 c=skyRaw(d_);float h=clamp(d_.y,0.,1.),a=clamp(dot(normalize(d_.xz+1e-4),normalize(uDisc.xz))*.5+.5,0.,1.);float w=a*a*(1.-smoothstep(.0,.42,h));vec3 cool=c*vec3(.60,.86,1.02),warm=c*vec3(1.26,.89,.68);c=mix(cool,warm,clamp(w*1.25+.12,0.,1.));float m=dot(c,vec3(.3,.6,.1));return mix(vec3(m),c,1.10);}
`;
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
{const S=sun.shadow;S.mapSize.setScalar(LITE?1024:LOW?1536:2048);const c=S.camera;c.left=LOW?-62:-125;c.right=-c.left;c.top=LOW?34:62;c.bottom=-c.top;c.near=10;c.far=620;S.bias=-.0006;S.normalBias=.06;sun.position.copy(SUN).multiplyScalar(300).add(V(-20,0,10));sun.target.position.set(-20,0,10);scene.add(sun,sun.target);}
function sunTo(p){const x=Math.round(p.x/5)*5,z=Math.round(p.z/5)*5;if(sun.target.position.x===x&&sun.target.position.z===z)return;sun.target.position.set(x,4,z);sun.position.copy(SUN).multiplyScalar(300).add(sun.target.position)}

// ---------- loading
const LM=new THREE.LoadingManager(), TL=new THREE.TextureLoader(LM), bar=$('ld').firstElementChild;
LM.onProgress=(u,a,b)=>bar.style.width=Math.max(4,a/b*100)+'%';
const aniso=Math.min(LOW?3:8,R.capabilities.getMaxAnisotropy());
const PG=f=>/^h_(silk|butta|zari|cloth|mundu|lungi)/.test(f)?'cloth':/^h_(head_[hij]|hair|hgrey|f_|k_|p_)/.test(f)?'women':/^h_(c|head_[lno])/.test(f)?'kids':/^h_(head_[d-g]|head_[abc]_g|skin_[d-g])/.test(f)?'men2':f.startsWith('h_')?'men':'core',PKS={},
 pk=n=>PKS[n]??=fetch(`./packs/${LOW?'m_':''}${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete PKS[n];return{}}),IL=new THREE.ImageLoader(),
 TXW=[],TC={},tex=(f,o={})=>f.startsWith('h_')?TC[f+(o.srgb??1)]??=tex0(f,o):tex0(f,o),slim=async(s,o)=>{const b=atob(s.slice(s.indexOf(',')+1)),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);const bl=new Blob([u],{type:s.slice(5,s.indexOf(';'))}),op={imageOrientation:o.flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'};let m=await createImageBitmap(bl,op);if(LITE&&m.width>=512){const w=m.width>>1,h=m.height>>1;m.close();m=await createImageBitmap(bl,{...op,resizeWidth:w,resizeHeight:h,resizeQuality:'medium'})}return m},tex0=(f,o={})=>{let ok;const x=new THREE.Texture();TXW.push(new Promise(r=>ok=()=>{r();LM.itemEnd(f)}));LM.itemStart(f);const g=PG(f),put=i=>{x.image=i;x.needsUpdate=true;ok();o.on?.(x)},own=()=>IL.load('./tex/'+f,put,undefined,ok);if(!LOW&&g==='core')own();else pk(g).then(P=>{const s=P[f];if(!s)return own();const old=()=>IL.load(s,put,undefined,own);if(!LOW||f==='splat.png'||!self.createImageBitmap)return old();slim(s,o).then(m=>{x.flipY=false;x.onUpdate=()=>{x.onUpdate=null;m.close()};put(m)},old)});x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=aniso;x.flipY=o.flip??false;if(o.srgb!==0)x.colorSpace=THREE.SRGBColorSpace;return x};
const unpack=j=>{if(Uint8Array.fromBase64)return new GLTFLoader().parseAsync(Uint8Array.fromBase64(j.glb).buffer,'');const s=atob(j.glb),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);return new GLTFLoader().parseAsync(u.buffer,'')};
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
const FLAT={slateb:[0x3a4a78,.5],domeo:[0xd07a28,.5],tin:[0x7d868a,.55,.35],glassd:[0x2b3a42,.12,.55],glassp:[0x8fb0ba,.1,.2],greyb:[0x6f7f8c,.55],blued:[0x1f3f9a,.45],busb:[0x1f7fb8,.35],busr:[0xb3271f,.35],busg:[0x2f9a4c,.35],track:[0xb0482f,.95],rail:[0x6b5d52,.4,.7],pond:[0x27392a,.06,.1],iron:[0x2c2a2c,.55,.6],coat:[0xd9a91e,.6],dome:[0x7d4524,.62,.15],white:[0xe9e2d0,.8],red:[0xa5301f,.6],glass:[0x9db4b8,.15,.1],cloth:[0xd8d0bb,.95],skin:[0x8a5636,.65],hair:[0x17120f,.6],black:[0x1c1a1b,.45],yellow:[0xe9b21f,.4],brass:[0xc4923f,.3,.9],navy:[0x31506f,.95],pepper:[0x2b231f,.9],cardamom:[0x8c9f4a,.9],cinnamon:[0x91532e,.9],turmeric:[0xe0a21d,.9],ginger:[0xc3a274,.9],gold:[0xffc24a,.25,1],khaki:[0x9b8558,.95]};
const TINT={yellowp:0xf0bb48,ochrey:0xe6a63a,peach:0xe8a47c,bluep:0x4c86c8,wwhite:0xf4efe4,wcream:0xf0d8a8,wpink:0xe0a294,wgreen:0xaac8a8,wyellow:0xecc05c,wblue:0x9cc0d8,wbrown:0x8a5a40,copper:0xa88670,orange:0xffa070,ballast:0xb8aca0,rose:0xffd2de,cream:0xffe0a6,laterite:0xffffff,rust:0x9c7a68,concrete:0xe6ddd0,green:0xc4d4c8,wood:0xe4d2c0};
const BASE={yellowp:'wall',ochrey:'wall',peach:'wall',bluep:'wall',wwhite:'wall',wcream:'wall',wpink:'wall',wgreen:'wall',wyellow:'wall',wblue:'wall',wbrown:'wall',copper:'roof',orange:'roof',ballast:'stone'}, REP={jute:3.2,laterite:.56,plaster:.75,ochre:.9,pink:1.2,cream:1.1,blue:1.1,roof:.85,concrete:.8,rust:.8}, NRM={mural1:0,mural2:0,mural3:0,mural4:0,mural5:0,paver:1.4,laterite:1.5,roof:1.5,stone:1.3,rust:0};
// break up tiling with a second, much larger sample of the same photo
function detail(m,k){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec4 sm=texture2D(map,vMapUv);float m1=dot(texture2D(map,vMapUv.yx*.131+.37).rgb,vec3(.333)),m2=dot(texture2D(map,vMapUv*.043+.11).rgb,vec3(.333)),m0=dot(textureLod(map,vMapUv,9.).rgb,vec3(.333));sm.rgb*=mix(1.,clamp(m1/m0,.5,1.35)*clamp(m2/m0,.6,1.3),${k.toFixed(2)});diffuseColor*=sm;`)};m.customProgramCacheKey=()=>'detail'+k}
const mats={}, tc={};
const lmZ={};function mat(n,st){const k=n+(st===true?'_s':st?'_'+st:'');if(mats[k])return mats[k];let m;
 if(n==='glow')m=new THREE.MeshBasicMaterial({color:new THREE.Color(5,2.6,1)});
 else if(n==='fr'||n==='lf'){const f=n==='fr'?'frond.png':'leaf.png',x=tc[f]??=tex(f);m=new THREE.MeshStandardMaterial({map:x,alphaTest:.42,side:THREE.DoubleSide,roughness:.75,emissiveMap:x,color:0xc2c8a6,emissive:new THREE.Color(.17,.15,.05),envMap:ENV,envMapIntensity:.55});sway(m,n==='fr'?.05:.025)}
 else if(!st&&/^(yellow|black|red)$/.test(n)){m=new THREE.MeshPhysicalMaterial({color:FLAT[n][0],roughness:.45,clearcoat:.9,clearcoatRoughness:.18,envMap:ENV,envMapIntensity:.9})}
 else if(FLAT[n]){const[c,r,me=0]=FLAT[n];m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:me,envMap:ENV,envMapIntensity:st?.35:.8})}
 else{const b=BASE[n]||n;const rp=REP[b]||1,t1=tc[b]??=tex(b+'.jpg'),nk=LOW&&b!=='laterite'&&b!=='roof'?0:NRM[b]??1.1,t2=nk?tc[b+'n']??=tex(b+'_n.jpg',{srgb:0}):null;t1.repeat.set(b==='laterite'?.36:rp,rp);t2?.repeat.copy(t1.repeat);m=new THREE.MeshStandardMaterial({map:t1,normalMap:t2,roughness:.88,envMap:ENV,envMapIntensity:st?.22:.7});m.normalScale.set(nk,-nk);if(!LOW||b==='laterite'||b==='wall'||b==='plaster')detail(m,b==='roof'||b==='laterite'?.62:.45);if(TINT[n])m.color.set(TINT[n])}
 if(st&&st!==true)m.side=THREE.DoubleSide;if(st&&m.isMeshStandardMaterial){m.lightMap=st===true?lmS:lmZ[st];m.lightMapIntensity=LMI}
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
function hgt(x,z){const gx=clamp((x-W.gx0)/W.gs,0,W.w-1.001),gy=clamp((-z-W.gy0)/W.gs,0,W.h-1.001),i=gx|0,j=gy|0,a=gx-i,b=gy-j,q=j*W.w+i,h=W.hm;return((h[q]*(1-a)+h[q+1]*a)*(1-b)+(h[q+W.w]*(1-a)+h[q+W.w+1]*a)*b)/100}
function offRoad(m){m.updateWorldMatrix(true,false);const p=m.geometry.attributes.position,v=new THREE.Vector3(),I=m.matrixWorld.clone().invert(),wire=/static_(1|7)$/.test(m.name);let n=0;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const{x,y,z}=v;if(x<36.7||x>60||z<-43||z>79)continue;const w=x<47.9&&z>62&&z<74&&y<(x<45?9.56:9.2);if(w){if(wire)continue;v.x-=5}else if(x>47.55){v.x+=5;if(z>64)v.z-=1}else continue;v.applyMatrix4(I);p.setXYZ(i,v.x,v.y,v.z);n=1}if(n){p.needsUpdate=true;m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()}}
function near(x,z){return grid.get(gk(Math.floor(x/C),Math.floor(z/C)))||[]}
function addCol(c){cols.push(c);for(let a=Math.floor((c.x0-1.2)/C);a<=Math.floor((c.x1+1.2)/C);a++)for(let b=Math.floor((c.z0-1.2)/C);b<=Math.floor((c.z1+1.2)/C);b++){const k=gk(a,b);grid.has(k)||grid.set(k,[]);grid.get(k).push(c)}}
const inside=(c,x,z,r=0)=>c.r?Math.hypot(x-c.cx,z-c.cz)<c.r+r:x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r;
function ground(x,z,f){let g=hgt(x,z);for(const c of near(x,z))if(c.hi<=f+.5&&c.hi>g&&inside(c,x,z,.12))g=c.hi;return g}
function push(p,r,tall=1.65){for(let k=0;k<3;k++)for(const c of near(p.x,p.z)){if(c.off||c.hi<=p.y+.5||c.lo>=p.y+tall||!inside(c,p.x,p.z,r))continue;
 if(c.r){const dx=p.x-c.cx,dz=p.z-c.cz,d=Math.hypot(dx,dz)||.01;p.x=c.cx+dx/d*(c.r+r);p.z=c.cz+dz/d*(c.r+r)}
 else{const e=[p.x-c.x0+r,c.x1+r-p.x,p.z-c.z0+r,c.z1+r-p.z],m=Math.min(...e);if(m===e[0])p.x=c.x0-r;else if(m===e[1])p.x=c.x1+r;else if(m===e[2])p.z=c.z0-r;else p.z=c.z1+r}}}
const okay=(x,z,f)=>x<322&&z<462&&z>-184&&ground(x,z,f)>-.55;

// ---------- world building
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function terrain(){const g=new THREE.PlaneGeometry(1,1,W.w-1,W.h-1),p=g.attributes.position,u=g.attributes.uv;
 for(let j=0,k=0;j<W.h;j++)for(let i=0;i<W.w;i++,k++){const x=W.gx0+i*W.gs,y=W.gy0+(W.h-1-j)*W.gs;p.setXYZ(k,x,W.hm[(W.h-1-j)*W.w+i]/100,-y);u.setXY(k,i/(W.w-1),1-j/(W.h-1))}
 g.computeVertexNormals(); const T=n=>({value:tex(n)});
 terrainMat=new THREE.MeshStandardMaterial({map:splatT,roughness:.96,lightMap:lmT,lightMapIntensity:LMI,envMap:ENV,envMapIntensity:.08});
 const GT={tG:T('grass.jpg'),tS:T('sand.jpg'),tD:T('dirt.jpg'),tA:T('asphalt.jpg'),tL:T('laterite.jpg'),tK:T('brick.jpg')};terrainMat.onBeforeCompile=s=>{Object.assign(s.uniforms,GT);
  s.vertexShader='varying vec3 vW;varying vec3 vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vN=normal;');
  s.fragmentShader='varying vec3 vW;varying vec3 vN;uniform sampler2D tG,tS,tD,tA,tL,tK;\nvec3 tw(sampler2D t,vec2 p,float s){return mix(texture2D(t,p/s).rgb,texture2D(t,p.yx/(s*3.7)+.31).rgb,.42);}\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 k=texture2D(map,vMapUv).bgr;vec2 q=vW.xz;
  float st=1.-smoothstep(.80,.93,vN.y);vec3 g=tw(tG,q,2.6);g*=mix(vec3(.62,.80,.40),vec3(.95,.92,.62),smoothstep(.25,.6,texture2D(tG,q/41.).g));vec3 c=mix(g,mix(vec3(dot(tw(tD,q,2.6),vec3(.45,.45,.1))),tw(tD,q,2.6),.68)*vec3(1.15,1.05,.95),clamp(k.r+st*.8,0.,1.));c=mix(c,tw(tS,q,2.8)*vec3(1.12,1.0,.86),k.g*(1.-st*.6));float pr=step(vW.x,43.5)*step(-48.5,vW.x)*(1.-smoothstep(4.2,4.3,abs(vW.z-95.)));c=mix(c,tw(tA,q,3.6)*1.15,k.b*(1.-pr));vec3 bk=texture2D(tK,q.yx/2.4).rgb;bk*=.72+.5*texture2D(tG,q/17.).g/.35*.5;c=mix(c,bk*1.12,pr);
  float wet=1.-smoothstep(.15,.75,vW.y);c*=mix(1.,.52,wet);diffuseColor.rgb=c;float hB=dot(c,vec3(1.4));`)
  .replace('#include <normal_fragment_maps>',`{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);float fade=1.-smoothstep(12.,45.,length(vViewPosition));vec3 gr=sign(dt)*(dFdx(hB)*r1+dFdy(hB)*r2)*.045*fade;normal=normalize((abs(dt)+1e-7)*normal-gr);}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.35,wet);')};
 // ground in tiles that share one set of points, so what is behind you is not drawn
 const cw=W.w-1,ch=W.h-1,S=32;for(let j=0;j<ch;j+=S)for(let i=0;i<cw;i+=S){const I=[],q=new THREE.BufferGeometry();for(let b=j;b<Math.min(ch,j+S);b++)for(let a=i;a<Math.min(cw,i+S);a++){const o=b*W.w+a;I.push(o,o+W.w,o+1,o+W.w,o+W.w+1,o+1)}for(const k of['position','normal','uv'])q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));const B=new THREE.Box3();for(const o of I)B.expandByPoint(V().fromBufferAttribute(p,o));q.boundingBox=B;q.boundingSphere=B.getBoundingSphere(new THREE.Sphere());const m=new THREE.Mesh(q,terrainMat);m.receiveShadow=true;scene.add(m)}}
function water(){const n=W.w*W.h,d=new Uint8Array(n);for(let i=0;i<n;i++)d[i]=clamp((W.hm[i]/100+5)/7*255,0,255);
 const ht=new THREE.DataTexture(d,W.w,W.h,THREE.RedFormat);ht.magFilter=ht.minFilter=THREE.LinearFilter;ht.unpackAlignment=1;ht.needsUpdate=true;
 waterM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT,...SKU,uDisc:{value:DISC},hT:{value:ht},nT:{value:tex('wave_n.jpg',{srgb:0})},b:{value:new THREE.Vector4(W.gx0,W.gy0,W.w*W.gs,W.h*W.gs)}},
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
const cells=[];function instC(geo,m,list,fn,cast=true,S=LOW?60:90,far=LITE?95:LOW?140:420){const C=new Map();for(const p of list){const v=fn(p)[0],k=Math.floor(v.x/S)+','+Math.floor(v.z/S);C.has(k)||C.set(k,[]);C.get(k).push(p)}for(const[k,l]of C){const o=inst(geo,m,l,fn,cast),[a,b]=k.split(',').map(Number);o.computeBoundingSphere();o.boundingSphere.radius+=1;o.frustumCulled=true;cells.push([o,(a+.5)*S,(b+.5)*S,far+S*.7])}}
function cellTick(){const p=cam.position;for(const c of cells)c[0].visible=Math.hypot(c[1]-p.x,c[2]-p.z)<c[3]}
function softNormals(g,c){const p=g.attributes.position,n=g.attributes.normal,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).sub(c);v.y=Math.abs(v.y)*.6+.5;v.normalize();n.setXYZ(i,v.x,v.y,v.z)}}
const partOf=(n)=>{const a=[];N[n].traverse(o=>o.isMesh&&a.push(o));return a};
function plants(){const f=p=>[V(p[0],p[2],-p[1]),p[3],p[4]];
 for(let v=0;v<3;v++){const L=W.inst.palm.filter(p=>p[5]===v);for(const o of[...partOf(`palm${v}_trunk`),...partOf(`palm${v}_leaf`)]){if(o.material.name==='fr')softNormals(o.geometry,V([1.2,.5,2.4][v],[8.5,10.5,7.2][v]-2,0));instC(o.geometry,mat(o.material.name),L,f)}}
 for(const o of[...partOf('tree_trunk'),...partOf('tree_leaf')]){if(o.material.name==='lf')softNormals(o.geometry,V(0,4.6,0));instC(o.geometry,mat(o.material.name),W.inst.tree,f)}
 for(const o of partOf('bush_leaf')){softNormals(o.geometry,V(0,-.2,0));instC(o.geometry,mat('lf'),W.inst.bush,f,!LOW)}
 // grass tufts where the ground is grass
 const im=terrainMat.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data,r=rng(77),L=[];
 for(let i=0;i<160000&&L.length<(LITE?2500:LOW?6000:30000);i++){const px=-56+r()*(i%3?150:370),pz=i%3?-92+r()*218:-180+r()*630,h=hgt(px,pz);if(h<1.3)continue;const a=((px-W.gx0)/((W.w-1)*W.gs)*im.width|0),b=((pz+W.gy0+(W.h-1)*W.gs)/((W.h-1)*W.gs)*im.height|0),k=(b*im.width+a)*4;if(d[k]+d[k+1]+d[k+2]>95+r()*70)continue;if(near(px,pz).some(c=>c.hi>h&&inside(c,px,pz,.15)))continue;L.push([px,h-.04,pz,r()*6.3,.2+r()*r()*.42])}
 const g=new THREE.BufferGeometry(),P=[],U=[],Nn=[];for(const a of[0,1.05,2.1]){const c=Math.cos(a)*.55,s=Math.sin(a)*.55;for(const[k,y]of[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){P.push(c*k,y,s*k);U.push((k+1)/2,1-y);Nn.push(0,1,0)}}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
 const tt=tufT;const m=new THREE.MeshStandardMaterial({map:tt,alphaTest:.35,side:THREE.DoubleSide,roughness:1,emissiveMap:tt,color:0xffffff,emissive:new THREE.Color(.42,.44,.26),envMap:ENV,envMapIntensity:.4});
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.6+instanceMatrix[3].z*.5;transformed.x+=sin(uT*1.7+ph)*.16*position.y;transformed.z+=cos(uT*1.3+ph)*.1*position.y;');s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;')};
 instC(g,m,L,p=>[V(p[0],p[1],p[2]),p[3],p[4]],false,45,LITE?30:LOW?42:110)}
const tufT=tex('tuft.png');
function gunHoles(){const L=[];for(const r of[0,1,2,3])for(const c of[-13.5,13.5]){for(let k=0;k<4;k++){if(r===0)continue;const a=r*Math.PI/2,x=c+(k-1.5)*1.15,y=9.4,z=27.5+2.3*(13-y)/12.6-.02;L.push([x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a),a,1])}}
 const b=new THREE.BoxGeometry(.52,.52,.5).translate(0,0,-.2);const o=inst(b,new THREE.MeshStandardMaterial({color:0x0b0806,roughness:1}),L,p=>[V(p[0],p[1],p[2]),p[3],1],false);o.receiveShadow=false}
// Dharmadam island + far hills
const ISL=V(-330,0,-350);
function far(){const r=rng(12),G=new THREE.SphereGeometry(1,28,10,0,Math.PI*2,0,Math.PI/2),p=G.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.1*Math.sin(a*3)+.06*Math.sin(a*7);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}G.computeVertexNormals();
 const m=new THREE.Mesh(G,mat('laterite'));m.position.copy(ISL).setY(-1);m.scale.set(46,7,34);scene.add(m);
 const L=[],T=[[],[],[]];for(let i=0;i<64;i++){const a=r()*6.28,q=Math.sqrt(r())*.86,x=Math.cos(a)*q,z=Math.sin(a)*q;const o=[ISL.x+x*42,7*Math.sqrt(1-q*q)-1.6,ISL.z+z*31,r()*6,1+r()*.6];i%3?L.push(o):T[i%9/3|0].push(o)}
 const f=o=>[V(o[0],o[1],o[2]),o[3],o[4]];for(const o of partOf('tree_leaf'))inst(o.geometry,mat('lf'),L,f,false);for(let v=0;v<3;v++)for(const o of[...partOf(`palm${v}_trunk`),...partOf(`palm${v}_leaf`)])T[v].length&&inst(o.geometry,mat(o.material.name),T[v],f,false);
 const hm=new THREE.MeshStandardMaterial({color:0x39442c,roughness:1,envMap:ENV,envMapIntensity:.5});for(let i=0;i<16;i++){const a=-1.9+i*.25,d=640+r()*160,h=new THREE.Mesh(G,hm);h.position.set(Math.cos(a)*d+90,-4,Math.sin(a)*d+145);h.scale.set(170+r()*70,34+r()*44,150+r()*60);scene.add(h)}
 // treeline that hides the map edge
 const E=[];for(let i=0;i<(LOW?130:260);i++){const s=r();let x,z;if(s<.5){x=326+r()*30;z=-200+r()*690}else if(s<.75){x=-36+r()*370;z=-187-r()*22}else{x=-44+r()*380;z=466+r()*22}E.push([x,hgt(clamp(x,-100,338),clamp(z,-198,488))-.6,z,r()*6,1.1+r()*.9])}for(const o of partOf('tree_leaf'))instC(o.geometry,mat('lf'),E,f,false,90,LOW?260:600);
 const pad=new THREE.Mesh(new THREE.PlaneGeometry(900,1700).rotateX(-Math.PI/2),hm);pad.position.set(338+450,2.2,145);scene.add(pad);for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(900,500).rotateX(-Math.PI/2),hm);q.position.set(-50+450,1.6,s<0?-198-250:488+250);scene.add(q)}
 // two boats on the horizon
 }
function signs(list=W.signs,root=scene){const cw=root===scene?768:LOW?256:512;for(let[s,x,y,z,rot,w,h]of list){const aw=/^(ചായക്കട|ബേക്കറി|പലചരക്ക്)$/.test(s);if(aw){const a=rot*Math.PI/180;x+=Math.sin(a)*1.98;y-=Math.cos(a)*1.98;z-=1.22;w*=.9;h*=.8}const c=document.createElement('canvas');c.width=h>w?Math.round(cw*.5*w/h):cw;c.height=Math.round(c.width*h/w);const g=c.getContext('2d'),P=['#8f2f20','#1f5a5c','#e2b04a','#24476b','#f0dfba'],i=(s.length*7+x*3|0)%5&7,k=Math.abs(i)%5;g.fillStyle=P[k];g.fillRect(0,0,c.width,c.height);g.strokeStyle=k===2||k===4?'#5c2415':'#f3dda6';{const e=c.width/64;g.lineWidth=e*.6;g.strokeRect(e,e,c.width-e*2,c.height-e*2)};g.fillStyle=g.strokeStyle;g.textAlign='center';g.textBaseline='middle';let f=c.height*.6;do{g.font=`800 ${f}px Anek,"Noto Sans Malayalam",sans-serif`;f-=3}while(g.measureText(s).width>c.width*.86);g.fillText(s,c.width/2,c.height*.55);
  g.globalAlpha=.12;g.fillStyle='#000';const r=rng(9+Math.abs(x|0));for(let q=0;q<70;q++)g.fillRect(r()*c.width,0,1+r()*5,r()*c.height);
  const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=aniso;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:T,roughness:.8,envMap:ENV,envMapIntensity:.75}));const a=rot*Math.PI/180;m.position.set(x+Math.sin(a)*.0,y,-z*0-0);m.position.set(x,z,-y);m.rotation.y=a;m.receiveShadow=true;root.add(m)}}
// ---------- town zones: fetched when you come near, dropped when you leave
const Z={},zd=(k,p)=>{const[a,b,c,d]=W.zones[k].b;return Math.hypot(Math.max(a-p.x,0,p.x-c),Math.max(b+p.z,0,-p.z-d))};
const nextPic_=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(f);setTimeout(f,60)});async function gently(g){const X=new Set(),M=[],t0=performance.now(),nextPic=()=>performance.now()-t0<4500?nextPic_():0;g.traverse(m=>{if(!m.isMesh)return;M.push(m);for(const a of[m.material].flat())for(const k of['map','lightMap','normalMap'])if(a?.[k])X.add(a[k])});if(!T.stop)for(const x of X){for(let i=0;i<50&&performance.now()-t0<4500&&!x.image?.width&&!x.image?.complete;i++)await new Promise(r=>setTimeout(r,60));if(x.image?.width){try{R.initTexture(x)}catch{}await nextPic()}}const V_=M.map(m=>m.visible);for(const m of M)m.visible=false;scene.add(g);for(let i=0;i<M.length;i++){M[i].visible=V_[i];if(!T.stop&&i%3===2)await nextPic()}}
function zoneLoad(k){if(Z[k])return Z[k].p;const o=Z[k]={g:new THREE.Group()};return o.p=(async()=>{const D=await fetch(`./zones/${k}.json`).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(unpack);
 const l=lmZ[k]=new THREE.TextureLoader().load(`./zones/${k}.jpg`);l.flipY=false;l.colorSpace=THREE.SRGBColorSpace;l.channel=1;l.anisotropy=2;
 D.scene.traverse(m=>{if(m.isMesh){m.material=mat(m.material.name,k);m.castShadow=m.receiveShadow=true}});o.g.add(D.scene);signs(W.zones[k].s,o.g);if('LBDMT'.includes(k))await Promise.race([Promise.all([k==='B'||k==='L'?buses(k,o.g):0,k==='B'?standSet(o.g):0,shopSet(k,o.g)]).catch(e=>console.warn('stand',e)),new Promise(r=>setTimeout(r,12000))]);try{await R.compileAsync(o.g,cam,scene)}catch{}if(Z[k]===o){await gently(o.g);if(Z[k]===o)o.ok=true}})().catch(e=>{console.warn('zone',k,e);if(Z[k]===o)delete Z[k]})}
// ---- town buses, and everything that stands about in the new bus stand
const sx_={},stex=(n,srgb=true)=>sx_[n]??=(()=>{const x=TL.load(`./stand/${LOW?'m_':''}${n}`);x.flipY=false;x.anisotropy=aniso;if(srgb)x.colorSpace=THREE.SRGBColorSpace;return x})(),bm_=[],busMat=i=>bm_[i]??=new THREE.MeshStandardMaterial({map:stex(`bus${i}.jpg`),roughness:.42,metalness:.05,envMap:ENV,envMapIntensity:.95,side:LOW?THREE.FrontSide:THREE.DoubleSide});
let bg_=null,glassM=null;const kit=n=>fetch(`./stand/${n}.json`).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(unpack).then(D=>{D.scene.updateMatrixWorld(true);const o={};D.scene.traverse(m=>{if(m.isMesh){const q=m.geometry.clone();if(q.attributes.position.array.BYTES_PER_ELEMENT<4){const a=q.attributes.position,f=new Float32Array(a.count*3),v=new THREE.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);f.set([v.x,v.y,v.z],i*3)}q.setAttribute('position',new THREE.BufferAttribute(f,3))}else q.applyMatrix4(m.matrixWorld);q.computeBoundingSphere();o[m.material.name]=q}});return o}),
 busKit=()=>bg_??=kit('bus').then(o=>{glassM=new THREE.MeshStandardMaterial({color:0x0c1417,roughness:.05,metalness:.1,transparent:true,opacity:.62,envMap:ENV,envMapIntensity:1.7,depthWrite:false});return o}).catch(e=>{bg_=null;throw e});
async function oneBus(i){const o=await busKit(),G_=new THREE.Group(),b=new THREE.Mesh(o.bus,busMat(i)),w=new THREE.Mesh(o.glass,glassM);b.castShadow=b.receiveShadow=true;G_.add(b,w);return G_}
async function buses(k,to){const L=(W.buses||[]).filter(b=>k==='B'?b[0]>150:b[0]<150);if(!L.length)return;const o=await busKit(),by={};for(const b of L)(by[b[3]]??=[]).push(b);const M_=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),one=V(1,1,1),all=new THREE.InstancedMesh(o.glass,glassM,L.length);let n=0;for(const i in by){const I=new THREE.InstancedMesh(o.bus,busMat(+i),by[i].length);by[i].forEach((b,j)=>{q.setFromEuler(e.set(0,b[2]*Math.PI/180,0));M_.compose(V(b[0],hgt(b[0],-b[1])+.02,-b[1]),q,one);I.setMatrixAt(j,M_);all.setMatrixAt(n++,M_)});I.castShadow=I.receiveShadow=true;I.computeBoundingSphere();to.add(I)}all.computeBoundingSphere();to.add(all)}
const PAINT={car1:[0xe9e8e4,'sedan'],car2:[0xa3120d,'hatch'],car3:[0x2a4a66,'hatch'],car4:[0x8d9094,'suv'],car5:[0x14171b,'sedan'],police:[0xf2f2ee,'suv']},ck_={},trimM=()=>ck_.t??=new THREE.MeshStandardMaterial({map:stex('cartrim.jpg'),roughness:.42,metalness:.12,envMap:ENV,envMapIntensity:1}),cGlass=()=>ck_.g??=new THREE.MeshStandardMaterial({color:0x07090a,roughness:.04,metalness:.15,envMap:ENV,envMapIntensity:1.9});
async function newCar(k){const[col,b]=PAINT[k],o=await(ck_[b]??=kit('car_'+b).catch(e=>{delete ck_[b];throw e})),G_=new THREE.Group(),P={map:stex(`car_${b}.jpg`),color:col,roughness:.34,metalness:.18,envMap:ENV,envMapIntensity:1.15},pm_=ck_['p'+k]??=LOW?new THREE.MeshStandardMaterial(P):new THREE.MeshPhysicalMaterial({...P,clearcoat:1,clearcoatRoughness:.05});for(const[n,m]of[['paint',pm_],['trim',trimM()],['glass',cGlass()]])if(o[n]){const q=new THREE.Mesh(o[n],m);q.castShadow=n!=='glass';q.receiveShadow=true;G_.add(q)}return G_}
let roomM=null;async function shopSet(k,to){const o=await kit('shop_'+k);roomM??=[new THREE.MeshStandardMaterial({map:stex('stand.jpg'),roughness:.72,envMap:ENV,envMapIntensity:.8}),new THREE.MeshStandardMaterial({map:stex('shops.jpg'),emissiveMap:stex('shops.jpg'),emissive:0xffffff,emissiveIntensity:.62,color:0x8a8a8a,roughness:.5,envMap:ENV,envMapIntensity:.35})];for(const n in o){const m=new THREE.Mesh(o[n],roomM[n==='rooms'?1:0]);m.receiveShadow=true;m.castShadow=n!=='rooms'&&!LOW;to.add(m)}}
let thM=null;const steam=[];
async function thattu(x,z,rot=0){const o=await kit('thattu'),G_=new THREE.Group();thM??=(()=>{const a=stex('thattu.jpg'),l=stex('thattu_l.jpg');return{t_matt:new THREE.MeshStandardMaterial({map:a,emissiveMap:l,emissive:0xffffff,emissiveIntensity:.95,roughness:.68,envMap:ENV,envMapIntensity:.8,side:THREE.DoubleSide}),t_metal:new THREE.MeshStandardMaterial({map:a,emissiveMap:l,emissive:0xffffff,emissiveIntensity:.7,roughness:.24,metalness:.85,envMap:ENV,envMapIntensity:1.6,side:THREE.DoubleSide}),t_bulb:new THREE.MeshBasicMaterial({color:new THREE.Color(6,4.4,2.2)})}})();
 for(const k in o){const m=new THREE.Mesh(o[k],thM[k]);m.castShadow=k==='t_matt';m.receiveShadow=true;G_.add(m)}
 const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.5,'#fff6');g.addColorStop(1,'#fff0');q.fillStyle=g;q.fillRect(0,0,64,64);const T_=new THREE.CanvasTexture(c),pool=new THREE.Mesh(new THREE.PlaneGeometry(5.4,5.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:T_,color:0xff9a45,transparent:true,opacity:.20,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-3}));pool.position.set(-.8,.03,0);G_.add(pool);
 for(const[a,b,e]of[[.10,1.62,.80],[.10,1.24,-.02]])for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T_,fog:false,color:0xfff2e0,transparent:true,opacity:0,depthWrite:false}));s.userData=[a,b,e,i/3];G_.add(s);steam.push(s)}
 const mc=document.createElement('canvas');mc.width=360;mc.height=200;const w=mc.getContext('2d');w.fillStyle='#0e1a15';w.fillRect(0,0,360,200);w.fillStyle='#f3ecd8';w.font='600 34px Anek,sans-serif';[['ചായ','10'],['പഴംപൊരി','12'],['ദോശ, ഓംലറ്റ്','40'],['കല്ലുമ്മക്കായ','60']].forEach(([a,b],i)=>{w.textAlign='left';w.fillText(a,22,46+i*44);w.textAlign='right';w.fillText('₹'+b,338,46+i*44)});const mt=new THREE.CanvasTexture(mc);mt.colorSpace=THREE.SRGBColorSpace;const mn=new THREE.Mesh(new THREE.PlaneGeometry(.68,.37),new THREE.MeshStandardMaterial({map:mt,roughness:.9,emissiveMap:mt,emissive:0x777777}));mn.rotation.y=-Math.PI/2;mn.position.set(-.492,.66,0);G_.add(mn);
 G_.rotation.y=rot;G_.position.set(x,ground(x,z,hgt(x,z)+.8),z);scene.add(G_);return G_}
const steamT=()=>{for(const s of steam){const[a,b,e,k]=s.userData,t=(uT.value*.32+k)%1;s.position.set(a+Math.sin(t*5+k*9)*.05,b+t*.75,e+Math.cos(t*4+k*7)*.04);s.scale.setScalar(.14+t*.42);s.material.opacity=.20*Math.sin(Math.PI*t)}};
async function standSet(to){const o=await kit('stand'),d=stex('decal.webp'),M_={stand:new THREE.MeshStandardMaterial({map:stex('stand.jpg'),roughness:.72,envMap:ENV,envMapIntensity:.75}),decal:new THREE.MeshStandardMaterial({map:d,transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),puddle:new THREE.MeshStandardMaterial({map:d,color:0x1b1d22,transparent:true,opacity:.93,depthWrite:false,roughness:.03,metalness:.25,envMap:ENV,envMapIntensity:1.5,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})};
 for(const k in o){const m=new THREE.Mesh(o[k],M_[k]);m.receiveShadow=true;m.castShadow=k==='stand';m.renderOrder=k==='decal'?1:k==='puddle'?2:0;to.add(m)}}
function zoneDrop(k){const o=Z[k];delete Z[k];scene.remove(o.g);o.g.traverse(m=>{if(m.isMesh){if(m.isInstancedMesh&&m.geometry.attributes.uv){m.dispose();return}m.geometry.dispose();if(m.material.map?.isCanvasTexture)m.material.map.dispose();m.material.dispose()}});for(const n in mats)if(n.endsWith('_'+k)){mats[n].dispose();delete mats[n]}lmZ[k]?.dispose();delete lmZ[k]}
let zt=0,zq=false;function zoneTick(dt){if((zt-=dt)>0)return;zt=.35;cellTick();const p=cine.list?cam.position:pl.p;let near_=null;for(const k in W.zones){const d=zd(k,p);if(!Z[k]&&d<(LITE?55:LOW?75:150)&&!zq){zq=true;zoneLoad(k).finally(()=>zq=false)}else if(Z[k]?.ok&&!hold.on&&d>(LITE?85:LOW?120:240))zoneDrop(k);if(d<12&&!Z[k]?.ok)near_=k}$('zl').hidden=!near_||G.mode==='title'}
const zoneReady=(x,z)=>Promise.all(Object.keys(W.zones).filter(k=>zd(k,{x,z})<30).map(zoneLoad));
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.25,'#ffffff66');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
function glow(p,s,c,o=.5){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));m.position.copy(p);m.scale.setScalar(s);scene.add(m);return m}

// ---------- characters
// ---------- scanned props
const PMAT={p_pot1:{metalness:.75,roughness:.38},p_pot2:{metalness:.75,roughness:.34},p_vintage_oil_lamp:{metalness:.35,roughness:.35},p_street_lamp_01:{metalness:.5,roughness:.5},p_chair:{roughness:.42},p_tea:{roughness:.22},p_cannon:{metalness:.25,roughness:.62},p_chest:{metalness:.15,roughness:.6},p_barrel:{roughness:.68},p_fernA:{side:THREE.DoubleSide,roughness:.6},p_dutch_ship_medium_sails:{side:THREE.DoubleSide}};
const pm={};function pmat(n){if(pm[n])return pm[n];if(/bulb/.test(n))return pm[n]=mat('glow');if(/glass/.test(n))return pm[n]=new THREE.MeshStandardMaterial({color:0xfff2dc,transparent:true,opacity:.28,roughness:.08,envMap:ENV,envMapIntensity:1.4,depthWrite:false});
 const m=new THREE.MeshStandardMaterial({map:tex(n+'.jpg'),normalMap:tex(n+'_n.jpg',{srgb:0}),roughness:.8,envMap:ENV,envMapIntensity:.75,...PMAT[n]});m.normalScale.set(1,-1);if(n==='p_doorL')m.color.set(0xd8c4b0);return pm[n]=m}
const SHADE=new Set(['oil','basket','pot2','crate2','table']); // things that also stand indoors stay lit by the lamps there
function placeProps(D){D.scene.updateMatrixWorld(true);D.scene.traverse(o=>{if(!o.isMesh||o.userData.fx)return;const q=o.geometry.clone();for(const k in q.attributes){const a=q.attributes[k];if(a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute)continue;const f=new Float32Array(a.count*a.itemSize);for(let n=0;n<a.count;n++)for(let c=0;c<a.itemSize;c++)f[n*a.itemSize+c]=a.getComponent(n,c);q.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}q.applyMatrix4(o.matrixWorld);q.computeBoundingBox();q.computeBoundingSphere();o.geometry=q;o.userData.fx=1;});D.scene.traverse(o=>{o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix()});D.scene.updateMatrixWorld(true);for(const o of D.scene.children){if(!o.name.startsWith('prop_'))continue;const a=[];o.traverse(m=>m.isMesh&&a.push(m));PROP[o.name.slice(5)]=a}
 for(const n in W.props)for(const m of PROP[n])instC(m.geometry,pmat(m.material.name),W.props[n],p=>[V(p[0],p[2],-p[1]),p[3]*Math.PI/180,p[4]],n!=='fernA',70,LOW?120:300);
 // ferns among the bushes, and a trading ship riding at anchor
 const L=W.inst.bush.filter((p,i)=>i%2).concat(W.inst.tree.slice(0,28).map((p,i)=>[p[0]+1.1*Math.cos(i),p[1]+1.1*Math.sin(i),p[2]+.05,p[3],1]));for(const[n,k]of[['fernA',0],['fernB',1]])for(const m of PROP[n])instC(m.geometry,pmat(m.material.name),L.filter((p,i)=>i%2===k),p=>[V(p[0],hgt(p[0],-p[1])-.04,-p[1]),p[3],1.25+p[4]*.5],false,70,LOW?45:110);
 ship=new THREE.Group();for(const m of PROP.ship)ship.add(new THREE.Mesh(m.geometry,pmat(m.material.name)));ship.position.set(-262,-.3,34);ship.rotation.y=2.5;ship.scale.setScalar(1.75);scene.add(ship)}
let ship;const propGroup=n=>{const g=new THREE.Group();for(const m of PROP[n]){const o=new THREE.Mesh(m.geometry,pmat(m.material.name));o.castShadow=o.receiveShadow=true;g.add(o)}return g};
function clone(n){const o=N[n].clone(true);o.position.set(0,0,0);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o}
// ---------- people: motion-captured, dressed for Thalassery
const SK={a:0xc4aa98,b:0x9a7a62,c:0x5f4436,d:0xb89a86,e:0xc4aa98,f:0xc4aa98,g:0xb09078},TONE=[[1,1,1],[.84,.76,.70],[.68,.58,.50],[.50,.40,.33]],DYE=[0x9fb6c4,0xe9e4d8,0x3f7fb5,0x2f9a94,0x5b9a4a,0xd8b23a,0xd9822b,0xb8436a,0x7c5bb0,0x34383f],AVR=/^(m[yo][0-6]|f[yo][0-2]|mk[01]|fk0)[0-3][0-4][0-9]$/;
const mulc=(c,t)=>new THREE.Color(c).multiply(new THREE.Color(...t)).getHex(),norm=s=>{if(AVR.test(s))return s;const m=/^([mf])([kyo])(.)(.)(.)(.)$/.exec(s);if(!m)return'my0000';const[,x,a,f,t,d,c]=m,F=a==='k'?(x==='m'?2:1):x==='m'?7:3,D=a==='k'?(x==='m'?2:3):5;return x+a+Math.min(+f||0,F-1)+t+Math.min(+d||0,D-1)+c},
 lookOf=s=>({av:s,x:s[0],age:s[1],h:s[0]==='m'&&s[1]!=='k'?'abcdefg'[+s[2]]:s[0]==='f'&&s[1]!=='k'?'hij'[+s[2]]:s[0]==='m'?'no'[+s[2]]:'l',tone:+s[3],dress:+s[4],tint:DYE[+s[5]]}),
 someAv=h=>norm((h&1?'m':'f')+'yyyyo'[(h>>1)%5]+((h>>4)%7)+(1+(h>>7)%3)+((h>>9)%5)+((h>>12)%10));
const LOOK={hero:{h:'a',top:'shirt',tint:0x9fb6c4,low:'mundu'},guard:{h:'b',top:'shirt',tint:0x8d7c58,low:'trousers',lt:0x73613f},fisher:{h:'c',top:'tee',tint:0x6d7f8a,low:'lungi'}};
const hm={};function hmat(n,tint=0xffffff,o={}){const k=n+tint;if(hm[k])return hm[k];const nr=n==='mundu'||n==='lungi'?'cloth_n':n+'_n',m=new THREE.MeshPhysicalMaterial({map:tex('h_'+n+'.jpg'),normalMap:tex('h_'+nr+'.jpg',{srgb:0}),color:tint,roughness:.82,envMap:ENV,envMapIntensity:1.45,...(LOW?{side:o.side??THREE.FrontSide}:o)});{const v=nr==='cloth_n'?.45:1.25;m.normalScale.set(v,-v)}return hm[k]=m}
const CLOTH={sheen:.35,sheenRoughness:.7,sheenColor:new THREE.Color(.5,.5,.48),side:THREE.DoubleSide},SKIN={roughness:.52,sheen:.15,sheenRoughness:.45,sheenColor:new THREE.Color(.4,.2,.14)};
const PACK={},packs={};function pack(k){return packs[k]??=(k==='men'?Promise.resolve(PEOPLE):fetch(`./people_${k}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(unpack)).then(p=>PACK[k]=p).catch(()=>{delete packs[k];return null})}
const packOf=L=>!L.av?'men':L.age==='k'?(L.x==='m'?'boy':'girl'):L.x==='m'?'men':'women';
const HAIR={roughness:.55,alphaTest:.42,side:THREE.DoubleSide},GOLD={metalness:.85,roughness:.3},WHITE=0xffffff;
function mat2(map,nr,tint,o={}){const k=map+'|'+tint;if(hm[k])return hm[k];const m=new THREE.MeshPhysicalMaterial({map:map?tex('h_'+map):null,normalMap:nr?tex('h_'+nr,{srgb:0}):null,color:tint,roughness:.82,envMap:ENV,envMapIntensity:.85,...(LOW?{side:o.side??THREE.FrontSide,alphaTest:o.alphaTest??0,metalness:o.metalness??0,roughness:o.roughness??.82}:o)});if(nr){const v=nr.startsWith('cloth')?.45:1.1;m.normalScale.set(v,-v)}return hm[k]=m}
// what each person wears: material name in the model -> cloth
function outfit(L){const u={},T=L.tint,cl=(n,map,c=WHITE,nr='cloth_n.jpg')=>u[n]=mat2(map,nr,c,CLOTH),sk=(n,map,c=WHITE)=>u[n]=mat2(map+'.jpg',map+'_n.jpg',mulc(c,TONE[L.tone||0]),SKIN),old=L.age==='o',dk=c=>new THREE.Color(c).multiplyScalar(.62).getHex();
 const CREAM=0xfff3dc,ZARI='zari.jpg',SILK='silk.jpg',BUTTA='butta.jpg';
 if(packOf(L)==='men'){const d=L.av?L.dress:-1,top=L.av?(d===2?'tee':'shirt'):L.top,low=L.av?['mundu','mundu','lungi','lungi','trousers'][d]:L.low,tint=d===1?0xf2e6cc:T,hc=L.h==='a'?0xcdb9aa:L.h>'c'?0xe2d2c6:WHITE;
  if(old)u['head_'+L.h]=mat2(`head_${L.h}_g.jpg`,`head_${L.h}_n.jpg`,mulc(hc,TONE[L.tone||0]),SKIN);else u['head_'+L.h]=hmat('head_'+L.h,mulc(hc,TONE[L.tone||0]),SKIN);
  u[top]=hmat(top,tint,CLOTH);u.shoes=hmat('shoes',0x8a6f5c,{roughness:.6});u[low==='trousers'?'trousers':'mundu']=hmat(low,L.lt||(L.av&&low==='trousers'?0x5d6470:WHITE),CLOTH);u[top==='tee'?'skin_tee':'skin_shirt']=hmat(top==='tee'?'skin_tee':'skin_shirt',mulc(SK[L.h],TONE[L.tone||0]),SKIN);
  if(d===1){cl('jubba',SILK,tint);cl('melmundu',SILK,CREAM);cl('melmunduz',ZARI)}return u}
 if(L.x==='f'&&L.age!=='k'){const d=L.dress;if(d===3){u.k_cloth=mat2('k_body.jpg','k_body_n.jpg',T,CLOTH);sk('k_hand','k_body');sk('k_face','k_head');u.k_scarf=mat2('k_head.jpg','k_head_n.jpg',CREAM,CLOTH);u.k_fringe=mat2('k_fringe.webp',null,CREAM,HAIR);u.k_shoes=mat2('k_body.jpg',null,0x4a3a30,{roughness:.6});return u}
  if(d===4){u.p_cloth=mat2('p_body.jpg','p_body_n.jpg',WHITE,CLOTH);sk('p_hand','p_body');sk('p_face','p_head');return u}
  u['head_'+L.h]=mat2(`head_${L.h}${old?'_g':''}.jpg`,`head_${L.h}_n.jpg`,mulc(WHITE,TONE[L.tone||0]),SKIN);u['hair_'+L.h]=mat2(`${old?'hgrey':'hair'}_${L.h}.webp`,null,WHITE,HAIR);sk('f_skin','f_body');u.gold=mat2(null,null,0xd9a23c,GOLD);u.f_shoes=mat2('f_body.jpg','f_body_n.jpg',0x6a4a36,{roughness:.6});
  const body=(n,c)=>u[n]=mat2('f_body.jpg','f_body_n.jpg',c,CLOTH);
  if(d===2){body('f_top',T);cl('f_kurta',SILK,T);cl('f_kurtaz',ZARI);body('f_pants',CREAM);cl('f_shawl',SILK,CREAM);cl('f_shawlz',SILK,dk(T))}
  else{const s=d===0;body('f_top',s?T:dk(T));cl('f_skirt',s?SILK:BUTTA,s?CREAM:T);cl('f_skirtz',ZARI);cl('f_drape',s?SILK:BUTTA,s?CREAM:T);cl('f_drapez',ZARI);if(s&&L.h==='h')u.f_flower=mat2(null,null,0xfffbef,{roughness:.7})}return u}
 const girl=L.x==='f',B=girl?'cf001_body':'cm001_body',d=L.dress;if(girl&&d===1){u.ck_cloth=mat2('ck_body.jpg','ck_body_n.jpg',T,CLOTH);sk('ck_hand','ck_body');sk('ck_head','ck_head');u.ck_shoes=mat2('ck_body.jpg',null,0x4a3a30,{roughness:.6});return u}
 sk('head_'+L.h,'head_'+L.h);sk('c_skin',B,L.h==='o'?0x6b4a3a:WHITE);u.c_shoes=mat2(B+'.jpg',B+'_n.jpg',0xb09880,{roughness:.6});u.c_top=mat2(B+'.jpg',B+'_n.jpg',girl&&d===0?dk(T):T,CLOTH);
 if(d===0){cl('c_skirt',girl?BUTTA:'mundu.jpg',girl?T:WHITE);if(!girl)cl('c_skirt',SILK,CREAM);cl('c_skirtz',ZARI);if(girl)u.gold=mat2(null,null,0xd9a23c,GOLD)}else u.c_low=mat2(B+'.jpg',B+'_n.jpg',WHITE,CLOTH);return u}
function fill(P,K,L){const m=cloneSkinned(K.scene),use=outfit(L);if(P.m){P.m.removeFromParent();P.mx.stopAllAction()}P.m=m;P.b={};P.g.add(m);const kill=[];m.traverse(o=>{if(o.isBone)P.b[o.name.replace('mixamorig','')]=o;if(o.isMesh){const u=use[o.material.name];if(!u)kill.push(o);else{o.material=u;o.castShadow=o.receiveShadow=true;o.frustumCulled=false}}});kill.forEach(o=>o.removeFromParent());
 P.mx=new THREE.AnimationMixer(m);P.a={};P.w={Idle:1,Walk:0,Run:0,Talk:0,Wave:0};for(const c of K.animations){if(!(c.name in P.w))continue;const a=P.a[c.name]=P.mx.clipAction(c);a.play();a.setEffectiveWeight(c.name==='Idle'?1:0)}P.a.Idle.time=Math.random()*8;P.old=L.age==='o'}
const crowd=new Set();
// nobody stands inside anybody else
function apart(p,dt){for(const P of crowd){if(!P.g.parent){crowd.delete(P);continue}if(P===hero||!P.g.visible||P.m===hero?.m)continue;const q=P.g.position;if(Math.abs(q.y-p.y)>1.3)continue;let x=p.x-q.x,z=p.z-q.z,d=Math.hypot(x,z);const R_=.72;if(d>=R_)continue;if(d<.02){x=Math.sin(P.g.rotation.y);z=Math.cos(P.g.rotation.y);d=1}const k=(R_-Math.min(d,R_))||R_;if(d===1){p.x=q.x+x*R_;p.z=q.z+z*R_}else{p.x+=x/d*k;p.z+=z/d*k}push(p,.35)}}
function person(look){const L=typeof look==='string'?LOOK[look]:look,g=new THREE.Group(),P={g,bend:0,L},k=packOf(L);scene.add(g);crowd.add(P);if(PACK[k]||k==='men')fill(P,PACK[k]||PEOPLE,L);else{fill(P,PEOPLE,{...LOOK.hero});P.m.visible=false;P.ready=pack(k).then(async K=>{if(P.gone)return;if(!K){P.m.visible=true;return}fill(P,K,L);P.m.visible=false;try{await Promise.race([R.compileAsync(P.m,cam,scene),new Promise(r=>setTimeout(r,4000))])}catch{}P.m.visible=true})}return P}
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),ax=V();
function turn(P,n,axis,a){const b=P.b[n];if(!b)return;ax.copy(axis).applyQuaternion(P.g.quaternion);q1.setFromAxisAngle(ax,a);b.parent.getWorldQuaternion(q2);b.quaternion.premultiply(q2.clone().invert().multiply(q1).multiply(q2));b.updateMatrixWorld(true)}
const AX=V(1,0,0);
function pose(P,sp,dt,air){if(P===hero&&P.b?.Head&&P.b.Head.scale.x<.5&&!(G.auto&&cv.in))P.b.Head.scale.setScalar(1);if(P.g.rotation.x||P.g.rotation.z)P.g.rotation.x=P.g.rotation.z=0;const r=sst(sp,2.1,3.6),mv=sst(sp,.12,.7),w=P.w,k=Math.min(1,dt*9),wave=P.wt>0?1:0,talk=P.tk>0&&!wave?1:0;if(P.tk>0)P.tk-=dt;const T={Run:mv*r,Walk:mv*(1-r),Wave:(1-mv)*wave,Talk:(1-mv)*talk};T.Idle=Math.max(0,1-T.Run-T.Walk-T.Wave-T.Talk);
 for(const n in w){w[n]=lerp(w[n],T[n],k);P.a[n].setEffectiveWeight(w[n])}const A=P.a;A.Walk.timeScale=clamp(sp/1.42,.6,1.7);A.Run.timeScale=clamp(sp/4.1,.7,1.5);if(w.Walk>.01&&w.Run>.01)A.Run.time=(A.Walk.time/A.Walk.getClip().duration)*A.Run.getClip().duration;
 P.mx.update(air?dt*.25:dt);if(P.old){P.g.updateMatrixWorld(true);turn(P,'Spine1',AX,.13);turn(P,'Neck',AX,-.07)}if(P.say>.01)body_.jaw(P,P.say*.26);if(P.bend>0){P.bend=Math.max(0,P.bend-dt*1.8);P.g.updateMatrixWorld(true);const s=Math.sin(Math.min(1,P.bend)*Math.PI);turn(P,'Spine',AX,s*.75);turn(P,'RightArm',AX,-s*.8);turn(P,'LeftArm',AX,-s*.6)}}
const body_=Body(THREE);function seat(P,p,y,mode,base){const far=Math.hypot(p.x-au.p.x,p.z-au.p.z);if(mode)body_.sit(P,base||p,y,mode);else if(far>.3&&far<.95)body_.sit(P,au.p,y,'ride');else body_.sit(P,p,y,'drive')}
let plateT;const trimDraw=(x,s)=>{x.clearRect(0,0,512,512);const G=x.createLinearGradient(0,40,0,210);G.addColorStop(0,'#5d6664');G.addColorStop(.5,'#8f9a96');G.addColorStop(1,'#3c4442');x.fillStyle='#3a2c12';x.beginPath();x.roundRect(98,34,316,164,26);x.fill();x.fillStyle=G;x.beginPath();x.roundRect(108,44,296,144,18);x.fill();x.fillStyle='#ffffff22';x.beginPath();x.moveTo(150,44);x.lineTo(230,44);x.lineTo(150,188);x.lineTo(112,188);x.fill();x.setLineDash([7,6]);x.lineWidth=2;x.strokeStyle='#f3d489';x.beginPath();x.roundRect(103,39,306,154,22);x.stroke();x.setLineDash([]);
 x.textAlign='center';x.textBaseline='middle';let z=62;do{x.font=`800 ${z}px Anek,sans-serif`;z-=3}while(z>20&&x.measureText(s).width>430);x.lineWidth=8;x.lineJoin='round';x.strokeStyle='#fff3cf';x.strokeText(s,256,262);x.fillStyle='#8c1a12';x.fillText(s,256,262);
 x.fillStyle='#e8b52a';x.beginPath();x.roundRect(118,350,276,74,7);x.fill();x.strokeStyle='#15120c';x.lineWidth=4;x.beginPath();x.roundRect(123,355,266,64,5);x.stroke();x.fillStyle='#15120c';x.font='750 45px Anek,sans-serif';x.fillText('KL 58 T 1708',256,390)};
function autoTrim(){const c=document.createElement('canvas');c.width=c.height=512;trimDraw(c.getContext('2d'),'തലശ്ശേരി');const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=aniso;return T}
let autoM=null;const autoKit=()=>autoKit.p??=kit('auto').then(o=>{const a=stex('auto.jpg');autoM={t_paint:LOW?new THREE.MeshStandardMaterial({map:a,roughness:.36,metalness:.1,envMap:ENV,envMapIntensity:1.2}):new THREE.MeshPhysicalMaterial({map:a,roughness:.42,clearcoat:1,clearcoatRoughness:.08,envMap:ENV,envMapIntensity:1.1}),t_matt:new THREE.MeshStandardMaterial({map:a,roughness:.74,envMap:ENV,envMapIntensity:.75,side:THREE.DoubleSide}),t_metal:new THREE.MeshStandardMaterial({map:a,roughness:.2,metalness:.9,envMap:ENV,envMapIntensity:1.7}),t_lamp:new THREE.MeshStandardMaterial({map:a,emissiveMap:a,emissive:0xffffff,emissiveIntensity:.55,roughness:.15,envMap:ENV,envMapIntensity:1}),t_glass:new THREE.MeshStandardMaterial({color:0xbfd4d8,roughness:.04,transparent:true,opacity:.13,depthWrite:false,envMap:ENV,envMapIntensity:2.2,side:THREE.DoubleSide})};return o}).catch(e=>{autoKit.p=null;throw e});

function wear(s,keep=true){if(!AVR.test(s))return;net.av=s;if(keep)try{localStorage.setItem('tly-av',s)}catch{}const o=hero;hero=person(lookOf(s));if(o){hero.g.position.copy(o.g.position);hero.g.rotation.copy(o.g.rotation);for(const c of[...o.g.children])if(c!==o.m)hero.g.add(c);if(hero.ready){const n=hero;hero.g.visible=false;hero.ready.then(()=>{scene.remove(o.g);n.g.visible=!G.auto})}else scene.remove(o.g)}}
let avOpen=null;function avatarPage(){if(avOpen||G.auto)return;const back=G.mode,q=$('av'),hudWas=$('hud').hidden,titleWas=$('title').hidden;$('hud').hidden=true;$('title').hidden=true;keys.clear();st.x=st.y=0;pl.v=0;
 const set=(i,c)=>{const s=[...net.av];s[i]=c;wear(norm(s.join('')));draw_()},hex=c=>'#'+new THREE.Color(c).getHexString();
 const shot=()=>{const w=innerWidth>innerHeight,p=pl.p,a=avOpen.y,f=V(Math.sin(a),0,Math.cos(a)),r=V(f.z,0,-f.x),d=w?3.3:4.5,k=w?.62:0,h=w?1.02:.62;return[V(p.x+f.x*d+r.x*k,p.y+1.25,p.z+f.z*d+r.z*k),V(p.x+f.x*d+r.x*k,p.y+1.25,p.z+f.z*d+r.z*k),V(p.x+r.x*k,p.y+h,p.z+r.z*k),V(p.x+r.x*k,p.y+h,p.z+r.z*k),w?36:34,1e6]};
 function draw_(){const s=net.av,row=(l,h)=>`<div class="ar"><span>${l}</span><div>${h}</div></div>`,sw=(i,c,on,st,lb='')=>`<button data-i="${i}" data-c="${c}" aria-pressed="${on}" style="${st}" aria-label="${lb||c}">${lb}</button>`,A=t.av;const kid=s[1]==='k',DR=A.d[s[0]+(kid?'k':'a')],NF=kid?(s[0]==='m'?2:1):s[0]==='m'?7:3,own=s[0]==='f'&&(kid?s[4]==='1':s[4]>'2'),btn=(i,L)=>L.map(([c,l])=>sw(i,c,s[i]===String(c),'',l)).join(''),top=q.scrollTop;q.innerHTML=`<h2>${A.t}</h2>`+row(A.g,btn(0,[['m',A.gl[0]],['f',A.gl[1]]]))+row(A.a,btn(1,[['k',A.al[0]],['y',A.al[1]],['o',A.al[2]]]))+row(A.w,btn(4,DR.map((l,i)=>[i,l])))+(s==='x'||s[0]==='f'&&!kid&&s[4]==='4'?'':row(A.c,DYE.map((c,i)=>sw(5,i,+s[5]===i,`background:${hex(c)}`)).join('')))+(NF>1&&!own?row(A.f,btn(2,Array.from({length:NF},(_,i)=>[i,i+1]))):'')+row(A.s,TONE.map((c,i)=>sw(3,i,+s[3]===i,`background:${hex(mulc(0xd9a988,c))}`)).join(''))+`<button class="go" id="avd">${t.ok}</button>`;q.scrollTop=top;
  q.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>set(+b.dataset.i,b.dataset.c));$('avd').onclick=()=>{q.hidden=true;avOpen=null;cine.list=null;fit();$('hud').hidden=hudWas;$('title').hidden=titleWas;life?.avSaved()}}
 avOpen={y:pl.yaw,shot};q.hidden=false;draw_();film([shot()],null);document.body.classList.remove('film')}
function newAuto(ws){const a=new THREE.Group(),old=clone('auto');a.add(old);plateT??=autoTrim();const tr=new THREE.Mesh(new THREE.PlaneGeometry(1.06,1.06),new THREE.MeshStandardMaterial({map:plateT,roughness:.6,transparent:true,alphaTest:.02,envMap:ENV,envMapIntensity:.7,polygonOffset:true,polygonOffsetFactor:-2}));tr.position.set(0,1.05,-1.141);tr.rotation.set(0,Math.PI,0);a.add(tr);for(const[x,z]of[[0,.93],[-.56,-.6],[.56,-.6]]){const w=clone('wheel');w.position.set(x,.24,z);a.add(w);ws.push(w)}scene.add(a);
 autoKit().then(o=>{const G_=new THREE.Group();for(const k in o){const m=new THREE.Mesh(o[k],autoM[k]);m.castShadow=k!=='t_glass';m.receiveShadow=true;G_.add(m)}G_.visible=old.visible;old.removeFromParent();a.add(G_)}).catch(e=>console.warn('auto',e));return a}

// ---------- other players: everyone with the page open, through the page's live room
const KINDS=['barrel','crate1','pot2','basket'],propAt=k=>{const g=new THREE.Group(),o=propGroup(k),b=new THREE.Box3().setFromObject(o),h=b.max.y-b.min.y,s=k==='barrel'?1:clamp(.8/h,.8,2.6);o.scale.setScalar(s);o.position.set(-(b.min.x+b.max.x)/2*s,-b.min.y*s,-(b.min.z+b.max.z)/2*s);g.add(o);return g};
function clear(a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.3);for(let i=1;i<n;i++){const k=i/n,x=lerp(a.x,b.x,k),y=lerp(a.y,b.y,k),z=lerp(a.z,b.z,k);if(y<hgt(x,z)+.15)return false;for(const c of near(x,z))if(!c.off&&(!c.r||c.r>.3)&&y>c.lo&&y<c.hi&&inside(c,x,z,0))return false}return true}
const net={room:null,others:new Map(),wave:0,last:'',t:0},SHIRTS=[0x3f7fb5,0xd9822b,0x5b9a4a,0xb8436a,0x7c5bb0,0xd8b23a,0x2f9a94,0xc7543a];
const clean=s=>String(s??'').replace(/[\p{C}]/gu,c=>c==='\u200d'||c==='\u200c'?c:'').trim().slice(0,14);
function tag(name,col){const c=document.createElement('canvas'),g=c.getContext('2d'),f='700 44px Anek,"Noto Sans Malayalam",sans-serif';g.font=f;c.width=Math.ceil(g.measureText(name).width)+48;c.height=76;g.font=f;g.fillStyle='#2a1512cc';g.beginPath();g.roundRect(0,0,c.width,76,20);g.fill();g.fillStyle='#'+new THREE.Color(col).lerp(new THREE.Color(0xffffff),.45).getHexString();g.textBaseline='middle';g.fillText(name,24,42);const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(c.width/76*.3,.3,1);s.position.y=2.08;return s}
function addOther(id,v){let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;const col=SHIRTS[h%SHIRTS.length],av0=AVR.test(v)?v:someAv(h),P=person(lookOf(av0));const o={P,av:av0,col,p:V(),to:V(),yaw:0,ty:0,v:0,wave:0,wt:0,name:null,fresh:true,wh:[]};net.others.set(id,o);return o}
function dropOther(id){const o=net.others.get(id);if(!o)return;o.P.gone=true;o.lab?.material.map.dispose();o.lab?.material.dispose();scene.remove(o.P.g);if(o.pg)scene.remove(o.pg);if(o.au)scene.remove(o.au);net.others.delete(id)}
function onPeers(peers){const seen=new Set();for(const q of peers){if(q.sameTab||q.kind!=='viewer')continue;const g=q.presence?.g;if(!g||typeof g!=='object'||![g.x,g.y,g.z,g.r].every(Number.isFinite))continue;if(seen.size>=(LITE?6:LOW?10:16))break;seen.add(q.peer);
  const o=net.others.get(q.peer)??addOther(q.peer,g.v),n=clean(g.n)||t.anon;if(o.name!==n){if(o.lab){o.P.g.remove(o.lab);o.lab.material.map.dispose();o.lab.material.dispose()}const first=o.name===null;o.name=n;o.lab=tag(n,o.col);o.P.g.add(o.lab);if(first&&G.mode!=='title')say(t.joined(esc(n)),null,2600)}
  o.to.set(clamp(g.x,-160,325),clamp(g.y,-1,20),clamp(g.z,-190,465));o.ty=g.r;o.car=g.a===1;o.dis=g.a>1&&KINDS[g.a-2]?g.a-2:-1;if(Number.isFinite(g.w)&&g.w!==o.wave){if(!o.fresh)o.wt=2.4;o.wave=g.w}if(AVR.test(g.v)&&g.v!==o.av){o.av=g.v;const P=person(lookOf(g.v));if(o.lab)P.g.add(o.lab);P.g.rotation.copy(o.P.g.rotation);P.g.position.copy(o.P.g.position);scene.remove(o.P.g);o.P=P}life?.heard(o,g,o.fresh);if(o.fresh||o.p.distanceTo(o.to)>14){o.p.copy(o.to);o.yaw=o.ty}o.fresh=false}
 for(const id of[...net.others.keys()])if(!seen.has(id))dropOther(id);$('on').hidden=false;$('on').lastElementChild.textContent=seen.size+1}
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
function netTick(dt){for(const o of net.others.values()){if((o.dis??-1)!==(o.dk??-1)){if(o.pg)scene.remove(o.pg);o.pg=null;o.dk=o.dis;if(o.dis>=0){o.pg=propAt(KINDS[o.dis]);scene.add(o.pg)}}if(o.pg){o.p.copy(o.to);o.v=0;o.pg.position.copy(o.to);o.pg.rotation.y=o.ty;o.P.g.visible=false;if(o.au)o.au.visible=false;continue}const k=Math.min(1,dt*9),x=o.p.x,z=o.p.z;o.p.lerp(o.to,k);o.v=lerp(o.v,Math.hypot(o.p.x-x,o.p.z-z)/Math.max(dt,.001),Math.min(1,dt*8));let d=o.ty-o.yaw;o.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k;
  const far=Math.hypot(o.p.x-cam.position.x,o.p.z-cam.position.z)>(LOW?90:200);o.P.g.visible=!far;if(far&&!o.car)continue;pose(o.P,o.car?0:o.v,dt,false);if(o.car){o.au??=newAuto(o.wh);o.au.visible=true;o.au.position.copy(o.p);o.au.rotation.y=o.yaw;for(const w of o.wh)w.rotation.x+=o.v*dt/.24;seat(o.P,o.p,o.yaw)}else{if(o.au)o.au.visible=false;o.P.g.position.copy(o.p);o.P.g.rotation.y=o.yaw}
  o.P.wt=o.wt;if(o.wt>0)o.wt-=dt}
 hero.wt=net.wt;if(net.wt>0)net.wt-=dt;
 net.t+=dt;if(net.room&&G.mode!=='title'&&net.t>.08){net.t=0;const q=G.auto?au.p:pl.p,g={x:+q.x.toFixed(2),y:+q.y.toFixed(2),z:+q.z.toFixed(2),r:+(G.auto?au.yaw:pl.yaw).toFixed(2),a:G.auto?1:G.prop!=null?G.prop+2:0,w:net.wave,n:net.name,v:net.av,...(net.chat?{c:net.chat}:{})},s=JSON.stringify(g);if(s!==net.last){net.last=s;net.room.presence({g}).catch(()=>{})}}}
async function connect(){const c=window.claude;if(!c?.use)return;try{const r=await c.use('room');if(!r)return;net.room=r;$('wv').hidden=false;const off=()=>{net.room=null;$('on').hidden=$('wv').hidden=true;for(const id of[...net.others.keys()])dropOther(id)};r.onPeers(e=>onPeers(e.peers),off)}catch{}}

// ---------- state
let life=null,drive=null;
const G={hunt:false,step:0,coins:[],time:0,seq:[],dig:0,mode:'title',tea:0,auto:false};
const pl={p:V(1.2,0,60),v:0,vy:0,yaw:Math.PI,air:false}, cv={yaw:0,pitch:.12,d:3.5,y:0};
let hero,guard,fisher,auto,scope,chestA,chestB,scroll,coins=[],halos=[],mark,wheels=[],au={p:V(5.5,0,94.2),yaw:-Math.PI/2,v:0};
const COINS=[[-26,-26,14],[26,26,14],[26,-26,14],[-26,26,14],[-6,17,9],[-20,12,9],[-141,-92,4],[-100,-96,4],[-51,-72,3],[-34.2,-109.5,4],[14,-77.6,3],[48,20,3],[31,-109.6,3],[-53,2,3],[-11,-6,9]];
const QP=[()=>V(9.4,9.4,7.7),()=>V(0,8.3,-18.6),()=>V(-36,2.9,109.3),()=>V(-151.4,3.4,95),()=>V(-51.5,hgt(-51.5,-34),-34),null];
const save=()=>{const s={hunt:G.hunt,step:G.step,coins:G.coins,time:Math.round(G.time),lang,p:[pl.p.x,pl.p.y,pl.p.z]};try{localStorage.setItem('tly-nidhi',JSON.stringify(s))}catch{}return s};
let old=null;try{old=JSON.parse(localStorage.getItem('tly-nidhi'))}catch{}
window.claude?.hot?.snapshot?.(()=>G.mode==='title'?null:save());

// ---------- sound (all synthesised)
let AC,master,snd_=null,muted=false;
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch{return}master=AC.createGain();master.gain.value=muted?0:.8;master.connect(AC.destination);const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6}audio.n=b;
 snd_=Sound({G,pl,au,cam,W,look:()=>hd,ms:()=>life?.ms,road:(x,z)=>drive?.roadAt(x,z)});snd_.start(AC,master)}
function pluck(f,at,g=.09,l=1.6,ty='triangle'){if(!AC||!(f>0))return;const o=AC.createOscillator(),a=AC.createGain(),T=AC.currentTime+at;o.type=ty;o.frequency.value=f;a.gain.setValueAtTime(0,T);a.gain.linearRampToValueAtTime(g,T+.012);a.gain.exponentialRampToValueAtTime(.0005,T+l);o.connect(a).connect(master);o.start(T);o.stop(T+l+.05)}
const RAGA=[196,220,246.9,293.7,329.6,392,440,493.9]; // Mohanam
const chime=()=>[0,2,4,5,7].forEach((k,i)=>pluck(RAGA[k]*2,i*.09,.08,1.2)), bad=()=>{pluck(140,0,.12,.4,'sawtooth');pluck(120,.14,.12,.5,'sawtooth')};
function thud(v=.12,f=900){if(!AC)return;const s=AC.createBufferSource(),q=AC.createBiquadFilter(),a=AC.createGain(),T=AC.currentTime;s.buffer=audio.n;q.type='lowpass';q.frequency.value=f;a.gain.setValueAtTime(v,T);a.gain.exponentialRampToValueAtTime(.001,T+.11);s.connect(q).connect(a).connect(master);s.start(T,Math.random()*3,.13)}

// ---------- UI
const modal=$('modal'),pg=$('pg');let after=null;
function open(h,fn){pg.innerHTML=h;modal.hidden=false;keys.clear();st.x=st.y=0;after=fn;pg.scrollTop=0;pg.querySelector('button')?.focus({preventScroll:true})}
function shut(){modal.hidden=true;const f=after;after=null;f?.()}
const page=(i,fn)=>{open(`<h2>${t.dt[i]}</h2><p class="h">${t.d[i]}</p><button id="ok">${t.ok}</button>`,fn);$('ok').onclick=shut};
let sayT;function say(s,who,ms=4200){$('say').innerHTML=(who?`<b>${who}: </b>`:'')+s;$('say').hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>$('say').hidden=true,ms)}
const PLACES=[['കോട്ട','Fort',0,4],['കടൽപ്പാലം','Kadalpalam',-112,86],['പിയർ റോഡ്','Pier Road',-4,98],['റോസറി പള്ളി','Rosary Church',0,-50],['Stadium','Stadium',33,-92],['Sea View Park','Sea View Park',88,-176],['സൈദാർ പള്ളി','Saidar Palli',6,428],['ഓവർബറീസ് ഫോളി','Overbury’s Folly',30,-152],['ഓടത്തിൽ പള്ളി','Odathil Palli',100,122],['Paris Hotel','Paris Hotel',42,140],['ലോഗൻസ് റോഡ്','Logan’s Road',104,165],['Old Bus Stand','Old bus stand',97,62],['Bus Stand','Bus stand',194,226],['Railway Station','Railway station',262,142],['ലിബർട്ടി','Liberty',118,322],['മാൾ','Mall',30,342],['ജൂബിലി റോഡ്','Jubilee Road',46,268],['ടി.സി റോഡ്','TC Road',156,172],['തിരുവങ്ങാട്','Thiruvangad',236,425]];
const GO=[['fort',1.5,58],['pier',-58,95],['walk',-50.6,118],['paris',62,128],['oldbus',95,78],['bus',190,205],['station',248,146],['liberty',97,305],['mall',57,330],['temple',157,400],['saidar',-33,425],['stadium',46,-92],['folly',44,-146],['park',116,-170.5],['church',24,-50],['bakery',9.5,99.2],['tea',-9.8,90.8],['fish',-19.5,99.6],['stallb',183.6,232.5],['stalls',247.5,152.6]];
function choose(x,z,n){const p=G.auto?au.p:pl.p,d=Math.hypot(x-p.x,z-p.z);if(G.auto||d<130){shut();goTo(x,z,n);return}const c=20+Math.round(d/40)*5;open(`<h2>${esc(n||t.there)}</h2><p>${Math.round(d)} ${t.m}</p><button id="w1">${t.walkg}</button> <button id="w2">${t.autog} ₹${c}</button> <button id="no">${t.close}</button>`);$('no').onclick=shut;$('w1').onclick=()=>{shut();goTo(x,z,n)};$('w2').onclick=()=>{shut();if(life.L.cash<c){life.pay(c);return}if(drive.ride(x,z,()=>{dest=null}))life.pay(c)}}
function places(E){const b=document.createElement('div');b.className='pl';for(const[k,x,z]of GO){const e=document.createElement('button');e.textContent=t.gp[k];e.onclick=()=>choose(x,z,t.gp[k]);b.append(e)}pg.querySelector('.mz').before(b);let a=null;E.onpointerdown=e=>a=[e.clientX,e.clientY];E.onclick=e=>{if(!a||Math.hypot(e.clientX-a[0],e.clientY-a[1])>8)return;const r=E.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*690-260,z=(e.clientY-r.top)/r.height*690-200;const pin=GO.map(q=>[q,Math.hypot(q[1]-x,q[2]-z)]).sort((a,b)=>a[1]-b[1])[0];if(pin[1]<15){choose(pin[0][1],pin[0][2],t.gp[pin[0][0]]);return}if(x<-160||hgt(x,z)<.3&&!(x>-152&&Math.abs(z-95)<4))return;choose(x,z,'')}}
function mapPage(){open(`<h2>${t.map}</h2><div class="m mz"><canvas width="1380" height="1380"></canvas></div><p style="margin:0 0 14px;font-size:15px">${t.mapn}</p><button id="ok">${t.close}</button>`);$('ok').onclick=shut;
 const cE=pg.querySelector('canvas'),c=cE.getContext('2d'),X=x=>(x+260)*2,Z=z=>(z+200)*2,im=new Image();{const b=cE.parentNode,q=G.auto?au.p:pl.p,s=cE.clientWidth/1380;b.scrollLeft=X(q.x)*s-b.clientWidth/2;b.scrollTop=Z(q.z)*s-b.clientHeight/2}
 im.onload=()=>{c.drawImage(im,0,0,1380,1380);const L=(s,x,z)=>{c.font='800 27px Anek,sans-serif';c.textAlign='center';c.lineWidth=7;c.strokeStyle='#f0dfba';c.lineJoin='round';c.strokeText(s,X(x),Z(z));c.fillStyle='#7a2c1a';c.fillText(s,X(x),Z(z))};for(const[ml,en,x,z]of PLACES)L(lang==='ml'?ml:en,x,z);
  if(G.step>=4){c.strokeStyle='#c4201a';c.lineWidth=11;c.lineCap='round';const x=X(-51.5),z=Z(-34);c.beginPath();c.moveTo(x-18,z-18);c.lineTo(x+18,z+18);c.moveTo(x+18,z-18);c.lineTo(x-18,z+18);c.stroke()}
  for(const[k,x,z]of GO){const u=X(x),v=Z(z);c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u-26,v-26,u-20,v-54,u,v-54);c.bezierCurveTo(u+20,v-54,u+26,v-26,u,v);c.fillStyle='#d8341f';c.fill();c.lineWidth=4;c.strokeStyle='#fff6e3';c.stroke();c.beginPath();c.arc(u,v-36,7,0,7);c.fillStyle='#fff6e3';c.fill();if(/^(bakery|tea|fish|stall)/.test(k)){c.font='700 22px Anek,sans-serif';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#f0dfba';c.strokeText(t.gp[k],u,v+22);c.fillStyle='#4a2114';c.fillText(t.gp[k],u,v+22)}}
  if(!G.hs)for(const o of net.others.values()){c.beginPath();c.arc(X(o.p.x),Z(o.p.z),13,0,7);c.fillStyle='#'+new THREE.Color(o.col).getHexString();c.fill();c.lineWidth=5;c.strokeStyle='#fff6e3';c.stroke()}
  const p=G.auto?au.p:pl.p,y=G.auto?au.yaw:pl.yaw;c.save();c.translate(X(p.x),Z(p.z));c.rotate(Math.PI-y);c.scale(1.7,1.7);c.beginPath();c.moveTo(0,-26);c.lineTo(18,20);c.lineTo(0,10);c.lineTo(-18,20);c.closePath();c.fillStyle='#ffc35c';c.strokeStyle='#2a1512';c.lineWidth=5;c.fill();c.stroke();c.restore()};im.src='./tex/map.jpg';places(cE)}
function lockPage(){const n=[0,0,0];open(`<h2>${t.lock}</h2><p>${t.lockp}</p><div class="dials">${n.map((_,i)=>`<div><button data-i="${i}" data-d="1" aria-label="+">+</button><b>0</b><button data-i="${i}" data-d="9" aria-label="-">-</button></div>`).join('')}</div><p class="er" aria-live="polite"></p><button id="ok">${t.try}</button> <button id="no">${t.close}</button>`);
 pg.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;n[i]=(n[i]+ +b.dataset.d)%10;pg.querySelectorAll('.dials b')[i].textContent=n[i];thud(.2,2600)});$('no').onclick=shut;
 $('ok').onclick=()=>{if(n.join('')==='364'){chime();shut();G.step=2;chestA.open=1;setTimeout(()=>page(2,save),1500);hud()}else{bad();pg.querySelector('.er').textContent=t.bad}}}
function hud(){life?.chips();goalT();$('tt').innerHTML=t.title;$('tp').textContent=t.tag;$('stp').innerHTML=steps(lang);$('play').textContent=t.play;$('cont').textContent=t.cont;$('lang').textContent=t.lang;$('avb').textContent=t.av.t;$('nm').placeholder=t.name;$('nl').textContent=t.namel;$('wv').ariaLabel=t.wave;$('keys').textContent=t.keys;document.documentElement.lang=lang}
let nav=null,dest=null;const goAt=()=>dest?V(dest.x,ground(dest.x,dest.z,hgt(dest.x,dest.z)+1),dest.z):aimAt();const aimAt=()=>G.hunt?QP[G.step]?.():life?.target();
function goalT(){const q=G.ride?V(G.ride.x,0,G.ride.z):goAt(),p=G.auto?au.p:pl.p;const d=q?Math.round(Math.max(Math.hypot(q.x-p.x,q.z-p.z),drive?.left||0)):0,h=(G.ride?t.riding:dest?esc(dest.n||t.there):life?.goal()??t.goals[G.step])+(q?` <b>${d} ${t.m}</b>`:'');if(goalT.h!==h){goalT.h=h;$('goal').innerHTML=h}}
let back_=fell&&died.p?.length===3&&died.p.every(Number.isFinite)?died.p:null;
function start(cont){audio();if(cont&&old){G.hunt=!!old.hunt;G.step=clamp(old.step|0,0,5);G.coins=(old.coins||[]).filter(i=>COINS[i]);G.time=old.time||0;if(old.p?.every(Number.isFinite))pl.p.fromArray(old.p)}else{G.hunt=false;G.step=0;G.coins=[];G.time=0;pl.p.set(1.2,hgt(1.2,60)+.1,60);pl.yaw=Math.PI;if(back_){pl.p.fromArray(back_)}}
 G.seq=[];G.dig=0;G.auto=false;G.mode='play';G.tea=0;hero.g.visible=true;coins.forEach((c,i)=>c.visible=!G.coins.includes(i));chestA.open=G.step>=2?1:0;chestB.g.visible=G.step>=5;chestB.open=G.step>=5?1:0;chestB.g.position.y=hgt(-51.5,-34)-(G.step>=5?.12:.7);cv.yaw=0;$('title').hidden=true;$('hud').hidden=false;$('hud').style.display='';cine.list=null;cine.loop=false;hud();const b_=back_;back_=null;beat();if(b_){fit();say(lang==='ml'?'ഫോണിന് ഭാരം കുറച്ചു. നിന്നിടത്ത് നിന്ന് തുടരാം.':'Made lighter for your phone. Carry on from where you were.')}else if(!cont||!old){$('hud').hidden=true;hero.g.position.copy(pl.p);film([...S3(),closeUp()],()=>{$('hud').hidden=false;life.welcome();save()})}else{fit();life.welcome()}}
function win(){const c=chestB.g.position;film([[V(c.x+2.6,c.y+1.7,c.z+1.7),V(c.x+1.5,c.y+1.15,c.z+.9),V(c.x,c.y+.45,c.z),V(c.x,c.y+.4,c.z),30,2.5,.001]],null);G.step=5;chestB.open=1;chime();setTimeout(chime,700);life.gain(1000);save();hud();setTimeout(()=>{const m=Math.floor(G.time/60),s=String(Math.floor(G.time%60)).padStart(2,'0');open(`<h2>${t.wt}</h2><p class="h">${t.w(m+':'+s,G.coins.length,COINS.length)}</p><button id="ok">${t.wb}</button> <button id="no">${t.again}</button>`);$('ok').onclick=shut;$('no').onclick=()=>{shut();G.step=0;G.coins=[];coins.forEach(c=>c.visible=true);chestA.open=chestB.open=0;chestB.g.visible=false;G.dig=0;G.seq=[];hud();save();page(0)}},2600)}

// ---------- telescope
const sc={yaw:0,pitch:0,hold:0};
function look(on){if(on){G.mode='scope';sc.yaw=Math.atan2(DISC.x,DISC.z)-.12;sc.pitch=.06;sc.hold=0;hero.g.visible=false;$('lens').hidden=false;$('stick').style.visibility=$('jump').style.visibility='hidden';say(t.aim,null,6000)}else{G.mode='play';hero.g.visible=true;$('lens').hidden=true;$('stick').style.visibility=$('jump').style.visibility='';fit()}}
// ---------- interactions
let cur=null;
function find(){const hs=G.hunt?G.step:-1;const p=pl.p,d=(x,y,z,r)=>Math.hypot(p.x-x,p.z-z)<r&&Math.abs(p.y-y)<2.6;
 if(G.mode==='scope')return{l:t.a.leave,f:()=>look(false)};
 if(G.ride)return{l:t.skip,f:()=>drive.skip()};
 {const w=life?.find();if(w)return w}
 if(G.auto)return Math.abs(au.v)<2.5&&!(life?.ms?.on>=0)?{l:t.a.exit,f:()=>{G.auto=false;const s=V(Math.cos(au.yaw),0,-Math.sin(au.yaw));for(const k of[1.5,-1.5]){const x=au.p.x+s.x*k,z=au.p.z+s.z*k;if(!near(x,z).some(c=>c.hi>au.p.y+.5&&c.lo<au.p.y+1.6&&inside(c,x,z,.35))){pl.p.set(x,au.p.y+.1,z);break}}au.v=0}}:null;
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
addEventListener('keydown',e=>{if(!modal.hidden){if(e.code==='Escape'&&after===null)shut();return}if(G.mode==='title'||/^(ci|nm)$/.test(e.target.id))return;if(/^(Arrow|Space)/.test(e.code)||e.code==='Enter'&&life?.ms?.ringing)e.preventDefault();if(e.code==='Enter'&&life?.ms?.ringing&&!e.repeat){life.ms.answer();return}const cd=e.code||({w:'KeyW',a:'KeyA',s:'KeyS',d:'KeyD',e:'KeyE',' ':'Space'})[String(e.key).toLowerCase()]||e.key;if(avOpen)return;if(cine.list){filmEnd();return}keys.add(cd);life?.hint?.(cd);if((cd==='KeyE'||cd==='Enter')&&!e.repeat){e.preventDefault();cur?.f()}if(e.code==='Space'){e.preventDefault();jump()}if(e.code==='KeyM'&&!e.repeat)mapPage();if(e.code==='KeyH'&&!e.repeat&&G.auto)drive.horn()});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
const stick=$('stick'),kn=stick.firstElementChild;
function stk(e){const b=stick.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/50,y=(e.clientY-b.top-b.height/2)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}st.x=x;st.y=y;kn.style.transform=`translate(${x*46}px,${y*46}px)`}
stick.style.pointerEvents='auto';stick.onpointerdown=e=>{e.preventDefault();sid=e.pointerId;stick.setPointerCapture(sid);stk(e)};stick.onpointermove=e=>e.pointerId===sid&&stk(e);stick.onpointerup=stick.onpointercancel=()=>{sid=null;st.x=st.y=0;kn.style.transform=''};
const pts=new Map();let pinch=0;const zoomTo=d=>{cv.t=clamp(d,2.4,62)},ZS=[3.5,8,20,46];cv.t=cv.d;
$('c').tabIndex=-1;$('c').style.outline='none';const grab=()=>{if(!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')||document.activeElement.offsetParent===null){window.focus();$('c').focus({preventScroll:true})}};addEventListener('pointerup',()=>setTimeout(grab,0));$('c').onpointerdown=e=>{if(!avOpen&&cine.list&&!cine.loop){if(cine.t>.4||cine.i)filmEnd();return}pts.set(e.pointerId,[e.clientX,e.clientY]);try{$('c').setPointerCapture(e.pointerId)}catch{}if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=null;return}if(drag||pts.size>2)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,at:performance.now(),far:0}};
$('c').onpointermove=e=>{if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2&&!avOpen){const[a,b]=[...pts.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch>0&&n>0)zoomTo(cv.t*pinch/n);pinch=n;return}
 if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));if(avOpen){pl.yaw+=dx*.012;return}if(drag.far<7)return;if(G.mode==='scope'){sc.yaw-=dx*.0022;sc.pitch=clamp(sc.pitch-dy*.0014,-.05,.35)}else{cv.yaw-=dx*.0056;cv.pitch=clamp(cv.pitch+dy*.004,-.32,1.25)}cv.free=performance.now()};
$('c').onpointerup=e=>{pts.delete(e.pointerId);const q=drag;if(q&&q.id===e.pointerId){drag=null;if(q.far<7&&performance.now()-q.at<350)tapGo(e.clientX,e.clientY)}};$('c').onpointercancel=e=>{pts.delete(e.pointerId);drag=null};
$('c').addEventListener('wheel',e=>zoomTo(cv.t*Math.exp(e.deltaY*.0012)),{passive:true});
$('zi').onclick=()=>zoomTo([...ZS].reverse().find(z=>z<cv.t-.5)??ZS[0]);$('zo').onclick=()=>zoomTo(ZS.find(z=>z>cv.t+.5)??ZS[3]);
// tap the ground and you walk there
function tapGo(x,y){if(G.mode!=='play'||!modal.hidden||cine.list||avOpen||G.ride)return;if(net.tap){let b=null,m=46;for(const[id,o]of net.others){if(!o.P.g.visible)continue;const q=V(o.p.x,o.p.y+1,o.p.z).project(cam),d=q.z<1?Math.hypot((q.x+1)/2*innerWidth-x,(1-q.y)/2*innerHeight-y):1e9;if(d<m){m=d;b=id}}if(b){net.tap(b);return}}const r=V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize(),o=cam.position,base=pl.p.y;for(let s=.5;s<150;s+=.35){const a=o.x+r.x*s,b=o.y+r.y*s,c=o.z+r.z*s;if(b<=ground(a,c,Math.max(base,hgt(a,c))+.6)+.03){if(!okay(a,c,base+1))return;goTo(a,c);return}}}
function goTo(x,z,n='',go=true){dest={x,z,n};G.nav=go;navS.t=0;drive?.replan();cv.free=0;goBtn();pluck(659,0,.06,.3)}
function moveAim(x,z){if(!dest)return false;dest.x=x;dest.z=z;navS.t=0;drive?.replan();return true}
function stopNav(){G.nav=false;goBtn()}
const navS={t:0,x:0,z:0,k:0};let gl='';
function goBtn(){const b=$('go'),q=G.mode==='play'&&!G.ride&&!(life?.ms?.on>=0)&&!life?.job&&!life?.ms?.manual()&&goAt(),s=!q||!drive?.route&&!G.nav?'':G.nav?t.stop:G.auto?t.selfd:t.selfw;if(s!==gl){gl=s;b.hidden=!s;b.textContent=s;b.classList.toggle('on',!!G.nav)}}
$('go').onclick=()=>{G.nav=!G.nav;navS.t=0;cv.free=0;goBtn()};
// steering along the route
function steer(dt){const q=goAt();if(!q){stopNav();return[0,0]}const p=G.auto?au.p:pl.p,left=drive.left,d0=Math.hypot(q.x-p.x,q.z-p.z);if(!drive?.route){navS.w=(navS.w||0)+dt;if(d0<1.8||navS.w>1){navS.w=0;if(d0<3.5)dest=null;else if(!(life?.ms?.on>=0||life?.job))say(t.blocked);stopNav()}return[0,0]}navS.w=0;const d=Math.hypot(q.x-p.x,q.z-p.z);
 navS.t+=dt;if(navS.t>1.6){const m=Math.hypot(p.x-navS.x,p.z-navS.z);if(m<.5&&(!G.auto||drive.room()>4)){if(++navS.k>5){navS.k=0;stopNav();if(!(life?.ms?.on>=0||life?.job))say(t.blocked);return[0,0]}drive.replan();navS.t=0;navS.x=p.x;navS.z=p.z;return[0,0]}navS.k=0;navS.t=0;navS.x=p.x;navS.z=p.z}
 if(d<(G.auto?6:.8)||left<(G.auto?5:.9)){if(dest&&d<(G.auto?9:3.5))dest=null;stopNav();return[0,G.auto&&au.v>.5?1:0]}
 const o=drive.point(G.auto?4+Math.abs(au.v)*.6:Math.min(navS.k?.55:1.05,left)),yaw=Math.atan2(o.x-p.x,o.z-p.z);
 if(!G.auto)return[Math.sin(yaw-cv.yaw),Math.cos(yaw-cv.yaw)];
 let a=yaw-au.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));const lim=Math.min(10.5*clamp(1.12-Math.abs(a)*1.1,.22,1),Math.sqrt(Math.max(.4,left*3.2)),Math.max(0,(drive.room()-1.6)*1.1),drive.safe(au.v),life?.ms?.cap?.()??99);return[clamp(-a*2.2,-1,1),au.v<lim-.4?-1:au.v>lim+.6||lim<.1&&au.v>.05?1:0]}
const jump=()=>{if(G.mode==='play'&&!G.auto&&!pl.air){pl.vy=4.6;pl.air=true}};
$('jump').onclick=jump;$('act').onclick=()=>cur?.f();$('bm').onclick=$('mm').onclick=mapPage;
$('wv').onclick=()=>{net.wave=(net.wave+1)%1000;net.wt=2.4};
$('nm').value=net.name=(()=>{try{return clean(localStorage.getItem('tly-name'))}catch{return''}})();$('nm').oninput=()=>{net.name=clean($('nm').value);try{localStorage.setItem('tly-name',net.name)}catch{}};
$('snd').onclick=()=>{muted=!muted;$('snd').classList.toggle('off',muted);if(master)master.gain.value=muted?0:.8};
$('avb').onclick=()=>avatarPage();$('lang').onclick=()=>{lang=lang==='ml'?'en':'ml';t=TX[lang];hud()};const wide=()=>{if(!touch||G.nofs)return;const d=document.documentElement;try{(d.requestFullscreen?.({navigationUI:'hide'})||Promise.reject()).then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch{}if(innerWidth<innerHeight)setTimeout(()=>innerWidth<innerHeight&&say(t.turn,null,5000),1200)};$('play').onclick=()=>{wide();start(false)};$('cont').onclick=()=>{wide();start(true)};
let comp=null,bokeh=null,film_=null,bloom_=null;if(!LOW){comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(scene,cam));bokeh=new BokehPass(scene,cam,{focus:3,aperture:.0006,maxblur:.007});bokeh.enabled=false;comp.addPass(bokeh);comp.addPass(bloom_=new UnrealBloomPass(new THREE.Vector2(256,256),.09,.55,1.3));comp.addPass(new OutputPass());film_=new ShaderPass({uniforms:{tDiffuse:{value:null},uT,r:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float uT,r;float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 d=u-.5;float q=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u+d*q*.006).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d*q*.006).b);
 vec3 h=vec3(0.);for(int i=-6;i<=6;i++){float f=float(i);vec3 s=texture2D(tDiffuse,u+vec2(f*.011,0.)).rgb;h+=max(s-.90,0.)*exp(-f*f*.06);}c+=h*vec3(.20,.42,.75)*.22; /* anamorphic streak */
 float l=dot(c,vec3(.3,.6,.1));c+=(n(u*vec2(1920.,1080.)*.5+fract(uT)*91.)-.5)*.045*(1.-l*.7);c*=1.-smoothstep(.16,.62,q)*.42;gl_FragColor=vec4(c,1.);}`});comp.addPass(film_)}
const hp_=V();function inSeat(P,z){const h=P?.b?.Hips;if(!h||!P.g.visible)return;P.g.updateMatrixWorld(true);h.getWorldPosition(hp_);const a=hp_.x-au.p.x,b=hp_.z-au.p.z,f=a*Math.sin(au.yaw)+b*Math.cos(au.yaw),s=a*Math.cos(au.yaw)-b*Math.sin(au.yaw);if(Math.abs(f-z)>.12||Math.abs(s)>.12||Math.abs(hp_.y-au.p.y-.79)>.14){pose(P,0,0);body_.sit(P,au.p,au.yaw,z<-.3?'ride':'drive')}}
function people(){if(G.auto&&G.mode==='play'){inSeat(hero,G.ride?-.70:.02);if(G.ride)inSeat(drive?.driver,.02)}for(const o of net.others?.values?.()||[]){const n=G.auto&&Math.hypot(o.p.x-au.p.x,o.p.z-au.p.z)<2.1;if(n){o.hid=1;o.P.g.visible=false;if(o.au)o.au.visible=false}else if(o.hid){o.hid=0;o.P.g.visible=true}}}
let vo_=0,hx_=0;const draw=()=>{people();{const w=innerWidth,h=innerHeight,k=life?.ms?.tap?.open?Math.min(.30,$('ask').offsetHeight/h*.5):0;const wk=life?.pz?.work?.on||life?.games?.on||!!life?.games?.B||!!life?.games?.Q?.on,sd=wk&&w>h&&h<521;hx_+=((sd?.2:0)-hx_)*.12;vo_+=((wk&&!sd?Math.min(.26,$('srv').offsetHeight/h*.42):k)-vo_)*.12;if(vo_>.004||hx_>.004)cam.setViewOffset(w,h,w*hx_,h*vo_,w,h);else if(cam.view?.enabled)cam.clearViewOffset()}draw0()},draw0=()=>comp?(film_.uniforms.uT.value=uT.value,comp.render()):R.render(scene,cam);
function fit(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);if(comp){comp.setPixelRatio(pr);comp.setSize(w,h)}cam.aspect=w/h;if(G.mode!=='scope')cam.fov=w<h?62:48;cam.updateProjectionMatrix()}addEventListener('resize',fit);

// ---------- film camera: opening shots, conversations, the discovery
const cine={list:null,i:0,t:0,end:null},talk={P:null,t:0},ez=k=>k*k*(3-2*k);
const S3=()=>[[V(-196,3.2,66),V(-172,4.6,74),V(-262,15,34),V(-262,13,34),30,5.2],[V(-9,3.6,97.5),V(-17,3.9,96.4),V(-46,5.2,94),V(-60,5,95),34,4.8],[V(13,3.9,53),V(3.5,7.6,45),V(-1,8.6,29),V(0,13.6,28),38,5.6]];
function film(list,end){cine.list=list;cine.i=0;cine.t=0;cine.end=end;document.body.classList.add('film')}
function filmEnd(){const f=cine.end;cine.list=null;document.body.classList.remove('film');if(bokeh)bokeh.enabled=false;fit();f?.()}
// a ticket to the pictures: shots of the town itself, with a title and an ending
async function cinema(i,name,end){const v=(x,y,z)=>V(x,y,z),S=(a,b,c,d,f,t)=>[v(...a),v(...b),v(...c),v(...d),f,t];const F=[
 [S([-150,7,40],[-108,5,62],[-40,5,95],[-30,5,95],38,6),S([-49.5,4.4,132],[-49.5,4.0,112],[-60,3.6,60],[-70,3.4,40],42,6),S([2,3.6,66],[1.2,3.9,50],[0,8,24],[0,9,20],46,5),S([-22,13,28],[-26,13,-8],[4,8,4],[0,7,0],44,6),S([-70,14,-60],[-86,10,-20],[-30,8,0],[-20,8,10],40,6)],
 [S([90,4,304],[96,5.4,300.5],[104,10,315],[104,12,314],58,6),S([76,4.2,308],[64,4.4,322],[50,12,338],[49,14,338],56,6),S([106,3.8,180],[90,4.2,161],[72,6,138],[64,7,130],48,6),S([152,5,196],[166,7,203],[205,9,222],[212,10,222],50,6),S([112,30,262],[128,36,292],[70,8,335],[60,8,330],48,6)]][i];
 const at=i?[[100,310],[60,330],[110,205],[60,300]]:[[0,0]];hold.on=1;await Promise.race([Promise.all(at.map(p=>zoneReady(...p))),new Promise(r=>setTimeout(r,8000))]);const b=$('cin');b.querySelector('b').textContent=name;b.hidden=false;b.className='t';$('hud').hidden=true;const m0=hero.g.visible;setTimeout(()=>b.className='',3200);
 await new Promise(r=>{film(F,r)});b.querySelector('b').textContent=end;b.className='t';await new Promise(r=>setTimeout(r,2200));b.hidden=true;$('hud').hidden=false;hold.on=0}
const hold={on:0};
function filmTick(dt){const s=cine.list[cine.i];cine.t+=dt;const k=ez(clamp(cine.t/s[5],0,1));cam.position.lerpVectors(s[0],s[1],k);want.lerpVectors(s[2],s[3],k);cam.lookAt(want);const f=innerWidth<innerHeight?s[4]*1.55:s[4];if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}
 if(bokeh){const d=cam.position.distanceTo(want);bokeh.enabled=!!s[6];bokeh.uniforms.focus.value=d;bokeh.uniforms.aperture.value=s[6]||0}
 if(cine.t>=s[5]){cine.t=0;cine.i++;if(cine.i>=cine.list.length){if(cine.loop)cine.i=0;else return filmEnd()}}}
const closeUp=()=>{const p=pl.p,h=p.y+1.62;return[V(p.x+.75,h+.02,p.z-1.55),V(p.x+.35,h+.03,p.z-1.25),V(p.x,h,p.z),V(p.x,h,p.z),24,4.2,.0011]};
const talkOff=()=>{if(bokeh)bokeh.enabled=false;fit()};
function talkTo(P){P.tk=5;talk.P=P;talk.t=4.6;pl.v=0}
// ---------- loop
let ringM=null;function meRing(D){if(!ringM){ringM=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:.95,depthTest:false,fog:false}),a=new THREE.Mesh(new THREE.RingGeometry(.8,1.05,40).rotateX(-Math.PI/2),m),b=new THREE.Mesh(new THREE.ConeGeometry(.42,.8,4).rotateX(Math.PI),m);a.position.y=.12;b.position.y=2.6;b.name='c';ringM.add(a,b);ringM.renderOrder=5;ringM.traverse(o=>o.renderOrder=5);scene.add(ringM)}const on=D>12&&G.mode==='play';ringM.visible=on;if(!on)return;const k=D/17,p=G.auto?au.p:pl.p;ringM.position.copy(p);ringM.children[0].scale.setScalar(k);ringM.children[1].scale.setScalar(k);ringM.children[1].position.y=2.2+k*.9+Math.sin(uT.value*4)*.12*k}
// ---------- your own vehicles
let carG=null;async function carBody(){if(au.kind==='car'&&!carG){carG=new THREE.Group();auto.add(carG);for(let i=0;i<60&&!N.car1;i++)await new Promise(r=>setTimeout(r,400));if(N.car1)carG.add(clone('car1'))}for(const o of auto.children)o.visible=(o===carG)===(au.kind==='car'&&!!N.car1)}
function autoName(s){const c=plateT?.image;if(!c?.getContext)return;trimDraw(c.getContext('2d'),s);plateT.needsUpdate=true}
// ---------- the little map: up is where you look, the yellow line is the way
let mmT=0,mmI=null;function mini(dt){if((mmT-=dt)>0)return;mmT=.1;goBtn();const e=$('mm');if(!mmI){mmI=new Image();mmI.src='./tex/map.jpg'}if(!mmI.complete||!mmI.naturalWidth)return;const w=e.width,c=e.getContext('2d'),p=G.auto?au.p:pl.p,R_=cv.d>16?95:G.auto?80:46,k=w/2/R_,X=x=>(x+260)*2,Z=z=>(z+200)*2;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,w);c.save();c.beginPath();c.arc(w/2,w/2,w/2-3,0,7);c.clip();c.fillStyle='#8fa39a';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.rotate(cv.yaw);c.scale(k,k);c.save();c.scale(.5,.5);c.translate(-X(p.x),-Z(p.z));c.drawImage(mmI,0,0,1380,1380);c.restore();
 const L=drive?.route;if(L){c.lineWidth=5/k;c.lineCap=c.lineJoin='round';for(const[s,l]of[['#5a2a10',8],['#ffc23a',4.5]]){c.strokeStyle=s;c.lineWidth=l/k;c.beginPath();c.moveTo(0,0);for(const n of L)if(n.s>=(L[L.length-1].s-drive.left))c.lineTo(n.x-p.x,n.z-p.z);c.stroke()}}
 for(const o of net.others.values()){c.beginPath();c.arc(o.p.x-p.x,o.p.z-p.z,5/k,0,7);c.fillStyle='#3f7fb5';c.fill();c.strokeStyle='#fff';c.lineWidth=2/k;c.stroke()}
 for(const[x,z,f]of life?.ms?.dots()||[]){let u=x-p.x,w0=z-p.z;const d=Math.hypot(u,w0),m=R_*.88;if(d>m){u*=m/d;w0*=m/d}c.beginPath();c.arc(u,w0,6.5/k,0,7);c.fillStyle=f;c.fill();c.strokeStyle='#fff';c.lineWidth=2/k;c.stroke()}
 if(!G.auto){c.fillStyle='#ffd23a';c.strokeStyle='#2a1512';c.lineWidth=2/k;if(1)c.fillRect(au.p.x-p.x-4/k,au.p.z-p.z-4/k,8/k,8/k);c.strokeRect(au.p.x-p.x-4/k,au.p.z-p.z-4/k,8/k,8/k)}
 const q=goAt();if(q){let x=q.x-p.x,z=q.z-p.z;const d=Math.hypot(x,z),m=R_*.86;if(d>m){x*=m/d;z*=m/d}c.beginPath();c.arc(x,z,7/k,0,7);c.fillStyle='#d8341f';c.fill();c.strokeStyle='#fff';c.lineWidth=2.5/k;c.stroke()}
 c.rotate(-(G.auto?au.yaw:pl.yaw)+Math.PI);c.beginPath();c.moveTo(0,-11/k);c.lineTo(8/k,9/k);c.lineTo(0,4/k);c.lineTo(-8/k,9/k);c.closePath();c.fillStyle='#fff6e3';c.strokeStyle='#2a1512';c.lineWidth=2.5/k;c.fill();c.stroke();c.restore();c.beginPath();c.arc(w/2,w/2,w/2-3,0,7);c.lineWidth=6;c.strokeStyle='#f0dfba';c.stroke()}
const hd=V(),want=V(),sp=V();let far_=4.4,stepT=0,T0=0;
function camHit(a,b){const n=14;for(let i=2;i<=n;i++){const k=i/n,x=lerp(a.x,b.x,k),y=lerp(a.y,b.y,k),z=lerp(a.z,b.z,k);if(y<hgt(x,z)+.25)return(i-1)/n;for(const c of near(x,z))if((!c.r||c.r>.6)&&y>c.lo-.1&&y<c.hi+.15&&inside(c,x,z,.27))return(i-1)/n}return 1}
function move(dt){let ix=st.x+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),iy=st.y+(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0);if(!modal.hidden||cine.list||G.hold)ix=iy=0;if(G.nav){if(Math.hypot(ix,iy)>.25){stopNav()}else if(modal.hidden&&!cine.list&&!G.ride)[ix,iy]=steer(dt)}
 if(G.ride){drive.rideTick(dt);if(!G.auto)return;if(performance.now()-(cv.free||0)>900){let d=au.yaw+Math.PI-cv.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));cv.yaw+=d*Math.min(1,dt*2.4)}return}
 if(G.auto){const a=au,off=drive?drive.roadAt(a.p.x,a.p.z)>11:false,top=(off?5:11.6)*(a.kind==='car'?1.5:1),s=Math.abs(a.v);a.st=lerp(a.st||0,ix,Math.min(1,dt*(ix?5:8)));a.th=Math.max(0,-iy);
  if(G.nav&&a.v<0)a.v=0;if(iy<0)a.v+=-iy*(a.v<0?9:5.2*(1-Math.min(1,a.v/top)**2)+.2)*dt;else if(iy>0)a.v-=iy*(a.v>.2?10:3.2)*dt;a.v-=a.v*(iy?.08:.5)*dt;if(s>top)a.v*=1-dt*1.6;a.v=clamp(a.v,-3.2,a.kind==='car'?18:12);if(!iy&&s<.12)a.v=0;
  const y0=a.yaw;a.yaw-=a.st*dt*clamp(a.v/2.6,-1,1)*(1.75-.075*s);a.lean=lerp(a.lean||0,clamp((a.yaw-y0)/Math.max(dt,.001)*a.v*.011,-.1,.1),Math.min(1,dt*6));a.dip=lerp(a.dip||0,iy>0&&a.v>2?.035:iy<0&&s<7?-.022:0,Math.min(1,dt*4));a.bump=off?1:.25;
  const q=a.p.clone();q.x+=Math.sin(a.yaw)*a.v*dt;q.z+=Math.cos(a.yaw)*a.v*dt;const ox=q.x,oz=q.z;push(q,.95);drive?.block(q);if(Math.hypot(q.x-ox,q.z-oz)>.02){if(s>4&&!a.hit){thud(.5,500);a.hit=1;life?.ms?.crash(q,s)}a.v*=.82}else a.hit=0;const g=ground(q.x,q.z,a.p.y+.0);if(okay(q.x,q.z,a.p.y)&&g-a.p.y<.5&&g-a.p.y>-1.2){a.p.copy(q);a.p.y=lerp(a.p.y,g,Math.min(1,dt*12))}else a.v=0;pl.p.copy(a.p);if(performance.now()-(cv.free||0)>900){let d=a.yaw+Math.PI-cv.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));cv.yaw+=d*Math.min(1,dt*2.2)}return}
 const m=Math.min(1,Math.hypot(ix,iy)),run=(G.nav&&(drive?.left||0)>6)||keys.has('ShiftLeft')||keys.has('ShiftRight')||(touch&&!G.nav&&m>.9),top=(run&&!life?.tired()?5.2:1.75)*(G.tea?1.4:1)*(life?.speed()??1);pl.v=lerp(pl.v,m>.08?top*(m<.9?Math.max(.45,m):1):0,Math.min(1,dt*9));
 if(m>.08){const a=Math.atan2(ix,iy)+cv.yaw;let d=a-pl.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));pl.yaw+=d*Math.min(1,dt*11);if(performance.now()-(cv.free||0)>700&&!drag){if(G.nav){let e=pl.yaw+Math.PI-cv.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));cv.yaw+=e*Math.min(1,dt*1.9)}else if(iy<.35)cv.yaw-=ix*dt*1.15}}
 const p=pl.p,ox=p.x,oz=p.z;p.x+=Math.sin(pl.yaw)*pl.v*dt;p.z+=Math.cos(pl.yaw)*pl.v*dt;push(p,.3);drive?.block(p);
 if(!G.auto&&Math.hypot(p.x-au.p.x,p.z-au.p.z)<1.15&&Math.abs(p.y-au.p.y)<1.3){const dx=p.x-au.p.x,dz=p.z-au.p.z,l=Math.hypot(dx,dz)||1;p.x=au.p.x+dx/l*1.15;p.z=au.p.z+dz/l*1.15}
 if(!okay(p.x,p.z,p.y)){p.x=ox;p.z=oz}
 const g=ground(p.x,p.z,p.y);pl.vy-=13*dt;p.y+=pl.vy*dt;if(p.y<=g||(!pl.air&&p.y-g<.42&&pl.vy<=0)){if(pl.air&&pl.vy<-3)thud(.3);p.y=pl.air||p.y<g-.6?g:lerp(p.y,g,Math.min(1,dt*18));if(p.y<g)p.y=lerp(p.y,g,.5);pl.vy=0;pl.air=false}else if(p.y-g>.42)pl.air=true;
 if(!pl.air&&pl.v>.6){stepT+=dt*(1.0+pl.v*.40);if(stepT>1){stepT=0;thud(.05+pl.v*.012,p.x<-50.4&&p.z>80?2200:800)}}}
function tick(dt){dt*=G.slow||1;zoneTick(dt);if(avOpen&&cine.list)cine.list=[avOpen.shot()],cine.i=0;G.time+=G.mode==='play'||G.mode==='scope'?(modal.hidden&&G.step<5?dt:0):0;uT.value+=dt;skyM.uniforms.uT.value=uT.value;if(G.tea)G.tea=Math.max(0,G.tea-dt);
 if(G.mode==='play')move(dt);if(G.mode==='play'&&!G.auto&&!G.ride&&!cine.list)apart(pl.p,dt);
 pose(hero,G.auto?0:pl.v,dt,pl.air&&!G.auto);hero.g.position.copy(pl.p);hero.g.rotation.y=pl.yaw;
 if(G.auto){seat(hero,G.ride?drive.seatP():au.p,au.yaw)}
 auto.position.copy(au.p);{const s=Math.abs(au.v),j=(G.auto?.0035:0)+s*.0009*(1+(au.bump||0)*3);auto.rotation.set((au.dip||0)+Math.sin(uT.value*17)*j*.5,au.yaw,(G.auto?au.lean||0:0)+Math.sin(uT.value*13.7)*j*.7,'YXZ');auto.position.y+=Math.sin(uT.value*31)*j}life?.late?.(dt);drive?.tick(dt,au.th||0);for(const w of wheels)w.rotation.x+=au.v*dt/.24;
 netTick(dt);life?.tick(dt);pose(guard,0,dt);pose(fisher,0,dt);for(const P of[guard,fisher]){const dx=pl.p.x-P.g.position.x,dz=pl.p.z-P.g.position.z;if(Math.hypot(dx,dz)<6){let d=Math.atan2(dx,dz)-P.g.rotation.y;P.g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*3)}}
 coins.forEach((c,i)=>{if(!c.visible)return;c.rotation.y+=dt*2.2;c.position.y=c.userData.y+Math.sin(uT.value*2+i)*.08;if(G.mode==='play'&&!G.coins.includes(i)&&c.position.distanceTo(sp.copy(pl.p).setY(pl.p.y+.9))<1.35){G.coins.push(i);c.visible=false;puff(c.position,10,0xffc24a,2,6);pluck(784,0,.09,.4);pluck(1175,.07,.09,.7);life?.gain(10);hud();save()}});
 for(const c of[chestA,chestB]){c.a=lerp(c.a,c.open?-1.9:0,Math.min(1,dt*2.2));c.lid.rotation.x=c.a;c.gold.visible=c===chestB||c.a>-9;c.h.material.opacity=-c.a*.28}
 scroll.visible=G.step===0;scroll.rotation.y+=dt;scroll.position.y=9.62+Math.sin(uT.value*2)*.05;
 for(let i=dust.length;i--;){const m=dust[i],u=m.userData;u.l-=dt;u.v.y-=u.g*dt;m.position.addScaledVector(u.v,dt);m.rotation.x+=dt*7;m.scale.setScalar(Math.min(1,u.l*2));if(u.l<=0){scene.remove(m);dust.splice(i,1)}}
 const q=goAt();mark.visible=!!q&&G.mode!=='title'&&G.mode!=='scope';if(q){mark.position.set(q.x,q.y+2.7+Math.sin(uT.value*2.4)*.12,q.z);mark.rotation.y+=dt*1.6}
 // camera
 if(ship){ship.position.y=-.3+Math.sin(uT.value*.7)*.22;ship.rotation.z=Math.sin(uT.value*.55)*.018}
 if(G.mode==='title'&&!cine.list){cine.loop=true;film(S3());document.body.classList.remove('film')}
 if(cine.list){filmTick(dt);sky.position.copy(cam.position);$('act').hidden=true;$('ptr').hidden=true;mark.visible=false;hero.g.visible=true;return}
 if(G.mode==='scope'){cam.fov=lerp(cam.fov,13,Math.min(1,dt*4));cam.updateProjectionMatrix();cam.position.set(-152.2,5.05,95);cam.lookAt(cam.position.x+Math.sin(sc.yaw),cam.position.y+Math.sin(sc.pitch-.03),cam.position.z+Math.cos(sc.yaw));scope.rotation.y=sc.yaw;
  if(G.step===3){sp.set(ISL.x,4,ISL.z).sub(cam.position).normalize();const a=cam.getWorldDirection(hd).angleTo(sp);sc.hold=a<.036&&modal.hidden?sc.hold+dt:Math.max(0,sc.hold-dt*2);$('lens').querySelector('circle').setAttribute('stroke-dasharray',`${clamp(sc.hold/1.6,0,1)*188.5} 200`);if(sc.hold>1.6){G.step=4;chime();hud();$('fade').style.opacity=.9;setTimeout(()=>{look(false);$('fade').style.opacity=0;page(4,save)},900)}}
  }else if(G.auto&&cv.in&&!(au.kind==='car'&&!G.ride)){if(talk.t>0){talk.t=0;talkOff()}const rd=!!G.ride,cy=Math.cos(au.yaw),sy=Math.sin(au.yaw),lz=rd?-.52:.13,lx=rd?.20:0,sp_=Math.abs(au.v),bob=Math.sin(uT.value*23)*.0016*Math.min(1,sp_/4)+Math.sin(uT.value*7.3)*.004*Math.min(1,sp_/8);cam.position.set(au.p.x+lx*cy+lz*sy,au.p.y+(rd?1.39:1.405)+bob,au.p.z-lx*sy+lz*cy);let dy=cv.yaw-(au.yaw+Math.PI);dy=Math.atan2(Math.sin(dy),Math.cos(dy));cv.inY=lerp(cv.inY||0,clamp(dy,-1.35,1.35),Math.min(1,dt*10));const yw=au.yaw+cv.inY-(au.st||0)*.10,pt=-.17-clamp((cv.pitch-.25)*.9,-.45,.5);hd.set(cam.position.x+Math.sin(yw)*Math.cos(pt),cam.position.y+Math.sin(pt),cam.position.z+Math.cos(yw)*Math.cos(pt));cam.up.set(Math.sin(au.lean||0)*cy*-.6,1,Math.sin(au.lean||0)*sy*.6).normalize();cam.lookAt(hd);cam.up.set(0,1,0);const f=innerWidth<innerHeight?78:66;if(Math.abs(cam.fov-f)>.05){cam.fov=lerp(cam.fov,f,Math.min(1,dt*8));cam.updateProjectionMatrix()}far_=2;hero.g.visible=true;const H_=hero.b?.Head;if(H_)H_.scale.setScalar(.001);cv.was=1
 }else if(G.shot){const s=G.shot;want.set(...s.at);cam.position.lerp(want,Math.min(1,dt*(s.k||4)));hd.set(...s.to);cam.lookAt(hd);if(Math.abs(cam.fov-s.fov)>.05){cam.fov=lerp(cam.fov,s.fov,Math.min(1,dt*4));cam.updateProjectionMatrix()}hero.g.visible=true;if(bokeh){bokeh.enabled=true;bokeh.uniforms.focus.value=cam.position.distanceTo(hd);bokeh.uniforms.aperture.value=s.ap??.0011}
 }else if(talk.t>0&&pl.v<.4&&!G.auto&&talk.P.g.position.distanceTo(pl.p)<4){talk.t-=dt;const n=talk.P.g.position;sp.set(pl.p.x-n.x,0,pl.p.z-n.z).normalize();const y=n.y+1.6;want.set(n.x+sp.x*1.35+sp.z*.42,y+.04,n.z+sp.z*1.35-sp.x*.42);cam.position.lerp(want,Math.min(1,dt*5));hd.set(n.x,y-.03,n.z);cam.lookAt(hd);if(cam.fov!==34){cam.fov=34;cam.updateProjectionMatrix()}hero.g.visible=cam.position.distanceTo(pl.p)>1.9;if(bokeh){bokeh.enabled=true;bokeh.uniforms.focus.value=1.35;bokeh.uniforms.aperture.value=.0012}if(talk.t<=0)talkOff()
 }else{if(talk.t>0){talk.t=0;talkOff()}const yy=G.auto?1.7:1.55;cv.y=Math.abs(pl.p.y-cv.y)>3?pl.p.y:lerp(cv.y,pl.p.y,Math.min(1,dt*10));hd.set(pl.p.x,cv.y+yy,pl.p.z);{const f=(innerWidth<innerHeight?62:48)+(G.auto?Math.abs(au.v)*1.15:0);if(Math.abs(cam.fov-f)>.05){cam.fov=lerp(cam.fov,f,Math.min(1,dt*3));cam.updateProjectionMatrix()}}cv.d=lerp(cv.d,cv.t,Math.min(1,dt*6));const D=cv.d+(G.auto?1.7:0)+(innerWidth<innerHeight?.5:0),zf=clamp((cv.d-4.5)/16,0,1),pe=lerp(cv.pitch,Math.max(cv.pitch,.98),zf*zf*(3-2*zf)),c=Math.cos(pe);const side=G.auto?0:.34;hd.x+=Math.cos(cv.yaw)*side;hd.z-=Math.sin(cv.yaw)*side;want.set(hd.x+Math.sin(cv.yaw)*c*D,hd.y+Math.sin(pe)*D,hd.z+Math.cos(cv.yaw)*c*D);const k=cv.d>10?D:camHit(hd,want)*D;far_=k<far_?k:lerp(far_,k,Math.min(1,dt*4));cam.position.lerpVectors(hd,want,far_/D);cam.lookAt(hd);hero.g.visible=G.prop==null&&far_>.75&&!(G.auto&&au.kind==='car');meRing(D)}
 sky.position.copy(cam.position);
 cur=modal.hidden&&(G.mode==='play'||G.mode==='scope')?find():null;const A=$('act');A.hidden=!cur;if(cur&&A.dataset.l!==cur.l){A.dataset.l=cur.l;A.textContent=cur.l;if(!touch){const k=document.createElement('kbd');k.textContent='E';A.prepend(k)}}
 goalT();mini(dt);
 const P=$('ptr');if(q&&G.mode==='play'){{const h=drive?.ahead;h?sp.set(h.x,hgt(h.x,h.z)+1,h.z):sp.copy(mark.position)}sp.project(cam);const b=sp.z>1,x=b?-sp.x:sp.x,y=b?-sp.y:sp.y,on=!b&&Math.abs(x)<.9&&Math.abs(y)<.85;P.hidden=on;if(!on){const a=Math.atan2(x*innerWidth,y*innerHeight),r=Math.min(innerWidth*.40,innerHeight*.27);P.style.transform=`translate(${Math.sin(a)*r}px,${-Math.cos(a)*r-20}px) rotate(${a}rad)`}}else P.hidden=true;
 snd_?.tick(dt);steamT();}
let slow=0,cnt=0,cnt2=0,Q=0;
let HQ=0,sl2=.016,c3=0,hq0=0;const shadowTo=n=>{sun.shadow.mapSize.setScalar(n);sun.shadow.map?.dispose();sun.shadow.map=null};function lower(){HQ++;if(HQ===1)pr=Math.min(pr,1.15);if(HQ===2){pr=Math.min(pr,1);bloom_.enabled=false}if(HQ===3){shadowTo(1024);for(const c of cells)c[3]*=.75}if(HQ===4)comp=null;if(HQ===5)pr=.8;if(HQ===6)pr=.65;R.setPixelRatio(pr);fit()}const pace=Pace();let lv_=0,lv0=0,zqT=0;
function worse(){lv_++;if(LOW){if(lv_===1)pr=Math.min(pr,1.1);else if(lv_===2)pace.halve();else if(lv_===3)pr=Math.min(pr,.95);else if(lv_===4)pr=Math.min(pr,.8);else if(lv_<8){Q++;for(const c of cells)c[3]*=.78;if(Q===2)shadowTo(1024)}else return;if(lv_===1||lv_===3||lv_===4){R.setPixelRatio(pr);fit()}}else{if(lv_===3)pace.halve();else if(lv_<9)lower();else return}pace.rest()}
function frame(now){if(!T.stop)requestAnimationFrame(frame);if(document.hidden)return;if(!lv0){lv0=1;const[a,d]=String(LS.g('tly-pace')||'').split(',').map(Number);if(a>0&&Date.now()/864e5-d<3)for(let k=0;k<Math.min(a,LOW?5:6);k++)worse()}
 const dt=pace.step(now);if(dt==null)return;const n=Math.max(1,Math.ceil(dt/.05));for(let k=0;k<n;k++)tick(dt/n);sunTo(cine.list?want:pl.p);cnt++;R.shadowMap.needsUpdate=LOW?cnt%(Q>1?4:pace.half>1?2:3)===0:cnt%2===0||pace.half>1||lv_<1&&!G.auto;draw();
 zqT=zq?zqT+dt:0;if(zq&&zqT<5||G.mode!=='play'){pace.rest(20);return}if(pace.tired()){worse();LS.s('tly-pace',lv_+','+Math.floor(Date.now()/864e5))}}
const T={stop:false};

// ---------- start
(async()=>{hud();$('ld').hidden=false;fit();W=await world;const D=await glb;
 for(const[x,z,a,b]of[[178,219,.95,1.6],[177.5,226,.95,1.4],[199,194.3,1.5,.9],[205,248.8,1.5,.9],[174.2,209.4,.8,3.6],[218.6,194.8,2.5,.8]])addCol({x0:x-a,x1:x+a,z0:z-b,z1:z+b,lo:-1,hi:5});
 for(const c of W.col)addCol(c[0]==='b'?{x0:c[1],x1:c[3],z0:-c[4],z1:-c[2],lo:c[5],hi:c[6]}:{r:c[3],cx:c[1],cz:-c[2],x0:c[1]-c[3],x1:c[1]+c[3],z0:-c[2]-c[3],z1:-c[2]+c[3],lo:c[4],hi:c[5]});
 for(const o of[...D.scene.children]){if(o.name.startsWith('dyn_'))N[o.name.slice(4)]=o;else{o.traverse(m=>{if(m.isMesh){m.material=mat(m.material.name,true);m.castShadow=m.receiveShadow=true;offRoad(m)}});scene.add(o)}}
 for(const k in N)if(!/^(palm|tree|bush)/.test(k))N[k].traverse(m=>{if(m.isMesh)m.material=mat(m.material.name)});
 terrain();water();PEOPLE=await peopleP;placeProps(await propsP);
 net.av=(()=>{try{const s=localStorage.getItem('tly-av');return AVR.test(s)?s:'my0000'}catch{return'my0000'}})();PACK.men=PEOPLE;hero=person(lookOf(net.av));if(hero.ready)await hero.ready;guard=person('guard');fisher=person('fisher');guard.g.position.set(3.4,8.03,18.5);guard.g.rotation.y=.2;fisher.g.position.set(-45.6,hgt(-45.6,91.6),91.6);fisher.g.rotation.y=1.3;
 await Promise.race([Promise.all(TXW),new Promise(r=>setTimeout(r,9000))]);auto=newAuto(wheels);au.p.y=hgt(au.p.x,au.p.z);
 scope=new THREE.Group();scope.add(clone('scope'));scope.position.set(-151.4,4.72,95);scope.rotation.y=-1.9;scene.add(scope);
 const chest=(x,y,z,r)=>{const g=new THREE.Group(),lid=new THREE.Group(),gold=clone('gold');gold.scale.set(.82,.9,.72);gold.position.y=.0;g.add(propGroup('chest'),gold,lid);lid.add(propGroup('lid'));lid.position.set(0,.42,-.24);g.scale.setScalar(1.15);g.position.set(x,y,z);g.rotation.y=r;scene.add(g);const h=glow(V(x,y+.8,z),3.4,0xffb040,0);return{g,lid,gold,h,a:0,open:0}};
 chestA=chest(0,8.3,-18.6,0);chestA.gold.scale.setScalar(.001);addCol({x0:-.6,x1:.6,z0:-19,z1:-18.2,lo:8,hi:9});chestB=chest(-51.5,hgt(-51.5,-34)-.7,-34,1.9);chestB.g.visible=false;
 scroll=clone('scroll');scroll.position.set(9.4,9.62,7.7);scene.add(scroll);
 COINS.forEach(([x,y,z],i)=>{const c=clone('coin');c.rotation.x=0;const g=new THREE.Group();c.rotation.x=Math.PI/2;g.add(c);g.userData.y=ground(x,-y,z)+1;g.position.set(x,g.userData.y,-y);scene.add(g);coins.push(g)});
 mark=new THREE.Mesh(new THREE.OctahedronGeometry(.24).scale(.75,1.35,.75),new THREE.MeshStandardMaterial({color:0xffc24a,emissive:0xff9a20,emissiveIntensity:1.1,roughness:.3,envMap:ENV}));scene.add(mark);
 const lamp=0xff9a4a;for(const z of[138.5,124.5,110.5,82.5,68.5])glow(V(-49.1,6.2,z),1.7,lamp,.5);glow(V(13,18.8,9),5,0xffc070,.6);glow(V(-36,5.4,107),2.4,lamp,.5);glow(V(0,11.2,-17.7),2.2,lamp,.45);
 const fl=glow(DISC.clone().multiplyScalar(900),520,0xff8a3a,.34);fl.material.depthTest=true;const u0=fl.onBeforeRender;
 try{await Promise.race([Promise.all(['800 40px Anek','20px Anek','16px Anek'].map(f=>document.fonts.load(f,'തല'))),new Promise(r=>setTimeout(r,3500))])}catch{}
 signs();await splat;plants();far();gunHoles();await new Promise(r=>{idle=r;tex('tuft.png')});if(LOW)R.shadowMap.autoUpdate=false,R.shadowMap.needsUpdate=true;
 pl.p.y=hgt(1.2,60);hero.g.visible=true;$('ld').hidden=true;$('play').hidden=false;if(old?.step>0||old?.coins?.length)$('cont').hidden=false;fit();
 window.__g={crowd,clear,choose,aimAt:moveAim,LITE,pushT:push,carBody,get nav(){return nav},goTo,stopNav,tapGo,mapPage,zoomTo,get dest(){return dest},get pr(){return pr},get Q(){return Q},drive:()=>drive,Z,zoneLoad,zoneReady,zoneTick,cells,sunTo,film,filmEnd,cine,talkTo,person,hero:()=>hero,guard:()=>guard,fisher:()=>fisher,scene3:S3,closeUp,draw,net,connect,G,pl,cv,au,sc,tick,R,scene,cam,T,start,find:()=>cur,hgt,ground,look,shut,keys,okay,uT};
 nav=Nav({hgt,ground,push});drive=Drive({hasModel:k=>N[k],quiet:()=>!!life?.ms?.line,foot:(a,b)=>nav.find(a.x,a.z,b.x,b.z),G,au,pl,V,THREE,scene,$,hgt,ground,W,LOW,uT,cv,aim:()=>goAt(),newAuto,clone,person,pose,seat,zoneReady,ac:()=>AC,out:()=>master,models:()=>fetch('./traffic.json').then(r=>r.json()).then(unpack).then(D=>{for(const o of[...D.scene.children]){N[o.name.slice(4)]=o;o.traverse(m=>{if(m.isMesh)m.material=mat(m.material.name)})};return Promise.all([...(LITE?[]:[['busb',0],['busr',1]]).map(([k,i])=>oneBus(i).then(b=>{N[k]=b})),...Object.keys(PAINT).map(k=>newCar(k).then(b=>{N[k]=b}))]).catch(e=>console.warn('cars',e))})});nav.roads(drive.N);$('hn').onclick=()=>drive.horn();const vw=()=>{cv.in=!cv.in;cv.yaw=au.yaw+Math.PI;cv.inY=0;cv.pitch=.25;$('vw').classList.toggle('on',!!cv.in);LS.s('tly-in',cv.in?1:null);if(!cv.in)fit()};cv.in=!!LS.g('tly-in');$('vw').classList.toggle('on',!!cv.in);$('vw').onclick=vw;addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&G.auto&&modal.hidden&&e.target.id!=='ci')vw()});
 life=Life({bench:()=>{const g=new THREE.Group(),o=propGroup('bench'),b=new THREE.Box3().setFromObject(o);o.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);if(b.max.z-b.min.z>b.max.x-b.min.x){const w=new THREE.Group();w.add(o);w.rotation.y=Math.PI/2;g.add(w)}else g.add(o);g.scale.setScalar(1.05);window.__bench=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z];return g},goTo:(x,z,n)=>goTo(x,z,n),fem:()=>/^f/.test(net.av||''),places:()=>GO,placeName:k=>t.gp[k]||k,exit:()=>{if(G.auto){const s=V(Math.cos(au.yaw),0,-Math.sin(au.yaw));G.auto=false;for(const k of[1.6,-1.6]){const x=au.p.x+s.x*k,z=au.p.z+s.z*k;if(okay(x,z,au.p.y)){pl.p.set(x,au.p.y+.1,z);break}}au.v=0}},idle:()=>!keys.size&&sid===null,clear:(a,b)=>{const d=V(0,0,0).subVectors(b,a),L=d.length();d.normalize();const s=V(-d.z,0,d.x);for(const o of[0,.16,-.16]){const r=new THREE.Raycaster(a.clone().addScaledVector(s,o*.6),d.clone().addScaledVector(s,-o*.4/L).normalize(),.015,L+.1);const L2=[];scene.traverseVisible(m=>{if(!m.isMesh||m.isSkinnedMesh||m.isInstancedMesh&&m.count>900||m.material.transparent||m.material.depthWrite===false)return;let q=m;while(q){if(crowd.has?.(q)||q===hero.g)return;q=q.parent}L2.push(m)});if(r.intersectObjects(L2,false).length)return false}return true},body:body_,shotOff:()=>{G.shot=null;if(bokeh)bokeh.enabled=false;fit()},dish:async n=>{const j=await(kit.d??=fetch('./stand/dishes.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{kit.d=null;throw e})),D=await unpack({glb:j[n]}),G_=new THREE.Group();D.scene.updateMatrixWorld(true);const i=['biryani','leafplate','vada','cake','puff','omelette','kall'].indexOf(n),mt=kit['m'+i]??=(()=>{const t=new THREE.TextureLoader().load(`./stand/${LOW?'m_':''}dishes.jpg`);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.repeat.set(1/3,1/3);t.offset.set(i%3/3,(i/3|0)/3);const o={map:t,envMap:ENV,side:THREE.DoubleSide};return[new THREE.MeshStandardMaterial({...o,roughness:.55,envMapIntensity:.95}),new THREE.MeshStandardMaterial({...o,roughness:.24,metalness:.9,envMapIntensity:1.6})]})();const L_=[];D.scene.traverse(m=>{if(m.isMesh)L_.push(m)});for(const m of L_){m.material=mt[m.material.name==='t_metal'?1:0];m.castShadow=true}G_.add(D.scene);return G_},sfx:(n,g)=>Promise.resolve(snd_?.sfx(n,g)),cine,nav0:()=>{dest=null;stopNav();drive?.replan()},walkOn:()=>{G.nav=true;navS.t=0;cv.free=0;drive?.replan();goBtn()},thattu,ac:()=>AC,out:()=>master,sight:(a,b)=>camHit(a,b)>.97,talk,talkTo,clone,push,dismiss(P){P.gone=true;scene.remove(P.g);crowd.delete(P);P.m?.skeleton?.dispose?.()},ENV,turn,addCol,cinema,board:(s,x,y,z,rot,w,h)=>signs([[s,x,-z,y,rot,w,h]]),lookOf,someAv,drive,avatar:avatarPage,wear,G,pl,au,net,V,THREE,scene,$,esc,hgt,ground,lang:()=>lang,t:()=>t,open,shut,say,chime,bad,pluck,zoneReady,thud,person,pose,seat,propGroup,tag,clean,cv,hero:()=>hero,goal:goalT,diary:()=>page(Math.min(G.step,4))});window.__g.life=life;life.pzBegin({KINDS,propAt,cam,R,cine,LOW,ENV,film,filmEnd,puff,open,shut,esc,board:(s,x,y,z,rot,w,h,k)=>k==='auto'?autoName(s):signs([[s,x,-z,y,rot,w,h]]),fresh:()=>nav.fresh(),nav0:()=>{dest=null;stopNav();drive?.replan()},stop:()=>{stopNav();keys.clear();st.x=st.y=0},ride:carBody});connect();hud();
 const hot=window.claude?.hot?.data;if(hot?.p){old=hot;lang=hot.lang||'ml';t=TX[lang];start(true)}
 requestAnimationFrame(frame)})().catch(e=>{console.error(e);$('tp').textContent='Error: '+e.message});

{/* fsBtn: full screen on phones and laptops */
 const b=$('fs'),d=document,el=d.documentElement,app=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,on=()=>d.fullscreenElement||d.webkitFullscreenElement;
 const T_={ml:{t:'Full Screen',a:'iPhone browser-ൽ Full Screen button പ്രവർത്തിക്കില്ല. പകരം ഇങ്ങനെ ചെയ്യുക:',l:['Safari-യിൽ Share button തൊടുക','Add to Home Screen തിരഞ്ഞെടുക്കുക','Home Screen-ലെ Thalassery icon തൊട്ട് കളിക്കുക'],x:'ഈ link-ൽ Full Screen കിട്ടില്ല. GitHub link browser-ൽ തുറന്ന് കളിക്കൂ.'},en:{t:'Full Screen',a:'The iPhone browser has no full screen button for games. Do this instead:',l:['Tap Share in Safari','Choose Add to Home Screen','Open the Thalassery icon from your Home Screen'],x:'Full screen is not available on this link. Open the GitHub link in your browser.'}};
 b.hidden=app;
 b.onclick=async()=>{b.blur();if(on()){G.nofs=true;(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}G.nofs=false;const f=el.requestFullscreen||el.webkitRequestFullscreen;
  try{if(!f||!(d.fullscreenEnabled??d.webkitFullscreenEnabled))throw 0;await f.call(el,{navigationUI:'hide'});if(touch)await screen.orientation?.lock?.('landscape')?.catch?.(()=>{})}
  catch{const t=T_[lang]||T_.en,ios=/iPhone|iPod/.test(navigator.userAgent)&&self===top;open('<h2>'+t.t+'</h2><p>'+(ios?t.a+'</p><ol><li>'+t.l.join('</li><li>')+'</li></ol>':t.x+'</p>')+'<div class="rw"><button class="go" id="fo">OK</button></div>');$('fo').onclick=()=>shut()}};
}
