import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Le pilote sert les WebP locaux sur le site et les mêmes octets dans JOUER.html.
export function embedFirebolt(root,sheets) {
 const folder='assets/combat-effects/firebolt-v01';
 const sheet=sheets.find(item=>item.file==='styles/battle/firebolt.css');
 const receipt=JSON.parse(fs.readFileSync(path.join(root,'docs/approvals/lame-de-feu-pilote-v01.json'),'utf8'));
 const parts=['slash','trail','impact','embers'];
 if(!sheet||receipt.cardId!=='firebolt'||receipt.version!=='v01'||
    receipt.approval.scope!=='test en PR'||
    Object.keys(receipt.assets).length!==parts.length){
  throw Error('Reçu du pilote Lame de feu invalide');
 }
 for(const part of parts){
  const asset=receipt.assets[part];
  const target=`${folder}/${part}.webp`;
  const bytes=fs.readFileSync(path.join(root,target));
  if(asset?.target!==target||!asset.source.sha256||bytes.length!==asset.bytes||
     createHash('sha256').update(bytes).digest('hex')!==asset.sha256){
   throw Error('Empreinte Lame de feu incorrecte : '+part);
  }
  const url=`url("../../${target}")`;
  if(sheet.css.split(url).length!==2)throw Error('Effet Lame de feu non relié : '+part);
  sheet.css=sheet.css.replace(url,`url("data:image/webp;base64,${bytes.toString('base64')}")`);
 }
 if(sheet.css.includes('../../assets/combat-effects/'))throw Error('Effet de combat non catalogué');
}
