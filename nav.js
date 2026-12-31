// Finding the way on foot: a grid over the whole town that knows walls, gates, steps and the sea.
export function Nav(c){
 const{hgt,ground,push}=c,HX=-166,HZ=self.TLW?-396:-196;let X0=HX,Z0=HZ,RL=[];const NX=496,NZ=self.TLW?1084:676,N=NX*NZ,H=new Float32Array(N).fill(NaN),B=new Uint8Array(N),road=new Uint8Array(N),up=new Uint8Array(N),g=new Float32Array(N),from=new Int32Array(N),mark=new Uint32Array(N),shut=new Uint32Array(N);let run=0;
 const id=(x,z)=>{const i=Math.floor(x-X0),j=Math.floor(z-Z0);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i},px=k=>X0+k%NX+.5,pz=k=>Z0+(k/NX|0)+.5,q={x:0,y:0,z:0};
 function look(k){if(B[k])return;const x=px(k),z=pz(k),h=hgt(x,z),y=ground(x,z,x<-47?Math.max(3.5,h+.7):Math.abs(x)<9&&z>28.9&&z<31?8.6:Math.abs(x)<1.5&&z>25&&z<33?8.6:h+.7);H[k]=y;up[k]=y>h+.06&&!(Math.abs(x)<9&&z>24&&z<31)&&x>-58?1:0;q.x=x;q.z=z;q.y=y;const w=c.bad?.(q)||c.has&&!c.has(x,z);push(q,.42);B[k]=w||y<-.3||Math.hypot(q.x-x,q.z-z)>.06?2:1}
 const free=k=>{look(k);return B[k]===1};
 function roads(L){RL=L;for(const n of L)for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(a*a+b*b<17){const k=id(n.x+a,n.z+b);if(k>=0)road[k]=1}}
 function open_(x,z,r=6){let best=-1,bd=1e9;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const k=id(x+a,z+b);if(k>=0&&free(k)){const d=(px(k)-x)**2+(pz(k)-z)**2;if(d<bd){bd=d;best=k}}}return best}
 // a small binary heap
 let hk=[],hv=[];const put=(k,v)=>{let i=hk.length;hk.push(k);hv.push(v);while(i){const p=i-1>>1;if(hv[p]<=v)break;hk[i]=hk[p];hv[i]=hv[p];i=p}hk[i]=k;hv[i]=v},take=()=>{const r=hk[0],k=hk.pop(),v=hv.pop(),n=hk.length;if(n){let i=0;for(;;){let j=2*i+1;if(j>=n)break;if(j+1<n&&hv[j+1]<hv[j])j++;if(hv[j]>=v)break;hk[i]=hk[j];hv[i]=hv[j];i=j}hk[i]=k;hv[i]=v}return r};
 const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
 function find(ax,az,bx,bz){const s=open_(ax,az,3),e=open_(bx,bz);if(s<0||e<0)return null;run++;hk=[];hv=[];const ex=e%NX,ez=e/NX|0,est=k=>{const a=Math.abs(k%NX-ex),b=Math.abs((k/NX|0)-ez);return Math.max(a,b)+.414*Math.min(a,b)};g[s]=0;mark[s]=run;from[s]=-1;put(s,est(s));let best=s,bh=est(s),n=0;
  while(hk.length&&n<150000){const k=take();if(shut[k]===run)continue;shut[k]=run;n++;if(k===e){best=e;break}const h=est(k);if(h<bh){bh=h;best=k}const i=k%NX,j=k/NX|0;
   for(const[a,b,w]of D){const x=i+a,y=j+b;if(x<0||y<0||x>=NX||y>=NZ)continue;const m=y*NX+x;if(shut[m]===run||!free(m)||Math.abs(H[m]-H[k])>(up[m]||up[k]?.47:.95))continue;if(a&&b&&(!free(j*NX+x)||!free(y*NX+i)))continue;const c2=g[k]+w*(road[m]?1:1.45);if(mark[m]!==run||c2<g[m]-1e-4){mark[m]=run;g[m]=c2;from[m]=k;put(m,c2+est(m))}}}
  let L=[];for(let k=best;k>=0;k=from[k])L.unshift([px(k),pz(k)]);if(L.length<2)return null;for(let t=0;t<3;t++)L=L.map((p,i)=>{if(!i||i===L.length-1)return p;const a=L[i-1],b=L[i+1],x=(a[0]+p[0]*2+b[0])/4,z=(a[1]+p[1]*2+b[1])/4,k=id(x,z);return k>=0&&free(k)?[x,z]:p});
  const o=[];let d=0;for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;if(i)d+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);o.push({x:L[i][0],z:L[i][1],dx:dx/l,dz:dz/l,s:d})}o.hit=best===e;o.n=n;return o}
 // the grid is laid round the town; out in the country it is laid round you
 const within=(x,z,m=4)=>x>X0+m&&x<X0+NX-m&&z>Z0+m&&z<Z0+NZ-m&&(!c.has||c.has(x,z));
 function around(x,z){const t=x<330&&z>HZ&&z<HZ+NZ;let a=HX,b=HZ;if(!t){if((X0!==HX||Z0!==HZ)&&Math.abs(x-X0-NX/2)<130&&Math.abs(z-Z0-NZ/2)<400)return;a=Math.round((x-NX/2)/10)*10;b=Math.round((z-NZ/2)/10)*10}if(a===X0&&b===Z0)return;X0=a;Z0=b;H.fill(NaN);B.fill(0);up.fill(0);road.fill(0);roads(RL)}
 return{within,around,spot(x,z){const k=open_(x,z,9);return k<0?null:[px(k),pz(k)]},find,roads,fresh(){B.fill(0);H.fill(NaN)}}}
