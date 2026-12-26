// THALASSERY WORLD: the rules of the table games. Nothing here draws or talks to anybody.
// A match is a seed and a list of moves; everybody who has both has the same game.
// A game: init(players, seed), turn(s), moves(s), play(s, m) -> what happened, over(s) -> null or {w: seat, or -1 for a draw}, ai(s, level, rnd)
export const mul=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const hash=s=>[...String(s)].reduce((a,q)=>Math.imul(a^q.charCodeAt(0),16777619)>>>0,2166136261);
// ---- XOX
export const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const lineOf=b=>LINES.find(([x,y,z])=>b[x]>=0&&b[x]===b[y]&&b[y]===b[z]);
export const xox={id:'xox',min:2,max:2,
 init:(n,seed,first=0)=>({b:Array(9).fill(-1),t:first,first}),
 turn:s=>xox.over(s)?-1:s.t,moves:s=>xox.over(s)?[]:s.b.flatMap((v,i)=>v<0?[i]:[]),
 play(s,m){const p=s.t;s.b[m]=p;s.t=1-p;return[{k:'mark',p,c:m}]},
 over(s){const l=lineOf(s.b);if(l)return{w:s.b[l[0]],line:l};return s.b.every(v=>v>=0)?{w:-1}:null},
 ai(s,lv,rnd=Math.random){const me=s.t,M=xox.moves(s),any=L=>L[Math.floor(rnd()*L.length)];if(rnd()<[.55,.16,0][lv])return any(M);
  const wins=(p)=>M.filter(m=>{const b=[...s.b];b[m]=p;return!!lineOf(b)}),a=wins(me);if(a.length)return any(a);const d=wins(1-me);if(d.length)return any(d);if(lv<2)return any(M);
  const memo=new Map(),best=(b,p,dp)=>{const k=b.join()+p;if(!memo.has(k))memo.set(k,calc(b,p,dp));return memo.get(k)},calc=(b,p,dp)=>{const l=lineOf(b);if(l)return b[l[0]]===me?10-dp:dp-10;const F=b.flatMap((v,i)=>v<0?[i]:[]);if(!F.length)return 0;let r=p===me?-99:99;for(const m of F){b[m]=p;const v=best(b,1-p,dp+1);b[m]=-1;r=p===me?Math.max(r,v):Math.min(r,v)}return r};
  let top=-99,L=[];for(const m of M){const b=[...s.b];b[m]=me;const v=best(b,1-me,1);if(v>top){top=v;L=[m]}else if(v===top)L.push(m)}return any(L)}};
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
export const GAMES={xox,ludo};
// the same game again from its list of moves; null when a move is not allowed
export function replay(g,n,seed,first,log){const s=g.init(n,seed,first);for(const m of log){if(!g.moves(s).includes(m))return null;g.play(s,m)}return s}
