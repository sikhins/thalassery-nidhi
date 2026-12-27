// The town of Thalassery World made more real: tarred roads with their wear, painted walls, glass in the windows,
// forest on the hills. Only shading: nothing here adds a single triangle.
import*as THREE from'three';
const HW=[3.7,3.5,3.2,3.2,3,3.3,3.2,3.2,3,3.2,3.7,3.7,2.9,3.7,3.2,2.6,3.2,3,3.2];
const one=new THREE.DataTexture(new Uint8Array([255,0,0,0]),1,1);one.needsUpdate=true;const uRd={value:one};
// for every spot of the town: how far across the road (left or right of its middle), how far along, how near another road is, and its half width
export function roads(W){const S=1,w=W.w*W.gs*S|0,h=W.h*W.gs*S|0,D=new Float32Array(w*h*4).fill(0),B=new Float32Array(w*h).fill(99),B2=new Float32Array(w*h).fill(99),wi=new Uint8Array(w*h).fill(255);
 const pass=second=>W.roads.forEach((L,ri)=>{let s0=ri*137;for(let k=1;k<L.length;k++){const[ax,ay]=L[k-1],[bx,by]=L[k],dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy),R=second?22:9,i0=Math.max(0,((Math.min(ax,bx)-R-W.gx0)*S)|0),i1=Math.min(w-1,((Math.max(ax,bx)+R-W.gx0)*S)|0),j0=Math.max(0,((Math.min(ay,by)-R-W.gy0)*S)|0),j1=Math.min(h-1,((Math.max(ay,by)+R-W.gy0)*S)|0);
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=W.gx0+(i+.5)/S-ax,y=W.gy0+(j+.5)/S-ay,t0=(x*dx+y*dy)/(l*l),t=Math.min(1,Math.max(0,t0)),d=Math.hypot(x-t*dx,y-t*dy),o=j*w+i;if(!second){if(d<B[o]){B[o]=d;wi[o]=ri;const q=(x*dy-y*dx)/l,o4=o*4;D[o4]=Math.sign(q||1)*d;D[o4+1]=s0+t*l;D[o4+3]=HW[ri]??3.2}}else if(wi[o]!==ri&&d<B2[o]&&wi[o]<255)B2[o]=d}s0+=l}});pass(false);pass(true);
 // no paint where the railway runs
 for(const L of[W.rail,W.loop||[]])for(let k=1;k<L.length;k++){const a=L[k-1],b=L[k],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,lo=(p,q,g)=>Math.max(0,((Math.min(p,q)-9-g)*S)|0);for(let j=lo(a[1],b[1],W.gy0),J=Math.min(h-1,((Math.max(a[1],b[1])+9-W.gy0)*S)|0);j<=J;j++)for(let i=lo(a[0],b[0],W.gx0),I=Math.min(w-1,((Math.max(a[0],b[0])+9-W.gx0)*S)|0);i<=I;i++){const o=j*w+i;if(B[o]>9)continue;const x=W.gx0+(i+.5)/S-a[0],y=W.gy0+(j+.5)/S-a[1],f_=x*u+y*v;if(f_<-3||f_>l+3)continue;if(Math.abs(x*v-y*u)<4.5)B2[o]=0}}
 const H=new Uint16Array(w*h*4),f=THREE.DataUtils.toHalfFloat;for(let o=0;o<w*h;o++){const k=o*4;H[k]=f(B[o]>98?90:D[k]);H[k+1]=f(D[k+1]);H[k+2]=f(Math.min(30,B2[o]));H[k+3]=f(D[k+3])}
 const t=new THREE.DataTexture(H,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;uRd.value=t}
const rp=(s,a,b)=>{if(!s.includes(a))console.warn('w-real: lost',a.slice(0,50));return s.replace(a,()=>b)};
// ---- the ground: cool grey tar, darker where it was mended, dust and gravel eating into its edge, worn paint, lids, crossings
export function ground(s,LOW){s.uniforms.uRd=uRd;let f=s.fragmentShader;f='uniform sampler2D uRd;\n'+f;
 f=rp(f,'c=mix(c,tw(tA,q,3.6)*1.15,k.b*(1.-pr));',`vec4 rd=texture2D(uRd,(vec2(q.x,-q.y)-vec2(GX0,GY0))/vec2(GWX,GWY));float isR=step(abs(rd.x),40.);vec3 rn1=texture2D(uNz,q*.23).rgb,rn2=texture2D(uNz,q*.031).rgb;
  float kb=smoothstep(.30,.62,k.b+(rn1.g-.5)*.62+(texture2D(uNz,q*1.3).a-.5)*.22);kb*=1.-pr;
  vec3 ta=mix(texture2D(tA,q/3.4).rgb,texture2D(tA,mat2(.62,.785,-.785,.62)*q/4.7+.37).rgb,smoothstep(.44,.56,rn2.g*.7+rn1.b*.3));ta=mix(ta,vec3(dot(ta,vec3(.333))),.6);ta=max(ta,vec3(.062*smoothstep(.62,.40,texture2D(uNz,q*.047+.2).r)));float tl_=dot(ta,vec3(.333));
  // sun-bleached tar with the polish of wheels
  vec3 ro=ta*vec3(.86,.89,.93)*(.78+.34*rn2.r);float ad=abs(rd.x),ed=rd.w-ad;
  if(isR>.5&&rd.z>.02){float open=smoothstep(rd.w+1.,rd.w+3.4,rd.z);
   ro*=1.-.16*open*(smoothstep(.55,.0,abs(ad-.85))+smoothstep(.55,.0,abs(ad-2.35)));
   ro*=1.-.20*open*smoothstep(.34,.0,ad)*rn1.r;
   // mended with fresh tar
   float cs=floor(rd.y/11.),h1=fract(sin(cs*12.9898)*43758.55),h2=fract(sin(cs*78.233)*24634.63),h3=fract(sin(cs*39.425)*7351.7);vec2 pc=vec2((h2-.5)*rd.w*1.3,(cs+.25+.5*h3)*11.),ps=vec2(.55+h3*1.1,.7+h2*2.4);
   vec2 e_=abs(vec2(rd.x,rd.y)-pc)-ps+(rn1.rg-.5)*.32;float pa=step(h1,.52)*(1.-smoothstep(-.05,.05,max(e_.x,e_.y)))*open;ro=mix(ro,vec3(.052,.054,.058)*(.7+1.9*tl_*2.),pa*.86);
   // a pipe was laid across
   float ct=step(.86,h1)*(1.-smoothstep(.20,.27,abs(rd.y-(cs+.5)*11.+(rn1.r-.5)*.25)))*open;ro=mix(ro,vec3(.075,.074,.072)*(.6+2.*tl_*2.),ct*.8);
   // an iron lid
   float lr=length(vec2(rd.x-(h3-.5)*2.2,rd.y-(cs+.8)*11.)),lid=step(h2,.30)*open;ro=mix(ro,vec3(.19,.18,.17),lid*(1.-smoothstep(.40,.44,lr))*.8);ro=mix(ro,vec3(.055,.05,.048)*(1.+.8*step(.5,fract(rd.x*9.))*step(.5,fract(rd.y*9.))),lid*(1.-smoothstep(.31,.33,lr)));
   // white line along each edge, and stripes to cross on before a junction
   float wn=smoothstep(.36,.62,rn1.g*.55+texture2D(uNz,q*.9).a*.45);float ln=(1.-smoothstep(.05,.075,abs(ed-.42)))*open*wn;
   float zb=smoothstep(rd.w+3.6,rd.w+3.7,rd.z)*(1.-smoothstep(rd.w+6.3,rd.w+6.4,rd.z))*step(.52,fract(rd.x/1.02+.26))*step(.25,ed)*smoothstep(.22,.40,rn1.g*.5+texture2D(uNz,q*.9).a*.5);
   ro=mix(ro,vec3(.62,.61,.57),max(ln*.66,zb*.70*(.75+.5*rn1.r)));
   // dust blown to the sides
   ro=mix(ro,vec3(.255,.175,.125)*(.75+.5*rn1.b),smoothstep(1.15,-.2,ed+(rn1.r-.5)*.9)*.55);}
  c=mix(c,ro*1.30,kb);`);
 f=rp(f,'c*=mix(1.,.86+.26*r1.r,as);c*=1.-.24*as*smoothstep(.66,.80,r1.g*.6+r2.g*.4);c=mix(c,vec3(.36,.30,.23)*(.7+.6*r2.r),as*smoothstep(.55,.80,r1.b*.55+r2.r*.45)*.24);','c*=1.-.12*as*smoothstep(.66,.80,r1.g*.6+r2.g*.4);');
 // the verge: less brick red, with trodden grey soil and stray grass
 f=rp(f,'tw(tD,q,2.6),.68)*vec3(1.15,1.05,.95)','tw(tD,q,2.6),.52+.2*texture2D(uNz,q*.05).r)*vec3(1.08,1.02,.96)*(.80+.42*texture2D(uNz,q*.17).g)');
 s.fragmentShader=f}
export const defs=(m,W)=>{m.defines??={};Object.assign(m.defines,{GX0:W.gx0.toFixed(2),GY0:W.gy0.toFixed(2),GWX:(W.w*W.gs).toFixed(1),GWY:(W.h*W.gs).toFixed(1)});m.needsUpdate=true};
// ---- windows: a curtain, a film, a dark room; and the sky on the glass
export function panes(m,kind){const g=kind==='glassd';m.metalness=0;m.roughness=.07;m.envMapIntensity=g?1.15:.35;m.color.setRGB(.05,.055,.06);const was=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{was?.call(m,s,r);s.uniforms.uNz??=nz_;if(!s.fragmentShader.includes('uniform sampler2D uNz'))s.fragmentShader='uniform sampler2D uNz;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
#ifdef USE_FOG
{vec3 wp_=vFogW+cameraPosition;vec3 gn=normalize(cross(dFdx(vFogW),dFdy(vFogW)));if(abs(gn.y)<.5){vec2 al=normalize(vec2(-gn.z,gn.x)+1e-5);if(abs(al.x)>abs(al.y)?al.x<0.:al.y<0.)al=-al;float u=dot(wp_.xz,al);
 vec3 ce=floor(vec3(u/2.9+.37,wp_.y/3.15,dot(wp_.xz,vec2(-al.y,al.x))/2.9));float h=fract(sin(dot(ce,vec3(12.99,78.23,37.72)))*43758.55),h2=fract(h*57.31),h3=fract(h*193.7);vec2 v=vec2(fract(u/2.9+.37),fract(wp_.y/3.15));
 float far_=smoothstep(10.,60.,length(vFogW));
 vec3 room=vec3(.030,.030,.032)*(1.2+1.2*smoothstep(.2,.9,v.y));
 vec3 cl=h2<.22?vec3(.62,.56,.44):h2<.40?vec3(.22,.32,.42):h2<.56?vec3(.46,.17,.14):h2<.72?vec3(.24,.36,.25):h2<.86?vec3(.58,.46,.22):vec3(.60,.60,.57);
 float w=u*21.+sin(wp_.y*1.7+h*30.)*.5,fold=mix(.66+.34*sin(w)*(.75+.25*sin(w*2.3+1.)),.70,far_);
 float cu=h<.58?(h3<.45?1.:step(.5-.5*(.25+.6*h3),abs(v.x-.5))):0.;cu*=smoothstep(.985,.93,v.y*(.96));
 vec3 q=mix(room,cl*fold*.40,cu);if(h>.80&&h<.92)q=vec3(.24,.27,.27)*(.8+.3*texture2D(uNz,wp_.xy*.4+wp_.zz*.4).r); // frosted
 q*=.75+.45*texture2D(uNz,vec2(u,wp_.y)*.33).r;diffuseColor.rgb=q;}}
#endif`)};const k=m.customProgramCacheKey?.bind(m);m.customProgramCacheKey=()=>'pane'+kind+(k?k():'')}
let nz_={value:one};export const noise=u=>{nz_=u};
// hills with trees on them
export function forest(m){m.color.set(0xffffff);m.envMapIntensity=.25;m.onBeforeCompile=s=>{s.uniforms.uNz=nz_;s.fragmentShader='uniform sampler2D uNz;\n'+s.fragmentShader.replace('#include <map_fragment>',`
#ifdef USE_FOG
 vec3 wp_=vFogW+cameraPosition;vec2 p_=vec2(atan(wp_.x-90.,wp_.z-145.)*520.,wp_.y*1.5);vec4 a=texture2D(uNz,p_*.021),b=texture2D(uNz,p_*.0061+.3),e=texture2D(uNz,p_*.074);float t=smoothstep(.30,.72,a.g*.5+e.r*.5);
 diffuseColor.rgb=mix(vec3(.020,.034,.016),vec3(.085,.125,.045),t)*(.72+.6*b.r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.13,.07),smoothstep(.70,.84,b.g)*.5);
#endif
`)};m.customProgramCacheKey=()=>'forest';m.needsUpdate=true}

// painted walls: some houses painted last year, some long ago
export const PAINT={wwhite:0xf3efe6,wcream:0xeed9b0,wpink:0xdf9f90,wgreen:0x9fc3a4,wyellow:0xe8bd62,wblue:0x8fbad2,wbrown:0x80594a,yellowp:0xe6b450,ochrey:0xdca548,peach:0xe4a681,bluep:0x5a8fc4};
export function weathered(w){const lost=(a,b)=>{if(!w.includes(a))console.warn('w-real: lost',a.slice(0,40));w=w.replace(a,()=>b)};
 lost('float lum=dot(diffuseColor.rgb,vec3(.33));','float old_=smoothstep(.36,.70,texture2D(uNz,wp.xz*.0125+.17).r);float kp_=(1.-old_)*.10+.012;');
 lost('*.62*uWr.x;','*.62*uWr.x*(.30+.70*old_);');
 w=w.replace(/smoothstep\(\.745,\.775,/,'smoothstep(.745+kp_,.775+kp_,').replace(/smoothstep\(\.705,\.745,/,'smoothstep(.705+kp_,.745+kp_,');
 return w}
