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

test('Entraves peintes : ancrage, temps et séparation du tir de racines',()=>{
 const old=globalThis.document;
 try{
  for(const speed of [1,2])for(const w of [48,100])for(const kind of ['ivy','roots','frost','shot-roots']){
   const nodes=[];
   globalThis.document={createElement:()=>({style:{},classList:{add(c){this.value=c}},animate(frames,opt){this.frames=frames;this.opt=opt}})};
   const fx=createCombatEffects({clientWidth:400,appendChild:n=>nodes.push(n)},speed,[]);
   fx.immobilization({getBoundingClientRect:()=>({left:80,top:30,width:w,height:w*1.5})},kind);
   assert.equal(nodes.length,1);
   const [m]=nodes,shot=kind==='shot-roots';
   assert.equal(m.classList.value,shot?'is-shot-roots':'binding-painted');
   assert.ok(m.className.endsWith(shot?'attack-tangle':'binding-'+kind));
   assert.equal(parseFloat(m.style.left),80+w/2);
   assert.ok(Math.abs(parseFloat(m.style.top)-30-w*1.5*(shot ? .89 : 1.04))<.01);
   if(!shot)assert.equal(parseFloat(m.style.width),w*1.25);
   assert.equal(m.opt.delay,420/speed);
   assert.equal(m.opt.duration,485/speed);
   assert.equal(m.frames.at(-1).opacity,0);
  }
 }finally{
  if(old===undefined)delete globalThis.document;
  else globalThis.document=old;
 }
});
