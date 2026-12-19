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
 function lightning(spell,from,at,height,delay,pace){
  const foot=at.y+height*.43;
  if(spell==='storm'){
   const seal=mark('rune-seal',at.x,foot,Math.min(126,height*.88));
   animate(seal,[
    {opacity:0,scale:.32},{opacity:.88,scale:.88,offset:.29},
    {opacity:1,scale:1,offset:.5},{opacity:0,scale:1.16}
   ],{delay:impact-220,duration:440,fill:'both'});
  }else if(spell==='arcflare'){
   for(const axis of [-1,-.38,.38,1]){
    const shard=mark('obsidian-shard',at.x,foot,Math.min(16,height*.1));
    const dx=axis*height*.39,dy=height*(Math.abs(axis)===1 ? .44 : .68);
    animate(shard,[0,.15,.4,.7,1].map(t=>({
     offset:t,translate:`${dx*t}px ${dy*(t*t-1.6*t)}px`,
     rotate:`${axis*(15+80*t)}deg`,opacity:t===0?0:Math.min(1,2*(1-t))
    })),{delay:impact,duration:285,fill:'both'});
   }
  }else if(spell==='skill_arc_chain'){
   const pulse=mark('arc-pulse',from.x,from.y,Math.min(17,height*.13));
   const travel=`${at.x-from.x}px ${at.y-from.y}px`;
   animate(pulse,[
    {translate:'0px 0px',opacity:0,scale:.36},
    {opacity:1,scale:1,offset:.16},
    {translate:travel,opacity:1,scale:1.32,offset:pace/(pace+110)},
    {translate:travel,opacity:0,scale:2.1}
   ],{delay,duration:pace+110,fill:'both'});
  }
 }
 // L'immobilisation est déjà confirmée par le lecteur. Les tirs du ranger
 // conservent uniquement leur image peinte.
 function binding(kind,at,width,height){
  const size=Math.min(112,width,height*.75);
  const foot=at.y+height*.43;
  function grow(name,x,y,w,angle,lag,travel){
   const node=mark('binding-accent '+name,x,y,w);
   node.style.rotate=angle+'deg';
   animate(node,[
    {opacity:0,scale:.12,translate:'0px 0px'},
    {opacity:.88,scale:1,translate:travel,offset:.46},
    {opacity:.8,scale:1.04,translate:travel,offset:.71},
    {opacity:0,scale:.88,translate:travel}
   ],{delay:impact+lag,duration:485-lag,fill:'both'});
  }
  if(kind==='ivy'){
   for(const side of [-1,1]){
    for(let i=0;i<3;i++){
     const x=at.x+side*size*(i===1 ? .52 : .46);
     grow('ivy-leaf',x,foot,size*.145,side*(i===1 ? 36 : -24),i*56,
      '0px '+(-size*(.32+i*.26))+'px');
    }
   }
  }else if(kind==='roots'){
   for(const side of [-1,1]){
    grow(side===1?'root-hook right-root':'root-hook',at.x+side*size*.61,foot,size*.65,side*12,0,
     (-side*size*.32)+'px '+(-size*.045)+'px');
   }
  }else if(kind==='frost'){
   for(let i=-2;i<=2;i++){
    grow('astral-ice',at.x+i*size*.2,foot+size*.09,size*(.14-.016*Math.abs(i)),
     i*14,Math.abs(i)*34,'0px 0px');
   }
  }
 }
 return {embers,halo,pierce,lightning,binding};
}
