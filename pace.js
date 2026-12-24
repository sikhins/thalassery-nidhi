// A steady beat, like film: every picture stays on the screen for the same time, and the world moves by exactly that much.
// If the machine cannot keep 60 pictures a second, a steady 30 looks far smoother than a number that jumps about.
const HZ=[1/144,1/120,1/90,1/75,1/60];
export function Pace(){
 let V=1/60,half=1,last=-1,seen=-1,iv=[],err=0,n=0,late=0,rest=40;
 const beat=()=>V*Math.max(1,Math.floor(1/60/V+.2))*half;
 return{get half(){return half},get beat(){return beat()},get hz(){return 1/V},halve(){half=2;this.rest()},rest(k=40){rest=k;n=late=0},
  // returns null when this is not the moment for a new picture, else how far the world should move
  step(ms){const t=ms/1000,gap=t-seen;if(seen<0){seen=last=t;return 1/60}seen=t;
   if(gap>.004&&gap<.05){iv.push(gap);if(iv.length>=60){iv.sort((a,b)=>a-b);const g=iv[9];iv=[];for(const h of HZ)if(Math.abs(g-h)<h*.06&&h<V){V=h;break}}}
   const raw=t-last,b=beat();if(raw<b-V*.5)return null;last=t;if(raw>.5){err=0;return Math.min(raw,.24)}
   let d=Math.max(1,Math.round(raw/V))*V;if(Math.abs(raw-d)>V*.2){d=raw;err=0}err+=raw-d;const c=Math.max(-.0012,Math.min(.0012,err));err-=c;d+=c;if(rest>0)rest--;else{n++;if(raw>Math.min(b+V*.6,b*1.3))late++}return Math.min(d,.24)},
  // true when too many pictures came late
  tired(){if(n<110)return false;const r=late/n;n=late=0;return r>.14}}}
