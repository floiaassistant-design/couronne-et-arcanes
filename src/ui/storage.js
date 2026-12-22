// Sauvegardes locales : validation rétrocompatible et clôture récupérable.
import {freshProfile,normalizeProfile,validateDeck} from '../engine.js';
import {supportedBoard,lastCell} from '../engine/board.js';
import {CARDS,CLASSES} from '../data.js';
import {playableCardReference,cardReference,evolutionProfileError} from '../cards/references.js';
import {validTrialChallenge} from '../engine/trial-objectives.js';
import {CARD_RULESET} from '../cards/definitions.js';
import {validUnitEffects} from '../engine/unit-effects.js';
import {validPoisonSpreads} from '../engine/unit-poison.js';
import {unitCanPlay} from '../engine/unit-rules.js';
import {hardCampaignReinforcement} from '../campaign-difficulty.js';
export const SAVE_KEY='couronnes_arcanes_v1';
export const BATTLE_KEY='couronnes_arcanes_bataille_v1';
const hasCard=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(CARDS,id);
const nonNegative=n=>Number.isFinite(n)&&n>=0;
const validPile=p=>Array.isArray(p)&&p.every(playableCardReference);
const validHand=h=>Array.isArray(h)&&h.every(c=>c&&hasCard(c.id)&&playableCardReference(c)&&Number.isInteger(c.wait)&&c.wait>=0&&c.wait<=100);
const validHero=h=>h&&typeof h.name==='string'&&nonNegative(h.hp)&&Number.isFinite(h.maxhp)&&h.maxhp>0&&
 nonNegative(h.shield)&&validPile(h.deck)&&validPile(h.discard)&&validHand(h.hand)&&Number.isInteger(h.cardsPlayed)&&h.cardsPlayed>=0&&h.cardsPlayed<=2;
const validUnit=(u,battle)=>u===null||(u&&typeof u==='object'&&hasCard(u.id)&&CARDS[u.id].type==='unité'&&
 ['p','e'].includes(u.side)&&Number.isInteger(u.uid)&&u.uid>=0&&nonNegative(u.hp)&&Number.isFinite(u.maxhp)&&u.maxhp>0&&
 Number.isFinite(u.atk)&&nonNegative(u.armor||0)&&nonNegative(u.stun||0)&&nonNegative(u.poison||0)&&nonNegative(u.poisonTurns||0)&&!!cardReference(u)&&validUnitEffects(u,battle));
function validBattleSnapshot(b){
 if(!b||!['active','victory','defeat'].includes(b.status)||b.rewardGiven||
  !['player','enemy','resolving','finished'].includes(b.phase)||!Number.isInteger(b.round)||b.round<1||
  (b.turnFlow!==undefined&&b.turnFlow!=='alternating')||typeof b.missionId!=='string'||!supportedBoard(b.board)||
  !validHero(b.heroes?.p)||!validHero(b.heroes?.e)||
  !Array.isArray(b.log)||!b.log.every(x=>typeof x==='string'))return false;
 if(!b.board.every(row=>row.every(unit=>validUnit(unit,b)))||!validTrialChallenge(b)||!validPoisonSpreads(b.poisonSpreads))return false;
 if(b.evolutionsEnabled!==undefined&&b.evolutionsEnabled!==true)return false;
 const playerRefs=[...b.heroes.p.deck,...b.heroes.p.discard,...b.heroes.p.hand];
 const enemyRefs=[...b.heroes.e.deck,...b.heroes.e.discard,...b.heroes.e.hand];
 const usesEvolution=ref=>typeof cardReference(ref)==='object';
 if(b.campaignDifficulty===undefined){
  if(b.evolutionsEnabled!==true&&[...playerRefs,...enemyRefs].some(usesEvolution))return false;
 }else{
  if(b.campaignDifficulty!=='hard'||b.mode!=='campaign'||!hardCampaignReinforcement(b.missionId))return false;
  if(b.evolutionsEnabled!==true&&playerRefs.some(usesEvolution))return false;
  const enemyUnits=b.board.flat().filter(unit=>unit?.side==='e');
  if([...enemyRefs,...enemyUnits].some(ref=>usesEvolution(ref)&&!unitCanPlay(b,ref,'e')))return false;
 }
 if(b.traps!==undefined&&(!Array.isArray(b.traps)||!b.traps.every(t=>t&&['p','e'].includes(t.owner)&&
   Number.isInteger(t.lane)&&t.lane>=0&&t.lane<b.board.length&&
   Number.isInteger(t.col)&&t.col>=1&&t.col<=lastCell(b)&&nonNegative(t.damage)&&
   (t.poison===undefined||t.poison&&Number.isSafeInteger(t.sourceUid)&&t.sourceUid>=0&&
    Number.isSafeInteger(t.poison.amount)&&t.poison.amount>0&&t.poison.amount<=100&&
    Number.isSafeInteger(t.poison.resolutions)&&t.poison.resolutions>0&&t.poison.resolutions<=10))))return false;
 return true;
}
// Un ancien résultat peut encore être réglé ; aucun ancien combat actif ne reprend.
export function validStoredBattle(b){return validBattleSnapshot(b)&&(b.status!=='active'||b.cardRules===CARD_RULESET);}
export function storedBattleNeedsRestart(){try{
 const b=JSON.parse(localStorage.getItem(BATTLE_KEY)||'null');
 return !!(validBattleSnapshot(b)&&b.status==='active'&&b.cardRules!==CARD_RULESET);
}catch{return false;}}
export function validateImportedProfile(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Array.isArray(raw.deck)||
  !raw.collection||typeof raw.collection!=='object'||Array.isArray(raw.collection))throw Error('Format de profil invalide.');
 for(const key of ['gold','shards','stars','wins','losses','heroXp']){
  if(raw[key]!==undefined&&(!Number.isSafeInteger(raw[key])||raw[key]<0))throw Error('Montant ou progression invalide : '+key);
 }
 if(raw.deck.length<12||raw.deck.length>24||!raw.deck.every(playableCardReference))throw Error('Cartes du deck invalides.');
 const evolutionError=evolutionProfileError(raw);if(evolutionError)throw Error(evolutionError);
 for(const amount of Object.values(raw.collection))if(!Number.isSafeInteger(amount)||amount<0)throw Error('Quantité de cartes invalide.');
 const p=normalizeProfile(raw),error=validateDeck(p);
 if(error)throw Error(error);
 return p;
}
// Ne jamais substituer silencieusement une partie vierge à une sauvegarde illisible.
// Un deck vide est légitime pendant sa construction ; les anciennes valeurs sont
// toujours normalisées comme auparavant, sans migration ni écriture automatique.
export function inspectStoredProfile(){
 try{
  const serialized=localStorage.getItem(SAVE_KEY);
  if(serialized===null)return {profile:freshProfile(),error:null};
  const raw=JSON.parse(serialized);
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Array.isArray(raw.deck)||
   !raw.collection||typeof raw.collection!=='object'||Array.isArray(raw.collection))throw Error('Profil illisible');
  return {profile:normalizeProfile(raw),error:null};
 }catch{return {profile:null,error:'Sauvegarde locale illisible ou inaccessible.'};}
}
export function loadProfile(){return inspectStoredProfile().profile;}
export function saveProfile(profile){try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile));return true;}catch{return false;}}
export function restoreBattle(){try{
 const b=JSON.parse(localStorage.getItem(BATTLE_KEY)||'null');
 return validStoredBattle(b)?b:null;
}catch{return null;}}
export function storeBattle(battle){try{
 if(battle?.status==='active'||(battle&&['victory','defeat'].includes(battle.status)&&!battle.rewardGiven)){
  const {vfx,...saved}=battle;localStorage.setItem(BATTLE_KEY,JSON.stringify(saved));
 }else localStorage.removeItem(BATTLE_KEY);
 return true;
}catch{return false;}}

// Deux emplacements locaux au maximum : partie active et précédente.
// Le changement est récupérable même si l'écriture de la nouvelle partie échoue.
export const PREVIOUS_GAME_KEY='couronnes_arcanes_partie_precedente_v1';
function gameSnapshot(){
 return {profile:localStorage.getItem(SAVE_KEY)||JSON.stringify(loadProfile()),battle:localStorage.getItem(BATTLE_KEY)};
}
function writeGameSnapshot(snapshot){
 localStorage.setItem(SAVE_KEY,snapshot.profile);
 if(snapshot.battle===null)localStorage.removeItem(BATTLE_KEY);
 else localStorage.setItem(BATTLE_KEY,snapshot.battle);
}
function switchGame(snapshot){
 let current,previous;
 try{
  current=gameSnapshot();previous=localStorage.getItem(PREVIOUS_GAME_KEY);
  localStorage.setItem(PREVIOUS_GAME_KEY,JSON.stringify(current));
  writeGameSnapshot(snapshot);
  return true;
 }catch{
  if(current){try{writeGameSnapshot(current);}catch{}}
  if(previous!==undefined){try{
   if(previous===null)localStorage.removeItem(PREVIOUS_GAME_KEY);
   else localStorage.setItem(PREVIOUS_GAME_KEY,previous);
  }catch{}}
  return false;
 }
}
export function startNewAdventure(classId){
 if(!Object.prototype.hasOwnProperty.call(CLASSES,classId))return false;
 const profile=freshProfile();profile.heroClass=classId;profile.guideSeen=true;
 return switchGame({profile:JSON.stringify(profile),battle:null});
}
export function hasPreviousAdventure(){
 try{
  const saved=JSON.parse(localStorage.getItem(PREVIOUS_GAME_KEY)||'null');
  if(typeof saved?.profile!=='string'||!(saved.battle===null||typeof saved.battle==='string'))return false;
  validateImportedProfile(JSON.parse(saved.profile));
  return saved.battle===null||validBattleSnapshot(JSON.parse(saved.battle));
 }catch{return false;}
}
export function restorePreviousAdventure(){
 if(!hasPreviousAdventure())return false;
 try{return switchGame(JSON.parse(localStorage.getItem(PREVIOUS_GAME_KEY)));}catch{return false;}
}

// Préférence du navigateur, indépendante du profil et de la partie en cours.
const COMBAT_SPEED_KEY='couronnes_arcanes_vitesse_combat_v1';
export function readCombatSpeed(){
 try{
  const value=localStorage.getItem(COMBAT_SPEED_KEY);
  return value==='2'||value==='3'?Number(value):1;
 }catch{return 1;}
}
export function saveCombatSpeed(speed){
 try{localStorage.setItem(COMBAT_SPEED_KEY,String(speed));}catch{/* Lecture en mémoire. */}
}
