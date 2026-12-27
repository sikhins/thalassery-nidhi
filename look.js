// The look of the town: weather on the walls, real grass round your feet.
import*as THREE from 'three';
const one=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1);one.needsUpdate=true;
export const LU={uNz:{value:one},uGH:{value:one},uGB:{value:new THREE.Vector4(0,0,1,1)},uGM:{value:one}};
// four tiling cloud noises in one small picture
export function noise(){const N=256,d=new Uint8Array(N*N*4),h=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},v=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b),q=(k,l)=>h((i+k)%p,(j+l)%p,s);return(q(0,0)*(1-u)+q(1,0)*u)*(1-w)+(q(0,1)*(1-u)+q(1,1)*u)*w};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(let c=0;c<4;c++){let s=0,a=.5,p=c===3?16:c===1?6:4,t=0;for(let o=0;o<(c===3?3:5);o++){s+=a*v(x/N*p,y/N*p,p,c*9+o);t+=a;a*=.55;p*=2}s/=t;if(c===2)s=1-Math.abs(s*2-1)*1.0;d[(y*N+x)*4+c]=Math.max(0,Math.min(255,((s-.5)*1.7+.5)*255))}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;LU.uNz.value=t}
// how high the ground is, for the shaders
export function heights(W){const n=W.w*W.h,d=new Uint16Array(n);for(let i=0;i<n;i++)d[i]=THREE.DataUtils.toHalfFloat(W.hm[i]/100);const t=new THREE.DataTexture(d,W.w,W.h,THREE.RedFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;LU.uGH.value=t;LU.uGB.value.set(W.gx0-W.gs/2,W.gy0-W.gs/2,W.w*W.gs,W.h*W.gs)}
export const PARS='\n#ifdef USE_FOG\nuniform sampler2D uNz,uGH;uniform vec4 uGB;\n#endif\n';
// rain streaks under every edge, damp and moss from the ground up, paint that has come off, years of sun
export const WEATHER=`
#ifdef USE_FOG
{vec3 wp=vFogW+cameraPosition;vec3 gn=normalize(cross(dFdx(vFogW),dFdy(vFogW)));float vt=1.-smoothstep(.35,.6,abs(gn.y));float dw=length(vFogW);
if(vt>.01){float u=abs(gn.x)>abs(gn.z)?wp.z:wp.x,sd=floor((abs(gn.x)>abs(gn.z)?wp.x:wp.z)*.35)*.317;float gh=texture2D(uGH,(vec2(wp.x,-wp.z)-uGB.xy)/uGB.zw).r,ha=wp.y-gh;
vec4 a=texture2D(uNz,vec2(u,wp.y)*.052+sd),b=texture2D(uNz,vec2(u*.37,wp.y*.021)+sd*1.7),e=texture2D(uNz,vec2(u,wp.y)*.41+sd);
float lum=dot(diffuseColor.rgb,vec3(.33));
diffuseColor.rgb*=mix(vec3(.80,.79,.77),vec3(1.10,1.09,1.06),a.r);
float sk=smoothstep(.50,.80,b.r*.75+b.a*.25)*(.45+.55*smoothstep(.3,.7,a.b))*.62*uWr.x;diffuseColor.rgb*=1.-sk*vec3(.52,.55,.62);
float pl=smoothstep(.745,.775,a.g*.62+e.r*.38+.20*(1.-smoothstep(.1,1.7,ha)))*uWr.y,ed=smoothstep(.705,.745,a.g*.62+e.r*.38+.20*(1.-smoothstep(.1,1.7,ha)))*uWr.y;
diffuseColor.rgb*=1.-.28*(ed-pl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.355,.295)*(.62+.75*e.g)*mix(1.,.8,e.a),pl*.92);
float dm=1.-smoothstep(.02,.34+a.b*.85+e.r*.35,ha);diffuseColor.rgb*=mix(vec3(1.),vec3(.47,.46,.40),dm*.86);
float ms=smoothstep(.48,.72,e.g*.6+a.r*.4)*(1.-smoothstep(.05,.9,ha))*uWr.z;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.125,.045)*(.6+.9*e.a),ms*.72);
diffuseColor.rgb*=mix(1.,.80+.40*e.a,(1.-smoothstep(6.,26.,dw))*.8);}}
#endif
`;
export const wear=(s,x=1,y=1,z=1)=>{Object.assign(s.uniforms,{uNz:LU.uNz,uGH:LU.uGH,uGB:LU.uGB,uWr:{value:new THREE.Vector3(x,y,z)}});return PARS.replace('uniform vec4 uGB;','uniform vec4 uGB;uniform vec3 uWr;')};
// where grass may stand: what the ground picture says, minus everything that is built
export function mask(W,im,cols,hgt){const S=2,w=Math.round(W.w*W.gs*S),h=Math.round(W.h*W.gs*S),cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const q=x.getImageData(0,0,w,h),d=q.data;for(let i=0;i<d.length;i+=4){const v=Math.max(0,Math.min(255,(150-(d[i]*1.4+d[i+1]*1.2+d[i+2]*.95))*2.4));d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}x.putImageData(q,0,0);x.fillStyle='#000';const X=v=>(v-W.gx0)*S,Y=z=>(z+W.gy0+W.h*W.gs)*S;if(window.TLW){x.lineCap='round';x.lineWidth=21.8*2*S;x.strokeStyle='#000';x.beginPath();x.moveTo(X(23),Y(-94));x.lineTo(X(43),Y(-94));x.stroke()}
 for(const c of cols){const cx=(c.x0+c.x1)/2,cz=(c.z0+c.z1)/2,g=hgt(cx,cz);if(c.hi<g+.03||c.lo>g+1)continue;if(c.r){x.beginPath();x.arc(X(c.cx),Y(c.cz),(c.r+.05)*S,0,7);x.fill()}else x.fillRect(X(c.x0-.12),Y(c.z0-.12),(c.x1-c.x0+.24)*S,(c.z1-c.z0+.24)*S)}
 const t=new THREE.CanvasTexture(cv);t.flipY=true;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;LU.uGM.value=t;return{t,rect(x0,z0,x1,z1){x.fillRect(X(x0),Y(z0),(x1-x0)*S,(z1-z0)*S);t.needsUpdate=true}}}
// blades that stand in a square round the eye; the square moves, the blades stay where they are
export function turf({n,S,blades,uT,ENV,folk}){const P=[],N=[],C=[],I=[];let k=0,r=(()=>{let s=41;return()=>(s=s*16807%2147483647)/2147483647})();
 for(let b=0;b<blades;b++){const a=r()*6.283,q=Math.sqrt(r())*.17,x=Math.cos(a)*q,z=Math.sin(a)*q,f=r()*6.283,w=.0075+r()*.008,h=.55+r()*.6,ln=.12+r()*.55,cx=Math.cos(f),cz=Math.sin(f),sg=blades>6?3:2;for(let i=0;i<=sg;i++){const t=i/sg,B=ln*t*t*h*.5,W=w*(1-t*t*.96),y=h*t*(1-.13*ln*t);for(const s of i===sg?[0]:[-1,1]){P.push(x+cx*B-cz*W*s,y,z+cz*B+cx*W*s);N.push(cx*.25,1,cz*.25);C.push(t,r())}}const m=sg*2+1;for(let i=0;i<sg;i++){const o=k+i*2;if(i<sg-1)I.push(o,o+1,o+2,o+1,o+3,o+2);else I.push(o,o+1,o+2)}k+=m}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aT',new THREE.Float32BufferAttribute(C,2));g.setIndex(I);const O=new Float32Array(n*4);for(let i=0;i<n;i++)O.set([r()*S,r()*S,r()*6.283,r()],i*4);g.setAttribute('aI',new THREE.InstancedBufferAttribute(O,4));g.instanceCount=n;
 const m=new THREE.MeshStandardMaterial({roughness:.82,side:THREE.DoubleSide,envMap:ENV,envMapIntensity:.35,emissive:new THREE.Color(.05,.055,.02)});m.defines.DULL_='';folk?.push([m,m.emissive.clone(),1]);const uC={value:new THREE.Vector3()};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT,uC,uNz:LU.uNz,uGH:LU.uGH,uGB:LU.uGB,uGM:LU.uGM});s.vertexShader='attribute vec2 aT;attribute vec4 aI;uniform float uT;uniform vec3 uC;uniform sampler2D uNz,uGH,uGM;uniform vec4 uGB;varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 vec2 o=mod(aI.xy-uC.xz,${S.toFixed(1)})-${(S/2).toFixed(1)}+uC.xz;vec2 gu=(vec2(o.x,-o.y)-uGB.xy)/uGB.zw;float ok_=textureLod(uGM,gu,0.).r;vec4 nz=textureLod(uNz,o*.043,0.),n2=textureLod(uNz,o*.31,0.);float rd=length(o-uC.xz)/${(S/2).toFixed(1)};
 float tl=(.045+.30*smoothstep(.40,.86,nz.r)*(.4+.6*n2.g)+.05*aI.w)*smoothstep(.25,.75,ok_)*(1.-smoothstep(.72,1.,rd));if(aI.w>.25+nz.g*1.1)tl*=.0;
 float ca=cos(aI.z),sa=sin(aI.z);vec3 transformed=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca);transformed.xz*=.75+tl*2.2;transformed.y*=tl;float wd=sin(uT*1.9+o.x*.55+o.y*.35)+.5*sin(uT*4.3+o.x*1.7);transformed.xz+=vec2(.9,.4)*wd*aT.x*aT.x*tl*.13;
 float gh=textureLod(uGH,gu,0.).r;transformed+=vec3(o.x,gh-.012,o.y);if(tl<.02)transformed=vec3(0.,-90.,0.);
 vec3 dk=vec3(.050,.066,.020),md=mix(vec3(.170,.215,.060),vec3(.300,.270,.105),smoothstep(.35,.8,nz.b*.6+aT.y*.4));vG=mix(dk,md,aT.x)*(.72+.55*n2.r);`)
  .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(normal.x*cos(aI.z)-normal.z*sin(aI.z),normal.y,normal.x*sin(aI.z)+normal.z*cos(aI.z)));');
  s.fragmentShader='varying vec3 vG;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};
 const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=true;M.renderOrder=0;return{M,at(p){uC.value.copy(p)}}}
// windows, shutters, pipes, paper: what hangs on the walls (build/dress)
export async function dress({cells,instC,unpack,LOW,LITE,ENV,folk}){const[j,at,t]=await Promise.all([fetch('./t50/dress.json').then(r=>r.json()),fetch('./t50/dress_at.json').then(r=>r.json()),new THREE.TextureLoader().loadAsync(`./t50/dress${LOW?'_m':''}.jpg`)]);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const D=await unpack(j),m=new THREE.MeshStandardMaterial({map:t,roughness:.72,envMap:ENV,envMapIntensity:1.05,side:THREE.DoubleSide});D.scene.updateMatrixWorld(true);
 D.scene.traverse(o=>{if(!o.isMesh)return;const k=(o.name||o.parent.name).replace(/^d_/,''),L=at[k];if(!L)return;const a=o.geometry.attributes,g=new THREE.BufferGeometry(),n=a.position.count,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld);for(let i=0;i<n;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld).toArray(P,i*3);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize().toArray(N,i*3);U[i*2]=a.uv.getX(i);U[i*2+1]=a.uv.getY(i)}
  const tm=new THREE.Vector2();if(o.material.map?.matrix){}g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));const q=o.geometry.index.array,I=[],A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();for(let i=0;i<q.length;i+=3){A.fromArray(P,q[i]*3);B.fromArray(P,q[i+1]*3).sub(A);C.fromArray(P,q[i+2]*3).sub(A);B.cross(C);const ar=B.length()/2,z=B.z/(ar*2||1);if(z<-.2||LOW&&!(z>.3&&ar>.0009||ar>.012))continue;I.push(q[i],q[i+1],q[i+2])}g.setIndex(I);const big=/^w|ac|pipe/.test(k);const Zs={};for(const[i,p]of L.entries())if(!LITE||i%2)(Zs[p[5]]??=[]).push(p);for(const z in Zs){const n0=cells.length;instC(g,m,Zs[z],p=>[new THREE.Vector3(p[0],p[1],p[2]),p[3],p[4]],!LOW&&big,LOW?24:40,(LITE?26:LOW?44:150)*(big?1:.6));if(z!=='s')for(let i=n0;i<cells.length;i++)cells[i][4]=z}})}
