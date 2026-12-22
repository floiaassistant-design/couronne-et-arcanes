// Temps de lecture à ×1 et position dans la chorégraphie d'origine (ms).
// La préparation et le retour s'allongent, la frappe garde sa vitesse.
const ATTACK_PHASES=[
 [0,285/415],
 [415,1],
 [550,100/160],
 [710,480/690]
];
const NORMAL_PHASES=[[0,1]];

export function combatStepDuration(step){
 if(step.type==='attack')return 1400;
 if(step.changes.length)return 1000;
 return step.type==='spell'?850:step.type==='death'?550:step.type==='state'?450:620;
}

// Les durées CSS et Web Animations sont déjà divisées par la vitesse initiale.
// Une seule horloge pilote les changements de rythme et la fin de l'étape.
export function startCombatClock(step,initialSpeed,effects,onEnd){
 const phases=step.type==='attack'?ATTACK_PHASES:NORMAL_PHASES;
 const duration=combatStepDuration(step);
 let elapsed=0,started=performance.now(),speed=initialSpeed,stopped=false;
 const timers=[];
 function clear(){
  while(timers.length)clearTimeout(timers.pop());
 }
 function apply(rate){
  for(const effect of effects)effect.playbackRate=rate*speed/initialSpeed;
 }
 function schedule(){
  let current=1;
  for(const [at,rate] of phases){
   if(at<=elapsed)current=rate;
   else timers.push(setTimeout(()=>apply(rate),(at-elapsed)/speed));
  }
  apply(current);
  timers.push(setTimeout(()=>{
   stop();
   onEnd();
  },Math.max(0,duration-elapsed)/speed));
 }
 function stop(){stopped=true;clear();}
 function change(next){
  if(stopped)return;
  const now=performance.now();
  elapsed+=(now-started)*speed;
  started=now;
  speed=next;
  clear();
  schedule();
 }
 schedule();
 return {change,stop};
}
