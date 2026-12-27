// How a vehicle moves: the front wheel is turned and the body follows the rear axle, the engine pulls through its gears, brakes bite after a moment,
// the body sits on springs, and a two-wheeler leans before it turns.
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),G_=9.81;
// L wheelbase, r rear axle behind the middle, d most steering angle, g sideways grip, a pull in each gear and G the speed where it ends, b brakes, top on road, w half track
export const CAR={auto:{L:1.53,r:.60,d:.66,g:3.7,a:[3.3,2.6,2.0,1.55],G:[3.4,6.4,9.2,99],b:6,top:12,rv:2.6,w:.56},car:{L:2.45,r:1.2,d:.56,g:5.6,a:[4.4,3.5,2.6,1.8],G:[5.4,9.6,14,99],b:8,top:17.6,rv:3.4,w:.72},
 scooter:{L:1.26,r:.605,d:.60,g:5.4,a:[3.3],G:[99],b:6.6,top:12.8,rv:1.1,two:1,cvt:1},bike:{L:1.27,r:.605,d:.54,g:6.2,a:[4.8,3.7,2.8,1.9],G:[4.6,8.2,11.8,99],b:7.4,top:15.4,rv:1.1,two:1},cycle:{L:1.09,r:.515,d:.60,g:4.6,a:[1.75],G:[99],b:4.4,top:6.3,rv:.9,two:1,leg:1}};
const spring=(o,k,to,w,z,dt)=>{const v=k+'v';o[v]=(o[v]||0)+((to-(o[k]||0))*w*w-2*z*w*(o[v]||0))*dt;o[k]=(o[k]||0)+o[v]*dt};
export function roll(a,ix,iy,dt,e){dt=Math.min(dt,.05);const K=CAR[a.kind]||CAR.auto,v0=a.v,s=Math.abs(v0),top=e.off?Math.min(K.top,K.leg?3.6:5.4):K.top;
 // ---- the right hand and the brake: neither is on or off
 const gas=Math.max(0,-iy),brk=v0>.15?Math.max(0,iy):v0<-.15?gas:0;a.gas=(a.gas||0)+cl(gas-(a.gas||0),-6*dt,3.4*dt);a.brk=(a.brk||0)+cl(brk-(a.brk||0),-9*dt,4.6*dt);
 let g=a.gear||0;if(g>=K.a.length)g=0;a.cut=Math.max(0,(a.cut||0)-dt);if(v0>K.G[g]&&g<K.a.length-1&&gas>.1){g++;a.cut=.22}else if(g&&s<K.G[g-1]*.68)g--;a.gear=g;
 let f=0;if(v0>-.15&&gas>0&&!a.cut){const q=cl(v0/top,0,1);f=K.a[g]*a.gas*(1-q**4)*(v0<1.2?.62+.32*v0:1);if(K.leg)f*=1+.35*Math.sin((a.ped=(a.ped||0)+dt*(3+v0*1.25))*2)}
 f-=Math.sign(v0)*(a.brk*K.b+(s>.05?.14+.0052*s*s+(gas?0:K.leg?.05:.42+.03*s)+(e.off?.5:0):0));
 // backwards only after it has stood still for a moment
 if(iy>.1&&v0<=.15){a.rvT=(a.rvT||0)+dt;if(a.rvT>.32)f-=K.leg||K.two?1.1:1.7}else a.rvT=0;
 let v=v0+f*dt;if(v0>0&&v<0&&!(a.rvT>.32)||v0<0&&v>0&&!gas)v=0;if(!iy&&Math.abs(v)<.06)v=0;if(v>top)v=Math.max(top,v-(v-top)*2.2*dt);if(v<-K.rv)v=-K.rv;a.v=v;const ax=(v-v0)/dt;a.ax=(a.ax||0)+(cl(ax,-9,6)-(a.ax||0))*Math.min(1,dt*9);
 // ---- the bars: a hand needs time, and at speed the grip of the tyres sets how far they can be turned
 const u=Math.max(s,.6),lim=Math.min(K.d,Math.atan(K.g*K.L/(u*u)));let to=e.nav?Math.atan(K.L*ix*1.25/Math.max(s,1.7)):(Math.sign(ix)*Math.pow(Math.abs(ix),1.25))*lim;if(e.lane&&Math.abs(ix)<.3)to-=cl(e.lane*.85*K.L/Math.max(s,2),-.09,.09)*(1-Math.abs(ix)/.3);to=cl(to,-Math.min(K.d,lim*1.15),Math.min(K.d,lim*1.15));
 const rate=(e.nav?3.4:(Math.abs(to)<Math.abs(a.sa||0)?2.6:1.55)/(1+s*.055))*dt;a.sa=(a.sa||0)+cl((to-(a.sa||0))*Math.min(1,dt*(e.nav?14:9)),-rate,rate);
 let w=v*Math.tan(a.sa)/K.L;
 // ---- two wheels: the lean comes first and the turn comes out of the lean
 if(K.two){const want=cl(Math.atan(v*w/G_),-.60,.60);spring(a,'ln',want,e.nav?12:7.5,.86,dt);const k=cl((s-2)/2.4,0,1);if(k)w=w*(1-k)+G_*Math.tan(a.ln)/Math.max(v,2)*k;a.lean=(a.ln||0)*cl(s/1.6,0,1)}
 a.w=w;a.st=cl(a.sa/.30,-1,1);
 // the rear wheels go where they point; the front swings out
 const fx=Math.sin(a.yaw),fz=Math.cos(a.yaw),ym=a.yaw-w*dt/2;let x=a.p.x-fx*K.r+Math.sin(ym)*v*dt,z=a.p.z-fz*K.r+Math.cos(ym)*v*dt;a.yaw-=w*dt;x+=Math.sin(a.yaw)*K.r;z+=Math.cos(a.yaw)*K.r;
 // ---- springs: nose down when it brakes, up when it pulls, outwards in a bend, and the ground under each wheel
 const h=(o,q)=>e.ground(a.p.x+fx*o+fz*q,a.p.z+fz*o-fx*q,a.p.y),n=K.L*.5;a.slT=(a.slT||0)-dt;if(a.slT<=0){a.slT=.05;const A=h(n,0),B=h(-n,0);a.sp=Math.abs(A-B)<.7?-Math.atan((A-B)/K.L):0;if(!K.two){const C=h(-n*.6,K.w),D=h(-n*.6,-K.w);a.sr=Math.abs(C-D)<.5?Math.atan((C-D)/(2*K.w)):0}}
 const rough=(e.off?1:.22)*Math.min(1,s/7);a.jt=(a.jt||0)-dt*(1.5+s);if(a.jt<=0){a.jt=.5+Math.random()*1.6;a.dpv=(a.dpv||0)+(Math.random()-.5)*.34*rough;a.rlv=(a.rlv||0)+(Math.random()-.5)*(K.two?0:.5)*rough}
 spring(a,'dp',(a.sp||0)-a.ax*(K.two?.007:.0095),K.two?13:10.5,.42,dt);a.dip=a.dp=cl(a.dp,-.34,.34);
 if(!K.two){spring(a,'rl',cl(-w*v*.021,-.13,.13)+(a.sr||0),9.5,.36,dt);a.lean=a.rl=cl(a.rl,-.3,.3)}
 // ---- what the engine says
 const lo=g?K.G[g-1]*.62:0,hi=Math.min(K.G[g],top*1.04);let r=K.cvt?.12+.52*a.gas+.32*s/top:cl(.10+.86*(s-lo)/(hi-lo),0,1);if(!g&&s<2)r=Math.max(r,.10+.34*a.gas);if(a.cut)r*=.72;a.rpm=(a.rpm||0)+(r-(a.rpm||0))*Math.min(1,dt*(a.cut?16:10));
 return[x,z]}
// something was hit: the body rocks
export const knock=(a,s)=>{a.dpv=(a.dpv||0)+Math.min(1.5,s*.16);a.rlv=(a.rlv||0)+(Math.random()-.5)*s*.12;a.sa*=.4};
export const rest=a=>{for(const k of['gas','brk','sa','st','ln','lnv','dp','dpv','rl','rlv','lean','dip','ax','w','rpm','gear','cut','sp','sr'])a[k]=0};
