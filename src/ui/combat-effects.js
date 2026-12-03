// Bibliothèque procédurale bornée : seulement des éléments temporaires, aucun moteur.
export const COMBAT_IMPACT_MS = 420;

const SPELL_THEMES=Object.freeze({
 firebolt:'forge',sundawn:'aube',bloodpact:'ombre',arcflare:'ombre',entangle:'sylve',vines:'sylve',
 healing:'sylve',warcry:'sylve',sanctuary:'aube',skill_guard_wall:'aube',skill_guard_rally:'aube',
 skill_cleric_light:'aube',skill_cleric_bless:'aube',seal_silence:'ombre',rune_trap:'forge'
});
const GLYPHS={aube:'✧',sylve:'❧',ombre:'◈',forge:'✦',ether:'ϟ'};
export function combatEffectProfile(step){
 const faction=SPELL_THEMES[step.sourceId]||(['aube','sylve','ombre','forge','ether'].includes(step.faction)?step.faction:'ether');
 const kind=step.type==='move'||step.type==='teleport'?'travel':step.type!=='attack'||step.magic||step.faction==='ether'?'magic':step.ranged?'ranged':'melee';
 return {faction,kind,glyph:GLYPHS[faction]};
}
export function createCombatEffects(layer,speed,animations){
 const center=n=>{const r=n?.getBoundingClientRect();return r?{x:r.left+r.width/2,y:r.top+r.height/2}:null;};
 function element(cls,text){const n=document.createElement('span');n.className=cls;if(text)n.textContent=text;layer.appendChild(n);return n;}
 function point(cls,n,text){const p=center(n);if(!p)return;const mark=element(cls,text);mark.style.left=p.x+'px';mark.style.top=p.y+'px';return mark;}
 function animate(n,frames,options){if(n?.animate)animations.push(n.animate(frames,{...options,duration:options.duration/speed,delay:(options.delay||0)/speed}));}
 function connect(source,target,kind){
  const a=center(source),b=center(target);if(!a||!b)return;
  const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);if(length<2)return;
  const trail=element('combat-fx-path '+kind);trail.style.left=a.x+'px';trail.style.top=a.y+'px';
  trail.style.width=length+'px';trail.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;
  if(kind==='melee'){
   const scale=Math.min(22,length*.2)/length;
   animate(source,[{translate:'0px 0px'},{translate:`${dx*scale}px ${dy*scale}px`,offset:.4},{translate:'0px 0px'}],{duration:620,easing:'ease-in-out'});
   return;
  }
  const projectile=element('combat-fx-projectile '+kind);projectile.style.left=a.x+'px';projectile.style.top=a.y+'px';projectile.style.rotate=Math.atan2(dy,dx)+'rad';
  animate(source,[{filter:'brightness(1)'},{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:260});
  animate(projectile,[{translate:'0px 0px',opacity:0},{translate:'0px 0px',opacity:1,offset:.18},{translate:`${dx}px ${dy}px`,opacity:1}],{duration:420,fill:'forwards',easing:'ease-in'});
 }
 function impact(target,kind,glyph){
  point('combat-fx-impact '+kind,target,glyph);
  animate(target,[{translate:'0px 0px',filter:'brightness(1)'},{translate:'4px 0px',filter:'brightness(1.8)'},{translate:'-3px 0px'},{translate:'0px 0px',filter:'brightness(1)'}],{duration:280,delay:COMBAT_IMPACT_MS,easing:'ease-out'});
 }
 function firebolt(source,target){
  const origin=center(source),hit=center(target);
  if(!origin||!hit)return false;
  // Sur téléphone, le sort entre par le bord du plateau si la couronne est hors champ.
  const grid=target.closest('.battle-grid')?.getBoundingClientRect();
  const left=Math.max(0,grid?.left??0),right=Math.min(layer.clientWidth,grid?.right??layer.clientWidth);
  const startX=Math.max(left,Math.min(right,origin.x));
  const dx=hit.x-startX,dy=hit.y-origin.y;
  const direction=Math.atan2(dy,dx);
  const travel=`${dx}px ${dy}px`;
  const size=Math.max(86,Math.min(142,target.getBoundingClientRect().width*1.55));
  const sprite=(part,x,y)=>{
   const node=element('combat-firebolt combat-firebolt-'+part);
   node.style.left=x+'px';node.style.top=y+'px';
   node.style.setProperty('--firebolt-size',size+'px');
   return node;
  };
  const slash=sprite('slash',startX,origin.y);
  slash.style.transform=`rotate(${direction}rad) translate(-50%, -50%)`;
  animate(slash,[
   {translate:'0 0',scale:.45,opacity:0},
   {translate:'0 0',scale:.8,opacity:1,offset:.24},
   {translate:`${dx*.92}px ${dy*.92}px`,scale:1,opacity:1,offset:.86},
   {translate:travel,scale:1.04,opacity:0}
  ],{duration:COMBAT_IMPACT_MS,fill:'both'});
  const trail=sprite('trail',startX,origin.y);
  trail.style.transform=`rotate(${direction}rad) translate(-94%, -50%)`;
  animate(trail,[
   {translate:'0 0',opacity:0},
   {opacity:.85,offset:.27},{opacity:.8,offset:.8},
   {translate:travel,opacity:0}
  ],{delay:100,duration:COMBAT_IMPACT_MS-100,fill:'both',easing:'ease-in'});
  animate(sprite('impact',hit.x,hit.y),[
   {scale:.55,opacity:0},{scale:.75,opacity:1,offset:.06},
   {scale:.92,opacity:1,offset:.25},{scale:1.2,opacity:0}
  ],{delay:COMBAT_IMPACT_MS,duration:250,fill:'both',easing:'ease-out'});
  animate(sprite('embers',hit.x,hit.y),[
   {translate:'0 8px',scale:.52,opacity:0},
   {scale:.76,opacity:.9,offset:.24},
   {translate:'0 -28px',scale:1.1,opacity:0}
  ],{delay:COMBAT_IMPACT_MS+24,duration:390,fill:'both',easing:'ease-out'});
  animate(target,[{filter:'brightness(1.55)'},{filter:'brightness(1)'}],{
   delay:COMBAT_IMPACT_MS,duration:150
  });
  return true;
 }
 function support(target,kind){
  point('combat-fx-aura '+kind,target,kind==='shield'?'⬡':kind==='heal'?'✚':'✧');
  if(kind==='heal')for(let i=0;i<4;i++){
   const p=point('combat-fx-mote',target,'✧');
   animate(p,[{translate:`${(i-1.5)*13}px 16px`,opacity:0},{opacity:1,offset:.3},{translate:`${(i-1.5)*19}px -45px`,opacity:0}],{duration:700,delay:220+i*35,fill:'both'});
  }
 }
 function particles(target,profile){
  for(let i=0;i<4;i++){
   const p=point('combat-fx-particle',target,profile.glyph),a=i*Math.PI/2;
   animate(p,[{translate:'0px 0px',opacity:0},{opacity:1,offset:.2},{translate:`${Math.cos(a)*36}px ${Math.sin(a)*30}px`,opacity:0}],{duration:460,delay:420,fill:'both'});
  }
 }
 return {center,point,connect,animate,impact,support,particles,firebolt};
}
