// Instantanés publics de présentation. Aucun calcul de règle, DOM ou stockage.
export function captureCombatFrame(b) {
 return {
  board:b.board.map(row=>row.map(u=>u?{...u}:null)),
  heroes:Object.fromEntries(['p','e'].map(side=>[side,{hp:b.heroes[side].hp,shield:b.heroes[side].shield}])),
  traps:(b.traps||[]).map(t=>({...t}))
 };
}
export function recordCombatEvent(b,event) {
 if(!Array.isArray(b.vfx))return;
 const frame=captureCombatFrame(b);
 // Le moteur retire la carte juste après l'émission ; le lecteur la retire à la fin de l'effet.
 if(event.type==='death')frame.board[event.lane][event.col]=null;
 // Métadonnées locales non énumérables : préserver le contrat des événements historiques.
 const {teleportSource,tempo,splashSource,supportSource,poisonSpread,flightCrossing,furious,...recorded}=event;
 Object.defineProperty(recorded,'frame',{value:frame});
 if(teleportSource)Object.defineProperty(recorded,'teleportSource',{value:teleportSource});
 if(tempo)Object.defineProperty(recorded,'tempo',{value:tempo});
 if(splashSource)Object.defineProperty(recorded,'splashSource',{value:splashSource});
 if(supportSource)Object.defineProperty(recorded,'supportSource',{value:supportSource});
 if(poisonSpread)Object.defineProperty(recorded,'poisonSpread',{value:poisonSpread});
 if(flightCrossing)Object.defineProperty(recorded,'flightCrossing',{value:true});
 if(furious)Object.defineProperty(recorded,'furious',{value:true});
 b.vfx.push(recorded);
 return recorded;
}
