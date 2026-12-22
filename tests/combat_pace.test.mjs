import test from 'node:test';
import assert from 'node:assert/strict';
import {combatStepDuration,startCombatClock} from '../src/ui/combat-pace.js';
import {readCombatSpeed,saveCombatSpeed} from '../src/ui/storage.js';
import {createCombatFx} from '../src/ui/combat-fx.js';

const attack={type:'attack',changes:[{hp:-2}]};
function virtualTime(t){
 let now=0,id=0;
 const queue=new Map();
 t.mock.method(globalThis,'setTimeout',(fn,delay)=>{queue.set(++id,{fn,at:now+delay});return id;});
 t.mock.method(globalThis,'clearTimeout',key=>queue.delete(key));
 t.mock.method(performance,'now',()=>now);
 return end=>{
  while(queue.size){
   const [key,{fn,at}]=[...queue].sort((a,b)=>a[1].at-b[1].at)[0];
   if(at>end)break;
   queue.delete(key);now=at;fn();
  }
  now=end;
 };
}
for(const speed of [1,2,3]){
 test('Attaque ×'+speed+' : le geste et le chiffre restent synchronisés',t=>{
  const advance=virtualTime(t),weapon={},number={};
  let done=0;
  startCombatClock(attack,speed,[weapon,number],()=>done++);
  let position=0,last=0;
  for(const [ms,expected] of [[465,285],[600,420],[830,520],[1600,1000]]){
   assert.equal(weapon.playbackRate,number.playbackRate);
   position+=(ms-last)*weapon.playbackRate;
   assert.equal(Math.round(position),expected);
   advance(ms/speed-.01);assert.equal(done,0);
   advance(ms/speed);last=ms;
  }
  assert.equal(done,1);
 });
}
test('Le changement en cours de frappe ajuste seulement le temps restant',t=>{
 const advance=virtualTime(t),card={};
 let done=0;
 const clock=startCombatClock(attack,1,[card],()=>done++);
 advance(500);clock.change(3);
 assert.equal(card.playbackRate,3);
 advance(866);assert.equal(done,0);
 advance(867);assert.equal(done,1);
 clock.change(1);advance(2000);assert.equal(done,1);
});
test('Passer annule chaque phase et la fin différée',t=>{
 const advance=virtualTime(t),card={};
 const clock=startCombatClock(attack,2,[card],()=>assert.fail());
 clock.stop();advance(2000);
 assert.equal(card.playbackRate,285/465);
 assert.equal(combatStepDuration({type:'spell',changes:[]}),850);
 assert.equal(combatStepDuration({type:'move',changes:[]}),620);
});
test('Vitesse locale isolée, persistante et facultative',t=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage;});
 const data=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
 assert.equal(readCombatSpeed(),1);
 const reader=createCombatFx(()=>({}));
 reader.changeFxSpeed();assert.equal(readCombatSpeed(),2);
 const resumed=createCombatFx(()=>({}));
 resumed.changeFxSpeed();assert.equal(readCombatSpeed(),3);
 resumed.changeFxSpeed();assert.equal(readCombatSpeed(),1);
 assert.equal(data.size,1);
 saveCombatSpeed(99);assert.equal(readCombatSpeed(),1);
 Object.defineProperty(globalThis,'localStorage',{get(){throw Error('refus');}});
 assert.equal(readCombatSpeed(),1);assert.doesNotThrow(()=>reader.changeFxSpeed());
});
