import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const groups=JSON.parse(read('scripts/ci_browser_groups.json'));

// Inventaire indépendant des suites, y compris celles ajoutées après le découpage du workflow.
const suites=`astravelle concorde spell_targeting combat_fx card_study deployment card_preview art_reset
 developer_lab maintenance collection evolution_trials milicien aube sylve ombre forge ether spells
 class_skills_v28 new_game_legibility_v211 battle_control_v29 illustrated_pilot_v3 card_capabilities
 arena_v211 combat_fullscreen_v211 painted_arena save_integrity_v211 campaign_difficulty`.trim().split(/\s+/).map(n=>'tests/browser_'+n+'.py');

test('CI : les suites prévues et les quatre parties des épreuves passent exactement une fois',()=>{
 const commands=Object.values(groups).flat();
 assert.deepEqual([...new Set(commands.map(c=>c[0]))].sort(),suites.sort());
 assert.equal(commands.length,32);assert.equal(new Set(commands.map(c=>JSON.stringify(c))).size,32);
 for(const suite of suites.filter(p=>!p.endsWith('evolution_trials.py')))assert.equal(commands.filter(c=>c[0]===suite).length,1,suite);
 const result=spawnSync('python3',['tests/ci_pipeline_test.py'],{encoding:'utf8'});
 assert.equal(result.status,0,result.stdout+'\n'+result.stderr);
});

test('CI : toutes les vérifications moteur restent actives une seule fois et la classification documentaire reste restrictive',()=>{
 const workflow=read('.github/workflows/test.yml');
 for(const command of ['npm test','npm run test:parity','npm run build\n','sha256sum JOUER.html > "$RUNNER_TEMP/offline.sha256"','sha256sum --check "$RUNNER_TEMP/offline.sha256"','npm run control-balance','npm run arena-balance'])assert.equal(workflow.split(command).length-1,1,command);
 assert.match(workflow,/fail-fast: false/);assert.match(workflow,/timeout-minutes: 30$/m);
 const matrix=workflow.match(/^ +group: \[([^\]]+)\]$/m);
 assert.ok(matrix,'Matrice de groupes absente');
 assert.deepEqual(matrix[1].split(',').map(name=>name.trim()).sort(),Object.keys(groups).sort());
 assert.equal(Number(workflow.match(/^ +max-parallel: (\d+)$/m)?.[1]),Object.keys(groups).length);
 assert.match(workflow,/run: node scripts\/ci_change_scope.mjs/);
 assert.doesNotMatch(workflow,/continue-on-error|pull_request_target|secrets\./);
 assert.match(workflow,/contents: read/);
 assert.equal((workflow.match(/python3 -m pip install/g)||[]).length,1);
 assert.equal((workflow.match(/playwright install --with-deps chromium/g)||[]).length,1);
 assert.match(workflow,/persist-credentials: false/);
 assert.match(workflow,/name: apercu-\$\{\{ matrix.group \}\}/);
});

test('CI : le verdict historique validation attend la matrice et refuse échec, annulation, saut et absence',()=>{
 const workflow=read('.github/workflows/test.yml'),gate=workflow.slice(workflow.indexOf('\n  validation:'));
 assert.match(gate,/needs: tests/);assert.match(gate,/if: \$\{\{ always\(\) \}\}/);
 assert.match(gate,/TEST_GROUPS_RESULT: \$\{\{ needs.tests.result \}\}/);
 // Le shell exact du workflow est exécuté, pas une copie de son algorithme.
 const shell=gate.split('        run: |\n')[1].split('\n      - name:')[0].split('\n').map(l=>l.slice(10)).join('\n');
 for(const [result,expected] of [['success',0],['failure',1],['cancelled',1],['skipped',1],['',1],['unexpected',1]]){
  const process=spawnSync('bash',['-e','-c',shell],{env:{...globalThis.process.env,TEST_GROUPS_RESULT:result},encoding:'utf8'});
  assert.equal(process.status,expected,result||'absent');
 }
});


test('CI : le contrôle documentaire de PR complète la validation sans changer ses statuts',()=>{
 const workflow=read('.github/workflows/test.yml');
 const gate=workflow.slice(workflow.indexOf('\n  validation:'));
 assert.match(gate,/needs: tests/);
 assert.match(gate,/run: node scripts\/check_pr_docs\.mjs/);
 assert.match(gate,/if: github\.event_name == 'pull_request'/);
});
