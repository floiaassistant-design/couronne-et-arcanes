// Deux générations indépendantes à partir des sources, sans export de référence dans Git.
import {execFileSync} from 'node:child_process';
import {readFileSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const root=fileURLToPath(new URL('../',import.meta.url));
const offline=new URL('../JOUER.html',import.meta.url);
const tracked=execFileSync('git',['ls-files','--','JOUER.html'],{cwd:root,encoding:'utf8'});
if(tracked)throw Error('JOUER.html est généré et ne doit pas être suivi dans Git.');
function generate(){
 rmSync(offline,{force:true});
 execFileSync(process.execPath,['scripts/build_standalone.mjs'],{cwd:root,stdio:'inherit'});
 const bytes=readFileSync(offline);
 if(!bytes.length)throw Error('Export vide.');
 return createHash('sha256').update(bytes).digest('hex');
}
const first=generate();
if(first!==generate())throw Error('Export hors ligne non reproductible.');
console.log('JOUER.html SHA-256',first);
