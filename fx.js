// The look of the picture. Two halves:
// chunks(): goes into every material on every device: surfaces with their own small relief and uneven shine, skin and leaves that let light through, shadows that soften with distance.
// Cinema: laptops only, after the scene is drawn: ambient occlusion, light in the air, reflections on water and wet ground, motion blur.
const NOISE=`
float fxH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float fxN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fxH(i),fxH(i+vec3(1,0,0)),f.x),mix(fxH(i+vec3(0,1,0)),fxH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fxH(i+vec3(0,0,1)),fxH(i+vec3(1,0,1)),f.x),mix(fxH(i+vec3(0,1,1)),fxH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const IGN='float fxI(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
export function chunks(THREE,{LOW,LITE}){const C=THREE.ShaderChunk,put=(k,a,b)=>{if(!C[k].includes(a))throw new Error('fx: '+k);C[k]=C[k].replace(a,b)};
 // ---- soft shadows: sharp where a thing touches the ground, softer the farther the shadow falls. The sun's box is 250 x 124 m (phone 124 x 68), 610 m deep
 const box=LOW?'vec2(124.,68.)':'vec2(250.,124.)',i=C.shadowmap_pars_fragment.indexOf('float getShadow( sampler2D shadowMap'),a=C.shadowmap_pars_fragment.indexOf('#if defined( SHADOWMAP_TYPE_PCF )',i),b=C.shadowmap_pars_fragment.indexOf('#endif',C.shadowmap_pars_fragment.indexOf('#else',a));
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.slice(0,i)+IGN+'\n'+C.shadowmap_pars_fragment.slice(i,a)+`
  float ph=fxI(gl_FragCoord.xy)*6.2831853,s0=sin(ph),c0=cos(ph);mat2 ro=mat2(c0,s0,-s0,c0);vec2 mt=1./${box};shadow=0.;`+(LOW?`
  for(int k=0;k<${LITE?5:9};k++){float r=sqrt((float(k)+.5)/${LITE?'5.':'9.'}),t=float(k)*2.3999632;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+ro*vec2(cos(t),sin(t))*r*.17*mt,shadowCoord.z);}shadow/=${LITE?'5.':'9.'};`:`
  float bz=0.,bn=0.;for(int k=0;k<8;k++){float r=sqrt((float(k)+.5)/8.),t=float(k)*2.3999632;float z=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+ro*vec2(cos(t),sin(t))*r*.36*mt));if(z<shadowCoord.z-.0004){bz+=z;bn+=1.;}}
  if(bn<.5)shadow=1.;else{float gap=(shadowCoord.z-bz/bn)*610.,w=clamp(gap*.011,.05,.40);
   for(int k=0;k<16;k++){float r=sqrt((float(k)+.5)/16.),t=float(k)*2.3999632;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+ro*vec2(cos(t),sin(t))*r*w*mt,shadowCoord.z-.00006*w);}shadow/=16.;}`)+C.shadowmap_pars_fragment.slice(b+6);
 // ---- skin and leaves. SSS_: light creeps round into the shade, red farthest. LEAF_: the sun shines through from behind
 put('lights_physical_pars_fragment','reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',`
	#ifdef SSS_
	 float nl_=dot(geometryNormal,directLight.direction);vec3 wr_=vec3(.46,.17,.09),sd_=clamp((nl_+wr_)/(1.+wr_),0.,1.);sd_*=sd_*(2.-sd_)*.35+.65;
	 float bk_=pow(clamp(dot(geometryViewDir,-normalize(directLight.direction+geometryNormal*.35)),0.,1.),5.)*(1.-abs(dot(geometryNormal,geometryViewDir))*.7);
	 reflectedLight.directDiffuse+=directLight.color*(sd_+vec3(1.,.26,.10)*bk_*1.5)*BRDF_Lambert(material.diffuseColor);
	#elif defined(LEAF_)
	 float th_=clamp(-dot(geometryNormal,directLight.direction)*.8+.2,0.,1.),vw_=.45+.9*pow(clamp(dot(geometryViewDir,-directLight.direction),0.,1.),4.);
	 reflectedLight.directDiffuse+=(irradiance+directLight.color*vec3(.95,1.10,.30)*th_*vw_*.75)*BRDF_Lambert(material.diffuseColor);
	#else
	 reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	#endif`);
 // ---- small relief and uneven shine worked out on the spot, near the eye only. What stands still has it fixed to the ground, what moves takes it from its own colours
 // phones have no picture to work on afterwards: the low haze and its glow towards the sun are part of the fog itself
 if(LOW)put('fog_fragment','vec3 fd=normalize(vFogW);','{float hz_=(1.-exp(-vFogDepth*.0055))*exp(-max(vFogW.y+cameraPosition.y,0.)*.09),mu_=max(dot(normalize(vFogW),uS[7].xyz),0.);ff=clamp(ff+hz_*(.10+.55*mu_*mu_*(1.-smoothstep(.15,.75,uS[7].y))),0.,1.);}vec3 fd=normalize(vFogW);');
 C.fog_pars_fragment+='\n'+NOISE+'\n';
 C.roughnessmap_fragment+=`
 #ifdef USE_FOG
 float fxd=length(vViewPosition),fxl=dot(diffuseColor.rgb,vec3(.3,.59,.11)),fxh=fxl;
 roughnessFactor*=mix(1.14,.82,smoothstep(.02,.60,fxl));
  #if defined(USE_LIGHTMAP)
  if(fxd<${LITE?'9.':LOW?'16.':'34.'}){vec3 fxw=vFogW+cameraPosition;float fk=1.-smoothstep(${LITE?'4.,9.':LOW?'7.,16.':'14.,34.'},fxd),n1=fxN(fxw*2.7),n2=fxN(fxw*${LOW?'17.':'13.'})${LOW?'':'*.6+fxN(fxw*47.)*.4'};
   diffuseColor.rgb*=1.+fk*((n2-.5)*.26+(n1-.5)*.14);roughnessFactor+=fk*((n1-.5)*.34+(n2-.5)*.20);roughnessFactor-=fk*.26*smoothstep(.62,.82,n1);fxh+=n2*.42;}
  #endif
 // rain: what faces the sky is dark and shines
 float fxr=uS[3].w;if(fxr>.01){vec3 un_=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);float up_=smoothstep(.55,.95,un_.y)*fxr;roughnessFactor=mix(roughnessFactor,.16,up_*.75);diffuseColor.rgb*=1.-.30*up_;}
 roughnessFactor=clamp(roughnessFactor,.04,1.);
 #endif
`;
 C.normal_fragment_maps+=(LITE?'':`
 #if defined(USE_FOG)&&!defined(LEAF_)${LOW?'&&defined(USE_LIGHTMAP)':''}
 {float bk=1.-smoothstep(${LOW?'5.,13.':'8.,24.'},fxd);if(bk>0.){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1)*faceDirection;
  #if defined(USE_LIGHTMAP)
  float am=.018;
  #elif defined(SSS_)
  float am=.0014;
  #else
  float am=.0016;
  #endif
  vec3 gr=sign(dt)*(dFdx(fxh)*r1+dFdy(fxh)*r2)*am*bk;float m0=abs(dt),gl=length(gr);gr*=min(1.,m0*.75/max(gl,1e-9));normal=normalize(m0*normal-gr);}}
 #endif
`)}

const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEP=`
uniform sampler2D tD;uniform mat4 iP,iV;uniform vec3 eye;
float raw(vec2 q){return textureLod(tD,q,0.).r;}
vec3 vpos(vec2 q,float d){vec4 p=iP*vec4(vec3(q,d)*2.-1.,1.);return p.xyz/p.w;}
vec3 vp(vec2 q){return vpos(q,raw(q));}
vec3 nrm(vec2 q,vec3 p,vec2 t){vec3 l=p-vp(q-vec2(t.x,0.)),r=vp(q+vec2(t.x,0.))-p,b=p-vp(q-vec2(0.,t.y)),a=vp(q+vec2(0.,t.y))-p;vec3 h=abs(l.z)<abs(r.z)?l:r,v=abs(b.z)<abs(a.z)?b:a;return normalize(cross(h,v));}`;
export function Cinema(THREE,{R,scene,cam,sun,uS,uLp,uT,wave,sky,SKY,SKYT,NLP,Pass,Quad}){
 const {Vector2:V2,Vector3:V3,Matrix4:M4}=THREE,half=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false}),S=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});S.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);const A=half(),F=half(),X=half();
 const u={tD:{value:S.depthTexture},tC:{value:S.texture},tA:{value:A.texture},tF:{value:F.texture},tX:{value:X.texture},iP:{value:new M4},P:{value:new M4},iV:{value:new M4},VW:{value:new M4},eye:{value:new V3},px:{value:new V2},hx:{value:new V2},uS,uLp,uT,tS:{value:null},SM:{value:new M4},sz:{value:new V2(2048,2048)},nT:{value:wave},uSky:{value:sky},
  prev:{value:new M4},shut:{value:0},body:{value:new THREE.Vector4(0,-99,0,1)},near:{value:0},floor:{value:new V2(0,0)},air:{value:1},q:{value:0},ao:{value:1}};
 const mat=(f,d={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'#include <common>\n#include <packing>\nvarying vec2 u;uniform vec2 px,hx;uniform float uT,q;\n'+IGN+NOISE+DEP+f,depthTest:false,depthWrite:false,defines:d});
 // ---- how much of the open sky each point can see
 const mA=mat(`uniform mat4 P;void main(){float d=raw(u);if(d>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=vpos(u,d);float z=-p.z;if(z>75.){gl_FragColor=vec4(1.);return;}vec3 n=nrm(u,p,hx);
 float o=0.,w=0.,ph=fxI(gl_FragCoord.xy)*6.2831853;int N=q>.5?8:14;for(int s=0;s<2;s++){float R_=s==0?.42:1.9,sr=min(R_*P[1][1]*.5/z,.22);
  for(int i=0;i<14;i++){if(i>=N)break;float k=(float(i)+.5)/float(N),a=ph+float(i)*2.3999632;vec2 o_=vec2(cos(a)*P[0][0]/P[1][1],sin(a))*k*sr;vec3 v=vp(u+o_)-p;float l=dot(v,v),c=max(dot(v,n)-.012*sqrt(z)-.004*z,0.)/sqrt(l+1e-4);o+=c*clamp(1.-l/(R_*R_*1.4),0.,1.)*(s==0?.9:1.25);w+=1.;}}
 float a=clamp(1.-o/w*2.6,0.,1.);gl_FragColor=vec4(mix(a,1.,smoothstep(45.,75.,z)));}`);
 // ---- the air: sunlight falls through it, and a tree or a roof cuts shafts into it
 const mF=mat(`uniform sampler2D tS;uniform mat4 SM;uniform vec2 sz;uniform float air;uniform vec4 uLp[${NLP}];
 float lit(vec3 w){vec4 c=SM*vec4(w,1.);if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;return step(c.z-.0009,unpackRGBAToDepth(texture2D(tS,c.xy)));}
 void main(){float d=raw(u);vec3 p=vpos(u,min(d,.99999)),rd=normalize((iV*vec4(p,0.)).xyz);float L=min(length(p),d>=.99999?170.:170.);int N=q>.5?9:18;float st=L/float(N),t=st*fxI(gl_FragCoord.xy);vec3 sc=vec3(0.);float T=1.;
  float mu=dot(rd,uS[7].xyz),g=.50,hg=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.0796,iso=.0796;float low=1.-smoothstep(.12,.75,uS[7].y);vec3 sunC=uS[8].rgb,skyC=mix(uS[1].rgb,uS[2].rgb,.5)*.55;
  for(int i=0;i<18;i++){if(i>=N)break;vec3 w=eye+rd*t;float h=max(w.y,0.);float n=fxN(vec3(w.x*.055+uT*.10,w.y*.12,w.z*.055+uT*.06));float de=(.00025+.0021*exp(-h*.15)*(.35+1.3*n))*air*(.45+.9*low+uS[2].w*1.2+uS[4].w*.3);float s=de*st;
   vec3 e=sunC*lit(w)*(min(hg,.30)*1.7+iso*.45)+skyC*.045;if(uS[6].w>.01)for(int k=0;k<${Math.min(4,NLP)};k++){vec4 l=uLp[k];if(l.w<=0.)continue;vec3 v=l.xyz-w;e+=uS[10].rgb*l.w*uS[6].w*.35/(1.+dot(v,v)*.55);}
   sc+=T*(1.-exp(-s))*e*1.15;T*=exp(-s);t+=st;}
  sc/=1.+dot(sc,vec3(.3,.6,.1))*.9;if(d>=.99999){sc*=.42;T=mix(1.,T,.42);}gl_FragColor=vec4(sc,T);}`);
 // ---- mirrors: the sea, wet ground, a polished floor. The ray is followed in the picture itself; where it leaves the picture the old reflection stays
 const mX=mat(`uniform sampler2D tC,nT;uniform mat4 P,VW;uniform vec2 floor_;
 void main(){gl_FragColor=vec4(0.);float d=raw(u);vec3 p=vpos(u,d),rd=normalize((iV*vec4(p,0.)).xyz);float L=length(p);vec3 w=eye+rd*L,n;float g=0.,far=1.;
  float tw=(.02-eye.y)/min(rd.y,-1e-4);
  if(rd.y<-.0005&&tw<L-.05&&tw<420.){w=eye+rd*tw;vec3 a=textureLod(nT,w.xz/9.+uT*vec2(.022,.013),0.).rgb,c=textureLod(nT,w.zx/23.-uT*vec2(.010,.014),1.).rgb;vec2 s=(a.xy+c.xy*1.3)/2.3*2.-1.;float fl=.34/(1.+tw*.010);n=normalize(vec3(s.x*fl*.55,1.,s.y*fl*.55));float F=.03+.97*pow(1.-max(dot(n,-rd),0.),5.);g=min(F*1.15,.86)*smoothstep(0.,.35,L-tw);}
  else{if(d>=.99999||L>60.)return;vec3 nn=normalize((iV*vec4(nrm(u,p,px),0.)).xyz);if(nn.y<.90)return;float wet=uS[3].w,pud=smoothstep(.50,.66,fxN(vec3(w.xz*.33,3.))*.7+fxN(vec3(w.xz*1.3,7.))*.3);float rm=floor_.y*step(abs(w.y-floor_.x),.12);float k=max(wet*mix(.34,1.,pud),rm);if(k<.01)return;float F=.05+.95*pow(1.-max(dot(nn,-rd),0.),5.);n=normalize(mix(vec3(0.,1.,0.),nn,.25)+(fxN(vec3(w.xz*9.,uT*.8*wet))-.5)*.012);g=k*F*(1.-smoothstep(35.,60.,L));}
  if(g<.012)return;vec3 r=reflect(rd,n);r.y=abs(r.y)+.004;r=normalize(r);vec3 o=(VW*vec4(w,1.)).xyz,vd=(VW*vec4(r,0.)).xyz;float t=.12+length(o)*.004,st=.16+length(o)*.013,j=fxI(gl_FragCoord.xy);t+=st*j;float lo=0.;bool ok=false;vec2 q_=vec2(0.);
  for(int i=0;i<34;i++){vec3 s=o+vd*t;if(s.z>-.1)break;vec4 c=P*vec4(s,1.);q_=c.xy/c.w*.5+.5;if(q_.x<0.||q_.x>1.||q_.y<0.||q_.y>1.)break;float z=vp(q_).z,df=z-s.z;if(df>0.&&df<st*2.6+.5&&raw(q_)<.99999){ok=true;break;}lo=t;t+=st;st*=1.115;}
  if(!ok)return;float hi=t;for(int i=0;i<5;i++){float m=(lo+hi)*.5;vec3 s=o+vd*m;vec4 c=P*vec4(s,1.);q_=c.xy/c.w*.5+.5;if(vp(q_).z>s.z)hi=m;else lo=m;}
  vec3 hw=(iV*vec4(vp(q_),1.)).xyz+0.;if(hw.y<.06&&w.y<.1)return;vec2 e=smoothstep(vec2(0.),vec2(.10),q_)*smoothstep(vec2(0.),vec2(.10),1.-q_);gl_FragColor=vec4(min(textureLod(tC,q_,0.).rgb,vec3(6.)),g*e.x*e.y);}`.replaceAll('floor_','flr'));
 u.flr=u.floor;
 // ---- put together; the half-size pictures are read so that nothing bleeds over an edge
 const mC=mat(`uniform sampler2D tC,tA,tF,tX;uniform float ao;
 void main(){vec4 c=textureLod(tC,u,0.);float d=raw(u),z=-vpos(u,d).z;float a=0.,wa=0.;vec4 f=vec4(0.),x=vec4(0.);float wx=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 q_=u+(vec2(float(i),float(j))-.5)*hx;float dz=abs(-vpos(q_,raw(q_)).z-z),w=exp(-dz*7./(.25+z*.10))+1e-4;a+=textureLod(tA,q_,0.).r*w;f+=textureLod(tF,q_,0.)*w;wa+=w;}
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec4 s=textureLod(tX,u+vec2(float(i),float(j))*hx*.8,0.);x+=vec4(s.rgb*s.a,s.a);wx+=1.;}a/=wa;f/=wa;x/=wx;if(x.a>.001)x.rgb/=x.a;
  vec3 w=(iV*vec4(vpos(u,d),1.)).xyz;a=mix(1.,a,ao*smoothstep(-.25,.10,w.y));float l=dot(c.rgb,vec3(.3,.59,.11));a=mix(a,1.,smoothstep(.5,2.4,l)*.55);
  vec3 k=c.rgb*mix(vec3(a),vec3(1.),.0);k=mix(k,k*vec3(1.05,1.,.97),(1.-a)*.5);k=mix(k,x.rgb,clamp(x.a,0.,.9));k=k*f.a+f.rgb;if(any(isnan(k))||any(isinf(k)))k=vec3(.02);gl_FragColor=vec4(k,1.);}`);
 // ---- half a turn of the shutter: the world smears when the camera moves, whoever is followed stays sharp
 const mB=mat(`uniform sampler2D tC;uniform mat4 prev;uniform float shut,near;uniform vec4 body;
 vec2 vel(vec2 q_){float d=raw(q_);vec3 p=vpos(q_,d);if(-p.z<near)return vec2(0.);vec3 w=(iV*vec4(p,1.)).xyz;vec4 c=prev*vec4(w,1.);vec2 v=(q_-(c.xy/c.w*.5+.5))*shut;float m=length((w-body.xyz)*vec3(1.,.55,1.));return v*smoothstep(body.w,body.w*1.35,m);}
 void main(){vec2 v=vel(u);float l=length(v);if(l>.030)v*=.030/l;if(l<.0006){gl_FragColor=textureLod(tC,u,0.);return;}vec3 c=vec3(0.);float n=0.,j=fxI(gl_FragCoord.xy)-.5;for(int i=0;i<9;i++){vec2 q_=u+v*((float(i)+j)/8.-.5);vec2 k=vel(q_);float w=i==4?1.:smoothstep(.0,.6,length(k)/max(l,1e-5));c+=min(textureLod(tC,q_,0.).rgb,vec3(20.))*w;n+=w;}gl_FragColor=vec4(c/n,1.);}`);
 const quad=new Quad(null),pv=new M4,cv=new M4;let first=true,lt=0;const pass=(m,t)=>{quad.material=m;R.setRenderTarget(t);quad.render(R)};
 class P_ extends Pass{constructor(){super();this.needsSwap=false;this.on={ao:true,air:true,ssr:true,blur:true};this.body=u.body.value;this.u=u;this.RT={S,A,F,X}}
  setSize(w,h){S.setSize(w,h);const a=Math.max(1,w>>1),b=Math.max(1,h>>1);A.setSize(a,b);F.setSize(a,b);X.setSize(a,b);u.px.value.set(1/w,1/h);u.hx.value.set(1/a,1/b)}
  cut(){first=true}
  render(R,write,read){const ac=R.autoClear;R.autoClear=true;R.setRenderTarget(S);R.clear();R.render(scene,cam);R.autoClear=false;
   u.iP.value.copy(cam.projectionMatrixInverse);u.P.value.copy(cam.projectionMatrix);u.iV.value.copy(cam.matrixWorld);u.VW.value.copy(cam.matrixWorldInverse);cam.getWorldPosition(u.eye.value);cv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   const sm=sun.shadow.map,now=performance.now();u.tS.value=sm?.texture||null;u.SM.value.copy(sun.shadow.matrix);const on=this.on,cl=(t,r,a)=>{R.setRenderTarget(t);R.setClearColor(r,a);R.clear()},cc=R.getClearColor(new THREE.Color),ca=R.getClearAlpha();
   u.tC.value=S.texture;on.ao?pass(mA,A):cl(A,0xffffff,1);on.air&&sm?pass(mF,F):cl(F,0,1);on.ssr?pass(mX,X):cl(X,0,0);R.setClearColor(cc,ca);
   const go=on.blur&&!first&&this.shut>0;if(first)u.prev.value.copy(cv);else u.prev.value.copy(pv);u.shut.value=go?this.shut:0;
   if(go){pass(mC,write);u.tC.value=write.texture;pass(mB,read);u.tC.value=S.texture}else pass(mC,read);
   pv.copy(cv);first=false;R.autoClear=ac;if(this.renderToScreen)R.setRenderTarget(null)}}
 return new P_}
