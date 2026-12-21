// Lecture pure des événements publics : aucune règle de combat recalculée.
import {CARDS} from '../data.js';
import {retaliatoryOmenName} from '../cards/ability-text.js';
const unitName=u=>CARDS[u?.id]?.name||'Unité';
const crown=side=>side==='p'?'Votre couronne':'Couronne adverse';
const at=(frame,lane,col)=>frame.board[lane]?.[col];
const units=frame=>frame.board.flat().filter(Boolean);
export function unitEffectChanges(prev,u,round){
 const effects=[];
 if(u.atk!==prev.atk)effects.push(`${u.atk>prev.atk?'+':''}${u.atk-prev.atk} ATQ`);
 if(u.stun!==prev.stun)effects.push(u.stun>0?`Immobilisation ${u.stun}`:'Immobilisation terminée');
 if(u.poisonTurns!==prev.poisonTurns)effects.push(u.poisonTurns>0?`Poison ${u.poisonTurns}`:'Poison terminé');
 if(u.silenceUntil!==prev.silenceUntil)effects.push(Number.isFinite(u.silenceUntil)?'Silence':'Silence terminé');
 if(u.rallyUntil!==prev.rallyUntil)effects.push(prev.rallyUntil>=round?'Ralliement prolongé':'Ralliement +1 ATQ');
 return effects;
}


// Un arc conserve la position de départ fournie par le moteur, même après un décès.
function splashInfo(event){
 const source=event.splashSource;
 if(!source||!(event.damage||event.absorbed))return null;
 return typeof source==='string'?{sourceId:source}:source;
}
export function frameChanges(before,after,round) {
 const old=new Map(units(before).map(u=>[u.uid,u])),changes=[];
 for(let lane=0;lane<after.board.length;lane++)for(let col=1;col<after.board[lane].length-1;col++){
  const u=at(after,lane,col),prev=old.get(u?.uid);if(!u||!prev)continue;
  const hp=u.hp-prev.hp,barrier=(u.barrier||0)-(prev.barrier||0);
  const effects=unitEffectChanges(prev,u,round);
  const attackRaised=u.atk>prev.atk||(u.rallyUntil>=round&&!(prev.rallyUntil>=round));
  const immobilized=u.stun>(prev.stun||0);
  const silenced=Number.isFinite(u.silenceUntil)&&u.silenceUntil!==prev.silenceUntil;
  if(hp||barrier||effects.length)changes.push({lane,col,side:u.side,name:unitName(u),hp,shield:barrier,
   ...(effects.length?{effects}:{}),...(attackRaised?{attackRaised:true}:{}),...(immobilized?{immobilized:true}:{}),...(silenced?{silenced:true}:{})});
 }
 for(const side of ['p','e']){
  const hp=after.heroes[side].hp-before.heroes[side].hp,shield=after.heroes[side].shield-before.heroes[side].shield;
  if(hp||shield)changes.push({hero:true,side,name:crown(side),hp,shield});
 }
 return changes;
}
function changeText(c) {
 return c.name+' : '+[c.hp?`${c.hp>0?'+':'−'}${Math.abs(c.hp)} PV`:'',c.shield?`${c.shield>0?'+':'−'}${Math.abs(c.shield)} protection`:'',...(c.effects||[])].filter(Boolean).join(', ');
}
function describe(e,before,after,changes) {
 const source=unitName(at(before,e.fromLane??e.lane,e.from)),target=at(before,e.lane,e.to??e.col);
 const targetName=target?unitName(target):(e.to===0?crown('p'):crown('e'));
 const line=Number.isInteger(e.lane)?` · ligne ${e.lane+1}`:'';
 if(e.type==='state'&&e.portalEchoOrigin)return `Écho de portail sur la ligne ${e.portalEchoOrigin.lane+1}`;
 if(e.type==='state'&&e.harassTargets){
  const names=e.harassTargets.map(col=>unitName(at(after,e.lane,col)));
  return `Harcèlement sur ${names.join(' et ')}${line}`;
 }
 const omen=e.stillOmen?'Étoile immobile':e.retaliatoryOmen?retaliatoryOmenName(at(after,e.lane,e.col)?.retaliatoryOmen):null;
 if(e.type==='state'&&omen)return `${omen} sur ${targetName}${line}`;
 if(e.poisonSpread==='poison-death')return `Contagion sur ${targetName}${line}`;
 if(e.flightCrossing&&e.sourceId==='griffin')return `${source} survole un allié${line}`;
 const titles={spawn:`${e.side==='e'?'L’IA invoque':'Vous invoquez'} ${unitName(at(after,e.lane,e.col))}`,
  move:e.knockback?`Recul de ${source} vers la case ${e.to}`:`${source} avance de ${e.from} à ${e.to}`,attack:`${e.riposte?'Riposte':e.furious?'Fureur':e.charged?'Charge':e.magic?'Attaque magique':e.ranged?'Tir à distance':'Attaque'} : ${source} → ${targetName}`,
  spell:`${e.side==='e'?'Sort adverse':'Votre sort'}${e.name?' : '+e.name:''}`,power:'Pouvoir du souverain',
  damage:changes.length?'Dégâts subis':'Coup absorbé', 'hero-damage':changes.length?'Couronne touchée':'Coup absorbé par la couronne',
  death:`${unitName(at(before,e.lane,e.col))} est vaincu`,heal:'Soin',poison:'Poison',
  teleport:`${source} change de ligne`,silence:'Capacité réduite au silence',
  'trap-place':'Piège posé','trap-trigger':'Piège déclenché','trap-expire':'Piège expiré',state:'Soutiens et effets de fin d’action'};
 const protection=e.armor>0?` · armure : ${e.armor}`:'';
 const title=e.type==='damage'&&e.trapKind?titles['trap-trigger']:titles[e.type];
 return (title||'Effet de combat')+line+(changes.length?' — '+changes.map(changeText).join(' · '):'')+protection;
}
const damageType=type=>type==='damage'||type==='hero-damage';
export function buildCombatSteps(events,before,after) {
 const steps=[];let current=before;
 for(let i=0;i<events.length;i++){
  let event=events[i];if(!event.frame)continue;
  let frame=event.frame,armor=event.armor||0;
  const next=events[i+1];
  if(event.type==='damage'&&next?.type==='trap-trigger'&&next.trapKind&&next.frame&&
   event.lane===next.lane&&event.col===next.col){
   // Le déclenchement et ses dégâts immédiats partagent une image. Les réactions distinctes gardent leur étape.
   event={...event,side:next.side,trapKind:next.trapKind};frame=next.frame;i++;
  }
  if(event.type==='spell-resolved')continue;
  if(event.type==='spell'){
   const end=events.findIndex((e,n)=>n>i&&e.type==='spell-resolved');
   // Le glyphe du Sceau se joue pendant le sort lui-même ; les Silences des unités restent distincts.
   const separates=e=>['teleport','trap-place','trap-trigger','death'].includes(e.type)||
    (e.type==='silence'&&event.cardId!=='seal_silence');
   const results=end>=0?events.slice(i+1,end):[];
   if(end>=0&&!results.some(separates)){
    for(const result of results)armor+=result.armor||0;
    armor+=events[end].armor||0;
    if(events[end].tempo)event={...event,tempo:events[end].tempo};
    if(events[end].drawnHand)event={...event,drawnHand:events[end].drawnHand};
    if(event.variant==='spell_storm'||event.variant==='spell_arc_chain'){
     const spellHits=results.filter(result=>result.type==='damage'&&result.side!==event.side&&result.lane===event.lane)
      .map(({lane,col})=>({lane,col}));
     event={...event,spellHits};
    }
    frame=events[end].frame;i=end;
   }
  }

  // Une frappe et ses dégâts constituent une seule action lisible, y compris l'Impact de zone.
  const splashHits=[];
  if(['attack','spell','power'].includes(event.type))while(damageType(events[i+1]?.type)){
   const damage=events[++i];frame=damage.frame;armor+=damage.armor||0;
   const splash=splashInfo(damage);
   if(splash)splashHits.push({lane:damage.lane,col:damage.col,...splash});
  }
  const changes=frameChanges(current,frame,event.round),e={...event,armor};
  if(splashHits.length)e.splashHits=splashHits;
  if(event.appliedStatus)e.appliedStatus=event.appliedStatus;
  if(event.poisonSpread)e.poisonSpread=event.poisonSpread;
  if(event.flightCrossing)e.flightCrossing=true;
  if(event.furious)e.furious=true;
  const splash=splashInfo(event);
  if(splash)e.splashSource=splash.sourceId;
  if(splash?.arcFrom)e.arcFrom=splash.arcFrom;
  if(event.lifestealGain)e.lifestealGain=event.lifestealGain;
  if(event.supportSource)e.supportSource=event.supportSource;
  if(event.type==='heal'&&e.supportSource==='archdruid'){
   const prev=at(current,event.lane,event.col),next=at(frame,event.lane,event.col);
   if(prev&&next){
    const cleared=[];
    if(prev.poisonTurns>0&&!next.poisonTurns)cleared.push('poison');
    if(prev.movementRoot&&!next.movementRoot)cleared.push('roots');
    if(cleared.length)e.cleared=cleared;
   }
  }
  const source=at(current,e.fromLane??e.lane,e.from);
  e.sourceId=event.teleportSource||e.cardId||source?.id;
  if(e.type==='move'&&e.sourceId==='spectre'&&!e.knockback&&Math.abs(e.to-e.from)===2
    &&at(current,e.lane,(e.from+e.to)/2)?.side===e.side)e.spectralCrossing=true;
  e.faction=CARDS[e.sourceId||(event.type==='state'?e.supportSource:undefined)]?.faction;
  if(e.type==='power'){
   const c=changes.find(c=>c.hp<0)||changes[0];
   if(c){e.side='p';e.lane=c.lane??0;e.to=c.hero?(c.side==='p'?0:frame.board[0].length-1):c.col;}
   else if(['gardien','clerc'].includes(e.variant)){e.side='p';e.to=0;}
  }
  steps.push({...e,frame,changes,label:describe(e,current,frame,changes)});current=frame;
 }
 if(JSON.stringify(current)!==JSON.stringify(after)){
  const changes=frameChanges(current,after),e={type:'state'};
  steps.push({...e,frame:after,changes,label:describe(e,current,after,changes)});
 }
 return steps;
}
