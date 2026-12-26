// Shadows for little work. What never moves (houses, trees, tables) is drawn into a shadow picture of its own, and only
// again when the sun has turned a little or the player has gone some metres. For every frame that picture is copied, and only
// people and vehicles are added on top. Before, a phone drew the whole town a second time for every third picture.
export function Shade(R,sun,scene){
 const M=R.shadowMap,full=M.render,gl=R.getContext(),P=R.properties;let cache=null,key='',n=-1,t=0,stat=[],dyn=[],W=[],on=typeof gl.blitFramebuffer==='function',redo=0;
 const moves=o=>{if(o.userData.dyn!==undefined)return o.userData.dyn;let s=false,m=false;o.traverse(q=>{if(q.isSkinnedMesh)s=true;if(q.isMesh)m=true});if(m)o.userData.dyn=s;return s};
 function sort(){stat=[];dyn=[];W=[];for(const o of scene.children){if(o.isLight||o.isSprite||o.isPoints||o.isMesh&&!o.castShadow&&!o.children.length)continue;if(moves(o))dyn.push(o);else{stat.push(o);if(!o.isInstancedMesh)W.push([o,o.position.x,o.position.y,o.position.z,o.rotation.y,o.visible])}}}
 // something that stood still has begun to move: from now on it belongs to the moving things
 function look(){for(const w of W){const o=w[0],p=o.position;if(p.x!==w[1]||p.y!==w[2]||p.z!==w[3]||o.rotation.y!==w[4]){o.userData.dyn=true;n=-1;key=''}else if(o.visible!==w[5]){w[5]=o.visible;key=''}}}
 const fb=q=>P.get(q).__webglFramebuffer;
 function copy(a,b){const w=a.width,h=a.height;R.setRenderTarget(b);R.state.setScissorTest(false);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(a));gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb(b))}
 const root=L=>({visible:true,layers:scene.layers,children:L});
 M.render=function(L,sc,cam){if(!M.enabled||!M.needsUpdate&&!M.autoUpdate||!L.length)return;if(!on||sc!==scene||L.length!==1||L[0]!==sun){full.call(M,L,sc,cam);return}
  const S=sun.shadow,p=sun.position,q=sun.target.position,k=[(p.x-q.x)*3,(p.y-q.y)*3,(p.z-q.z)*3,q.x*10,q.z*10,S.mapSize.x].map(Math.round).join(),was=R.getRenderTarget(),face=R.getActiveCubeFace(),mip=R.getActiveMipmapLevel();t++;look();
  if(n!==scene.children.length||t%90===0){n=scene.children.length;const a=stat.length;sort();if(stat.length!==a)key=''}
  try{if(k!==key||!cache||!S.map||cache.width!==S.map.width){redo++;full.call(M,L,root(stat),cam);if(!S.map)return;if(!cache||cache.width!==S.map.width){cache?.dispose();cache=S.map.clone();R.initRenderTarget(cache)}copy(S.map,cache);key=k}else copy(cache,S.map)}catch(e){console.warn('shade',e?.message);on=false;M.needsUpdate=true;R.setRenderTarget(was,face,mip);full.call(M,L,sc,cam);return}
  M.needsUpdate=true;const c=R.clear;R.clear=()=>{};try{full.call(M,L,root(dyn),cam)}finally{R.clear=c}R.setRenderTarget(was,face,mip)};
 return{again(){key=''},get on(){return on},set on(v){on=v;key=''},get counts(){return[stat.length,dyn.length,redo]}}}
