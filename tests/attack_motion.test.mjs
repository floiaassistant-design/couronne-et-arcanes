import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombatEffects} from '../src/ui/combat-effects.js';

function record(sourceId,sign,speed,width=90,ranged=sourceId==='archer',options={}){
 const animations=[];
 function node(x,y){
  return {style:{},classList:new Set(),closest:()=>null,
   getBoundingClientRect:()=>({left:x-width/2,top:y-66,width,height:132}),
   animate(frames,timing){return {node:this,frames,...timing};}};
 }
 const source=node(300-120*sign,120),target=node(300,144);
 const fx=createCombatEffects({clientWidth:600,appendChild(){}},speed,animations);
 const previous=globalThis.document;
 try{
  globalThis.document={createElement:()=>node(0,0)};
  fx.cardAttack(source,target,ranged?'ranged':'melee',{sourceId,ranged,...options});
 }finally{
  if(previous===undefined)delete globalThis.document;
  else globalThis.document=previous;
 }
 return {source,target,animations};
}
for(const [id,part,duration] of [['militia','sword',298],['archer','ranged',184],['smith','mountain-mallet',420]]){
 test(id+' : réaction orientée, contact synchronisé et retour au repos',()=>{
  for(const sign of [-1,1])for(const speed of [1,2])for(const width of [52,90]){
   const {target,animations}=record(id,sign,speed,width);
   const reactions=animations.filter(a=>a.node===target&&a.frames[0].translate);
   assert.equal(reactions.length,1);
   const [hit]=reactions;
   assert.equal(hit.delay*speed,420);
   assert.equal(hit.duration*speed,duration);
   assert.equal(Math.sign(parseFloat(hit.frames[1].translate)),sign);
   assert.equal(hit.frames.at(-1).scale,'1 1');
   assert.equal(parseFloat(hit.frames.at(-1).translate),0);
   const sprite=animations.find(a=>a.node.className?.endsWith('-'+part));
   assert.ok(sprite);
   assert.equal(sprite.frames.at(-1).opacity,0);
   if(id!=='militia')assert.equal(Math.round((sprite.delay+sprite.duration*sprite.frames[2].offset)*speed),420);
   if(id==='smith'){
    const [,,start,end]=sprite.frames;
    assert.equal(start.translate,end.translate);
    assert.equal(start.transform,end.transform);
    assert.equal(Math.round((end.offset-start.offset)*sprite.duration*speed),65);
   }
  }
 });
}
test('Les autres tirs et le Milicien à distance gardent le mouvement standard',()=>{
 for(const id of ['ranger','militia']){
  const {target,animations}=record(id,1,1,90,true);
  assert.equal(animations.find(a=>a.node===target).frames[1].translate,'2px 0');
 }
});
for(const [id,part,end] of [['wolf','claw',202],['bear','bear-paw',430],['griffin','talon-sweep',338]]){
 test(id+' : geste et réaction dans les deux camps et aux trois vitesses',()=>{
  for(const sign of [-1,1])for(const speed of [1,2,3])for(const width of [52,90]){
   const {source,target,animations}=record(id,sign,speed,width);
   const sprite=animations.find(a=>a.node.className?.endsWith('-'+part));
   const strike=animations.find(a=>a.node===source);
   const reactions=animations.filter(a=>a.node===target&&a.frames[0].translate);
   assert.equal(reactions.length,1);
   const [hit]=reactions;
   assert.equal(Math.round(hit.delay*speed),420);
   assert.equal(Math.round(hit.duration*speed),end);
   assert.equal(Math.sign(parseFloat(hit.frames[1].translate)),sign);
   assert.equal(Math.sign(parseFloat(hit.frames[1].rotate)),sign);
   assert.equal(hit.frames.at(-1).scale,'1 1');
   assert.equal(parseFloat(hit.frames.at(-1).translate),0);
   assert.equal(Math.sign(parseFloat(strike.frames.find(f=>Math.round(f.offset*strike.duration*speed)===420).translate)),sign);
   assert.ok(sprite.frames.every(f=>f.transform.includes('scaleX('+sign+')')));
   assert.ok(sprite.delay<hit.delay&&sprite.delay+sprite.duration>hit.delay);
   assert.equal(sprite.frames.at(-1).opacity,0);
   if(id==='griffin')assert.ok(parseFloat(hit.frames[1].scale)>1);
   if(id==='bear'){
    const dust=animations.find(a=>a.node.className?.endsWith('-dust'));
    assert.equal(dust.delay,hit.delay);
    assert.equal(Math.round(dust.duration*speed),320);
   }
  }
 });
 test(id+' : le geste renforcé suit uniquement l’événement',()=>{
  const flag=id==='bear'?'is-furious':'is-charge';
  for(const active of [false,true]){
   const {animations}=record(id,1,1,90,false,id==='bear'?{furious:active}:{charged:active});
   const sprite=animations.find(a=>a.node.className?.endsWith('-'+part));
   assert.equal(sprite.node.classList.has(flag),active);
  }
 });
}
test('Le Dragon conserve ses griffes et son impact de zone habituels',()=>{
 const {target,animations}=record('dragon',1,1,90,false,{magic:true});
 assert.equal(animations.find(a=>a.node===target).frames[1].translate,'2px 0');
 assert.equal(animations.find(a=>a.node.className?.endsWith('-claw')).duration,178);
});
