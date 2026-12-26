// Fewer triangles for phones: the same shapes, simplified until a point would move by more than a few millimetres
// (meshoptimizer, MIT). Only the lists of triangles change; every remaining corner is one of the model's own.
import{MeshoptSimplifier as S}from'./meshopt_simplifier.js?v=1798273709';
export const stat={from:0,to:0,ms:0};
// err: how far the surface may move, in metres; keep: never below this part of the triangles
export async function thin(scene,err=.004,keep=.25,min=500){await S.ready;const t=performance.now(),seen=new Set();scene.updateMatrixWorld(true);scene.traverse(o=>{const g=o.isMesh&&o.geometry;if(!g||seen.has(g)||!g.index||g.groups.length)return;seen.add(g);const n=g.index.count;stat.from+=n/3;if(n/3<min){stat.to+=n/3;return}
  const a=g.attributes.position,P=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){P[i*3]=a.getX(i);P[i*3+1]=a.getY(i);P[i*3+2]=a.getZ(i)}const I=new Uint32Array(n);for(let i=0;i<n;i++)I[i]=g.index.getX(i);
  let w=1;if(!o.isSkinnedMesh){const e=o.matrixWorld.elements;w=Math.hypot(e[0],e[1],e[2])}else{let y0=1e9,y1=-1e9;for(let i=0;i<a.count;i++){const v=P[i*3+1];y0=Math.min(y0,v);y1=Math.max(y1,v)}const h=Math.max(y1-y0,1e-6);if(h>20)w=.01}
  const scale=S.getScale(P,3)*w,[J]=S.simplify(I,P,3,Math.max(3,Math.floor(n/3*keep))*3,Math.min(1,err/scale),[]);stat.to+=J.length/3;if(J.length<n*.94){const G=g.index.constructor;g.index=new G(a.count<65536?new Uint16Array(J):J,1)}});stat.ms+=performance.now()-t}
