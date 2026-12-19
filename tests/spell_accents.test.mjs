import test from 'node:test';
import assert from 'node:assert/strict';
import {spellAccents} from '../src/ui/spell-accents.js';
import {COMBAT_IMPACT_MS} from '../src/ui/combat-effects.js';

function record(){
 const marks=[];
 const accents=spellAccents(className=>({className,style:{}}),
  (node,frames,options)=>marks.push({...node,frames,...options}),COMBAT_IMPACT_MS);
 return {marks,accents};
}
test('Lame de feu : les six braises suivent le sens du tir puis disparaissent',()=>{
 for(const sign of [1,-1]){
  const {marks,accents}=record();
  accents.embers({x:90,y:110},sign===1?0:Math.PI,100);
  assert.equal(marks.length,6);
  for(const m of marks){
   assert.equal(Math.sign(parseFloat(m.frames.at(-1).translate)),sign);
   assert.equal(m.frames.at(-1).opacity,0);
   assert.ok(m.delay>=420&&m.delay<=445);
  }
 }
});
test('Rayon : le cercle reste centré à la naissance du faisceau',()=>{
 const {marks,accents}=record();accents.halo(103,45,80);
 const [m]=marks;
 assert.equal(m.style.left,'103px');assert.equal(m.style.top,'45px');
 assert.equal(m.duration*m.frames[2].offset,COMBAT_IMPACT_MS);
 assert.equal(m.frames.at(-1).opacity,0);
});
test('Rupture : la traînée termine sa course quand l’onde apparaît sur la cible',()=>{
 for(const x of [0,360]){
  const {marks,accents}=record();accents.pierce(x,30,{x:190,y:110},65);
  const [wake,wave]=marks;
  assert.equal(wake.frames.at(-1).translate,(190-x)+'px 80px');
  assert.equal(wake.duration,wave.delay);assert.equal(wave.delay,420);
  assert.equal(wave.style.left,'190px');assert.equal(wave.style.top,'110px');
  assert.equal(wave.frames.at(-1).opacity,0);
 }
});
