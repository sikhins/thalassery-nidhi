// The first thing you see: the empty map of the country round Thalassery, and the cards that fill it. No words needed.
import{PLACES,MAPW,MAPH}from './t50-data.js?v=1798281546';import{paperOf}from './t50-map.js?v=1798281546';
const im=s=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=s});let base=null;const map=()=>base??=im('./t50/map_s.jpg').catch(()=>{base=null});
const W=168,H=122,ink='#2b2350',out=t=>1-Math.pow(1-t,3);
export function drawCard(g,p,x,y,s,rot=0,lift=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.shadowColor='#0009';g.shadowBlur=10+lift*40;g.shadowOffsetY=5+lift*30;g.fillStyle=paperOf(p);g.fillRect(-W/2,-H/2,W,H);g.shadowColor='#0000';g.fillStyle=ink;for(let i=0;i<6;i++){g.beginPath();g.arc(-W/2,-H/2+(i+.5)*H/6,4.5,0,7);g.arc(W/2,-H/2+(i+.5)*H/6,4.5,0,7);g.fill()}g.textAlign='center';g.textBaseline='middle';g.font='800 74px Anek,sans-serif';g.fillText(String(p).padStart(2,'0'),0,-8);let z=30;const m=PLACES[p-1].m;do g.font=`750 ${z}px Anek,"Noto Sans Malayalam",sans-serif`;while(g.measureText(m).width>W-22&&(z-=2)>12);g.fillText(m,0,40);g.restore()}
// a canvas with the map; on: the places filled, fly: [place, 0..1] one on its way
export function paint(cv,img,on,fly){const g=cv.getContext('2d'),k=cv.width/MAPW;g.setTransform(1,0,0,1,0,0);if(img)g.drawImage(img,0,0,cv.width,cv.height);else{g.fillStyle='#d9c9a2';g.fillRect(0,0,cv.width,cv.height)}g.setTransform(k,0,0,k,0,0);
 for(const P of PLACES)if(!on.has(P.n)){g.strokeStyle='#3a2a1855';g.lineWidth=4;g.setLineDash([12,9]);g.strokeRect(P.x-W*.36,P.y-H*.36,W*.72,H*.72);g.setLineDash([])}
 for(const P of PLACES)if(on.has(P.n))drawCard(g,P.n,P.x,P.y,.94,((P.n*37)%7-3)*.014);
 for(const[p,t]of fly||[]){const P=PLACES[p-1],e=out(t),a=p*2.4,x0=MAPW/2+Math.cos(a)*1300,y0=MAPH+420;drawCard(g,p,x0+(P.x-x0)*e,y0+(P.y-y0)*e,.94+(1-e)*1.4,(1-e)*(p%2?1:-1)*1.1+((p*37)%7-3)*.014,1-e)}}
export function Title(host){const cv=document.createElement('canvas');cv.width=960;cv.height=640;const n=document.createElement('b');n.innerHTML='<u>0</u>/50';host.replaceChildren(cv,n);let img=null;map().then(i=>img=i);const O=PLACES.map(p=>p.n);for(let i=49;i>0;i--){const j=Math.floor(Math.random()*(i+1));[O[i],O[j]]=[O[j],O[i]]}const t0=performance.now();let last=-1,run=true;
 // half slow so that the first ones are understood, then quicker and quicker
 const at=O.map((_,i)=>i<5?i*620:5*620+(i-5)*95),D=720,END=at[49]+D,LOOP=END+2600;
 const f=()=>{if(!run)return;if(document.getElementById('title').hidden){run=false;return}const t=(performance.now()-t0-500)%LOOP,on=new Set(),fly=[];for(let i=0;i<50;i++){const q=(t-at[i])/D;if(q>=1)on.add(O[i]);else if(q>0)fly.push([O[i],q])}if(fly.length||on.size!==last){paint(cv,img,on,fly);if(on.size!==last){last=on.size;n.firstChild.textContent=last;n.classList.toggle('full',last===50)}}requestAnimationFrame(f)};document.fonts?.ready.then(f)??f();return{stop(){run=false}}}
export{map};
