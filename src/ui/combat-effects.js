import {attackMotion} from './attack-motion.js';
import {spellAccents} from './spell-accents.js';
// Bibliothèque procédurale bornée : seulement des éléments temporaires, aucun moteur.
export const COMBAT_IMPACT_MS = 420;
export const ARC_CHAIN_JUMP_MS = 90;

const SPELL_THEMES=Object.freeze({
 firebolt:'forge',sundawn:'aube',bloodpact:'ombre',arcflare:'ombre',entangle:'sylve',vines:'sylve',
 healing:'sylve',warcry:'sylve',sanctuary:'aube',skill_guard_wall:'aube',skill_guard_rally:'aube',
 skill_cleric_light:'aube',skill_cleric_bless:'aube',seal_silence:'ombre',rune_trap:'forge'
});
const ANIMATED_GUARDS=new Set(['golem','sentinel','shield','treant','crypt']);
const THRUST_COLORS=Object.freeze({lancer:'aube',aetherknight:'ether',drill:'forge',thorn:'sylve'});
const CONTACT_STRIKES=Object.freeze({
 'gear-arc':{centered:true,lead:153,reach:16,lift:-2,arc:-.1,size:1.46},
 'briar-cut':{centered:true,lead:176,reach:26,lift:14,arc:.51,size:1.55},
 'night-cut':{centered:true,lead:145,reach:30,lift:14,arc:.55,size:1.55},
 mistblade:{crescent:0,lead:230,reach:25,lift:-16,arc:-.76,size:1.56},
 'solar-sweep':{centered:true,lead:259,reach:27,lift:-20,arc:-.86,size:1.75},
 'captain-dash':{centered:true,lead:138,reach:30,lift:2,arc:.07,size:1.28},
 'ruby-claw':{centered:true,lead:165,reach:24,lift:12,arc:.42,size:1.41},
 'tempest-wave':{centered:true,lead:236,reach:14,lift:0,arc:0,size:1.52},
 'azure-cut':{centered:true,lead:190,reach:23,lift:-17,arc:-.62,size:1.59},
 fist:{impact:'stone',lead:168,reach:26,lift:-10,arc:-.21,size:1.32},
 'root-fist':{lead:195,reach:27,lift:-19,arc:-.52,size:1.46},
 'crypt-fist':{lead:162,reach:24,lift:-8,arc:-.23,size:1.36},
 'feather-cut':{crescent:-32,lead:216,reach:24,lift:-18,arc:-.79,size:1.55},
 'firefly-wave':{lead:260,reach:15,lift:12,arc:.29,size:1.55},
 'iron-punch':{lead:184,reach:32,lift:-3,arc:-.12,size:1.44},
 'bone-cut':{crescent:-36,lead:152,reach:21,lift:-12,arc:-.54,size:1.32},
 'grave-cut':{crescent:-36,lead:236,reach:29,lift:-21,arc:-.76,size:1.52},
 'wraith-cut':{crescent:-36,lead:210,reach:25,lift:14,arc:.51,size:1.49},
 'banner-pole':{lead:238,reach:26,lift:-22,arc:-.83,size:1.17},
 'piston':{lead:172,reach:29,lift:0,arc:0,size:1.41},
 'dawn-staff':{lead:138,reach:16,lift:-14,arc:-.49,size:1.34},
 'sun-staff':{lead:171,reach:23,lift:-17,arc:-.44,size:1.46},
 edge:{impact:'crystal',lead:212,reach:22,lift:14,arc:.57,size:1.41},
 bash:{impact:'steel',lead:118,reach:29,lift:0,arc:-.12,size:1.06},
 thrust:{lead:144,reach:26,lift:0,arc:0,size:1.34},
 'scythe-cut':{crescent:43,lead:178,reach:28,lift:12,arc:.55,size:1.46}
});
const HEAVY_GESTURES=Object.freeze({
 dust:{duration:685,windup:.48,lift:-11,recoil:-5}
});
const MELEE_GESTURES=Object.freeze({
 vampire:'ruby-claw',seraph:'azure-cut',dawnbastion:'feather-cut',pixie:'firefly-wave',ironwraith:'iron-punch',
 bone:'bone-cut',graveknight:'grave-cut',spectre:'wraith-cut',
 militia:'sword',scoutcaptain:'captain-dash',paladin:'solar-sweep',nightblade:'night-cut',mist_inquisitor:'mistblade',sylvan_trapper:'briar-cut',
 wolf:'claw',stag:'antler-sweep',griffin:'talon-sweep',bear:'bear-paw',shade:'shadow-rake',
 smith:'mountain-mallet',golem:'fist',sentinel:'edge',shield:'bash',colossus:'dust',engineer:'gear-arc',
 treant:'root-fist',crypt:'crypt-fist',banner:'banner-pole',mechanist:'piston',
 cleric:'dawn-staff',sunpriest:'sun-staff'
});
const ANIMAL_GESTURES=new Set(['claw','antler-sweep','talon-sweep','shadow-rake']);
const MATERIAL_IMPACTS=Object.freeze({
 sylvan_trapper:{style:'thorn-flash',size:1.36},
 banshee:{style:'veil-echo',size:1.42},nightblade:{style:'night-burst',size:1.28},
 mist_inquisitor:{style:'mist-bloom',size:1.54},
 paladin:{style:'solar-flash',size:1.68},scoutcaptain:{style:'captain-flash',size:1.47},
 vampire:{style:'ruby-burst',size:1.55},seraph:{style:'azure-burst',size:1.71},
 dawnbastion:{style:'feather-burst',size:1.72},pixie:{style:'thorn-burst',size:1.62},
 ironwraith:{style:'slag-burst',size:1.8},
 graveknight:{style:'grave-burst',size:1.8},spectre:{style:'wraith-burst',size:1.7},
 banner:{style:'sun-burst',size:1.56},mechanist:{style:'copper-burst',size:1.7},
 colossus:{style:'forge-ember',size:2.1},engineer:{style:'forge-steel',size:1.45},
 smith:{style:'stone-split',size:1.57},
 treant:{style:'bark-burst',size:1.84,directional:true},
 crypt:{style:'crypt-burst',size:1.64,directional:true}
});
const CONTACT_WAVES=Object.freeze({dryad:'leaf-dryad',archdruid:'leaf-druid',alchemist:'alchemy'});
const CONTACT_OVERRIDES=Object.freeze({tempest:'tempest-wave',dragon:'claw',bomb:'dust',thorn:'thrust',plague:'scythe-cut'});
const RANGED_PROJECTILES=Object.freeze({
 banshee:{part:'spectral',size:1.48,atTip:true},
 owl:{part:'feather',size:1.04},
 cannon:{part:'cannonball',size:1.15},
 ranger:{part:'woodland-arrow',size:1.48,atTip:true}
});
const STAR_SHOTS=Object.freeze({
 mystic:{part:'azure-comet',atTip:true,impact:'comet-burst'},
 seer:{part:'star-chain',atTip:true,impact:'star-bloom'}
});
export const ZONE_IMPACTS=Object.freeze({
 tempest:'tempest-burst',bone:'bone-burst',elemental:'zone-azur',lich:'zone-ombre',dragon:'zone-dragon',bomb:'zone-poudre'
});
const GLYPHS={aube:'✧',sylve:'❧',ombre:'◈',forge:'✦',ether:'ϟ'};
export function combatEffectProfile(step){
 const faction=SPELL_THEMES[step.sourceId]||(['aube','sylve','ombre','forge','ether'].includes(step.faction)?step.faction:'ether');
 const kind=step.type==='move'||step.type==='teleport'?'travel':step.type!=='attack'||step.magic||step.faction==='ether'?'magic':step.ranged?'ranged':'melee';
 return {faction,kind,glyph:GLYPHS[faction]};
}
export function createCombatEffects(layer,speed,animations){
 const accents=spellAccents(element,animate,COMBAT_IMPACT_MS);
 const center=n=>{const r=n?.getBoundingClientRect();return r?{x:r.left+r.width/2,y:r.top+r.height/2}:null;};
 function element(cls,text){const n=document.createElement('span');n.className=cls;if(text)n.textContent=text;layer.appendChild(n);return n;}
 function point(cls,n,text){const p=center(n);if(!p)return;const mark=element(cls,text);mark.style.left=p.x+'px';mark.style.top=p.y+'px';return mark;}
 function animate(n,frames,options){if(n?.animate)animations.push(n.animate(frames,{...options,duration:options.duration/speed,delay:(options.delay||0)/speed}));}
 function connect(source,target,kind){
  const a=center(source),b=center(target);if(!a||!b)return;
  const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);if(length<2)return;
  const trail=element('combat-fx-path '+kind);trail.style.left=a.x+'px';trail.style.top=a.y+'px';
  trail.style.width=length+'px';trail.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;
  const projectile=element('combat-fx-projectile '+kind);projectile.style.left=a.x+'px';projectile.style.top=a.y+'px';projectile.style.rotate=Math.atan2(dy,dx)+'rad';
  if(kind==='lifesteal'){
   const timing={delay:COMBAT_IMPACT_MS,duration:320,fill:'both',easing:'ease-out'};
   animate(trail,[{scale:'0 1',opacity:0},{scale:'1 1',opacity:1,offset:.77},{opacity:0}],timing);
   animate(projectile,[{translate:'0 0',opacity:0},{opacity:1,offset:.15},{translate:`${dx}px ${dy}px`,opacity:0}],timing);
   return;
  }
  animate(source,[{filter:'brightness(1)'},{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:260});
  animate(projectile,[{translate:'0px 0px',opacity:0},{translate:'0px 0px',opacity:1,offset:.18},{translate:`${dx}px ${dy}px`,opacity:1}],{duration:420,fill:'forwards',easing:'ease-in'});
 }
 function impact(target,kind,glyph,delay=COMBAT_IMPACT_MS){
  const mark=point('combat-fx-impact '+kind,target,glyph);
  if(delay!==COMBAT_IMPACT_MS)mark?.style.setProperty('--impact-delay',`${delay/speed}ms`);
  animate(target,[{translate:'0px 0px',filter:'brightness(1)'},{translate:'4px 0px',filter:'brightness(1.8)'},{translate:'-3px 0px'},{translate:'0px 0px',filter:'brightness(1)'}],{duration:280,delay,easing:'ease-out'});
 }
 function attackSprite(part,target,x,y,sizeFactor){
  const size=Math.max(70,Math.min(142,target.getBoundingClientRect().width*sizeFactor));
  const sprite=element('combat-card-attack combat-card-attack-'+part);
  sprite.style.left=x+'px';sprite.style.top=y+'px';sprite.style.width=size+'px';
  return sprite;
 }
 function flightLeap(source,target,spectral=false){
  const a=center(source),b=center(target);
  if(!a||!b)return;
  const dx=b.x-a.x,dy=b.y-a.y;
  const middle=`${dx*.5}px ${dy*.5-25}px`,landing=`${dx}px ${dy}px`;
  if(spectral){
   const trail=attackSprite('wraith-cut',source,a.x,a.y,1.58);
   trail.classList.add('is-crossing');
   if(dx<0)trail.style.transform='translate(-50%, -50%) scaleX(-1)';
   animate(source,[{translate:'0 0'},{translate:middle,opacity:.18},{translate:landing}],{duration:480,fill:'forwards'});
   animate(trail,[{translate:'0 0',opacity:0},{translate:middle,opacity:.96},{translate:landing,opacity:0}],{duration:480,fill:'both'});
   return;
  }
  const wings=attackSprite('wingbeat',source,a.x,a.y,2);
  animate(source,[
   {translate:'0 0'},{translate:middle,offset:.49},{translate:landing}
  ],{duration:500,fill:'forwards',easing:'ease-in-out'});
  animate(wings,[
   {translate:'0 0',scale:'.56 .35',opacity:0},
   {translate:`${dx*.18}px ${dy*.18-13}px`,scale:'.86 .93',opacity:.8,offset:.24},
   {translate:middle,scale:'1.06 .74',opacity:.94,offset:.49},
   {translate:`${dx*.8}px ${dy*.8-10}px`,scale:'1.15 .43',opacity:.76,offset:.75},
   {translate:landing,scale:'1.03 .3',opacity:0}
  ],{duration:500,fill:'both',easing:'ease-in-out'});
 }
 function attackImpact(target,sizeFactor=1.55,appearance,mirrored=false,motion){
  const hit=center(target);
  if(!hit)return;
  const mark=attackSprite('impact',target,hit.x,hit.y,sizeFactor);
  if(appearance)mark.classList.add('impact-'+appearance);
  if(mirrored)mark.style.transform='translate(-50%, -50%) scaleX(-1)';
  animate(mark,[
   {scale:.44,opacity:0},{scale:.74,opacity:1,offset:.12},
   {scale:.94,opacity:.8,offset:.37},{scale:1.18,opacity:0}
  ],{delay:COMBAT_IMPACT_MS,duration:280,fill:'both',easing:'ease-out'});
  if(motion){
   animate(target,[{filter:'brightness(1)'},{filter:'brightness(1.45)',offset:.15},{filter:'brightness(1)'}],
    {delay:COMBAT_IMPACT_MS,duration:190,easing:'ease-out'});
   return;
  }
  animate(target,[
   {translate:'0 0',filter:'brightness(1)'},
   {translate:'2px 0',filter:'brightness(1.45)',offset:.15},
   {translate:'0 0',filter:'brightness(1)'}
  ],{delay:COMBAT_IMPACT_MS,duration:190,easing:'ease-out'});
 }
 function materialImpact(target,part,pushed=false){
  const hit=center(target);
  if(!hit)return;
  const ground=part==='dust'||part==='stone';
  const height=target.getBoundingClientRect().height;
  const mark=attackSprite(part,target,hit.x,hit.y+height*(ground ? .38 : .05),pushed?1.8:1.28);
  if(pushed)mark.classList.add('is-knockback');
  animate(mark,[
   {scale:.41,opacity:0},{scale:.74,opacity:.94,offset:.12},
   {scale:.95,opacity:.74,offset:.42},{scale:pushed?1.45:1.11,opacity:0}
  ],{delay:pushed?0:COMBAT_IMPACT_MS,duration:pushed?310:230,fill:'both',easing:'ease-out'});
 }
 function disperseStatus(target,status){
  const hit=center(target);
  if(!hit)return;
  const leaves=attackSprite('cleansing',target,hit.x,hit.y,1.52);
  leaves.classList.add('cleansing-'+status);
  const drift=status==='roots'?-12:12;
  animate(leaves,[
   {translate:'0 4px',scale:.64,opacity:0},
   {translate:'0 -6px',scale:.96,opacity:.93,offset:.21},
   {translate:`${drift}px -29px`,scale:1.18,opacity:0}
  ],{delay:COMBAT_IMPACT_MS,duration:430,fill:'both',easing:'ease-out'});
 }
 function immobilization(target,kind){
  const hit=center(target);
  if(!hit)return;
  const {width,height}=target.getBoundingClientRect();
  if(kind==='shot-roots'){
   const shot=attackSprite('tangle',target,hit.x,hit.y+height*.39,1.75);
   shot.classList.add('is-shot-roots');
   animate(shot,[
    {scale:1.13,translate:'0 8px',opacity:0},
    {scale:1,translate:'0 0',opacity:.98,offset:.3},
    {scale:.97,translate:'0 0',opacity:.9,offset:.65},
    {scale:1.05,translate:'0 -3px',opacity:0}
   ],{delay:COMBAT_IMPACT_MS,duration:485,fill:'both',easing:'ease-out'});
   return;
  }
  // Le bord inférieur du dessin reste au pied de la cible pendant la croissance.
  const mark=attackSprite('binding-'+kind,target,hit.x,hit.y+height*.54,1.25);
  mark.classList.add('binding-painted');
  mark.style.width=Math.min(width*1.25,height*.95)+'px';
  const roots=kind==='roots',ice=kind==='frost';
  animate(mark,[
   {scale:roots?'1.24 .54':'.88 .16',opacity:0},
   {scale:ice?'1.04 1.08':roots?'.94 1.02':'1 1',opacity:1,offset:ice ? .24 : .42},
   {scale:'1 1',opacity:.98,offset:.72},
   {scale:roots?'.90 .94':'1.02 1.04',opacity:0}
  ],{delay:COMBAT_IMPACT_MS,duration:485,fill:'both',easing:'ease-out'});
 }
 function poisonThorn(target){
  const hit=center(target);
  if(!hit)return;
  const mark=attackSprite('poison-thorn',target,hit.x,hit.y,1.26);
  animate(mark,[
   {scale:.65,opacity:0},{scale:1,opacity:.96,offset:.21},
   {scale:.93,opacity:.91,offset:.64},{scale:.92,opacity:0}
  ],{delay:COMBAT_IMPACT_MS,duration:390,fill:'both',easing:'ease-out'});
 }
 function poisonVapor(target,delay,ember=false){
  const hit=center(target);
  if(!hit)return;
  const mist=attackSprite('poison-vapor',target,hit.x,hit.y+10,1.52);
  if(ember)mist.classList.add('vapor-ember');
  animate(mist,[
   {translate:'0 8px',scale:.48,opacity:0},
   {translate:'0 1px',scale:.91,opacity:.93,offset:.24},
   {translate:'0 -8px',scale:1.04,opacity:.75,offset:.59},
   {translate:'0 -22px',scale:1.23,opacity:0}
  ],{delay,duration:460,fill:'both',easing:'ease-out'});
 }
 function trapEffect(tile,kind,triggered){
  const at=center(tile);
  if(!at)return;
  const snare=kind==='snare';
  const part=triggered&&!snare?'burst':kind;
  const mark=attackSprite('trap-'+part,tile,at.x,at.y,triggered?1.4:1.04);
  const frames=triggered?[
   {scale:snare?1.1:.51,opacity:0},
   {scale:snare ? .73 : .97,opacity:1,offset:.21},
   {scale:snare ? .66 : 1.24,opacity:.8,offset:.51},
   {scale:snare ? .63 : 1.39,opacity:0}
  ]:[
   {scale:.56,opacity:0},
   {scale:1.04,opacity:1,offset:.38},
   {scale:.92,opacity:.94}
  ];
  if(triggered)animate(tile.querySelector('.terrain-trap'),[{opacity:1},{opacity:0}],
   {delay:COMBAT_IMPACT_MS,duration:100,fill:'forwards'});
  animate(mark,frames,{delay:triggered?COMBAT_IMPACT_MS:0,duration:triggered?400:480,fill:'both',easing:'ease-out'});
 }
 function tempestArc(origin,victim){
  const from=center(origin),to=center(victim);
  if(from&&to)drawBolt(from,to,'tempest-arc',ARC_CHAIN_JUMP_MS,COMBAT_IMPACT_MS-ARC_CHAIN_JUMP_MS);
 }
 function drawBolt(from,at,variant,pace,delay){
  const dx=at.x-from.x,dy=at.y-from.y;
  const bolt=element('painted-storm-bolt');
  if(variant)bolt.classList.add(variant);
  bolt.style.left=from.x+'px';bolt.style.top=from.y+'px';
  const length=Math.hypot(dx,dy);
  bolt.style.width=length+'px';bolt.style.height=Math.max(18,Math.min(50,length/3))+'px';
  bolt.style.rotate=Math.atan2(dy,dx)+'rad';
  const duration=pace+140,arrival=pace/duration;
  animate(bolt,[
   {clipPath:'inset(0 100% 0 0)',opacity:.78},
   {clipPath:'inset(0)',opacity:1,offset:arrival},
   {clipPath:'inset(0)',opacity:0}
  ],{delay,duration,fill:'both',easing:'linear'});
 }
 function paintedStorm(targets,spell,source){
  const chain=spell==='skill_arc_chain';
  const variant=chain?'storm-chain':spell==='arcflare'?'storm-obsidian':null;
  const pace=chain?ARC_CHAIN_JUMP_MS:180/targets.length;
  const start=COMBAT_IMPACT_MS-pace*targets.length;
  let previous;
  targets.forEach((target,index)=>{
   const at=center(target),height=target.getBoundingClientRect().height;
   const impact=attackSprite('storm-impact',target,at.x,at.y+height*.43,1.8);
   if(variant)impact.classList.add(variant);
   animate(impact,[
    {scale:.54,opacity:0},{scale:1,opacity:1,offset:.15},
    {scale:1.06,opacity:.75,offset:.5},{scale:1.17,opacity:0}
   ],{delay:chain?start+(index+1)*pace:COMBAT_IMPACT_MS-45,duration:300,fill:'both'});

   const origin=chain&&!previous?center(source):null;
   const from=previous??(origin?visibleLineStart(target,origin,at):{x:at.x-height*.36,y:at.y-height*1.07});
   const delay=start+index*pace;
   drawBolt(from,at,variant,pace,delay);
   accents.lightning(spell,from,at,height,delay,pace);
   previous=at;
  });
 }
 function portalRift(anchor,phase,sizeAnchor=anchor){
  const at=center(anchor);
  if(!at)return;
  const sprite=attackSprite('portal-rift',sizeAnchor,at.x,at.y,phase==='echo'?1.18:1.55);
  sprite.classList.add('portal-'+phase);
  const frames=[
   {scale:.34,rotate:'-11deg',opacity:0},
   {scale:1.06,rotate:'0deg',opacity:phase==='echo' ? .72 : 1,offset:.34},
   {scale:.94,rotate:'8deg',opacity:.88,offset:.63},
   {scale:.19,rotate:'22deg',opacity:0}
  ];
  animate(sprite,frames,{delay:phase==='arrival'?225:0,duration:phase==='arrival'?375:400,fill:'both',easing:'ease-in-out'});
  return sprite;
 }
 function teleport(source,target,sourceId){
  const a=center(source),b=center(target);
  if(!a||!b)return;
  // Les deux ouvertures prennent la largeur de la case d’arrivée.
  const variant=sourceId==='portal_walker'?'portal-sapphire':'portal-amethyst';
  portalRift(source,'departure',target)?.classList.add(variant);
  portalRift(target,'arrival')?.classList.add(variant);
  if(!source.classList.contains('board-card'))return;
  const arrival=`${b.x-a.x}px ${b.y-a.y}px`;
  animate(source,[
   {translate:'0px 0px',opacity:1,offset:0},
   {translate:'0px 0px',opacity:1,offset:.21},
   {translate:'0px 0px',opacity:0,offset:.43},
   {translate:arrival,opacity:0,offset:.49},
   {translate:arrival,opacity:1,offset:.84},
   {translate:arrival,opacity:1,offset:1}
  ],{duration:570,fill:'forwards'});
 }
 function closePortal(target,at){
  const ring=attackSprite('void-ring',target,at.x,at.y,1.96);
  animate(ring,[
   {scale:'.1 .55',opacity:0},
   {scale:'1 1',opacity:1,offset:.46},
   {scale:'.93 1.06',opacity:1,offset:.76},
   {scale:'.08 1',opacity:0}
  ],{duration:COMBAT_IMPACT_MS,fill:'both'});
  attackImpact(target,2,'void-snap');
 }
 function guardInterception(source,target){
  const a=center(source),b=center(target);
  if(!a||!b)return;
  const angle=Math.atan2(a.y-b.y,a.x-b.x);
  const reach=target.getBoundingClientRect().width*.22;
  const ward=attackSprite('ward',target,b.x+Math.cos(angle)*reach,b.y+Math.sin(angle)*reach,1.42);
  animate(ward,[
   {scale:.66,opacity:0},{scale:.91,opacity:.93,offset:.39},
   {scale:1,opacity:.8,offset:.66},{scale:1.08,opacity:0}
  ],{delay:COMBAT_IMPACT_MS-160,duration:280,fill:'both',easing:'ease-out'});
 }
 function abilityMark(target,part){
  const hit=center(target);
  if(!hit)return;
  const size=part==='mute'?2.15:part==='harass'?1.66:1.26;
  const mark=attackSprite(part,target,hit.x,hit.y,size);
  if(part==='mute'){
   animate(mark,[
    {scale:1.34,rotate:'-42deg',opacity:0},
    {scale:1.05,rotate:'-14deg',opacity:.93,offset:.29},
    {scale:.82,rotate:'0deg',opacity:1,offset:.59},
    {scale:.78,rotate:'0deg',opacity:0}
   ],{delay:COMBAT_IMPACT_MS-110,duration:510,fill:'both',easing:'ease-out'});
   return;
  }
  animate(mark,[
   {scale:.58,opacity:0},{scale:.92,opacity:.94,offset:.29},
   {scale:1.04,opacity:.85,offset:.67},{scale:1.14,opacity:0}
  ],{duration:420,fill:'both',easing:'ease-out'});
 }
 function contactStrike(source,target,gesture,{dx,dy,distance,charged,riposte,thrustColor}){
  const {impact,lead:normalLead,reach,lift,arc,size,crescent,centered}=CONTACT_STRIKES[gesture];
  const quickRiposte=riposte&&(gesture==='root-fist'||gesture==='grave-cut'||gesture==='solar-sweep');
  const lead=quickRiposte?112:gesture==='grave-cut'&&charged?158:normalLead;
  const origin=center(source),ux=dx/distance,uy=dy/distance;
  const start=source.getBoundingClientRect().width*.23;
  const travel=Math.max(0,distance-start-target.getBoundingClientRect().width*.42);
  const shift=(length,height=0)=>`${ux*length}px ${uy*length+height}px`;
  const direction=dx<0?-1:1,axis=Math.atan2(uy*direction,ux*direction);
  // Les croissants peints sont ouverts à droite, avec une inclinaison propre à chaque dessin.
  const facing=crescent===undefined?'':` rotate(${crescent}deg) scaleX(-1)`;
  const pose=turn=>{
   const swing=`rotate(${axis+turn*direction}rad) scaleX(${direction})`;
   return facing||centered?`${swing}${facing} translate(-50%, -50%)`:`translate(-50%, -50%) ${swing}`;
  };
  const onset=COMBAT_IMPACT_MS-lead,duration=660;
  const chargedThrust=gesture==='thrust'&&charged;
  const step=chargedThrust?Math.min(reach+10,distance*.46):Math.min(reach,distance*.36);
  animate(source,[
   {translate:'0 0'},{translate:shift(-step*.38,lift*.35),offset:onset/duration},
   {translate:shift(step),offset:COMBAT_IMPACT_MS/duration},{translate:'0 0'}
  ],{duration,easing:'ease-in-out'});
  const strike=attackSprite(gesture,source,origin.x+ux*start,origin.y+uy*start,size);
  if(thrustColor)strike.classList.add('thrust-'+thrustColor);
  if(chargedThrust)strike.classList.add('is-charge');
  if(quickRiposte)strike.classList.add('is-riposte');
  const sweep=lead+96;
  animate(strike,[
   {translate:shift(-10,lift),transform:pose(arc),scale:.7,opacity:0},
   {translate:shift(travel*.17,lift*.63),transform:pose(arc*.7),scale:.92,opacity:1,offset:.22},
   {translate:shift(travel),transform:pose(0),scale:1,opacity:1,offset:lead/sweep},
   {translate:shift(travel-8),transform:pose(-arc*.23),scale:.91,opacity:0}
  ],{delay:onset,duration:sweep,fill:'both',easing:'linear'});
  if(impact)materialImpact(target,impact);
 }
 function meleeGesture(source,target,gesture,{dx,dy,distance,charged,furious,riposte,thrustColor,paintedImpact}){
  if(CONTACT_STRIKES[gesture]){
   contactStrike(source,target,gesture,{dx,dy,distance,charged,riposte,thrustColor});
   return;
  }
  const leap=ANIMAL_GESTURES.has(gesture)&&charged;
  const heavy=HEAVY_GESTURES[gesture];
  const reach=leap?Math.min(32,distance*.37):Math.min(18,distance*.23);
  const shift=(length,height=0)=>`${dx*length/distance}px ${dy*length/distance+height}px`;
  const duration=heavy?.duration??608;
  animate(source,[
   {translate:'0 0'},
   {translate:shift(-reach*.34,heavy?.lift??0),offset:heavy?.windup??.41},
   {translate:shift(reach*.62,leap?-15:heavy?.recoil??0),offset:(COMBAT_IMPACT_MS-56)/duration},
   {translate:shift(reach,leap?-5:0),offset:COMBAT_IMPACT_MS/duration},
   {translate:'0 0'}
  ],{duration,easing:'ease-in-out'});
  if(heavy){
   if(!paintedImpact)materialImpact(target,'dust');
   return;
  }
  const paw=gesture==='bear-paw';
  const b=center(target),approach=target.getBoundingClientRect().width*.22;
  const slash=attackSprite(gesture,target,b.x-dx*approach/distance,b.y-dy*approach/distance,paw?1.46:1.11);
  if(leap)slash.classList.add('is-charge');
  if(paw){
   materialImpact(target,'dust');
   if(furious)slash.classList.add('is-furious');
  }
  slash.style.transform=`rotate(${Math.atan2(dy,dx)}rad) translate(-50%, -50%)`;
  const lead=50;
  animate(slash,[
   {translate:shift(-approach*.48),scale:.67,opacity:0},
   {translate:'0 0',scale:leap?1.14:.94,opacity:1,offset:.26},
   {translate:shift(approach*.56),scale:leap?1.22:1.04,opacity:.86,offset:.49},
   {translate:shift(approach*.76),scale:1.1,opacity:0}
  ],{delay:COMBAT_IMPACT_MS-lead,duration:178,fill:'both',easing:'ease-out'});
 }
 function tossFlask(target,a,b){
  const flask=attackSprite('ember-flask',target,a.x,a.y,1.04);
  const direction=b.x<a.x?-1:1;
  const height=Math.min(34,target.getBoundingClientRect().height*.34);
  const frames=Array.from({length:9},(_,i)=>{
   const t=i/8;
   return {offset:t*.8,translate:`${(b.x-a.x)*t}px ${(b.y-a.y)*t-4*height*t*(1-t)}px`,
    rotate:`${direction*(t*205-32)}deg`,scale:.6+.4*t,opacity:i===0?0:1};
  });
  frames.push({...frames[8],offset:1,scale:.32,opacity:0});
  animate(flask,frames,{delay:COMBAT_IMPACT_MS-320,duration:400,fill:'both',easing:'linear'});
 }
 function sylvanGesture(wave,target,a,b){
  if(wave==='leaf-dryad'){
   const petals=attackSprite('petal-spiral',target,a.x,a.y,1.35);
   const shift=(t,lift=0)=>`${(b.x-a.x)*t}px ${(b.y-a.y)*t-lift}px`;
   animate(petals,[
    {translate:shift(0),rotate:'-150deg',scale:.24,opacity:0},
    {translate:shift(.32,14),rotate:'-74deg',scale:.72,opacity:1,offset:.36},
    {translate:shift(1),rotate:'68deg',scale:1,opacity:1,offset:.75},
    {translate:shift(1),rotate:'115deg',scale:1.12,opacity:0}
   ],{delay:COMBAT_IMPACT_MS-300,duration:400,fill:'both',easing:'linear'});
  }else if(wave==='leaf-druid'){
   // Ancrer les racines au pied de la cible, y compris dans le camp opposé.
   const roots=attackSprite('amber-roots',target,b.x,b.y+target.getBoundingClientRect().height*.42,1.53);
   roots.style.transform='translate(-50%, -94%)';
   animate(roots,[
    {scale:'.45 .04',opacity:0},{scale:'.78 .32',opacity:1,offset:.28},
    {scale:'1 1',opacity:1,offset:.6},{scale:'1.06 .8',opacity:0}
   ],{delay:COMBAT_IMPACT_MS-240,duration:400,fill:'both',easing:'linear'});
  }
 }
 function cardAttack(source,target,kind,{sourceId,charged,furious,riposte,guardedBy,ranged,magic}){
  const a=center(source),b=center(target);
  if(!b)return;
  const thrustColor=THRUST_COLORS[sourceId];
  const normalGesture=thrustColor?'thrust':MELEE_GESTURES[sourceId];
  const gesture=ranged?null:CONTACT_OVERRIDES[sourceId]||(magic?null:normalGesture);
  const motion=a&&(gesture==='sword'||gesture==='mountain-mallet'?gesture:sourceId==='archer'&&kind==='ranged'?'bolt':null);
  const material=MATERIAL_IMPACTS[sourceId];
  const wave=CONTACT_WAVES[sourceId];
  const paintedImpact=material?.style??wave??(sourceId==='dragon'?undefined:ZONE_IMPACTS[sourceId]);
  const star=kind==='magic'&&ranged?STAR_SHOTS[sourceId]:null;
  if(sourceId==='portal_walker')closePortal(target,b);
  else if(star)attackImpact(target,1.8,star.impact);
  else if(paintedImpact)attackImpact(target,material?.size??1.85,paintedImpact,material?.directional&&a?.x>b.x,motion);
  else if(sourceId==='shade')attackImpact(target,1.12,'shadow-rake');
  else attackImpact(target,gesture?1.02:1.55,null,false,motion);
  if(ANIMATED_GUARDS.has(guardedBy))guardInterception(source,target);
  if(!a||sourceId==='portal_walker')return;
  if(wave){
   if(wave==='alchemy')tossFlask(target,a,b);
   else sylvanGesture(wave,target,a,b);
   animate(source,[{filter:'brightness(1)'},{filter:'brightness(1.42)',offset:.75},{filter:'brightness(1)'}],{duration:540});
   return;
  }
  const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
  if(distance<2)return;
  if(motion){
   const origin=gesture?a:visibleLineStart(target,a,b);
   if(Math.hypot(b.x-origin.x,b.y-origin.y)>=2){
    attackMotion(motion,source,target,origin,b,animate,attackSprite,COMBAT_IMPACT_MS);
   }
   return;
  }
  if(gesture){
   meleeGesture(source,target,gesture,{dx,dy,distance,charged,furious,riposte,thrustColor,paintedImpact});
   return;
  }
  const direction=Math.atan2(dy,dx);
  if(kind==='melee'){
   const shift=length=>`${dx*length/distance}px ${dy*length/distance}px`;
   const reach=Math.min(24,distance*.3);
   animate(source,[
    {translate:'0 0'},{translate:shift(-reach*.34),offset:.36},
    {translate:shift(reach),offset:COMBAT_IMPACT_MS/640},{translate:'0 0'}
   ],{duration:640,easing:'ease-in-out'});
   const arc=attackSprite('melee',target,b.x,b.y,1.65);
   arc.style.transform=`rotate(${direction}rad) scaleX(-1) translate(-50%, -50%)`;
   animate(arc,[
    {translate:shift(-distance*.29),rotate:'-42deg',scale:.7,opacity:0},
    {rotate:'-13deg',opacity:1,offset:.36},
    {translate:'0 0',rotate:'17deg',scale:1,opacity:1,offset:.62},
    {rotate:'37deg',scale:1.12,opacity:0}
   ],{delay:240,duration:290,fill:'both',easing:'ease-out'});
   return;
  }
  const variant=kind==='ranged'?RANGED_PROJECTILES[sourceId]:star;
  launchShot(source,target,a,b,variant?.part||kind,variant?.size??(kind==='magic'?1.68:1.3),variant?.atTip);
 }
 function visibleLineStart(target,a,b){
  // Une source hors du cadre défilant arrive à l’écran par le bord de l’arène.
  const grid=target.closest('.battle-grid')?.getBoundingClientRect();
  const left=Math.max(0,grid?.left??0),right=Math.min(layer.clientWidth,grid?.right??layer.clientWidth);
  const x=Math.max(left,Math.min(right,a.x)),dx=b.x-a.x;
  const y=a.y+(b.y-a.y)*(dx?(x-a.x)/dx:0);
  return {x,y,left,right};
 }
 function launchShot(source,target,a,b,part,size,atTip=false){
  const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
  if(distance<2)return;
  const {x,y,left,right}=visibleLineStart(target,a,b);
  if(part==='piercing-arrow')accents.pierce(x,y,b,target.getBoundingClientRect().width);
  const projectile=attackSprite(part,target,x,y,size);
  projectile.style.transform=`rotate(${Math.atan2(dy,dx)}rad) translate(${atTip?-95:-50}%, -50%)`;
  if(part==='cannonball'&&a.x>=left&&a.x<=right){
   const offset=source.getBoundingClientRect().width*.23;
   const smoke=attackSprite('dust',source,x+dx*offset/distance,y+dy*offset/distance,.98);
   smoke.classList.add('is-shot-smoke');
   animate(smoke,[
    {scale:.42,opacity:0},{scale:.62,opacity:.76,offset:.21},
    {scale:1.02,translate:'0px -9px',opacity:0}
   ],{duration:270,fill:'both',easing:'ease-out'});
  }
  animate(source,[{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:225});
  animate(projectile,[
   {translate:'0 0',scale:.6,opacity:0},
   {translate:'0 0',scale:.88,opacity:1,offset:.22},
   {scale:1,opacity:1,offset:.92},
   {translate:`${b.x-x}px ${b.y-y}px`,scale:.85,opacity:0}
  ],{duration:COMBAT_IMPACT_MS,fill:'both',easing:'ease-in'});
 }
 function crownBeam(target,hit){
  const top=target.getBoundingClientRect().top;
  const readout=target.closest('.combat-screen')?.querySelector('.combat-readout')?.getBoundingClientRect().bottom??0;
  const sky=Math.max(4,Math.min(top-16,Math.max(readout+6,top-166)));
  const room=Math.max(16,top-sky);
  const size=Math.min(130,Math.max(48,layer.clientWidth*.11),room*1.2);
  const start=sky+size*.51;
  const duration=640,delay=120;
  accents.halo(hit.x,start,size);
  const crown=element('combat-celestial-crown');
  crown.style.left=hit.x+'px';crown.style.top=sky+'px';crown.style.width=size+'px';
  animate(crown,[
   {opacity:0,scale:.72},{opacity:1,scale:1,offset:.21},
   {opacity:.98,scale:1.04,offset:COMBAT_IMPACT_MS/duration},{opacity:0,scale:.91}
  ],{duration,fill:'both',easing:'ease-out'});
  const beam=element('combat-crown-beam');
  beam.style.left=hit.x+'px';beam.style.top=start+'px';beam.style.width=Math.max(0,hit.y-start)+'px';
  animate(beam,[
   {clipPath:'inset(0 100% 0 0)',opacity:0,scale:'1 .44'},
   {clipPath:'inset(0)',opacity:1,scale:'1 .92',offset:.34},
   {clipPath:'inset(0)',opacity:1,scale:'1 1.17',offset:(COMBAT_IMPACT_MS-delay)/(duration-delay)},
   {clipPath:'inset(0)',opacity:0,scale:'1 .42'}
  ],{duration:duration-delay,delay,fill:'both',easing:'linear'});
 }
 function directSpell(source,target,id){
  if(id!=='sundawn'&&id!=='skill_ranger_pierce')return false;
  const hit=center(target);
  if(!hit)return false;
  if(id==='sundawn'){
   crownBeam(target,hit);
   attackImpact(target,1.42,'crown-beam');
  }else{
   const origin=center(source);
   if(!origin)return false;
   launchShot(source,target,origin,hit,'piercing-arrow',1.55,true);
   attackImpact(target,1.12,'piercing-arrow');
  }
  return true;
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
  accents.embers(hit,direction,size);
  const slash=sprite('slash',startX,origin.y);
  // Miroir dans l’axe du projectile, avec le même point d’ancrage.
  slash.style.transform=`rotate(${direction}rad) scaleX(-1) translate(-50%, -50%)`;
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
 function support(target,kind,painted){
  if(painted&&target){
   const {width,height}=target.getBoundingClientRect();
   const art=point(`combat-fx-aura ${kind} ${painted}`,target);
   art.style.width=Math.max(80,Math.min(164,Math.max(width,height)*1.28))+'px';
   return;
  }
  point('combat-fx-aura '+kind,target,kind==='shield'?'⬡':kind==='heal'?'✚':'✧');
  if(kind==='heal')for(let i=0;i<4;i++){
   const p=point('combat-fx-mote',target,'✧');
   animate(p,[{translate:`${(i-1.5)*13}px 16px`,opacity:0},{opacity:1,offset:.3},{translate:`${(i-1.5)*19}px -45px`,opacity:0}],{duration:700,delay:220+i*35,fill:'both'});
  }
 }
 function drawArrival(target,index){
  const light=point('combat-draw-arrival',target);
  if(!light)return;
  const {width,height,top}=target.getBoundingClientRect();
  light.style.width=(width*1.35)+'px';
  light.style.top=(top+height*.79)+'px';
  const delay=index*115;
  animate(light,[
   {opacity:0,scale:.64,translate:'0 14px'},
   {opacity:1,scale:.96,translate:'0 5px',offset:.27},
   {opacity:.85,scale:1.04,translate:'0 0',offset:.52},
   {opacity:0,scale:1.13,translate:'0 -14px'}
  ],{delay,duration:620,fill:'both',easing:'ease-out'});
  animate(target,[
   {opacity:0,translate:'0 18px',scale:.96},
   {opacity:1,translate:'0 -3px',scale:1,offset:.67},
   {opacity:1,translate:'0 0',scale:1}
  ],{delay,duration:440,fill:'both',easing:'ease-out'});
 }
 function hourglass(target,slow){
  const mark=point('combat-hourglass'+(slow?' time-bind':''),target);
  if(!mark)return;
  const top=parseFloat(mark.style.top)-
   (target.matches('[data-index]')?target.getBoundingClientRect().height*.34:0);
  mark.style.top=Math.max(54,Math.min(top,layer.clientHeight-54))+'px';
  animate(mark,slow?[
   {opacity:0,scale:1.2,rotate:'0deg',translate:'0 -8px'},
   {opacity:1,scale:1,rotate:'0deg',translate:'0 0',offset:.17,easing:'ease-in-out'},
   {opacity:1,scale:.98,rotate:'-180deg',translate:'0 2px',offset:.8},
   {opacity:0,scale:.7,rotate:'-180deg',translate:'0 7px'}
  ]:[
   {opacity:0,scale:.52,rotate:'0deg',translate:'0 15px'},
   {opacity:1,scale:1.13,rotate:'38deg',translate:'0 0',offset:.18,easing:'ease-out'},
   {opacity:1,scale:1,rotate:'180deg',translate:'0 -7px',offset:.54},
   {opacity:.92,scale:1,rotate:'180deg',translate:'0 -12px',offset:.75},
   {opacity:0,scale:.83,rotate:'180deg',translate:'0 -28px'}
  ],{duration:slow?790:650,fill:'both'});
 }
 function particles(target,profile){
  for(let i=0;i<4;i++){
   const p=point('combat-fx-particle',target,profile.glyph),a=i*Math.PI/2;
   animate(p,[{translate:'0px 0px',opacity:0},{opacity:1,offset:.2},{translate:`${Math.cos(a)*36}px ${Math.sin(a)*30}px`,opacity:0}],{duration:460,delay:420,fill:'both'});
  }
 }
 return {center,point,connect,tempestArc,animate,impact,support,particles,firebolt,directSpell,cardAttack,attackImpact,materialImpact,disperseStatus,immobilization,poisonThorn,poisonVapor,trapEffect,paintedStorm,abilityMark,portalRift,teleport,flightLeap,hourglass,drawArrival};
}
