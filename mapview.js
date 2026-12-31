// The big map in its frame: drag it with the mouse or a finger, two fingers or the wheel make it bigger, and there are + and - for everybody else.
// A drag must not count as a tap on a place, so the click that follows it is swallowed.
export function Pan(cv){const box=cv.parentNode,wrap=document.createElement('div'),P=new Map();let w=cv.clientWidth,pin=0,far=0,vx=0,vy=0,at=0,raf=0;
 wrap.style.cssText='position:relative;line-height:0';const l0=box.scrollLeft,t0=box.scrollTop;box.before(wrap);wrap.append(box);box.style.overflow='hidden';box.style.touchAction=cv.style.touchAction='none';cv.style.cursor='grab';cv.style.maxWidth='none';cv.style.display='block';cv.draggable=false;box.scrollLeft=l0;box.scrollTop=t0;
 const min=()=>Math.max(box.clientWidth,Math.min(w0*.5,box.clientHeight*cv.width/cv.height)),w0=w,max=Math.max(cv.width*1.5,w*2.4);
 const zoom=(k,x,y)=>{const r=box.getBoundingClientRect();x=(x??r.left+r.width/2)-r.left;y=(y??r.top+r.height/2)-r.top;const n=Math.min(max,Math.max(min(),w*k)),f=n/w,l=(box.scrollLeft+x)*f-x,t=(box.scrollTop+y)*f-y;w=n;cv.style.width=n+'px';box.scrollLeft=l;box.scrollTop=t};
 const two=()=>{const[a,b]=[...P.values()];return[Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]};
 // the frame moves by whole points only, so what is left over is kept for the next move
 let rx=0,ry=0;const by=(dx,dy)=>{rx+=dx;ry+=dy;const x=Math.trunc(rx),y=Math.trunc(ry);rx-=x;ry-=y;box.scrollLeft-=x;box.scrollTop-=y};
 box.addEventListener('pointerdown',e=>{if(e.button>0)return;cancelAnimationFrame(raf);if(!P.size){far=0;rx=ry=0}P.set(e.pointerId,[e.clientX,e.clientY]);vx=vy=0;at=e.timeStamp;if(P.size===2){pin=two()[0];far=99}cv.style.cursor='grabbing'});
 const move=e=>{const q=P.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1],m=P.size>1?two():null;P.set(e.pointerId,[e.clientX,e.clientY]);if(m){const n=two();by(n[1]-m[1],n[2]-m[2]);if(pin>0&&n[0]>0)zoom(n[0]/pin,n[1],n[2]);pin=n[0];return}
  far+=Math.hypot(dx,dy);by(dx,dy);const t=Math.max(4,e.timeStamp-at);at=e.timeStamp;vx=vx*.5+dx/t*8;vy=vy*.5+dy/t*8;if(far>6)e.preventDefault()};
 const up=e=>{if(!P.delete(e.pointerId))return;pin=0;if(P.size)return;cv.style.cursor='grab';if(e.timeStamp-at>70||far<9)return;const go=()=>{vx*=.93;vy*=.93;if(Math.hypot(vx,vy)<.4||!cv.isConnected||P.size)return;by(vx,vy);raf=requestAnimationFrame(go)};go()};
 const off=()=>{removeEventListener('pointermove',m_);removeEventListener('pointerup',u_);removeEventListener('pointercancel',u_)},m_=e=>cv.isConnected?move(e):off(),u_=e=>cv.isConnected?up(e):off();
 addEventListener('pointermove',m_,{passive:false});addEventListener('pointerup',u_);addEventListener('pointercancel',u_);
 box.addEventListener('click',e=>{if(far>8){e.stopPropagation();e.preventDefault()}},true);
 box.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey||!e.deltaX&&Math.abs(e.deltaY)>=60)zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX,e.clientY);else{box.scrollLeft+=e.deltaX;box.scrollTop+=e.deltaY}},{passive:false});
 const Z=document.createElement('div');Z.style.cssText='position:absolute;right:8px;bottom:8px;display:grid;gap:6px;z-index:2';for(const[s,k,n]of[['+',1.4,'Zoom in'],['−',1/1.4,'Zoom out']]){const b=document.createElement('button');b.type='button';b.textContent=s;b.ariaLabel=n;b.style.cssText='width:44px;height:44px;min-height:44px;margin:0;padding:0;border-radius:12px;font:800 24px/44px Anek,sans-serif;background:#2a1512e6;color:#fff6e3;touch-action:manipulation';b.onclick=()=>zoom(k);Z.append(b)}wrap.append(Z);
 return{zoom}}
