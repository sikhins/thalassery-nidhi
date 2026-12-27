// Small files on the way, the same models here: see build/slim.py. Without DecompressionStream (old phones) the plain json is taken.
export const can=typeof DecompressionStream!=='undefined';
export async function glbOf(name,plain=name){if(can)try{const r=await fetch(`./slim/${name}.bin`);if(r.ok)return open(new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()))}catch(e){console.warn('slim',name,e)}
 const j=await(await fetch(`./${plain}.json`)).json(),s=atob(j.glb),n=s.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=s.charCodeAt(i);return u}
function open(d){const hl=new DataView(d.buffer).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(d.subarray(4,4+hl))),js=new TextEncoder().encode(H.j),jp=js.length+(4-js.length%4)%4,bp=H.n+(4-H.n%4)%4,N=12+8+jp+8+bp,out=new Uint8Array(N),dv=new DataView(out.buffer);dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,N,true);dv.setUint32(12,jp,true);dv.setUint32(16,0x4E4F534A,true);out.fill(32,20,20+jp);out.set(js,20);dv.setUint32(20+jp,bp,true);dv.setUint32(24+jp,0x004E4942,true);const base=28+jp;let p=4+hl;
 for(const[o,st,c,n,ct,w,m,g]of H.o){const T=c*n,size=ct===5126||ct===5125?4:ct===5121||ct===5120?1:2,top=w===4?4294967296:w===2?65536:256;
  for(let k=0;k<n;k++){let acc=0,q=base+o+k*size;for(let i=0;i<c;i++,q+=st){let x=0;if(m>1){let e=p+k*c+i;x=d[e];if(w>1)x+=d[e+T]*256;if(w>2)x+=d[e+2*T]*65536+d[e+3*T]*16777216}else{let e=p+(m?k*c+i:i*n+k)*w;x=d[e];if(w>1)x+=d[e+1]*256;if(w>2)x+=d[e+2]*65536+d[e+3]*16777216}
    if(m===3){acc+=x%2?-(x+1)/2:x/2;x=acc%top;if(x<0)x+=top;acc=x}
    if(g)dv.setFloat32(q,(x>=top/2?x-top:x)/g,true);else if(size===1)out[q]=x;else if(size===2)dv.setUint16(q,x,true);else dv.setUint32(q,x,true)}}p+=T*w}
 for(const[o,l]of H.r){out.set(d.subarray(p,p+l),base+o);p+=l}return out}
