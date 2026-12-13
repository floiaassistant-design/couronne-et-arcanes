// Préparation des protections et récompenses de frappe, moteur commun.
import {versionUnitAbilities} from '../cards/definitions.js';
import {grantAbilityBarrier,grantCrownShield,absorbBarrier} from './unit-barriers.js';
import {alliedTargets,injuryOrder} from './unit-targets.js';
import {lastCell} from './board.js';
import {placeSpotMark,grantNormalStrikeBonus} from './unit-strike-modifiers.js';
import {poisonBelongsTo,clearUnitPoison} from './unit-poison.js';
import {applyHealingPenalty,healUnit} from './unit-healing.js';

// Recul vers sa couronne, case par case, avec les effets d’entrée partagés.
function retreatAlongLine(b,unit,parameters,readyKey,eventKey,hooks,source=unit){
 const lane=b.board.findIndex(row=>row.includes(unit)),row=b.board[lane];
 if(!row)return false;
 const direction=unit.side==='p'?-1:1;
 let from=row.indexOf(unit),moved=false;
 for(let step=0;step<parameters.cells&&unit.hp>0;step++){
  const to=from+direction;
  if(to<1||to>lastCell(b)||row[to])break;
  source[readyKey]=b.round+parameters.period;
  row[to]=unit;row[from]=null;
  hooks.emit(b,{type:'move',side:unit.side,lane,from,to,[eventKey]:true});
  hooks.enter(b,unit,lane,to);
  from=to;moved=true;
 }
 return moved;
}

// Repli personnel après une frappe normale touchant une unité encore vivante.
export function resolveSpectralRetreat(b,u,target,{performed,suppressed},hooks){
 const abilities=versionUnitAbilities(u),p=abilities?.spectralRetreat;
 if(!p||!performed||suppressed||u.hp<=0||!target||target.hp<=0||target.side===u.side||u.spectralRetreatReadyRound>b.round)return false;
 if(!retreatAlongLine(b,u,p,'spectralRetreatReadyRound','spectralRetreat',hooks))return false;
 grantNormalStrikeBonus(b,u,abilities.retreatStrike);
 return true;
}

// Le Prisme récompense une interception de couronne survécue, pas tout coup reçu.
export function resolveGuardPrism(b,u,attacker,intercepted,performed,suppressed,emit){
 const p=versionUnitAbilities(u)?.guardPrism;
 if(!p||!intercepted||!performed||suppressed||u.hp<=0||!attacker||attacker.hp<=0||attacker.side===u.side||u.guardPrismReadyRound>b.round)return false;
 u.guardPrismReadyRound=b.round+p.period;
 attacker.prismPenalty={amount:p.amount,minimum:p.minimum,expiresRound:b.round+p.expiresAfter};
 const lane=b.board.findIndex(row=>row.includes(attacker));
 if(lane>=0)emit(b,{type:'state',side:attacker.side,lane,col:b.board[lane].indexOf(attacker)});
 return true;
}

// Recul de la seule victime secondaire blessée par l'Impact, sans nouvelle frappe.
export function resolveSplashDisplacement(b,u,target,damaged,suppressed,hooks){
 const p=versionUnitAbilities(u)?.splashKnockback;
 if(!p||!damaged||suppressed||u.hp<=0||target.hp<=0||target.side===u.side||u.splashKnockbackReadyRound>b.round)return false;
 return retreatAlongLine(b,target,p,'splashKnockbackReadyRound','splashKnockback',hooks,u);
}

export function resolveImpactEffect(b,source,target,lane,col,damaged,suppressed,hooks){
 if(!damaged||suppressed||source.hp<=0||target.hp<=0||source.impactExtraReadyRound>b.round)return;
 const abilities=versionUnitAbilities(source);
 const penalty=abilities?.splashHealingPenalty;
 if(penalty){
  source.impactExtraReadyRound=b.round+penalty.period;
  applyHealingPenalty(target,b.round,penalty);
  hooks.emit(b,{type:'state',side:target.side,lane,col});
 }
 const arc=abilities?.splashArc;
 if(!arc)return;
 for(const adjacent of [lane-1,lane+1]){
  const other=b.board[adjacent]?.[col];
  if(!other||other.hp<=0||other.side!==target.side||other.uid===target.uid)continue;
  source.impactExtraReadyRound=b.round+arc.period;
  hooks.hit(b,other,arc.amount,source.side,false,false,null,{sourceId:source.id,arcFrom:{lane,col}});
  break;
 }
}

export function resolveChargeAdvance(b,unit,victim,lane,from,to,{charged,killed,suppressed},hooks){
 const ability=versionUnitAbilities(unit)?.chargeAdvance,row=b.board[lane];
 if(!ability||!charged||!killed||suppressed||unit.hp<=0||unit.chargeAdvanceReadyRound>b.round||
    to!==from+(unit.side==='p'?1:-1)*ability.cells||to<1||to>lastCell(b)||row[from]!==unit||row[to]!==victim)return;
 hooks.clearDead(b,lane,to);
 if(row[to])return;
 unit.chargeAdvanceReadyRound=b.round+ability.period;
 row[from]=null;row[to]=unit;
 hooks.emit(b,{type:'move',side:unit.side,lane,from,to,chargeAdvance:true});
 hooks.enter(b,unit,lane,to);
 grantNormalStrikeBonus(b,unit,ability.strike);
}

// Quota propre au gardien, distinct du nombre illimité d'interceptions.
export function resolveGuardWard(b,u,intercepted,performed,suppressed,emit){
 const p=versionUnitAbilities(u)?.guardWard;
 if(!p||!intercepted||!performed||suppressed||u.hp<=0||u.lastGuardWardRound===b.round)return 0;
 u.lastGuardWardRound=b.round;
 const gained=grantCrownShield(b.heroes[u.side],p);
 if(gained){
  const lane=b.board.findIndex(row=>row.includes(u));
  if(lane>=0)emit(b,{type:'state',side:u.side,lane,col:b.board[lane].indexOf(u),guardWard:gained});
 }
 return gained;
}

// Détonation secondaire après la frappe : jamais une nouvelle attaque.
export function resolveAlchemyStrike(b,u,target,poisonedAtStart,suppressed,hit){
 const p=versionUnitAbilities(u)?.catalysis;
 if(!p||suppressed||u.hp<=0||!poisonedAtStart||!poisonBelongsTo(target,u)||u.catalysisReadyRound>b.round)return false;
 clearUnitPoison(target);u.catalysisReadyRound=b.round+p.period;
 hit(b,target,p.amount,u.side);
 return true;
}

// Après les réactions de contact : aucun recul à distance ni attaque ajoutée.
export function resolveStrikeDisplacement(b,u,target,{damaged,suppressed},hooks){
 const p=versionUnitAbilities(u)?.knockback;
 if(!p||suppressed||!damaged||u.hp<=0||target?.hp<=0||target?.side===u.side||u.ranged||u.knockbackReadyRound>b.round)return false;
 const lane=b.board.findIndex(row=>row.includes(u)),row=b.board[lane];
 if(!row||!row.includes(target))return false;
 const from=row.indexOf(u),col=row.indexOf(target),dir=target.side==='p'?-1:1;
 if(col-from!==dir)return false;
 const destination=col+dir*p.cells;
 if(destination<1||destination>lastCell(b)||row[destination]){
  if(!p.blockedDamage)return false;
  u.knockbackReadyRound=b.round+p.period;
  hooks.hit(b,target,p.blockedDamage,u.side);
  return true;
 }
 u.knockbackReadyRound=b.round+p.period;
 row[destination]=target;row[col]=null;
 hooks.emit(b,{type:'move',side:target.side,lane,from:col,to:destination,knockback:true});
 hooks.enter(b,target,lane,destination);
 if(p.follow&&u.hp>0&&row[from]===u&&!row[col]){
  row[col]=u;row[from]=null;
  hooks.emit(b,{type:'move',side:u.side,lane,from,to:col,followKnockback:true});
  hooks.enter(b,u,lane,col);
 }
 return true;
}

export function resolveStrikePreparation(b,u,target,suppressed,emit){
 const p=versionUnitAbilities(u)?.barrierDrill;
 if(!p||suppressed||!target||target.hp<=0||target.side===u.side||!(target.barrier>0)||u.barrierDrillReadyRound>b.round)return 0;
 const removed=absorbBarrier(target,p.amount);
 if(!removed)return 0;
 u.barrierDrillReadyRound=b.round+p.period;
 if(p.breakBarrier&&!target.barrier)grantAbilityBarrier(u,'drillBarrier',p.breakBarrier);
 const lane=b.board.findIndex(row=>row.includes(target));
 if(lane>=0)emit(b,{type:'state',side:target.side,lane,col:b.board[lane].indexOf(target),barrierRemoved:removed});
 return removed;
}

export function resolveStrikeRewards(b,u,lane,col,{charged,furious,killed,suppressed,damaged,execution,victim},emit){
 if(suppressed||u.hp<=0)return;
 const a=versionUnitAbilities(u);
 if(a.spotting&&damaged&&victim?.hp>0&&!(u.spottingReadyRound>b.round)){
  if(placeSpotMark(b,u,victim,a.spotting,emit))u.spottingReadyRound=b.round+a.spotting.period;
 }
 if(a.strikeWard&&(a.strikeWard.requiresKill?killed:damaged)&&!(u.strikeWardReadyRound>b.round)){
  u.strikeWardReadyRound=b.round+a.strikeWard.period;
  const gained=grantCrownShield(b.heroes[u.side],a.strikeWard),p=a.strikeWard.overflowBarrier;
  const barrier=p?grantAbilityBarrier(u,'scrapBarrier',{...p,amount:Math.min(p.amount,a.strikeWard.amount-gained)}):0;
  if(gained||barrier)emit(b,{type:'state',side:u.side,lane,col});
 }
 const protect=(target,key,p)=>{
  if(grantAbilityBarrier(target.u,key,p))emit(b,{type:'state',side:u.side,lane:target.lane,col:target.col,
   ...(u.id==='stag'?{supportSource:u.id}:{})});
 };
 if(charged&&a.chargeBarrier&&(!a.chargeBarrier.requiresKill||killed)&&(!a.chargeBarrier.frequency||u.lastChargeBarrierRound!==b.round)){
  if(a.chargeBarrier.frequency)u.lastChargeBarrierRound=b.round;
  protect({u,lane,col},'chargeBarrier',a.chargeBarrier);
  if(a.chargeBarrier.allies)for(const target of alliedTargets(b,u,lane,{includeSelf:false}).sort(injuryOrder).slice(0,a.chargeBarrier.allies))protect(target,'chargeBarrier',a.chargeBarrier);
 }
 if(killed&&a.devour){
  healUnit(u,a.devour.heal,b.round);
  if(a.devour.attack)u.devourAttack=Math.min(a.devour.cap,(u.devourAttack||0)+a.devour.attack);
  emit(b,{type:'heal',side:u.side,lane,col});
 }
 if(damaged&&a.strikeHeal&&u.lastStrikeHealRound!==b.round){
  u.lastStrikeHealRound=b.round;healUnit(u,a.strikeHeal.amount,b.round);emit(b,{type:'heal',side:u.side,lane,col});
 }
 if(killed&&execution&&a.execution?.killHaste)u.killHasteRound=b.round+1;
 if(furious&&killed&&a.furyBarrier&&u.lastFuryBarrierRound!==b.round){
  u.lastFuryBarrierRound=b.round;protect({u,lane,col},'furyBarrier',a.furyBarrier);
 }
}

// Une attaque directe qui retire des PV et laisse le défenseur vivant compte.
export function resolveSurvivedStrike(b,u,attacker,damaged,suppressed,emit){
 const p=versionUnitAbilities(u)?.scoria;
 if(!p||suppressed||!damaged||u.hp<=0||!attacker||attacker.side===u.side)return;
 u.scoriaHits=Math.min(p.hits,(u.scoriaHits||0)+1);
 if(u.scoriaHits<p.hits||u.scoriaReadyRound>b.round)return;
 u.scoriaHits=0;u.scoriaReadyRound=b.round+p.period;
 if(grantAbilityBarrier(u,'scoriaBarrier',p)){
  const lane=b.board.findIndex(row=>row.includes(u));
  if(lane>=0)emit(b,{type:'state',side:u.side,lane,col:b.board[lane].indexOf(u)});
 }
}
