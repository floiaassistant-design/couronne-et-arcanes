// Les positions sont celles du lecteur. Aucune lecture des règles ou de la sauvegarde.
export function spellAccents(element,animate,impact){
 function mark(kind,x,y,width){
  const node=element('spell-accent '+kind);
  Object.assign(node.style,{left:x+'px',top:y+'px',width:width+'px'});
  return node;
 }
 function embers(hit,direction,size){
  // Éventail dans le sens de la frappe, puis retombée des braises.
  for(const [i,angle] of [-1.25,-.78,-.32,.19,.61,1.12].entries()){
   const reach=size*(i%2 ? .46 : .64);
   const dx=Math.cos(direction+angle)*reach,dy=Math.sin(direction+angle)*reach;
   const spark=mark('blade-spark',hit.x,hit.y,3+i%3);
   animate(spark,[0,.15,.4,.7,1].map(t=>({
    offset:t,translate:`${dx*t}px ${dy*t+size*.24*t*t}px`,
    opacity:t===0?0:1-t*t,scale:1.2-t
   })),{delay:impact+i*5,duration:280+i*12,fill:'both'});
  }
 }
 function halo(x,y,size){
  const ring=mark('royal-orbit',x,y,size*1.36);
  animate(ring,[{scale:.34,opacity:0},{scale:1,opacity:.96,offset:.3},
   {scale:1.08,opacity:.8,offset:impact/640},{scale:1.22,opacity:0}],
   {duration:640,fill:'both'});
 }
 function pierce(x,y,hit,width){
  const dx=hit.x-x,dy=hit.y-y,angle=Math.atan2(dy,dx);
  const wake=mark('piercing-wake',x,y,Math.min(width*1.5,Math.hypot(dx,dy)*.7));
  wake.style.transform='rotate('+angle+'rad) translate(-100%,-50%)';
  animate(wake,[{translate:'0 0',opacity:0},{opacity:0,offset:.28},
   {opacity:.94,offset:.72},{translate:dx+'px '+dy+'px',opacity:0}],
   {duration:impact,fill:'both',easing:'ease-in'});
  const shock=mark('piercing-wave',hit.x,hit.y,width);
  shock.style.rotate=angle+'rad';
  animate(shock,[{opacity:0,scale:'.1 .2'},{opacity:1,scale:'.28 .77',offset:.19},
   {opacity:0,scale:'.74 1.28'}],{delay:impact,duration:245,fill:'both',easing:'ease-out'});
 }
 return {embers,halo,pierce};
}
