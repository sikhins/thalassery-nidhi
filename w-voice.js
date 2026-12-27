// The friend's voice in Malayalam (made with ElevenLabs from our own lines, voice/w/*.mp3). One line at a time; the music steps back while it speaks.
const GAP={back:600,low:120,poor:60,fish:600,got:200,bus:300,full:60,here:90,call:8,win:0,lose:0,bat:900,run:600};
export function Voice(c){const a=new Audio();a.preload='auto';a.volume=1;let un=false,cur=null,next=null,on=true;try{on=localStorage.getItem('tlw-vo')!=='0'}catch{}const last={},end=[];
 const open=()=>{if(un)return;un=true;removeEventListener('pointerdown',open,true);removeEventListener('keydown',open,true);if(cur)return;a.muted=true;a.src='./voice/w/win.mp3';a.play().then(()=>{if(!cur){a.pause()}a.muted=false}).catch(()=>{a.muted=false;un=false})};addEventListener('pointerdown',open,true);addEventListener('keydown',open,true);
 const talking=()=>window.tlyLoud?.length>0||window.tlyMic?.on&&window.tlyParty?.().size>0;
 function stop(){if(cur){cur=null;a.pause()}next=null;window.tlySay=false}
 function done(){const k=cur;cur=null;window.tlySay=false;for(const f of end.splice(0))f(k);if(next){const n=next;next=null;go(n)}}
 a.onended=done;a.onerror=()=>{if(cur)done()};
 function go(k){cur=k;last[k]=Date.now();a.muted=false;a.src=`./voice/w/${k}.mp3`;window.tlySay=true;a.play().catch(()=>{if(cur===k)done()})}
 // k: which line; now: do not wait for the line that is running
 function say(k,now){if(!on||c.muted?.()||c.lang()==='en'||talking()||document.hidden)return false;if(!now&&Date.now()-(last[k]||0)<(GAP[k]??0)*1000)return false;if(cur){if(now){a.pause();cur=null;next=null}else{next=k;return true}}go(k);return true}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return{say,stop,then:f=>{if(cur)end.push(f);else f()},get now(){return cur},get on(){return on},toggle(){on=!on;try{localStorage.setItem('tlw-vo',on?'1':'0')}catch{}if(!on)stop();return on}}}
