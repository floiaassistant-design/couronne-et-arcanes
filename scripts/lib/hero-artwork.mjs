import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {CAMPAIGN,CLASSES,TOWER_MAX,towerMission} from '../../src/data.js';
import {DUNGEONS,dungeonStageMission,dungeonBonusMission} from '../../src/dungeons.js';
import {CAMPAIGN_HERO_ART_IDS,TOWER_HERO_ART_IDS,TOWER_TRIAL_HERO_ART,DUNGEON_HERO_ART} from '../../src/ui/painted-arena.js';

function validateHeroWebP(encoded,expected,width,height,id){
 const bytes=Buffer.from(encoded,'base64');
 if(bytes.length<30||bytes.toString('ascii',8,16)!=='WEBPVP8X'||!(bytes[20]&0x10)||
    bytes.readUIntLE(24,3)+1!==width||bytes.readUIntLE(27,3)+1!==height||
    bytes.length!==expected.bytes||createHash('sha256').update(bytes).digest('hex')!==expected.sha256){
  throw Error('Format ou empreinte du visuel de héros invalide : '+id);
 }
}

export function validateHeroArtwork(root,sheets){
 const receipt=JSON.parse(readFileSync(path.join(root,'docs/approvals/heros-couronne-v01.json'),'utf8'));
 const {atlas,assets}=receipt;
 const sheet=sheets.find(({file})=>file===receipt.stylesheet);
 if(!sheet||receipt.schemaVersion!==1||receipt.status!=='approved'||!receipt.approval||
    !receipt.license||!receipt.source?.libraryFile||!receipt.sourceArchive||
    !/^[0-9a-f]{64}$/.test(receipt.source?.sha256)||
    atlas?.frameWidth!==152||atlas.frameHeight!==183||atlas.frames!==16||
    !Array.isArray(assets)){
  throw Error('Feuille, reçu ou provenance des héros manquants');
 }
 const rules=[...sheet.css.matchAll(/\.arena-hero-actor\[data-hero-class="([a-z]+)"\]\{background-image:url\("data:image\/webp;base64,([A-Za-z0-9+/=]+)"\)\}/g)];
 const classes=Object.keys(CLASSES);
 const images=new Map(rules.map(([,id,encoded])=>[id,encoded]));
 const registered=new Map(assets.map(asset=>[asset.id,asset]));
 if(rules.length!==classes.length||images.size!==classes.length||assets.length!==classes.length||
    [...sheet.css.matchAll(/url\(/g)].length!==classes.length){
  throw Error('Correspondance des atlas de héros invalide');
 }
 for(const id of classes){
  if(!images.has(id)||!registered.has(id))throw Error('Atlas de héros absent : '+id);
  validateHeroWebP(images.get(id),registered.get(id),atlas.frameWidth*atlas.frames,atlas.frameHeight,id);
 }
}

export function validateEnemyHeroArtwork(root,sheets){
 const receipt=JSON.parse(readFileSync(path.join(root,'docs/approvals/heros-adverses-v01.json'),'utf8'));
 const tower=JSON.parse(readFileSync(path.join(root,'docs/approvals/gardiens-tour-v01.json'),'utf8'));
 const trials=JSON.parse(readFileSync(path.join(root,'docs/approvals/epreuves-tour-v01.json'),'utf8'));
 const dungeons=JSON.parse(readFileSync(path.join(root,'docs/approvals/heros-donjons-v01.json'),'utf8'));
 const sheet=sheets.find(({file})=>file===receipt.stylesheet);
 const hash=/^[0-9a-f]{64}$/;
 if(!sheet||receipt.schemaVersion!==1||!receipt.importApproval||!receipt.provenance||
    !receipt.rights||!receipt.sourceArchive?.libraryFile||!hash.test(receipt.sourceArchive.sha256)||
    !Array.isArray(receipt.assets)||tower.schemaVersion!==1||!tower.provenance||!tower.rights||
    !/^[a-f0-9]{40}$/.test(tower.sourceCommit)||!Array.isArray(tower.assets)||
    trials.schemaVersion!==1||!trials.importApproval||!trials.provenance||
    !trials.rights||!trials.sourceArchive?.libraryFile||!hash.test(trials.sourceArchive.sha256)||
    !Array.isArray(trials.assets)){
  throw Error('Feuille, reçu ou provenance des héros adverses manquants');
 }
 const rules=[...sheet.css.matchAll(/\.arena-hero-actor\[data-enemy-hero="(T?\d{2}|tour-[a-z]+|D_[a-z]+_\d+|B_[a-z]+)"\]\{background-image:url\("data:image\/webp;base64,([A-Za-z0-9+/=]+)"\)\}/g)];
 const images=new Map(rules.map(([,id,encoded])=>[id,encoded]));
 const campaign=new Map(receipt.assets.map(asset=>[asset.missionId,asset]));
 const guardians=new Map(tower.assets.map(asset=>[asset.missionId,asset]));
 const trialImages=new Set(Object.values(TOWER_TRIAL_HERO_ART));
 const dungeonImages=new Set(Object.values(DUNGEON_HERO_ART));
 const count=CAMPAIGN_HERO_ART_IDS.length+TOWER_HERO_ART_IDS.length+trialImages.size+dungeonImages.size;
 if(rules.length!==count||images.size!==count||[...sheet.css.matchAll(/url\(/g)].length!==count||
    receipt.assets.length!==CAMPAIGN_HERO_ART_IDS.length||tower.assets.length!==TOWER_HERO_ART_IDS.length||
    trials.assets.length!==trialImages.size||new Set(trials.assets.map(asset=>asset.id)).size!==trialImages.size){
  throw Error('Correspondance des héros adverses invalide');
 }
 for(const id of [...CAMPAIGN_HERO_ART_IDS,...TOWER_HERO_ART_IDS]){
  const isTower=TOWER_HERO_ART_IDS.includes(id);
  const asset=isTower?guardians.get(id):campaign.get(id);
  const mission=isTower?towerMission(Number(id.slice(1))):CAMPAIGN.find(m=>m.id===id);
  if(!images.has(id)||!asset||!mission||mission.enemy!==asset.name||
     (isTower?!mission.boss||asset.version!=='01':!asset.prompt)||!hash.test(asset.source?.sha256)||
     asset.export?.width!==152||asset.export.height!==183){
   throw Error('Visuel adverse absent ou mal associé : '+id);
  }
  validateHeroWebP(images.get(id),asset.export,152,183,id);
 }
 const ordinaryFloors=Array.from({length:TOWER_MAX},(_,i)=>towerMission(i+1)).filter(mission=>!mission.boss);
 if(ordinaryFloors.length!==Object.keys(TOWER_TRIAL_HERO_ART).length||
    ordinaryFloors.some(mission=>!Object.hasOwn(TOWER_TRIAL_HERO_ART,mission.id))){
  throw Error('Un étage ordinaire de la Tour est absent du mapping graphique');
 }
 for(const asset of trials.assets){
  const floors=ordinaryFloors.filter(({id})=>TOWER_TRIAL_HERO_ART[id]===asset.id);
  if(!trialImages.has(asset.id)||!images.has(asset.id)||!floors.length||
     !Array.isArray(asset.encounters)||floors.map(({id})=>id).join()!==asset.encounters.join()||
     floors.some(({enemy})=>enemy!==asset.name)||asset.version!=='01'||!asset.source?.path||
     !hash.test(asset.source.sha256)||asset.export?.width!==152||asset.export.height!==183){
   throw Error('Visuel de la Tour absent ou mal associé : '+asset.id);
  }
  validateHeroWebP(images.get(asset.id),asset.export,152,183,asset.id);
 }
 validateDungeonArtwork(dungeons,images,dungeonImages,hash);
}

function validateDungeonArtwork(receipt,images,dungeonImages,hash){
 const encounters=DUNGEONS.flatMap(({id,stages})=>stages.flatMap((_,stage)=>[
  dungeonStageMission(id,stage),...(stage>0?[dungeonBonusMission(id,stage)]:[])
 ]));
 const {assets,sources,sourceArchive}=receipt;
 if(receipt.schemaVersion!==1||!receipt.importScope||!receipt.provenance||!receipt.rights||
    !Array.isArray(assets)||assets.length!==dungeonImages.size||new Set(assets.map(({id})=>id)).size!==assets.length||
    !sources||Object.keys(sources).length!==DUNGEONS.length||
    !sourceArchive?.libraryFile||!hash.test(sourceArchive.sha256)||
    encounters.length!==Object.keys(DUNGEON_HERO_ART).length||
    encounters.some(({id,bonusEncounter,dungeonId})=>DUNGEON_HERO_ART[id]!==(bonusEncounter?'B_'+dungeonId:id))){
  throw Error('Reçu ou correspondance des héros de donjon invalide');
 }
 for(const {id,name,dungeonId,source,export:assetExport,encounters:registered} of assets){
  const matches=encounters.filter(mission=>DUNGEON_HERO_ART[mission.id]===id);
  const sheet=sources[dungeonId];
  if(!dungeonImages.has(id)||!images.has(id)||!matches.length||
     !Array.isArray(registered)||registered.join()!==matches.map(mission=>mission.id).join()||
     matches.some(mission=>mission.dungeonId!==dungeonId||mission.enemy.split(' · ')[0]!==name)||
     !sheet?.fileName||!sheet.direction||!hash.test(sheet.sha256)||
     !Array.isArray(source?.cell)||source.cell.length!==4||!source.cell.every(Number.isInteger)||
     assetExport?.width!==152||assetExport.height!==183){
   throw Error('Visuel de donjon absent ou mal associé : '+id);
  }
  validateHeroWebP(images.get(id),assetExport,152,183,id);
 }
}
