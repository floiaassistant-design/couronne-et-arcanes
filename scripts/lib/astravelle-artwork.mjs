import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Le web charge les WebP locaux. L’export y substitue exactement les mêmes octets.
export function embedAstravelle(root,sheets) {
 const readJson=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
 const manifest=readJson('assets/astravelle-artwork.json');
 const sheet=sheets.find(item=>item.file==='styles/pages/astravelle-assets.css');
 if(!sheet||manifest.schemaVersion!==1||!Array.isArray(manifest.assets)||
    manifest.sourceRepo!=='floiaassistant-design/couronne-et-arcanes-art'||
    !/^[a-f0-9]{40}$/.test(manifest.sourceCommit)||
    manifest.approvalRef!=='docs/approvals/astravelle-v04.json')throw Error('Registre Astravelle invalide');
 const receipt=readJson(manifest.approvalRef);
 if(receipt.sourceCommit!==manifest.sourceCommit||!receipt.approvedBy||!receipt.license)throw Error('Reçu Astravelle invalide');
 const keys=new Set();
 for(const asset of manifest.assets){
  const key=asset.key;
  if(!/^[a-z0-9-]+$/.test(key)||keys.has(key)||asset.target!=='assets/astravelle/'+key+'.webp'||
     !receipt.assets?.some(entry=>entry.key===key&&entry.sha256===asset.sha256&&entry.sourceAsset===asset.sourceAsset)){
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
