// What a place card costs: the further the place, the dearer the card. Ten near places, twenty-six between, fourteen far.
import{PLACES}from './t50-data.js?v=1798279720';
const O=PLACES[0],KM=PLACES.map(p=>Math.hypot((p.la-O.la)*110.6,(p.lo-O.lo)*108.3)),R=PLACES.map((_,i)=>i).sort((a,b)=>KM[a]-KM[b]),rank=[];R.forEach((i,r)=>rank[i]=r);
export const price=n=>{const r=rank[n-1];return r<10?50:r<36?100+Math.round((r-10)/25*10)*10:300+Math.round((r-36)/13*4)*50};
export const tier=n=>{const r=rank[n-1];return r<10?0:r<36?1:2};
export const TOTAL=PLACES.reduce((a,p)=>a+price(p.n),0);
