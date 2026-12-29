// The people at the wheel, and the inside of the cars they are seen in.
// A driver is a whole person of the town, seated once, then kept as a still figure: it rides along with its vehicle and costs no bones and no thinking. So phones have drivers too.
import*as THREE from'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// where the driver sits in each vehicle, in its own metres (the front is +z, the right-hand side is -x): place, way of sitting
export const POST={auto:[0,0,0,'drive'],car1:[-.36,0,-.10,'car'],car5:[-.36,0,-.10,'car'],car2:[-.36,.05,-.06,'car'],car3:[-.36,.05,-.06,'car'],car4:[-.37,.29,-.10,'car'],police:[-.37,.29,-.10,'car'],busb:[-.62,0,3.93,'bus'],busr:[-.62,0,3.93,'bus']};
const BODY={sedan:[0,-.10],hatch:[.05,-.06],suv:[.29,-.10]};
const KHAKI={h:'c',top:'shirt',tint:0x9b8a5a,low:'trousers',lt:0x7a6a48},KHAKI2={h:'f',top:'shirt',tint:0xa8956a,low:'trousers',lt:0x5a5348,tone:1},BLUE={h:'e',top:'shirt',tint:0x9fbbd2,low:'trousers',lt:0x2f3640},CREAM={h:'a',top:'shirt',tint:0xe8dcc4,low:'trousers',lt:0x3a3a40,tone:1};
// ---- inside a car: the lid under the windows goes, the shell gets an inner side, and there are seats, a dashboard and a wheel
function merge(L){let n=0;L=L.map(([g,c,m])=>{const q=(g.index?g.toNonIndexed():g).applyMatrix4(m);n+=q.attributes.position.count;return[q,new THREE.Color(c)]});const p=new Float32Array(n*3),r=new Float32Array(n*3),k=new Float32Array(n*3);let o=0;for(const[q,c]of L){p.set(q.attributes.position.array,o*3);r.set(q.attributes.normal.array,o*3);for(let i=0;i<q.attributes.position.count;i++)k.set([c.r,c.g,c.b],(o+i)*3);o+=q.attributes.position.count}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(r,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));g.computeBoundingSphere();return g}
export function cabin(o,b,ENV){const g=o.paint,w=o.glass;w.computeBoundingBox();const B=w.boundingBox,I=g.index,N0=g.attributes.position.count,N=I?I.count:N0,keep=[];
 // every corner as plain numbers: place, normal, picture
 const K=Object.keys(g.attributes),A=K.map(k=>g.attributes[k]),row=i=>A.map(a=>Array.from({length:a.itemSize},(_,j)=>a.getComponent(i,j))),R=[];for(let i=0;i<N0;i++)R.push(row(i));const pi=K.indexOf('position'),P=v=>R[v][pi],mix=(u,v,t)=>{R.push(R[u].map((a,k)=>a.map((q,j)=>q+(R[v][k][j]-q)*t)));return R.length-1};
 // the lid: whatever lies flat at the height of the window sill, inside the windows, is cut away exactly along their edge
 const X=B.max.x-.015,E_=[[0,1,X],[0,-1,X],[2,1,B.max.z-.03],[2,-1,-B.min.z-.03]],cut=(L,[a,q,m],inside)=>{const o=[];for(let i=0;i<L.length;i++){const u=L[i],v=L[(i+1)%L.length],du=(P(u)[a]*q-m)*(inside?1:-1),dv=(P(v)[a]*q-m)*(inside?1:-1);if(du<=0)o.push(u);if(du<0&&dv>0||du>0&&dv<0)o.push(mix(u,v,du/(du-dv)))}return o},fan=L=>{for(let i=2;i<L.length;i++)keep.push(L[0],L[i-1],L[i])};
 for(let i=0;i<N;i+=3){const T=[0,1,2].map(k=>I?I.getX(i+k):i+k),[a,d,e]=T.map(P),n=V().crossVectors(V(d[0]-a[0],d[1]-a[1],d[2]-a[2]),V(e[0]-a[0],e[1]-a[1],e[2]-a[2])).normalize();
  if(Math.abs(n.y)<.75||![a,d,e].every(v=>v[1]<B.min.y+.18&&v[1]>B.min.y-.22)){keep.push(...T);continue}let L=T;for(const p of E_){if(L.length<3)break;const out=cut(L,p,false);if(out.length>2)fan(out);L=cut(L,p,true)}}
 const paint=new THREE.BufferGeometry();K.forEach((k,q)=>{const z=A[q].itemSize,f=new Float32Array(R.length*z);R.forEach((r,i)=>f.set(r[q],i*z));paint.setAttribute(k,new THREE.BufferAttribute(f,z))});paint.setIndex(keep);paint.computeBoundingSphere();const[dy,dz]=BODY[b]||BODY.sedan,L=[],M=(x,y,z,rx=0)=>new THREE.Matrix4().makeRotationX(rx).setPosition(x,y,z),box=(x,y,z,sx,sy,sz,c,rx)=>L.push([new THREE.BoxGeometry(sx,sy,sz),c,M(x,y,z,rx)]),S=0x9a876a,S2=0x7d6c54,DK=0x17191b,y0=.40+dy,zd=B.max.z;
 for(const x of[-.36,.36]){box(x,y0-.08,dz+.10,.50,.14,.52,S);box(x,y0+.24,dz-.25,.48,.56,.12,S,-.16);box(x,y0+.62,dz-.32,.24,.16,.08,S2,-.1)}
 box(0,y0-.06,dz-.98,1.28,.14,.48,S);box(0,y0+.24,dz-1.28,1.26,.54,.12,S,-.2);for(const x of[-.36,.36])box(x,y0+.58,dz-1.36,.24,.12,.07,S2,-.1);
 box(0,B.min.y-.10,zd-.26,1.36,.18,.42,DK);box(-.36,B.min.y-.0,zd-.34,.34,.10,.18,0x0d0e10);
 L.push([new THREE.TorusGeometry(.18,.016,6,20),0x0c0c0d,M(-.36,.90+dy,dz+.46,-.42)],[new THREE.BoxGeometry(.33,.035,.02),0x0c0c0d,M(-.36,.90+dy,dz+.46,-.42)],[new THREE.CylinderGeometry(.022,.022,.3,8),0x0c0c0d,M(-.36,.84+dy,dz+.60,1.15)]);
 return{paint,seats:merge(L)}}
let lin=null,sm=null;export const insideOf=(k,ENV)=>{lin??=new THREE.MeshStandardMaterial({color:0x2b2926,side:THREE.BackSide,roughness:.95,envMap:ENV,envMapIntensity:.35});sm??=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,envMap:ENV,envMapIntensity:.6});const a=new THREE.Mesh(k.paint,lin),b=new THREE.Mesh(k.seats,sm);a.receiveShadow=b.receiveShadow=true;return[a,b]};
// ---- a person, seated and then kept still
export function Crew(c){const{LOW,scene}=c,made=new Map(),wait=ms=>new Promise(r=>setTimeout(r,ms));let line=Promise.resolve();
 const LOOKS={drive:LOW?[KHAKI]:[KHAKI,KHAKI2],car:LOW?[BLUE]:[BLUE,CREAM,KHAKI2],bus:[KHAKI]};
 // under a roof the light of the town hardly reaches them: a little of their own colour is given back, so that a face is seen at night too
 const own=new Map(),lit=m=>{if(own.has(m))return own.get(m);const q=m.clone();q.onBeforeCompile=m.onBeforeCompile;q.customProgramCacheKey=m.customProgramCacheKey;if(m.map){q.emissiveMap=m.map;q.emissive=m.color.clone();q.emissiveIntensity=.12}own.set(m,q);return q};
 async function still(look,mode){const P=c.person(look);P.g.visible=false;if(P.ready)await P.ready;for(let i=0;i<4;i++)c.pose(P,0,.05);c.seat(P,V(),0,mode);P.g.updateMatrixWorld(true);const out=[],p=V(),q=V(),n=V();const L=[];P.m.traverse(o=>{if(o.isSkinnedMesh&&o.visible)L.push(o)});
  for(const m of L){const g=m.geometry,A=g.attributes.position,B=g.attributes.normal,k=A.count,a=new Float32Array(k*3),b=new Float32Array(k*3);m.skeleton.update();for(let i=0;i<k;i++){m.getVertexPosition(i,p);n.fromBufferAttribute(B,i);q.fromBufferAttribute(A,i).addScaledVector(n,.01/(m.matrixWorld.getMaxScaleOnAxis()||1));m.applyBoneTransform(i,q);p.applyMatrix4(m.matrixWorld);q.applyMatrix4(m.matrixWorld).sub(p).normalize();a.set([p.x,p.y,p.z],i*3);b.set([q.x,q.y,q.z],i*3)}
   const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(a,3));h.setAttribute('normal',new THREE.BufferAttribute(b,3));for(const t of['uv','uv1','color'])if(g.attributes[t])h.setAttribute(t,g.attributes[t]);if(g.index)h.setIndex(g.index);h.computeBoundingSphere();out.push([h,lit(m.material)]);await wait(LOW?30:0)}
  c.dismiss(P);return out}
 const figure=(mode,i)=>{const L=LOOKS[mode],k=mode+i%L.length;if(!made.has(k))made.set(k,line=line.catch(()=>{}).then(()=>wait(LOW?900:200)).then(()=>still(L[i%L.length],mode)));return made.get(k)};
 let no=0;
 // give a vehicle its driver; it is drawn only when near enough to be seen
 function board(t){const q=POST[t.k];if(!q||t.crew!==undefined)return;t.crew=null;const i=no++;figure(q[3],i).then(L=>{const G=new THREE.Group();for(const[g,m]of L){const o=new THREE.Mesh(g,m);o.castShadow=!LOW&&q[3]==='drive';o.receiveShadow=true;G.add(o)}G.position.set(q[0],q[1],q[2]);G.visible=false;t.g.add(G);t.crew=G}).catch(e=>console.warn('driver',e))}
 const far=LOW?48:90;
 return{board,see(t,d){if(t.crew===undefined)board(t);if(t.crew)t.crew.visible=d<far&&!t.riding},made}}
