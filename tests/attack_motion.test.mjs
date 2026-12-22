import test from 'node:test';
import assert from 'node:assert/strict';
import {createCombatEffects} from '../src/ui/combat-effects.js';

function record(sourceId,sign,speed,width=90,ranged=sourceId==='archer'){
 const animations=[];
 function node(x,y){
  return {style:{},classList:{add(){}},closest:()=>null,
   getBoundingClientRect:()=>({left:x-width/2,top:y-66,width,height:132}),
   animate(frames,timing){return {node:this,frames,...timing};}};
 }
 const source=node(300-120*sign,120),target=node(300,144);
 const fx=createCombatEffects({clientWidth:600,appendChild(){}},speed,animations);
 const previous=globalThis.document;
 try{
  globalThis.document={createElement:()=>node(0,0)};
  fx.cardAttack(source,target,ranged?'ranged':'melee',{sourceId,ranged});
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
