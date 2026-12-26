// card 51, the player's own: a short name, a day and a small picture
export const okMine=m=>m&&typeof m.n==='string'&&m.n.trim()&&typeof m.i==='string'&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(m.i)&&m.i.length<9e4?{n:m.n.slice(0,20),d:String(m.d||'').slice(0,10),i:m.i}:null;
