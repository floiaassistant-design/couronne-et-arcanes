import test from 'node:test';
import assert from 'node:assert/strict';
import {spellAccents} from '../src/ui/spell-accents.js';
import {COMBAT_IMPACT_MS,createCombatEffects} from '../src/ui/combat-effects.js';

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

test('Orage et Obsidienne : effets distincts au pied de la cible',()=>{
 const {marks,accents}=record();
 const at={x:180,y:200};
 accents.lightning('storm',null,at,100,240,180);
 const [seal]=marks;
 assert.equal(seal.className,'spell-accent rune-seal');
 assert.equal(seal.style.top,'243px');
 assert.equal(seal.delay+seal.duration*.5,420);
 accents.lightning('arcflare',null,at,100,240,180);
 assert.equal(marks.length,5);
 for(const m of marks.slice(1)){
  assert.equal(m.delay,420);
  assert.equal(m.style.top,'243px');
  assert.equal(m.frames.at(-1).opacity,0);
 }
});
test('Arc : trajet synchronisé avec le ou les impacts, dans les deux sens et à double vitesse',()=>{
 for(const speed of [1,2])for(const dir of [-1,1])for(const count of [1,2]){
  const nodes=[];
  const el=x=>({getBoundingClientRect:()=>({left:x-32,top:20,width:64,height:100}),closest:()=>null});
  const old=globalThis.document;
  try{
   globalThis.document={createElement:()=>({style:{},classList:{add(){}},animate(frames,opt){this.frames=frames;this.opt=opt}})};
   const fx=createCombatEffects({clientWidth:700,appendChild:n=>nodes.push(n)},speed,[]);
   fx.paintedStorm([el(350),el(350+dir*90)].slice(0,count),'skill_arc_chain',el(350-dir*150));
  }finally{
   if(old===undefined)delete globalThis.document;
   else globalThis.document=old;
  }
  const pulses=nodes.filter(n=>n.className.includes('arc-pulse'));
  const hits=nodes.filter(n=>n.className.includes('storm-impact'));
  assert.equal(pulses.length,count);
  pulses.forEach((p,i)=>{
   const at=p.opt.delay+p.opt.duration*p.frames[2].offset;
   assert.equal(at,hits[i].opt.delay);
   assert.equal(at,(420-90*(count-1-i))/speed);
   assert.equal(parseFloat(p.style.left)+parseFloat(p.frames[2].translate),350+dir*90*i);
   assert.equal(p.frames.at(-1).opacity,0);
  });
 }
});

test('Entraves : séquences distinctes et fin commune, sans effet sur le tir de racines',()=>{
 for(const [kind,count,delays] of [
  ['ivy',6,[420,476,532,420,476,532]],['roots',2,[420,420]],
  ['frost',5,[488,454,420,454,488]],['shot-roots',0,[]]
 ]){
  const {marks,accents}=record();
  accents.binding(kind,{x:200,y:90},80,120);
  assert.equal(marks.length,count);
  assert.deepEqual(marks.map(m=>m.delay),delays);
  for(const m of marks){
   assert.equal(m.delay+m.duration,905);
   assert.equal(m.frames.at(-1).opacity,0);
   assert.ok(Math.abs(parseFloat(m.style.top)-(kind==='frost'?148.8:141.6))<1e-6);
  }
  if(kind==='roots'){
   assert.ok(parseFloat(marks[0].frames[1].translate)>0);
   assert.ok(parseFloat(marks[1].frames[1].translate)<0);
  }
 }
});
