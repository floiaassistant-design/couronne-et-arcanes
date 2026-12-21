import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Le web sert les WebP locaux et JOUER.html embarque exactement les mêmes octets.
const EFFECTS=[
 {id:'ether-stars',idField:'effectId',folder:'ether-stars-v01',sheet:'card-attacks',
  receipt:'constellations-v01',parts:['azure-comet','star-chain','void-ring','comet-burst','star-bloom','void-snap']},
 {id:'forge-sparks',idField:'effectId',folder:'forge-sparks-v01',sheet:'card-attacks',
  receipt:'etincelles-v01',parts:['mountain-mallet','gear-arc','ember-flask','stone-split','gear-burst','copper-splash']},
 {id:'sylvan-bloom',idField:'effectId',folder:'sylvan-bloom-v01',sheet:'card-attacks',
  receipt:'floraison-v01',parts:['petal-spiral','amber-roots','briar-cut','petal-flash','bark-burst','thorn-flash']},
 {id:'shadow-veils',idField:'effectId',folder:'shadow-veils-v01',sheet:'card-attacks',
  receipt:'voiles-ombre-v01',parts:['veil-wail','night-cut','mist-arc','veil-echo','night-burst','mist-bloom']},
 {id:'dawn-duo',idField:'effectId',folder:'dawn-duo-v01',sheet:'card-attacks',
  receipt:'duo-aube-v01',parts:['solar-sweep','solar-flash','captain-dash','captain-flash']},
 {id:'obsidian-azure',idField:'effectId',folder:'obsidian-azure-v01',sheet:'card-attacks',
  receipt:'obsidienne-azur-v01',parts:['ruby-claw','ruby-burst','tempest-wave','tempest-burst','azure-cut','azure-burst']},
 {id:'crown-wards',idField:'effectId',folder:'crown-wards-v01',sheet:'card-attacks',
  receipt:'protecteurs-couronne-v01',parts:['feather-cut','feather-burst','firefly-wave','thorn-burst','iron-punch','slag-burst']},
 {id:'shadow-cuts',idField:'effectId',folder:'entailles-ombre-v01',sheet:'card-attacks',
  receipt:'entailles-ombre-v01',parts:['bone-cut','bone-burst','grave-cut','grave-burst','wraith-cut','wraith-burst']},
 {id:'rally-strikes',idField:'effectId',folder:'renforts-v01',sheet:'card-attacks',
  receipt:'renforts-v01',parts:['banner-pole','sun-burst','piston','copper-burst']},
 {id:'firebolt',idField:'cardId',folder:'firebolt-v01',sheet:'firebolt',
  receipt:'lame-de-feu-pilote-v01',parts:['slash','trail','impact','embers']},
 {id:'unit-attacks',idField:'effectId',folder:'unit-attacks-v01',sheet:'card-attacks',
  receipt:'attaques-des-cartes-v01',parts:['melee','ranged','magic','impact']},
 {id:'zone-wave',idField:'effectId',folder:'zone-wave-v01',sheet:'card-attacks',
  receipt:'ondes-impact-peintes-v01',parts:['wave']},
 {id:'dragon-sapeur',idField:'effectId',folder:'dragon-sapeur-v01',sheet:'card-attacks',
  receipt:'dragon-sapeur-impacts-v01',parts:['dragon-gust','sapper-powder']},
 {id:'forge-impacts',idField:'effectId',folder:'forge-impacts-v01',sheet:'card-attacks',
  receipt:'frappes-de-forge-v01',parts:['ember-impact']},
 {id:'sylve-wave',idField:'effectId',folder:'sylve-wave-v01',sheet:'card-attacks',
  receipt:'onde-feuillage-v01',parts:['foliage']},
 {id:'woodland-strikes',idField:'effectId',folder:'woodland-strikes-v01',sheet:'card-attacks',
  receipt:'tir-et-estoc-sylvestres-v01',parts:['woodland-arrow','poison-thorn']},
 {id:'venom-strikes',idField:'effectId',folder:'venom-strikes-v01',sheet:'card-attacks',
  receipt:'volutes-et-faux-v01',parts:['scythe-cut','poison-vapor']},
 {id:'astral-beasts',idField:'effectId',folder:'astral-beasts-v01',sheet:'card-attacks',
  receipt:'bois-serres-ailes-v01',parts:['antler-sweep','talon-sweep','wingbeat']},
 {id:'rock-and-shadow',idField:'effectId',folder:'rock-and-shadow-v01',sheet:'card-attacks',
  receipt:'patte-et-griffes-v01',parts:['bear-paw','shadow-rake']},
 {id:'ancient-guardians',idField:'effectId',folder:'ancient-guardians-v01',sheet:'guardian-gestures',
  receipt:'gardiens-bois-et-pierre-v01',parts:['bark-impact','crypt-impact']},
 {id:'dawn-healers',idField:'effectId',folder:'dawn-healers-v01',sheet:'card-attacks',
  receipt:'batons-de-aube-v01',parts:['dawn-staff','sun-staff']},
 {id:'physical-shots',idField:'effectId',folder:'physical-shots-v01',sheet:'card-attacks',
  receipt:'tirs-physiques-v01',parts:['feather','cannonball']},
 {id:'direct-spell-shot',idField:'effectId',folder:'direct-spells-v01',sheet:'card-attacks',
  receipt:'tirs-de-sort-peints-v01',parts:['piercing-arrow']},
 {id:'crown-beam',idField:'effectId',folder:'crown-beam-v02',sheet:'card-attacks',version:'v02',
  receipt:'rayon-des-couronnes-v02',parts:['crown-beam']},
 {id:'crown-sky',idField:'effectId',folder:'crown-sky-v03',sheet:'card-attacks',version:'v03',
  receipt:'rayon-des-couronnes-v03',parts:['celestial-crown']},
 {id:'star-omens',idField:'effectId',folder:'star-omens-v01',sheet:'card-attacks',
  receipt:'tirs-et-presages-v01',parts:['omen']},
 {id:'spectral-harassment',idField:'effectId',folder:'spectral-v01',sheet:'card-attacks',
  receipt:'tir-spectral-v01',parts:['harass']},
 {id:'painted-wards',idField:'effectId',folder:'protection-v02',sheet:'effect-library',
  receipt:'protections-peintes-v02',version:'v02',parts:['crown','wall','wings']},
 {id:'spell-protection',idField:'effectId',folder:'protection-v01',sheet:'effect-library',
  receipt:'protections-peintes-v01',parts:['shell']},
 {id:'painted-healing',idField:'effectId',folder:'healing-v02',sheet:'effect-library',
  receipt:'soins-peints-v02',version:'v02',parts:['breath','concord','pact']},
 {id:'spell-healing',idField:'effectId',folder:'healing-v01',sheet:'effect-library',
  receipt:'soins-peints-v01',parts:['halo']},
 {id:'spell-immobilization',idField:'effectId',folder:'immobilization-v01',sheet:'card-attacks',
  receipt:'entraves-peintes-v01',parts:['tangle','frosthit']},
 {id:'painted-bindings',idField:'effectId',folder:'immobilization-v02',sheet:'card-attacks',version:'v02',
  receipt:'entraves-peintes-v02',parts:['ivy','roots','frost']},
 {id:'silence-mist',idField:'effectId',folder:'silence-v01',sheet:'card-attacks',
  receipt:'mutisme-peint-v01',parts:['mute']},
 {id:'board-traps',idField:'effectId',folder:'traps-v01',sheet:'card-attacks',
  receipt:'pieges-peints-v01',parts:['snare']},
 {id:'runic-trap',idField:'effectId',folder:'traps-v02',sheet:'card-attacks',
  receipt:'pieges-peints-v02',version:'v02',parts:['rune','burst']},
 {id:'amethyst-portal',idField:'effectId',folder:'portals-v02',sheet:'card-attacks',
  receipt:'portail-amethyste-v02',version:'v02',parts:['amethyst']},
 {id:'sapphire-portal',idField:'effectId',folder:'portals-v02',sheet:'card-attacks',
  receipt:'portail-saphir-v02',version:'v02',parts:['sapphire']},
 {id:'painted-portals',idField:'effectId',folder:'portals-v01',sheet:'card-attacks',
  receipt:'portails-peints-v01',parts:['rift']},
 {id:'spell-rallies',idField:'effectId',folder:'rally-v02',sheet:'effect-library',
  receipt:'ralliements-peints-v02',version:'v02',parts:['horn','banner']},
 {id:'painted-rally',idField:'effectId',folder:'rally-v01',sheet:'effect-library',
  receipt:'ralliements-peints-v01',parts:['surge']},
 {id:'tempo-hourglass',idField:'effectId',folder:'tempo-v01',sheet:'effect-library',
  receipt:'sablier-du-temps-v01',parts:['hourglass']},
 {id:'ranger-draw',idField:'effectId',folder:'ranger-draw-v01',sheet:'effect-library',
  receipt:'preparation-pisteur-v01',parts:['draw-light']},
 {id:'painted-storm',idField:'effectId',folder:'storm-v01',sheet:'card-attacks',
  receipt:'orages-peints-v01',parts:['bolt','rune-impact','obsidian-impact']},
 {id:'unit-gestures',idField:'effectId',folder:'unit-gestures-v01',sheet:'unit-gestures',
  receipt:'gestes-premier-lot-v01',parts:['sword','claw','dust']},
 {id:'guardian-gestures',idField:'effectId',folder:'guardian-gestures-v01',sheet:'guardian-gestures',
  receipt:'gestes-de-garde-v01',parts:['ward','stone','crystal','steel']},
 {id:'guardian-strikes',idField:'effectId',folder:'guardian-strikes-v01',sheet:'guardian-gestures',
  receipt:'frappes-des-gardiens-v01',parts:['fist','edge','bash']},
 {id:'estoc',idField:'effectId',folder:'estoc-v01',sheet:'unit-gestures',
  receipt:'estoc-v01',parts:['thrust']},
];

export function embedCombatArtwork(root,sheets) {
 for(const {id,idField,folder,sheet:sheetName,receipt:receiptName,parts,version='v01'} of EFFECTS){
  const sheet=sheets.find(item=>item.file===`styles/battle/${sheetName}.css`);
  const receipt=JSON.parse(fs.readFileSync(path.join(root,`docs/approvals/${receiptName}.json`),'utf8'));
  if(!sheet||receipt[idField]!==id||receipt.version!==version||
     receipt.approval.scope!=='test en PR'||Object.keys(receipt.assets).length!==parts.length){
   throw Error('Reçu d’effet de combat invalide : '+id);
  }
  for(const part of parts){
   const asset=receipt.assets[part];
   const target=`assets/combat-effects/${folder}/${part}.webp`;
   const bytes=fs.readFileSync(path.join(root,target));
   if(asset?.target!==target||!asset.source.sha256||bytes.length!==asset.bytes||
      createHash('sha256').update(bytes).digest('hex')!==asset.sha256){
    throw Error(`Empreinte d’effet incorrecte : ${id}/${part}`);
   }
   const url=`url("../../${target}")`;
   if(sheet.css.split(url).length!==2)throw Error(`Effet non relié : ${id}/${part}`);
   sheet.css=sheet.css.replace(url,`url("data:image/webp;base64,${bytes.toString('base64')}")`);
  }
 }
 if(sheets.some(({css})=>css.includes('../../assets/combat-effects/')))throw Error('Effet de combat non catalogué');
}
