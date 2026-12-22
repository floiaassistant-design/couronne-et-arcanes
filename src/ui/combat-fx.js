import {startCombatClock} from './combat-pace.js';
import {readCombatSpeed,saveCombatSpeed} from './storage.js';
import {ARC_CHAIN_JUMP_MS,COMBAT_IMPACT_MS,ZONE_IMPACTS,combatEffectProfile,createCombatEffects} from './combat-effects.js';
import {fitPaintedArena} from './painted-arena.js';
const PAINTED_PROTECTION_SPELLS=new Map([
 ['sanctuary','ward-crown'],['skill_guard_wall','ward-wall'],['skill_cleric_bless','ward-wings']
]);
const PAINTED_HEALING_SPELLS=new Map([
 ['healing','painted-heal heal-souffle'],
 ['skill_cleric_light','painted-heal heal-concorde'],
 ['bloodpact','painted-heal heal-pacte']
]);
const UNIT_HEAL_ART=new Map([
 ['seraph','painted-heal'],['dryad','painted-heal'],['archdruid','painted-heal'],
 ['cleric','painted-heal heal-dawn'],['sunpriest','painted-heal heal-solar']
]);

const UNIT_RALLY_ART=new Map([
 ['engineer','painted-rally rally-forge'],
 ['mechanist','painted-rally rally-forge'],
 ['banner','painted-rally rally-banner']
]);
const PAINTED_RALLY_SPELLS=new Map([
 ['warcry','painted-rally rally-ancients'],
 ['skill_guard_rally','painted-rally rally-royal']
]);

const IMMOBILIZATION_SPELLS=new Map([
 ['entangle','ivy'],
 ['vines','roots'],
 ['skill_arc_freeze','frost']
]);

// Lecteur DOM des événements publics. Le résultat est déjà calculé et sauvegardé.
export function createCombatFx(getState){
 let clock=null,token=0,playing=false,speed=readCombatSpeed(),finish=null,layer=null;
 const animations=[];
 const root=()=>document.querySelector('.combat-screen');
 function clean(){
  layer?.remove();layer=null;animations.splice(0).forEach(a=>a.cancel());
  root()?.classList.remove('combat-unit-attack');
  document.querySelectorAll('.fx-source,.fx-target').forEach(n=>n.classList.remove('fx-source','fx-target'));
 }
 function lock(value){
  root()?.classList.toggle('combat-playing',value);
  document.querySelectorAll('[data-action="select-card"],[data-action="end-turn"],[data-action="hero-power"]').forEach(n=>{
   if(value){if(!n.hasAttribute('data-fx-disabled'))n.dataset.fxDisabled=String(n.disabled);n.disabled=true;}
   else if(n.hasAttribute('data-fx-disabled')){n.disabled=n.dataset.fxDisabled==='true';delete n.dataset.fxDisabled;}
  });
  syncFxControls();
 }
 function syncFxControls(){
  if(typeof document==='undefined')return;
  const pace=document.querySelector('[data-action="fx-speed"]'),skip=document.querySelector('[data-action="fx-skip"]');
  if(pace){
   pace.textContent='×'+speed;
   pace.title='Passer à ×'+nextSpeed();
   pace.setAttribute('aria-label','Vitesse de lecture ×'+speed+'. '+pace.title);
  }
  if(skip)skip.hidden=!playing;
 }
 function stopBattleFx(){
  token++;clock?.stop();clock=null;finish=null;playing=false;
  if(typeof document!=='undefined'){clean();lock(false);}
 }
 function skipBattleFx(){finish?.();}
 function nextSpeed(){return speed===3?1:speed+1;}
 function changeFxSpeed(){
  speed=nextSpeed();
  clock?.change(speed);
  saveCombatSpeed(speed);
  syncFxControls();
 }
 function cell(lane,col){return document.querySelector(`.battle-cell[data-lane="${lane}"][data-col="${col}"]`);}
 function anchor(lane,col,side){
  const tile=cell(lane,col);
  if(tile)return tile.querySelector('.board-card')||tile;
  const row=document.querySelector(`.battle-cell[data-lane="${lane}"]`)?.closest('.lane-row');
  return row?.querySelector('.lane-gate'+(col===0?':not(.enemy)':'.enemy'))
   ||document.querySelector('.fighter'+(side==='p'?':not(.enemy)':'.enemy'));
 }
 function crownSupportAnchor(side){
  const actor=root()?.querySelector(`.arena-hero-slot[data-side="${side}"]`);
  const box=actor?.getBoundingClientRect();
  return box&&box.left>=0&&box.right<=layer.clientWidth?actor:anchor(null,null,side);
 }
 const playerHand=()=>root()?.querySelector('.combat-hand-dock .hand');
 const handCard=index=>playerHand()?.querySelector(`[data-index="${index}"]`);
 function tempoAnchor({side,index}){
  if(side==='e')return root()?.querySelector('.enemy-hand-count');
  return handCard(index)||playerHand();
 }
 function revealAction(e){
  if(e.tempo){
   tempoAnchor(e.tempo)?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
   return;
  }
  if(e.drawnHand){
   handCard(e.drawnHand.firstIndex+e.drawnHand.count-1)?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
   return;
  }
  const firstHit=e.spellHits?.[0],lastHit=e.spellHits?.at(-1)||e.splashHits?.at(-1);
  const grid=document.querySelector('.battle-grid'),n=anchor(firstHit?.lane??e.lane,firstHit?.col??e.to??e.col,e.side);
  const source=e.sourceId==='sundawn'?null:anchor(lastHit?.lane??e.fromLane??e.lane,lastHit?.col??e.from,e.side);
  if(!grid||!n||!grid.contains(n))return;
  const r=grid.getBoundingClientRect(),b=n.getBoundingClientRect(),a=source?.getBoundingClientRect();
  const left=a?Math.min(a.left,b.left):b.left,right=a?Math.max(a.right,b.right):b.right;
  const center=right-left<r.width-40?(left+right)/2:(b.left+b.right)/2;
  if(left<r.left+12||right>r.right-12)grid.scrollLeft+=center-(r.left+r.right)/2;
 }
 function animateStep(step){
  clean();layer=document.createElement('div');layer.className='combat-fx-layer';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);
  const e=step,side=e.side==='e'?'e':'p',profile=combatEffectProfile(e);layer.dataset.side=side;layer.dataset.faction=profile.faction;
  const {center,point,connect,tempestArc,animate,impact,support,particles,firebolt,directSpell,cardAttack,attackImpact,materialImpact,disperseStatus,immobilization,poisonThorn,poisonVapor,trapEffect,paintedStorm,abilityMark,portalRift,teleport,flightLeap,hourglass,drawArrival}=createCombatEffects(layer,speed,animations);
  layer.style.setProperty('--impact-delay',COMBAT_IMPACT_MS/speed+'ms');layer.style.setProperty('--impact-duration',500/speed+'ms');layer.style.setProperty('--number-duration',580/speed+'ms');
  if(e.tempo){
   hourglass(tempoAnchor(e.tempo),e.tempo.slow);
   return;
  }
  if(e.drawnHand){
   const {firstIndex,count}=e.drawnHand;
   for(let i=0;i<count;i++)drawArrival(handCard(firstIndex+i),i);
   return;
  }
  const source=e.sourceId==='sundawn'?null:anchor(e.fromLane??e.lane,e.from??e.col,side);
  const target=e.type==='hero-damage'?anchor(null,null,side):anchor(e.lane,e.to??e.col,side);
  const attack=e.type==='attack',pushed=e.type==='move'&&e.knockback;
  const omen=e.type==='state'&&(e.stillOmen||e.retaliatoryOmen);
  const arrivalWard=e.type==='spawn'&&step.changes.some(c=>c.hero&&c.side===side&&c.shield>0);
  const ward=e.type==='spell'?PAINTED_PROTECTION_SPELLS.get(e.sourceId):undefined;
  const protection=ward?'painted-protection '+ward:
   arrivalWard||e.type==='state'&&e.supportSource==='stag'?'painted-protection':undefined;
  const wingedFlight=e.type==='move'&&(e.sourceId==='griffin'||e.sourceId==='seraph')&&e.flightCrossing;
  const unitHealing=e.type==='heal'&&(e.regeneration?'painted-heal heal-regeneration':UNIT_HEAL_ART.get(e.supportSource));
  const healing=unitHealing||PAINTED_HEALING_SPELLS.get(e.type==='spell'?e.sourceId:undefined);
  const healProtection=unitHealing&&e.supportSource==='sunpriest';
  const unitRally=e.type==='state'&&UNIT_RALLY_ART.get(e.supportSource);
  const rally=unitRally||PAINTED_RALLY_SPELLS.get(e.type==='spell'?e.sourceId:undefined);
  const storm=e.spellHits;
  const firstChainHit=e.sourceId==='skill_arc_chain'&&storm?.length>1?storm[0]:null;
  const binding=e.type==='spell'?IMMOBILIZATION_SPELLS.get(e.sourceId):undefined;
  const paintedSupport=!!protection||!!healing;
  const muting=e.type==='silence'||(e.type==='spell'&&e.sourceId==='seal_silence');
  const trap=e.trapKind;
  const portalAttack=attack&&e.sourceId==='portal_walker';
  const contagion=e.poisonSpread==='poison-death';
  const paintedStep=paintedSupport||rally||binding||storm||muting||trap||portalAttack||contagion||wingedFlight||e.spectralCrossing||e.sourceId==='rune_trap'||e.sourceId==='transposition';
  const illustrated=e.type==='spell'&&(e.sourceId==='firebolt'?firebolt(source,target):directSpell(source,target,e.sourceId));
  const splashTargets=new Set();
  for(const hit of e.splashHits||[]){
   const style=ZONE_IMPACTS[hit.sourceId],victim=anchor(hit.lane,hit.col,side);
   if(style&&victim&&!splashTargets.has(victim)){
    splashTargets.add(victim);
    if(hit.arcFrom)tempestArc(anchor(hit.arcFrom.lane,hit.arcFrom.col,side),victim);
    attackImpact(victim,1.48,style);
   }
  }
  const separateSplash=ZONE_IMPACTS[e.splashSource];
  if(e.arcFrom)tempestArc(anchor(e.arcFrom.lane,e.arcFrom.col,side),target);
  if(separateSplash)attackImpact(target,1.48,separateSplash);
  if(storm?.length)paintedStorm(storm.map(({lane,col})=>anchor(lane,col,side)).filter(Boolean),e.sourceId,source);
  if(binding==='frost')materialImpact(target,'frosthit');
  if(e.type==='teleport'){
   teleport(source,target,e.sourceId);
  }else if(wingedFlight||e.spectralCrossing){
   flightLeap(source,target,e.spectralCrossing);
  }else if(['attack','spell','power','move'].includes(e.type)){
   if(!paintedStep){source?.classList.add('fx-source');target?.classList.add('fx-target');}
   if(attack||pushed)root()?.classList.add('combat-unit-attack');
   if(attack){
    if(e.portalEchoOrigin)portalRift(cell(e.portalEchoOrigin.lane,e.portalEchoOrigin.col),'echo');
    cardAttack(source,target,profile.kind,e);
    if(e.lifestealGain>0)connect(target,crownSupportAnchor(side),'lifesteal');
    if(e.sourceId==='ranger'&&e.appliedStatus==='roots')immobilization(target,'shot-roots');
    if(e.appliedStatus==='poison'){
     if(e.sourceId==='thorn')poisonThorn(target);
     if(e.sourceId==='plague'||e.sourceId==='alchemist')poisonVapor(target,COMBAT_IMPACT_MS,e.sourceId==='alchemist');
    }
   }
   else if(pushed)materialImpact(source,'dust',true);
   else if(e.type!=='spell')connect(source,target,profile.kind);
   if(e.type==='move'&&source?.classList.contains('board-card')){
    const a=center(source),b=center(target);
    if(a&&b)animate(source,[{translate:'0px 0px'},{translate:`${b.x-a.x}px ${b.y-a.y}px`}],{duration:420,fill:'forwards',easing:'ease-in-out'});
   }
  }else if(trap){
   trapEffect(cell(e.lane,e.col),trap,e.type!=='trap-place');
  }else if(e.type==='state'&&e.portalEchoOrigin){
   portalRift(cell(e.portalEchoOrigin.lane,e.portalEchoOrigin.col),'echo');
  }else if(e.type==='state'&&e.harassTargets){
   for(const col of e.harassTargets)abilityMark(anchor(e.lane,col,side),'harass');
  }else if(omen){
   abilityMark(target,'omen');
  }else if(contagion){
   poisonVapor(target,0);
  }else if(!muting&&!unitRally&&!unitHealing){
   target?.classList.add('fx-target');
   if(e.type==='death'){
    point('combat-fx-impact defeated',target,'✕');
    if(target)animate(target,[{opacity:1,filter:'grayscale(0)'},{opacity:0,filter:'grayscale(1)'}],{duration:420,fill:'forwards'});
   }else if(!step.changes.length)point('combat-fx-tag',target,({spawn:'DÉPLOIEMENT',silence:'SILENCE',poison:'POISON','trap-trigger':'PIÈGE','trap-place':'PIÈGE ARMÉ','trap-expire':'EXPIRÉ',damage:'ABSORBÉ','hero-damage':'ABSORBÉ'})[e.type]||'✦');
  }
  for(const status of e.cleared||[])disperseStatus(target,status);
  if(e.type==='spell'&&!step.changes.length){if(!illustrated&&!paintedStep)support(target,'status');point('combat-fx-tag',target,e.name);}
  for(const c of step.changes){
   const n=c.hero?(illustrated?target:anchor(null,null,c.side)):anchor(c.lane,c.col,c.side);
   const supportTarget=c.hero&&paintedSupport?crownSupportAnchor(c.side):n;
   const earlyHit=firstChainHit&&firstChainHit.lane===c.lane&&firstChainHit.col===c.col;
   const delay=earlyHit?COMBAT_IMPACT_MS-ARC_CHAIN_JUMP_MS:COMBAT_IMPACT_MS;
   if(!paintedStep)n?.classList.add('fx-target');
   if(c.hp<0){
    if(attack){
     if(n!==target&&!splashTargets.has(n)&&(!c.hero||!target?.classList.contains('lane-gate')))attackImpact(n);
    }else if(!illustrated&&!binding&&!trap&&!storm&&!separateSplash){
     if(e.type==='spell')connect(source,n,profile.kind);
     impact(n,c.shield<0?'shield':profile.kind,profile.glyph);
     if(e.type==='spell'||profile.kind==='magic')particles(n,profile);
    }
   }else if(c.hp>0)support(supportTarget,'heal',healing);
   if(c.shield>0)support(supportTarget,'shield',healProtection?'painted-protection after-heal':protection);
   if(c.shield<0&&(attack||trap||c.hp>=0))impact(n,'shield','⬡',delay);
   if(c.effects?.length){
    if(rally){
     if(c.attackRaised)support(n,'reinforce',rally);
    }else if(binding){
     if(c.immobilized)immobilization(n,binding);
    }else if(muting){
     if(c.silenced)abilityMark(n,'mute');
    }else if(!trap&&!unitHealing&&!contagion){
     if(e.type==='spell')connect(source,n,'magic');
     support(n,'status');
    }
    if(!unitRally&&!unitHealing&&!contagion&&(!muting||!c.silenced)){
     const label=c.effects.join(' · ');
     point('combat-fx-tag',n,rally?label.replace(/^Ralliement /,''):label);
    }
   }
   const value=[c.hp?(c.hp>0?'+':'−')+Math.abs(c.hp)+' PV':'',c.shield?(c.shield>0?'+':'−')+Math.abs(c.shield)+' ⬡':''].filter(Boolean).join(' · ');
   if(value){
    const number=point('combat-fx-number '+(c.hp>0||c.shield>0?'healing':'damage')+(attack?' card-attack-number':''),n,value);
    if(earlyHit)number?.style.setProperty('--impact-delay',`${delay/speed}ms`);
   }
  }
 }
 function readout(phase,label){
  const p=document.querySelector('.combat-phase'),a=document.querySelector('.combat-action');
  if(p)p.textContent=phase;if(a)a.textContent=label;
 }
 function playBattleFx(steps,onDone,{before,onFrame,phase='Résolution'}={}){
  stopBattleFx();
  if(typeof document==='undefined'||typeof window==='undefined'){onDone?.();return;}
  const state=getState(),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(!state.animationsEnabled||state.screen!=='battle'||reduced||!steps.length){onDone?.();return;}
  const key=token;let cursor=0;
  playing=true;
  finish=()=>{
   if(key!==token)return;
   const done=onDone;stopBattleFx();done?.();
  };
  if(before)onFrame?.(before);lock(true);
  function next(){
   if(key!==token)return;
   if(cursor>=steps.length){finish?.();return;}
   const step=steps[cursor++];
   // Invoquer avant le halo ; conserver les autres cartes jusqu'à leur impact.
   if(step.type==='spawn'){onFrame?.(step.frame);lock(true);}
   try{
    readout(`${phase} · ${cursor}/${steps.length}`,step.label);
    // Le texte peut agrandir le bandeau en paysage et déplacer les cartes.
    fitPaintedArena();
    revealAction(step);
    animateStep(step);
    const effects=new Set([...animations,...(layer.getAnimations?.({subtree:true})??[])]);
    clock=startCombatClock(step,speed,effects,()=>{
     if(key!==token)return;
     clock=null;clean();onFrame?.(step.frame);lock(true);next();
    });
   }
   catch{finish?.();return;} // Un effet indisponible ne doit jamais bloquer le résultat réel.
  }
  next();
 }
 return {stopBattleFx,playBattleFx,skipBattleFx,changeFxSpeed,syncFxControls,isBattleFxPlaying:()=>playing};
}
