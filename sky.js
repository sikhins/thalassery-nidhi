// One sky for everybody: the sun and the moon stand where they stand over Thalassery at this minute,
// and the weather is worked out from the same clock, so every player sees the same light and the same rain.
const LAT=11.749,LON=75.489,D=Math.PI/180,FOGC={"day":[[0.828,0.988,0.808],[0.845,1.004,0.771],[1.857,1.569,0.886],[0.286,0.649,0.833],[1.596,1.531,1.149],[0.137,0.376,0.566]],"gold":[[0.486,0.685,0.697],[0.558,0.661,0.549],[0.491,0.499,0.366],[0.403,0.717,0.849],[1.678,1.139,0.597],[0.104,0.395,0.72]],"set":[[0.198,0.182,0.231],[0.506,0.385,0.363],[0.963,0.616,0.407],[0.429,0.418,0.605],[0.825,0.743,0.99],[0.413,0.457,0.726]],"rain":[[0.163,0.194,0.208],[0.191,0.225,0.241],[0.325,0.333,0.283],[0.343,0.408,0.445],[0.344,0.401,0.43],[0.647,0.77,0.844]]};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
// ---- where the sun and the moon are (good to a fraction of a degree)
const kep=(M,e)=>{let E=M+e*Math.sin(M)*(1+e*Math.cos(M));for(let k=0;k<4;k++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));return[Math.cos(E)-e,Math.sqrt(1-e*e)*Math.sin(E)]};
export function heavens(ms){const d=ms/864e5+2440587.5-2451543.5,ob=(23.4393-3.563e-7*d)*D,ut=(ms/36e5)%24;
 const ws=(282.9404+4.70935e-5*d)*D,Ms=(356.0470+.9856002585*d)*D,[xs,ys]=kep(Ms,.016709),ls=Math.atan2(ys,xs)+ws,Ls=ws+Ms;
 const lst=Ls+Math.PI+(ut*15+LON)*D;
 const hor=(lo,la)=>{const x=Math.cos(lo)*Math.cos(la),y0=Math.sin(lo)*Math.cos(la),z0=Math.sin(la),y=y0*Math.cos(ob)-z0*Math.sin(ob),z=y0*Math.sin(ob)+z0*Math.cos(ob),H=lst-Math.atan2(y,x),dec=Math.asin(z),el=Math.asin(Math.sin(LAT*D)*Math.sin(dec)+Math.cos(LAT*D)*Math.cos(dec)*Math.cos(H)),az=Math.atan2(-Math.cos(dec)*Math.sin(H),Math.sin(dec)*Math.cos(LAT*D)-Math.cos(dec)*Math.cos(H)*Math.sin(LAT*D));return{az,el}};
 const N=(125.1228-.0529538083*d)*D,i=5.1454*D,w=(318.0634+.1643573223*d)*D,Mm=(115.3654+13.0649929509*d)*D,[xv,yv]=kep(Mm,.0549),v=Math.atan2(yv,xv)+w;
 const xh=Math.cos(N)*Math.cos(v)-Math.sin(N)*Math.sin(v)*Math.cos(i),yh=Math.sin(N)*Math.cos(v)+Math.cos(N)*Math.sin(v)*Math.cos(i),zh=Math.sin(v)*Math.sin(i),Dm=N+w+Mm-Ls;
 const lm=Math.atan2(yh,xh)+(-1.274*Math.sin(Mm-2*Dm)+.658*Math.sin(2*Dm)-.186*Math.sin(Ms))*D,lb=Math.asin(zh)-.173*D*Math.sin(N*0+v-w+w-2*Dm);
 return{sun:hor(ls,0),moon:hor(lm,lb),lit:(1-Math.cos(lm-ls))/2}}
// ---- weather out of the clock: the same sums on every phone give the same clouds. How often it rains follows the Kerala year.
const WET=[.02,.02,.05,.14,.28,.55,.62,.50,.32,.32,.14,.05];
const rnd=n=>{let x=Math.imul(n^0x5bd1e995,0x27d4eb2f);x^=x>>>15;x=Math.imul(x,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);return((x^x>>>16)>>>0)/4294967296};
export function weather(ms){const h=ms/36e5+5.5,at=(k,s)=>{const t=h/k,i=Math.floor(t),f=t-i;return mix(rnd(i*7+s),rnd(i*7+7+s),f*f*(3-2*f))},v=at(3,1)*.75+at(1.1,3)*.25,dt=new Date(ms+198e5),m=dt.getUTCMonth()+(dt.getUTCDate()-1)/30,p=mix(WET[(m|0)%12],WET[((m|0)+1)%12],m%1),k=1-p,hr=h%24;
 // v bunches round one half; q stretches it back so that p is about the share of hours with rain
 const q=cl(.5+(v-.5)*1.28);const rain=sm(k-.02,k+.14,q),cov=Math.max(sm(k-.38,k-.02,q),rain);
 const mist=(m<2.2||m>10)?sm(4.5,6.2,hr)*(1-sm(7.2,8.8,hr))*sm(.3,.7,rnd(Math.floor(h/24)*13+5))*(1-rain):0;return{rain,cov,mist,hr}}
// height of sun | sunlight rgb, power | shade rgb | exposure | sky brightness
const K=[[-18,.2,.2,.3,0,.070,.112,.175,1.75,.026],[-11,.6,.3,.3,0,.082,.125,.195,1.72,.05],[-6,1,.40,.25,0,.20,.25,.42,1.60,.26],[-2,1,.46,.24,1.6,.60,.62,.80,1.36,.58],[2.5,1,.64,.36,5.6,.92,.98,1.06,1.22,.72],[10,1,.72,.44,6.6,.96,1.05,1.12,1.14,.76],[25,1,.84,.60,7.4,.98,1.10,1.18,1.06,.66],[55,1,.89,.70,8.0,1.02,1.14,1.20,1.0,.54]];
const key=e=>{let i=0;while(i<K.length-2&&e>K[i+1][0])i++;const a=K[i],b=K[i+1],t=cl((e-a[0])/(b[0]-a[0]));return a.map((v,j)=>mix(v,b[j],t))};
export const NL=n=>n?4:8;
export function Heaven(THREE,{LOW,LITE}){
 const S=new Float32Array(48),n=NL(LOW),LP=new Float32Array(n*4),C=THREE.ShaderChunk,uS={value:S},uLp={value:LP};
 C.common+='\nuniform vec4 uS[12];\n';
 const SKY=`
// haze: the colour of the sky low down in any direction
vec3 skyCol(vec3 d){float h=max(d.y,0.),a=clamp(dot(normalize(d.xz+1e-4),normalize(uS[0].xz+1e-5))*.5+.5,0.,1.);
 vec3 hor=mix(uS[1].rgb,uS[2].rgb,smoothstep(0.,.55,a));hor=mix(hor,uS[3].rgb,pow(a,9.));vec3 up=mix(uS[4].rgb,uS[5].rgb,a*a);vec3 c=mix(hor,up,smoothstep(0.,.35,h));return mix(c,uS[6].rgb,smoothstep(.35,.95,h));}`,
 SKYT=`
uniform sampler2D uSky;
vec3 skyTex(vec3 d){float u=.6045+(atan(d.x,-d.z)-uS[1].w)/6.2831853;return textureLod(uSky,vec2(fract(u),clamp(asin(clamp(d.y,0.,1.))/1.5707963,.004,.998)),0.).rgb;}`;
 // baked light holds sky light (cool) and lamp light (amber): turn them down and up by themselves
 C.lights_fragment_maps=C.lights_fragment_maps.replace('vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;','vec3 lt_=lightMapTexel.rgb;float la_=smoothstep(.22,.62,(lt_.r-lt_.b)/(lt_.r+.012));vec3 lightMapIrradiance=lt_*mix(uS[9].rgb,vec3(uS[9].w),la_)*lightMapIntensity;').replace('#if defined( RE_IndirectDiffuse )',`#if defined( RE_IndirectDiffuse )
	if(uS[6].w>.01){for(int i=0;i<${n};i++){vec4 lp_=uLp[i];if(lp_.w<=0.)continue;vec3 ld_=lp_.xyz-geometryPosition;float q_=dot(ld_,ld_);if(q_>900.)continue;ld_*=inversesqrt(q_);float g_=lp_.w*uS[6].w/(1.+q_*.030)*(1.-smoothstep(300.,900.,q_));irradiance+=uS[10].rgb*g_*max(dot(geometryNormal,ld_)*.85+.15,0.);
	 float r_=max(dot(reflect(-geometryViewDir,geometryNormal),ld_),0.),gs_=1.-material.roughness;reflectedLight.directSpecular+=uS[10].rgb*g_*gs_*gs_*.55*pow(r_,mix(3.,90.,gs_*gs_));}}
	#endif
	#if defined( RE_IndirectDiffuse )`);
 C.lights_pars_begin+=`\nuniform vec4 uLp[${n}];\n`;
 for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u)u.uS=uS,u.uLp=uLp}
 return{S,LP,uS,uLp,SKY,SKYT}}

export function Sky(c){const{THREE,R,scene,sun,V,LOW,LITE,H,FOGD,PM,W}=c,{S,LP}=H,DISC=V(0,1,0),LIGHT=V(0,1,0),st={hr:18,e:2,rain:0,cov:0,mist:0,night:0,day:1,wet:0,lamp:1,I:5,name:''};
 let off=0,force=null,cur={},pics={},last=-1e9,envE=-99,envC=0,ready=false,wet=0;
 // a phone whose clock is wrong still gets the right time: the server says what it is
 fetch('./pace.js',{method:'HEAD',cache:'no-store'}).then(r=>{const d=Date.parse(r.headers.get('date'));if(d>16e11&&Math.abs(d-Date.now())>9e4){off=d-Date.now();last=-1e9}}).catch(()=>{});
 const now=()=>Date.now()+off;
 const TL=new THREE.TextureLoader(),pic=n=>pics[n]??=(async()=>{const t=await new Promise((r,x)=>TL.load(`./tex/sky_${n}.jpg`,r,undefined,x));t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.NoColorSpace;cur[n]=t;last=-1e9;return t})().catch(()=>{setTimeout(()=>delete pics[n],8000)});
 // the photos are mixed once into one picture, so drawing the sky costs one look-up
 const mk=()=>new THREE.WebGLRenderTarget(LOW?1536:2048,LOW?384:512,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),RT=mk(),black=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:black},b:{value:black},r:{value:black},m:{value:0},cv:{value:0},g:{value:V(1,1,1)},n:{value:V(0,0,0)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D a,b,r;uniform float m,cv;uniform vec3 g,n;vec3 T(sampler2D t){vec3 c=pow(texture2D(t,u).rgb,vec3(2.2));return c/(1.-min(c,.95));}
  void main(){vec3 c=mix(T(a),T(b),m);vec3 o=T(r);c=mix(c,o,cv);float l=dot(c,vec3(.3,.6,.1));c=c*g+n*(.55+l*1.1)*mix(1.25,.7,smoothstep(0.,.7,u.y));gl_FragColor=vec4(c,1.);}`}));q.frustumCulled=false;const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);qs.add(q);
 const uM={value:V(0,0,1)};
 const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uS:H.uS,uSky:{value:RT.texture},uM},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`#include <common>
 varying vec3 d;uniform vec3 uM;${H.SKYT}
 float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 void main(){vec3 v=normalize(d),c=skyTex(v);float up=step(0.,v.y),s=dot(v,uS[7].xyz);
 if(uS[7].w<.5)c+=uS[8].rgb*smoothstep(.99982,.99990,s)*up;
 else{const float R0=.013;vec3 z=uS[7].xyz,q=(v-z*s)/R0;float l=dot(q,q);if(l<1.&&s>0.){vec3 n=normalize(q-z*sqrt(1.-l));float t=smoothstep(-.06,.20,dot(n,uM));float sp=.78+.22*sin(q.x*5.+q.y*3.)*sin(q.y*6.-q.z*4.);c+=uS[8].rgb*t*sp*up*smoothstep(1.,.93,l);}c+=uS[8].rgb*.020*pow(max(s,0.),420.)*uS[7].w;c+=uS[8].rgb*.006*pow(max(s,0.),28.)*uS[7].w;}
 if(uS[8].w>.01){vec3 p=v*150.,i=floor(p),f=fract(p)-.5;float h=hs(i);if(h>.988){float r=length(f-(vec3(hs(i+3.),hs(i+7.),hs(i+11.))-.5)*.5);c+=mix(vec3(1.,.82,.62),vec3(.66,.84,1.),hs(i+5.))*smoothstep(.17,.0,r)*pow((h-.988)/.012,2.5)*1.5*uS[8].w*smoothstep(.02,.35,v.y);}}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 const dome=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),skyM);dome.frustumCulled=false;dome.renderOrder=-5;dome.layers.enable(1);scene.add(dome);
 // reflections: made once, then painted over in place, so no material has to know
 const es=new THREE.Scene();es.add(new THREE.Mesh(dome.geometry,skyM));let ENVR=null;
 const cp=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,blending:THREE.NoBlending,uniforms:{t:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}'}));cp.frustumCulled=false;const cs=new THREE.Scene();cs.add(cp);
 function env(){const x=S[7+0],o=skyM.uniforms.uM;void x;void o;const keep=[S[28],S[29],S[30],S[31],S[35]];S[31]=0;S[28]=0;S[29]=-1;S[30]=0;S[35]=0; // no disc, no stars: they would sparkle
  const e=PM.fromScene(es,0,.1,100);[S[28],S[29],S[30],S[31],S[35]]=keep;if(!ENVR){ENVR=e;return}const t=R.getRenderTarget(),tm=R.toneMapping,ac=R.autoClear;R.toneMapping=THREE.NoToneMapping;R.autoClear=false;cp.material.uniforms.t.value=e.texture;R.setRenderTarget(ENVR);R.render(cs,qc);R.setRenderTarget(t);R.toneMapping=tm;R.autoClear=ac;e.dispose()}
 const dir=(o,az,el)=>o.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
 const put=(i,a,k,b,cv,g)=>{for(let j=0;j<3;j++)S[i*4+j]=mix(mix(a[j],b[j],k[0]),k[1][j],cv)*g[j]};
 const folk=[];let glows=[];
 function apply(){const t=now(),hv=heavens(force?.ms??t),wx=weather(force?.ms??t);Object.assign(wx,force?.wx||{});const e=hv.sun.el/D,k=key(e),{rain,cov,mist}=wx,night=1-sm(-10,-3,e);
  const A=e>18?['day','day',0]:e>7?['gold','day',sm(7,18,e)]:e>1.5?['set','gold',sm(1.5,7,e)]:['set','set',0],need=[A[0],A[1],...(cov>.01?['rain']:[])];need.forEach(pic);if(need.some(n=>!cur[n])){if(!ready)return false;if(!cur[A[0]]&&!cur[A[1]])return false}
  ready=true;const sk=k[9]*(1-.28*cov),wm=e<8?sm(-6,3,e)*(1-sm(3,8,e)):0,g=[sk*mix(1,.9,night),sk,sk*mix(1,1.08,night)],moonUp=sm(0,14,hv.moon.el/D)*sm(.06,.6,hv.lit)*night*(1-.85*cov),nb=night*(1+.9*moonUp),N=[.0085*nb,.0165*nb,.0315*nb];
  const u=q.material.uniforms;u.a.value=cur[A[0]]||cur[A[1]];u.b.value=cur[A[1]]||u.a.value;u.r.value=cur.rain||black;u.m.value=A[2];u.cv.value=cur.rain?cov*.94:0;u.g.value.set(...g);u.n.value.set(...N);
  {const o=R.getRenderTarget(),tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;R.setRenderTarget(RT);R.render(qs,qc);R.setRenderTarget(o);R.toneMapping=tm}
  // haze from the same photos
  const a=FOGC[A[0]],b=FOGC[A[1]],r=FOGC.rain,mw=mist*.5;for(let i=0;i<6;i++){put(i+1,a[i],[A[2],r[Math.max(i,i<3?0:i)]],b[i],cov*.94,g);for(let j=0;j<3;j++){S[(i+1)*4+j]+=N[j]*(i<3?1.35:.9);if(i<3)S[(i+1)*4+j]=mix(S[(i+1)*4+j],[.62,.72,.74][j]*sk,mw)}}
  dir(DISC,hv.sun.az,Math.max(hv.sun.el,-.2));S[0]=DISC.x;S[1]=DISC.y;S[2]=DISC.z;S[3]=night;
  // the light that throws the shadows: the sun, then the moon, then a soft light off the sky
  const se=Math.max(e,14)*D,mEl=hv.moon.el/D,byMoon=night>.02&&k[4]<.01;let I=k[4]*(1-.94*cov)*(1-.35*mist),col=[k[1],k[2],k[3]];
  if(!byMoon)dir(LIGHT,hv.sun.az,se);else{const w=sm(6,16,mEl)*sm(.05,.5,hv.lit);if(mEl>6&&hv.lit>.05){dir(LIGHT,hv.moon.az,Math.max(mEl,22)*D);I=w*1.7}else{dir(LIGHT,205*D,48*D);I=.42*(1-sm(-4,6,mEl)*sm(.05,.3,hv.lit))+.12}I*=night*(1-.8*cov);col=[.42,.66,1]}
  sun.color.setRGB(...col);sun.intensity=I;st.I=I;st.dirty=true;
  // disc in the sky
  if(e>-2){dir(DISC,hv.sun.az,hv.sun.el);S.set([DISC.x,DISC.y,DISC.z,0],28);const w=sm(3,25,e),f=(1-cov)*(1-.6*mist)*sm(-2,.35,e);/* fades out as it sinks: at -2 the moon takes this place */S.set([mix(14,26,w)*f,mix(8,23,w)*f,mix(3.6,17,w)*f],32)}
  else{const m=V();dir(m,hv.moon.az,hv.moon.el);S.set([m.x,m.y,m.z,.5+.5*hv.lit],28);const f=sm(-4,-9,e)*(1-.9*cov)*1.5;S.set([1*f,.94*f,.80*f],32);dir(uM.value,hv.sun.az,hv.sun.el)}
  S[35]=(1-sm(-14,-7,e))*(1-cov)*(1-.5*mist);S[4+3]=hv.sun.az;
  const lamp=mix(1-sm(-1.5,6,e),1,.55*cov*(e<30?1:.5)*sm(.6,1,rain));S[6*4+3]=lamp;
  const wetT=sm(.05,.5,rain);wet=force?wetT:Math.max(wetT,sm(.05,.5,weather(t-12e5).rain)*.6);S[2*4+3]=rain;S[3*4+3]=wet;S[4*4+3]=cov;
  const am=1-.12*cov,mo=moonUp;S[36]=k[5]*am*(1+mo*.5);S[37]=k[6]*am*(1+mo*.6);S[38]=k[7]*am*(1+mo*.7);S[39]=mix(.35,1.35,lamp);
  S[40]=8.2;S[41]=5.3;S[42]=2.7;S[43]=night;EX=k[8]*(1+.12*cov*(1-night))*(1-.05*mo);R.toneMappingExposure=EX*eye;
  scene.fog.density=FOGD*(1+1.3*rain+.5*cov+3.2*mist+.25*night);
  const fo=(S[36]*.35+S[37]*.55+S[38]*.1);for(const[m,c0,f=.72]of folk){m.emissive.copy(c0).multiplyScalar(cl(fo*f,.012,1.2));if(night>.3)m.emissive.b=m.emissive.g}
  for(const[m,o,day]of glows)m.material.opacity=o*mix(day,1.25,lamp);
  Object.assign(st,{hr:force?.ms?weather(force.ms).hr:wx.hr,e,rain,cov,mist,night,lamp,wet,day:sm(-4,4,e),mEl,lit:hv.lit,az:hv.sun.az/D,sEl:e});
  if(Math.abs(envE-e)>(e>12||e<-12?4:1.2)||Math.abs(envC-cov)>.12){envE=e;envC=cov;env()}c.on?.(st);return true}
 // ---- rain: streaks that live round the eye, and splashes on the ground
 let rn=null,sp=null;function drops(){const n=LITE?420:LOW?800:2000,P=new Float32Array(n*6),E=new Float32Array(n*2);for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()];P.set([...a,...a],i*6);E[i*2+1]=1}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('e',new THREE.BufferAttribute(E,1));
  rn=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uS:H.uS,t:c.uT,o:{value:V()},k:{value:0},l:{value:V(1,1,1)}},vertexShader:'attribute float e;uniform float t;uniform vec3 o;varying float f;void main(){vec3 B=vec3(19.,12.,19.),v=vec3(1.1,-11.5,.7)*(.85+.3*fract(position.x*7.3));vec3 p=mod(position*B+v*t-o,B)-B*.5;p+=v*e*.036;float d=length(p.xz);f=smoothstep(1.2,3.,d)*smoothstep(9.5,6.5,d)*(.5+.5*e);gl_Position=projectionMatrix*viewMatrix*vec4(p+o,1.);}',fragmentShader:'uniform vec3 l;uniform float k;varying float f;void main(){gl_FragColor=vec4(l,f*k);\n#include <colorspace_fragment>\n}'}));rn.frustumCulled=false;rn.renderOrder=8;rn.layers.enable(1);scene.add(rn);
  const m=LITE?40:LOW?70:150;sp=new THREE.InstancedMesh(new THREE.RingGeometry(.55,1,10).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xcfe2ea,transparent:true,opacity:.22,depthWrite:false}),m);sp.frustumCulled=false;sp.userData=Array.from({length:m},()=>({t:9,x:0,y:0,z:0}));sp.renderOrder=3;sp.layers.enable(1);scene.add(sp)}
 const M4=new THREE.Matrix4();
 function rainTick(dt,cam){const r=st.in?0:st.rain;if(r<.02){if(rn)rn.visible=sp.visible=false;return}if(!rn)drops();rn.visible=sp.visible=true;rn.material.uniforms.o.value.copy(cam.position);rn.material.uniforms.k.value=.24*r;const b=mix(.16,.75,st.day);rn.material.uniforms.l.value.set(b*.86,b*.97,b);sp.material.opacity=.26*r*mix(.4,1,st.day);
  const L=sp.userData,f=c.look();for(let i=0;i<L.length;i++){const o=L[i];o.t+=dt*4.2;if(o.t>1){o.t=Math.random()*.5;const a=Math.random()*6.283,d=1.5+Math.sqrt(Math.random())*12;o.x=cam.position.x+f.x*7+Math.cos(a)*d;o.z=cam.position.z+f.z*7+Math.sin(a)*d;const h=c.hgt(o.x,o.z);o.y=(h<.05?.05:h)+.03;if(c.wall(o.x,o.z))o.y=-50}const s=.02+o.t*.10;M4.makeScale(s,1,s).setPosition(o.x,o.y,o.z);sp.setMatrixAt(i,M4)}sp.instanceMatrix.needsUpdate=true}
 // ---- street lamps: every pole and post in town; the nearest few really light what stands under them
 const L=[];function lamps(Q=W(),first=true){const L0=L.length,made=[],seg=[];for(const r of W().roads)for(let i=0;i+1<r.length;i++)seg.push([r[i][0],-r[i][1],r[i+1][0],-r[i+1][1]]);
  const arm=[];for(const o of Q.col){if(o[0]!=='c'||o[3]!==.2||Math.abs(o[5]-o[4]-8)>.01)continue;const x=o[1],z=-o[2];let b=1e9,nx=0,nz=1;for(const[ax,az,bx,bz]of seg){const dx=bx-ax,dz=bz-az,t=cl(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)),px=ax+dx*t-x,pz=az+dz*t-z,d=Math.hypot(px,pz);if(d<b){b=d;nx=px/(d||1);nz=pz/(d||1)}}arm.push([x,o[4]+6.35,z,nx,nz]);L.push([x+nx*1.55,o[4]+6.3,z+nz*1.55,1])}
  for(const p of Q.props.street||[]){L.push([p[0],p[2]+3.5,-p[1],.62])}
  if(first)for(const l of [[203,8.5,206,1.1],[203,8.5,232,1.1],[222,8.5,218,1.1],[188,6,195,.9],[238,5.5,142,.9],[262,5.5,120,.9],[95,6.5,303,.9],[62,6,336,.9],[62,6,128,.7],[0,6,60,.5]])L.push([...l,1]);
  const g1=new THREE.CylinderGeometry(.035,.035,1.5,5).rotateZ(Math.PI/2).translate(.72,0,0),g2=new THREE.BoxGeometry(.95,.09,.2).translate(1.5,.02,0),g3=new THREE.BoxGeometry(.86,.05,.14).translate(1.5,-.04,0),mi=new THREE.MeshStandardMaterial({color:0x5a5f62,roughness:.6}),mt=c.bulb,q0=new THREE.Quaternion(),e=new THREE.Euler();
  for(const[g,m]of[[g1,mi],[g2,mi],[g3,mt]]){const I=new THREE.InstancedMesh(g,m,arm.length);arm.forEach(([x,y,z,nx,nz],i)=>I.setMatrixAt(i,M4.compose(V(x,y,z),q0.setFromEuler(e.set(0,Math.atan2(-nz,nx),0)),V(1,1,1))));I.computeBoundingSphere();scene.add(I);made.push(I)}
  // a soft bloom round every lamp, one draw for all
  const vis=L.slice(L0).filter(l=>!l[4]),P=new Float32Array(vis.length*3);vis.forEach((l,i)=>{P[i*3]=l[0];P[i*3+1]=l[1]-.05;P[i*3+2]=l[2]});const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));const ps=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uS:H.uS,h:c.vh},vertexShader:'#include <common>\nuniform float h;varying float f;void main(){vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float d=-p.z;gl_PointSize=min(h*2.6*(1.+uS[2].w*.6)/max(d,.5),h*.34);f=exp(-d*.006)*smoothstep(.6,3.,d);}',fragmentShader:'#include <common>\nvarying float f;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,2.6)*.55+pow(1.-r,12.)*1.2;gl_FragColor=vec4(vec3(1.,.60,.27)*a*f*uS[6].w,1.);}'}));ps.renderOrder=6;ps.frustumCulled=false;scene.add(ps);made.push(ps);if(first)st.nl=[arm.length,L.length];return{made,L:L.slice(L0),drop(){for(const o of made){scene.remove(o);o.geometry.dispose()}for(const l of this.L){const i=L.indexOf(l);if(i>=0)L.splice(i,1)}}}}
 const near=[],v=V();let pickT=0,pX=1e9,pZ=0;
 // called just before drawing
 // like an eye: looking into a low sun the picture darkens a little, looking away it opens again
 let EX=1.3,eye=1,eyeT=0;const lk=V();function adapt(cam){cam.getWorldDirection(lk);const a=st.e*D,L=DISC,n=performance.now(),dt=Math.min(.1,(n-eyeT)/1000);eyeT=n;const hz=Math.hypot(lk.x,lk.z)||1,mu=cl((lk.x*L.x+lk.z*L.z)/hz),lo=sm(-7,1,st.e)*(1-sm(30,62,st.e)),want=1-.46*mu*mu*lo*(1-st.cov*.6)*(1-st.rain*.5);eye+=(want-eye)*Math.min(1,dt*2.6);R.toneMappingExposure=st.in?1.06:EX*eye}
 function lights(cam,p,extra){adapt(cam);if(st.in)S[27]=1;if(S[27]<.01)return;if(--pickT<=0||Math.abs(p.x-pX)+Math.abs(p.z-pZ)>5){pickT=6;pX=p.x;pZ=p.z;near.length=0;for(const l of L){const d=(l[0]-p.x)**2+(l[2]-p.z)**2;if(d<6400)near.push([d,l])}near.sort((a,b)=>a[0]-b[0])}
  cam.updateMatrixWorld();const n=LP.length/4;let i=0;const far=st.far=near.length>n?Math.sqrt(near[n][0]):90;for(const x of extra||[]){if(!x||i>=n)continue;v.set(x[0],x[1],x[2]).applyMatrix4(cam.matrixWorldInverse);LP.set([v.x,v.y,v.z,x[3]],i++*4)}
  for(const[,l]of near){if(i>=n)break;const d=Math.hypot(l[0]-p.x,l[2]-p.z);v.set(l[0],l[1],l[2]).applyMatrix4(cam.matrixWorldInverse);LP.set([v.x,v.y,v.z,Math.max(1e-4,l[3]*cl((far-d)/9))],i++*4)}for(;i<n;i++)LP[i*4+3]=0}
 return{now,st,L,DISC,LIGHT,skyM,dome,RT,lamps,lights,rainTick,folk,glows,env:()=>ENVR,force(o){force=o;last=-1e9;return apply()},async init(){for(let k=0;k<40&&!apply();k++)await Promise.race([Promise.allSettled(Object.values(pics)),new Promise(r=>setTimeout(r,1500))]);if(!ENVR)env()},
  wake(){last=-1e9},addLamp(x,y,z,w){const o=[x,y,z,w,1];L.push(o);return o},tick(t){if(Math.abs(t-last)<10)return;last=t;apply()},now,
  // "6:42 pm" in Thalassery
  clock(){const h=st.hr,H_=Math.floor(h),m=Math.floor((h-H_)*60);return`${(H_+11)%12+1}:${String(m).padStart(2,'0')} ${H_<12?'AM':'PM'}`},
  kind(){return st.rain>.12?'rain':st.mist>.35?'mist':st.cov>.55?'cloud':st.night>.6?'night':'clear'}}}
