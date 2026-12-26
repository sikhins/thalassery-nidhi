// THALASSERY WORLD: the rules of the table games. Nothing here draws or talks to anybody.
// A match is a seed and a list of moves; everybody who has both has the same game.
// A game: init(players, seed), turn(s), moves(s), play(s, m) -> what happened, over(s) -> null or {w: seat}, ai(s, level, rnd)
export const mul=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const hash=s=>[...String(s)].reduce((a,q)=>Math.imul(a^q.charCodeAt(0),16777619)>>>0,2166136261);
// ---- Mini Ludo: two pieces each, one already out. A one or a six brings the other out.
// Two players: both home wins. Three or four: the first piece home wins, so that it stays a short game
export const RING=(()=>{const L=[],go=(x,y,dx,dy,n)=>{for(let i=0;i<n;i++)L.push([x+dx*i,y+dy*i])};go(1,6,1,0,5);go(6,5,0,-1,6);L.push([7,0]);go(8,0,0,1,6);go(9,6,1,0,6);L.push([14,7]);go(14,8,-1,0,6);go(8,9,0,1,6);L.push([7,14]);go(6,14,0,-1,6);go(5,8,-1,0,6);L.push([0,7],[0,6]);return L})();
export const HOMES=[[1,7,1,0],[7,1,0,1],[13,7,-1,0],[7,13,0,-1]].map(([x,y,a,b])=>Array.from({length:6},(_,i)=>[x+a*i,y+b*i]));
export const YARD=[[2.5,2.5],[11.5,2.5],[11.5,11.5],[2.5,11.5]],SAFE=new Set([0,8,13,21,26,34,39,47]),END=56,ROLL=9;
export const at=(c,p)=>p<=50?(c*13+p)%52:-1; // the ring square of a piece of colour c, -1 when it is off the ring
export const cell=(c,i,p)=>p<0?[YARD[c][0]+(i?1:-1)*.9,YARD[c][1]]:p<=50?RING[at(c,p)]:HOMES[c][p-51];
export const ludo={id:'ludo',min:2,max:4,cols:n=>n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3],
 init:(n,seed,first=0)=>({n,c:ludo.cols(n),seed:seed>>>0,k:0,t:first,ph:'roll',d:0,six:0,p:Array.from({length:n},()=>[0,-1]),w:-1}),
 turn:s=>s.w>=0?-1:s.t,over:s=>s.w>=0?{w:s.w}:null,
 die:(seed,k)=>1+Math.floor(mul(Math.imul(seed^(k*2654435761>>>0),1597334677))()*6),
 can(s,i,d=s.d){const p=s.p[s.t][i];return p<0?d===6||d===1:p<END&&p+d<=END},
 moves:s=>s.w>=0?[]:s.ph==='roll'?[ROLL]:[0,1].filter(i=>ludo.can(s,i)),
 next(s){s.t=(s.t+1)%s.n;s.ph='roll';s.six=0},
 play(s,m){const p=s.t,E=[];if(s.ph==='roll'){s.d=ludo.die(s.seed,++s.k);s.six=s.d===6?s.six+1:0;E.push({k:'roll',p,d:s.d});if(s.six===3){E.push({k:'pass',p,why:'six'});ludo.next(s)}else if(![0,1].some(i=>ludo.can(s,i))){E.push({k:'pass',p,why:'no'});if(s.d===6)s.ph='roll';else ludo.next(s)}else s.ph='pick';return E}
  const T=s.p[p],from=T[m],to=from<0?0:from+s.d;T[m]=to;let more=s.d===6;E.push({k:'go',p,i:m,from,to});if(to===END){more=true;E.push({k:'home',p,i:m});if(s.n>2||T.every(q=>q===END)){s.w=p;return E}}
  const q=at(s.c[p],to);if(to<=50&&!SAFE.has(q))for(let o=0;o<s.n;o++)if(o!==p){const H=[0,1].filter(i=>s.p[o][i]>=0&&at(s.c[o],s.p[o][i])===q&&s.p[o][i]<=50);if(H.length===1){E.push({k:'hit',p,o,i:H[0],from:s.p[o][H[0]]});s.p[o][H[0]]=-1;more=true}}
  if(more)s.ph='roll';else ludo.next(s);return E},
 // how many opponents could reach this square with one throw
 risk(s,p,pos){if(pos<0||pos>50)return 0;const q=at(s.c[p],pos);if(SAFE.has(q)||s.p[p].filter(v=>v===pos).length>1)return 0;let n=0;for(let o=0;o<s.n;o++)if(o!==p)for(const v of s.p[o]){if(v<0||v>50)continue;const d=(q-at(s.c[o],v)+52)%52;if(d>0&&d<7&&v+d<=50)n++}return n},
 ai(s,lv,rnd=Math.random){const M=ludo.moves(s);if(M.length<2)return M[0];if(rnd()<[.6,.15,0][lv])return M[Math.floor(rnd()*M.length)];const p=s.t;let best=-1e9,b=M[0];for(const m of M){const c={...s,p:s.p.map(a=>[...a])},from=s.p[p][m],E=ludo.play(c,m),to=c.p[p][m];let v=to*.25+rnd()*.5;for(const e of E){if(e.k==='hit')v+=38+e.from*.6;if(e.k==='home')v+=34}if(from<0)v+=22;if(to>50&&from<=50)v+=18;if(to<=50&&SAFE.has(at(s.c[p],to)))v+=9;if(lv>1){v+=ludo.risk(s,p,from)*(6+from*.32);v-=ludo.risk(c,p,to)*(6+to*.32)}if(v>best){best=v;b=m}}return b}};
// ---- Snakes and ladders: one piece each, from the edge of the board to square 100, which must be hit exactly. A six throws again (twice at most)
export const LADDER={2:18,4:17,7:47,10:31,12:49,20:38,42:61,55:74},SNAKE={36:6,37:24,46:35,69:50,79:44,83:45,86:65,92:73},JUMP={...LADDER,...SNAKE},TOP100=100;
// the middle of a square, counted in squares from the top left corner; it runs to and fro from the bottom left
export const sq=n=>{const r=Math.floor((n-1)/10),c=(n-1)%10;return[(r%2?9-c:c)+.5,9.5-r]};
// a snake lies in even curves from its head to its tail: the picture and the sliding piece use the same line. No two of them cross
export const coil=(a,b,n=48)=>{const[x,y]=sq(a),[u,v]=sq(b),dx=u-x,dy=v-y,L=Math.hypot(dx,dy),w=Math.max(2,Math.round(L/1.05)),A=.17;return Array.from({length:n+1},(_,i)=>{const f=i/n,o=Math.sin(f*Math.PI*w)*A*Math.min(1,f*L*1.6,(1-f)*L*1.6);return[x+dx*f-dy/L*o,y+dy*f+dx/L*o]})};
export const snake={id:'snake',min:2,max:4,cols:n=>ludo.cols(n),
 init:(n,seed,first=0)=>({n,seed:seed>>>0,k:0,t:first,ph:'roll',d:0,six:0,p:Array(n).fill(0),w:-1}),
 turn:s=>s.w>=0?-1:s.t,over:s=>s.w>=0?{w:s.w}:null,moves:s=>s.w>=0?[]:[ROLL],
 play(s){const p=s.t,E=[],from=s.p[p],d=s.d=ludo.die(s.seed,++s.k),to=from+d;s.six=d===6?s.six+1:0;E.push({k:'roll',p,d});
  if(to>100)E.push({k:'pass',p,why:'over',left:100-from});else{s.p[p]=to;E.push({k:'go',p,i:0,from,to});if(to===100){E.push({k:'home',p,i:0});s.w=p;return E}const j=JUMP[to];if(j){s.p[p]=j;E.push({k:j>to?'up':'down',p,from:to,to:j})}}
  if(!(d===6&&s.six<3)){s.t=(p+1)%s.n;s.six=0}return E},
 ai:()=>ROLL};
export const GAMES={ludo,snake};
// the same game again from its list of moves; null when a move is not allowed
export function replay(g,n,seed,first,log){const s=g.init(n,seed,first);for(const m of log){if(!g.moves(s).includes(m))return null;g.play(s,m)}return s}
