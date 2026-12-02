import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Le web charge les WebP locaux. L’export y substitue exactement les mêmes octets.
export function embedAstravelle(root,sheets) {
 const readJson=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
 const manifest=readJson('assets/astravelle-artwork.json');
 const sheet=sheets.find(item=>item.file==='styles/pages/astravelle-assets.css');
 if(!sheet||manifest.schemaVersion!==2||!Array.isArray(manifest.assets)||
    manifest.sourceRepo!=='floiaassistant-design/couronne-et-arcanes-art'||!manifest.sources){
  throw Error('Registre Astravelle invalide');
 }

 const receipts=new Map();
 for(const [name,source] of Object.entries(manifest.sources)){
  if(!/^[a-f0-9]{40}$/.test(source.commit)||
     !/^docs\/approvals\/astravelle-[a-z0-9-]+\.json$/.test(source.approvalRef)){
   throw Error('Source Astravelle invalide : '+name);
  }
  const receipt=readJson(source.approvalRef);
  if(receipt.sourceRepo!==manifest.sourceRepo||receipt.sourceCommit!==source.commit||
     !receipt.approvedBy||!receipt.license||!Array.isArray(receipt.assets)){
   throw Error('Reçu Astravelle invalide : '+name);
  }
  receipts.set(name,receipt);
 }

 const keys=new Set();
 for(const asset of manifest.assets){
  const key=asset.key;
  const receipt=receipts.get(asset.source);
  if(!/^[a-z0-9-]+$/.test(key)||keys.has(key)||asset.target!=='assets/astravelle/'+key+'.webp'||
     !receipt?.assets.some(entry=>entry.key===key&&entry.sha256===asset.sha256&&entry.sourceAsset===asset.sourceAsset)){
   throw Error('Actif Astravelle sans reçu : '+key);
  }
  const bytes=fs.readFileSync(path.join(root,asset.target));
  if(bytes.length!==asset.bytes||createHash('sha256').update(bytes).digest('hex')!==asset.sha256){
   throw Error('Empreinte Astravelle incorrecte : '+key);
  }
  const url='url("../../'+asset.target+'")';
  if(sheet.css.split(url).length!==2)throw Error('Actif Astravelle non relié : '+key);
  sheet.css=sheet.css.replace(url,'url("data:image/webp;base64,'+bytes.toString('base64')+'")');
  keys.add(key);
 }
 if(sheet.css.includes('../../assets/astravelle/'))throw Error('Actif Astravelle non catalogué');
}
