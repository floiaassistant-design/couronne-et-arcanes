import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync,copyFileSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

test('La production précède les tests moteur et navigateur sur un clone vierge',()=>{
 const {scripts}=JSON.parse(readFileSync('package.json'));
 assert.equal(scripts.pretest,'npm run build');
 assert.equal(scripts['prebuild:test'],'npm run build');
});

test('Distribution : export périmé, non reproductible, altéré ou réintroduit dans Git',t=>{
 const cwd=mkdtempSync(join(tmpdir(),'couronnes-'));
 t.after(()=>rmSync(cwd,{recursive:true,force:true}));
 const file=name=>join(cwd,name);
 const run=(cmd,...args)=>execFileSync(cmd,args,{cwd,stdio:'pipe',env:{...process.env,TMPDIR:cwd}});
 const build=()=>run(process.execPath,'scripts/build_web.mjs');
 const pack=()=>run(process.execPath,'scripts/package_web_artifact.mjs','a'.repeat(40),'b'.repeat(40));
 run('git','init','-q');
 for(const dir of ['scripts','src','styles','assets'])mkdirSync(file(dir));
 for(const name of ['build_web','verify_offline','package_web_artifact']){
  const path='scripts/'+name+'.mjs';
  copyFileSync(path,file(path));
 }
 for(const name of ['index.html','styles.css','JOUER.html'])writeFileSync(file(name),'ancien');
 const compiler=file('scripts/build_standalone.mjs');
 const generate=code=>writeFileSync(compiler,"import fs from 'node:fs';fs.writeFileSync('JOUER.html',"+code+")");
 generate("'jeu'");
 build();
 assert.equal(readFileSync(file('dist/JOUER.html'),'utf8'),'jeu');
 pack();
 const receipt=JSON.parse(readFileSync(file('.openai/canonical-build.json')));
 assert.equal(receipt.offline_sha256,createHash('sha256').update('jeu').digest('hex'));
 writeFileSync(file('dist/JOUER.html'),'altéré');
 assert.throws(pack,/copie hors ligne/);
 generate("String(!fs.existsSync('flag'))+(fs.writeFileSync('flag','1')||'')");
 assert.throws(build,/non reproductible/);
 run('git','add','JOUER.html');
 assert.throws(build,/ne doit pas être suivi/);
});
