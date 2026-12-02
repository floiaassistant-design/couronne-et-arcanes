"""Ascensions : deux combats UI complets, deux reprises, fusion et vraie invocation."""
import copy,json,subprocess
from pathlib import Path
from evolution_ci_plan import ascension_cases
from browser_ether_divine import run_ether_divine_case,run_ether_flight_case,run_ether_impact_case,run_last_ether_divines_case

ROOT=Path(__file__).resolve().parents[1]
SAVE='couronnes_arcanes_v1'
BATTLE='couronnes_arcanes_bataille_v1'
SCENARIOS={f:json.loads(subprocess.check_output(['node','tests/fixtures/ascension-scenarios.mjs','--json']+(['--'+f] if f!='aube' else []),cwd=ROOT)) for f in ['aube','sylve','ombre','forge','ether']}

async def run_forge_tactical_case(browser,config,address,profile,rank,make_case,click,stored):
    fixture=json.loads(subprocess.check_output(['node','tests/fixtures/forge-tactical-battle.mjs',json.dumps(profile),rank],cwd=ROOT))
    touch=config['touch'];ctx,page,errors,external=await make_case(browser,fixture,config['viewport'],touch=touch,url=address,terminal=fixture['battle'])
    await page.locator('.combat-screen').wait_for()
    await page.clock.install(time='2026-11-03T00:00:00Z');await page.clock.pause_at('2026-11-03T00:00:01Z')
    await click(page.locator('[data-action="end-turn"]'),touch)
    b=await stored(page,BATTLE);units={u['uid']:u for row in b['board'] for u in row if u};sources=fixture['sources'];targets=fixture['targets']
    expected=1 if rank=='divine' else 2
    assert units[sources['mechanist']]['calibration']['ignoreArmor']==expected
    assert units[sources['engineer']]['temporaryArmor']['amount']==expected
    assert units[targets['secondary']]['armorPenalty']['amount']==expected
    assert units[targets['mark']]['hp']==3
    assert (units[targets['mark']].get('spotMark') or {}).get('remaining',0)==(0 if rank=='divine' else 1)
    assert units[sources['cannon']]['spottingReadyRound']==6
    assert units[targets['poison']]['poisonOrigin']['uid']==sources['alchemist']
    for uid,word in [(sources['mechanist'],'Calibrage'),(sources['engineer'],'Blindage'),(targets['secondary'],'Armure −')]:
        card=page.locator(f'.board-card[data-unit-id="{uid}"]')
        if touch:await card.tap()
        else:await card.hover()
        assert word in await page.locator('#hand-card-inspection').inner_text()
        await page.keyboard.press('Escape')
    await page.reload();await page.locator('.combat-screen').wait_for();assert await stored(page,BATTLE)==b
    await page.clock.run_for(1000)
    await page.wait_for_function("()=>{const b=JSON.parse(localStorage.getItem('couronnes_arcanes_bataille_v1'));return b?.round===4&&b.phase==='player'}")
    await click(page.locator('[data-action="end-turn"]'),touch)
    b=await stored(page,BATTLE);units={u['uid']:u for row in b['board'] for u in row if u}
    assert units[sources['alchemist']]['catalysisReadyRound']==7
    assert units[targets['poison']]['poisonTurns']==0
    assert units[targets['poison']]['hp']==(2 if rank=='divine' else 1)
    await page.screenshot(path=f'/tmp/ca-forge-tactical-{config["label"]}-{rank}.png')
    await page.reload();await page.locator('.combat-screen').wait_for();assert await stored(page,BATTLE)==b
    assert await stored(page)==fixture['profile'];assert not errors,errors;assert not external,external
    await ctx.close()
    print(f'Forge tactique {config["label"]} {rank}: Calibrage/Blindage, Fracture, Repérage allié et Catalyse réels, deux tours et reprise PASS',flush=True)

async def run_golem_case(browser,config,address,profile,rank,make_case,click,stored):
    fixture=json.loads(subprocess.check_output(['node','tests/fixtures/golem-battle.mjs',json.dumps(profile),rank],cwd=ROOT))
    touch=config['touch'];ctx,page,errors,external=await make_case(browser,fixture,config['viewport'],touch=touch,url=address,terminal=fixture['battle'])
    await page.locator('.combat-screen').wait_for()
    await page.clock.install(time='2026-11-04T00:00:00Z');await page.clock.pause_at('2026-11-04T00:00:01Z')
    assert (await stored(page,BATTLE))['heroes']['p']['shield']==0
    await click(page.locator('[data-action="end-turn"]'),touch)
    await page.clock.run_for(1000)
    await page.wait_for_function("()=>{const b=JSON.parse(localStorage.getItem('couronnes_arcanes_bataille_v1'));return b?.round===2&&b.phase==='player'}")
    b=await stored(page,BATTLE);u=next(u for row in b['board'] for u in row if u and u['uid']==fixture['golemUid'])
    assert (u['hp'],u['lastGuardWardRound'],b['heroes']['p']['shield'])==(fixture['maxhp']-1,1,1)
    assert b['heroes']['p']['hp']==b['heroes']['p']['maxhp'] and any('intercepte' in t for t in b['log'])
    card=page.locator(f'.board-card[data-unit-id="{u["uid"]}"]')
    if touch:await card.tap()
    else:await card.hover()
    for phrase in ['Cœur runique','plafond 20','une fois par tour']:assert phrase in await page.locator('#hand-card-inspection').inner_text()
    await page.screenshot(path=f'/tmp/ca-forge-golem-{config["label"]}-{rank}.png')
    assert await stored(page)==fixture['profile']
    await page.reload();await page.locator('.combat-screen').wait_for();assert await stored(page,BATTLE)==b
    assert not errors,errors;assert not external,external
    await ctx.close()
    print(f'Golem {config["label"]} {rank}: fusion réelle, interception de couronne, Cœur +1, fiche et reprise PASS',flush=True)

async def run_ascension_cases(browser,part,url,*,make_case,click,select,replay,stored,faction='aube'):
    for config in ascension_cases(part):
        label,touch=config['label'],config['touch']
        s=SCENARIOS[faction][config['index']%len(SCENARIOS[faction])]
        rank=s['trial']['to']
        card_id,atk,hp={
            'aube':('dawnbastion',7 if rank=='divine' else 9,14),
            'sylve':('thorn',5,9),
            'ombre':('bone',6,9),
            'forge':('drill',5,10),
            'ether':('seer',5,8) if rank=='divine' else ('aetherknight',7,14),
        }[faction]
        address=url if label=='web' else None
        locked=copy.deepcopy(s);locked['profile']['completed']=[]
        ctx,page,errors,_=await make_case(browser,locked,config['viewport'],touch=touch,url=address)
        await click(page.locator('#nav [data-page="trials"]'),touch)
        tile=page.locator(f'[data-trial-id="{s["id"]}"]')
        assert await tile.locator('[data-action="trial-start"]').is_disabled()
        assert await page.locator('.trial-card').count()==4 and await page.locator('.ascension-card').count()==10
        assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert not errors,errors
        await ctx.close()
        failure=None if config['full'] else 'profile' if label=='landscape' else 'cleanup'
        ctx,page,errors,external=await make_case(browser,s,config['viewport'],touch=touch,url=address,terminal=None if config['full'] else s['terminal'],failure=failure)
        if config['full']:
            await click(page.locator('#nav [data-page="trials"]'),touch)
            tile=page.locator(f'[data-trial-id="{s["id"]}"]')
            assert await tile.locator('[data-action="trial-start"]').is_enabled()
            await tile.scroll_into_view_if_needed()
            await page.screenshot(path=f'/tmp/ca-evolution-ascension-{faction}-{label}.png')
            await click(tile.locator('[data-action="trial-start"]'),touch)
            snapshot=await stored(page,BATTLE);assert snapshot['trialChallenge']['version']==2
            await click(page.locator('.trial-combat-objective summary'),touch)
            assert await page.locator('.trial-objective-panel li').count()==4
            await page.screenshot(path=f'/tmp/ca-evolution-ascension-objective-{faction}-{label}.png')
            await click(page.locator('.trial-combat-objective summary'),touch)
            await page.reload();await page.locator('.combat-screen').wait_for();assert await stored(page,BATTLE)==snapshot
            await replay(page,s,touch,result_title='Ascension accomplie')
        else:
            if failure=='profile':
                assert await stored(page)==s['profile']
                assert not (await stored(page,BATTLE)).get('progressionGranted')
                await click(page.locator('.combat-menu-link'),touch)
                await click(page.locator('#nav [data-page="trials"]'),touch)
                assert await page.locator('[data-action="trial-start"]:enabled').count()==0
            else:
                assert (await stored(page))['completedTrials']==s['expected']['completedTrials']
                assert await stored(page,BATTLE) is not None
            await page.evaluate("localStorage.setItem('evolution-test-failure','')")
            await page.reload()
        result=await stored(page)
        assert {k:v for k,v in result.items() if k!='lastBattleSettlementId'}==s['expected']
        assert result['deck']==s['profile']['deck'] and result['collection']==s['profile']['collection']
        assert result['evolvedCollection']==s['profile']['evolvedCollection']
        assert result['completedTrials'].count(s['id'])==1
        assert await stored(page,BATTLE) is None
        exit_button=page.locator('.modal [data-action="trial-exit"][data-page="trials"]')
        if await exit_button.count():
            await click(exit_button,touch)
        else:
            if await page.locator('.combat-menu-link').is_visible():
                await click(page.locator('.combat-menu-link'),touch)
            await click(page.locator('#nav [data-page="trials"]'),touch)
        assert await page.locator(f'[data-trial-id="{s["id"]}"] [data-action="trial-start"]').is_disabled()
        await page.reload();assert await stored(page)==result
        await click(page.locator('#nav [data-page="alchemy"]'),touch)
        target=card_id+':'+s['trial']['to']
        recipe=page.locator(f'[data-fusion-id="{target}"]')
        assert await recipe.locator('button').is_enabled(),await recipe.inner_text()
        await click(recipe.locator('button'),touch)
        assert '3 exemplaires' in await page.locator('.modal').inner_text()
        assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        await page.screenshot(path=f'/tmp/ca-evolution-ascension-fusion-{faction}-{label}.png')
        await click(page.locator('.modal [data-action="close-modal"]'),touch);assert await stored(page)==result
        await click(recipe.locator('button'),touch)
        await page.locator('.modal [data-action="evolution-fusion-confirm"]').dblclick()
        fused=await stored(page);assert fused['evolvedCollection'][target]==1
        source=card_id+':'+s['trial']['from']
        if faction=='aube' and s['trial']['from']=='légendaire':assert fused['collection'][card_id]==result['collection'][card_id]-3
        else:assert fused['evolvedCollection'][source]==result['evolvedCollection'][source]-3
        for key in ['gold','shards','heroXp','completed','completedTrials','deck']:assert fused[key]==result[key],key
        await click(page.locator('#nav [data-page="collection"]'),touch)
        if faction!='aube':await click(page.locator(f'[data-action="collection-faction"][data-id="{faction}"]'),touch)
        row=page.locator(f'[data-collection-character="{card_id}"]')
        assert await row.locator('td').count()==6
        assert 'Possédée ×1' in await row.locator(f'[data-collection-rarity="{s["trial"]["to"]}"]').inner_text()
        await click(page.locator('#nav [data-page="deck"]'),touch)
        await click(page.locator(f'[data-deck-card="{target}"] [data-action="deck-add"]'),touch)
        final=await stored(page);assert {'id':card_id,'rarity':s['trial']['to']} in final['deck']
        await click(page.locator('#nav [data-page="guide"]'),touch)
        async with page.expect_download() as info:await click(page.locator('[data-action="export-save"]'),touch)
        exported=json.loads(Path(await (await info.value).path()).read_text());assert exported==final
        await page.locator('#import-file').set_input_files({'name':'ascension.json','mimeType':'application/json','buffer':json.dumps(exported).encode()})
        await page.locator('#view #citadel-title').wait_for();assert await stored(page)==final
        seed=int(subprocess.check_output(['node','--input-type=module','-e',"import {createBattle} from './src/engine.js';import {CAMPAIGN} from './src/data.js';const p=JSON.parse(process.argv[1]);for(let s=1;s<=1000;s++){if(createBattle(p,CAMPAIGN[0],s).heroes.p.hand.some(c=>c.id===process.argv[3]&&c.rarity===process.argv[2])){console.log(s);break}}",json.dumps(final),s['trial']['to'],card_id],cwd=ROOT))
        await page.evaluate('(seed)=>{Date.now=()=>seed}',seed)
        await click(page.locator('#nav [data-page="campaign"]'),touch)
        await click(page.locator('[data-action="start-mission"][data-id="01"]'),touch)
        for _ in range(3):
            b=await stored(page,BATTLE);await click(page.locator('[data-action="end-turn"]'),touch)
            await page.wait_for_function('''([key,n])=>{const b=JSON.parse(localStorage.getItem(key));return b?.phase==='player'&&b.round>n}''',arg=[BATTLE,b['round']])
        b=await stored(page,BATTLE);index=next(i for i,h in enumerate(b['heroes']['p']['hand']) if h['id']==card_id and h.get('rarity')==s['trial']['to'])
        assert b['heroes']['p']['hand'][index]['wait']==0
        await select(page,index,touch)
        await click(page.locator('[data-action="deploy"][data-lane="0"][data-col="1"]'),touch)
        snapshot=await stored(page,BATTLE);unit=snapshot['board'][0][1]
        assert (unit['id'],unit['rarity'],unit['atk'],unit['maxhp'])==(card_id,rank,atk,hp)
        if card_id=='aetherknight':
            card=page.locator(f'.board-card[data-unit-id="{unit["uid"]}"]')
            if touch:await card.tap()
            else:await card.hover()
            assert 'Conquête céleste' in await page.locator('#hand-card-inspection').inner_text()
        if faction=='aube':assert unit['arrivalResolved'] and snapshot['heroes']['p']['shield']==3
        await page.reload();await page.locator('.combat-screen').wait_for();assert await stored(page,BATTLE)==snapshot
        if faction=='forge':
            fixture=json.loads(subprocess.check_output(['node','tests/fixtures/foreur-battle.mjs',json.dumps(final),card_id,s['trial']['to']],cwd=ROOT))
            await page.evaluate('([k,b])=>localStorage.setItem(k,JSON.stringify(b))',[BATTLE,fixture['battle']])
            await page.reload();await page.locator('.combat-screen').wait_for()
            await page.clock.install(time='2026-11-03T00:00:00Z');await page.clock.pause_at('2026-11-03T00:00:01Z')
            await click(page.locator('[data-action="end-turn"]'),touch)
            active=await stored(page,BATTLE);foreur=active['board'][0][1]
            assert foreur['barrierDrillReadyRound']==4
            assert (foreur.get('barrier') or 0)==(2 if s['trial']['to']=='éveillée' else 0)
            assert not any(u and u['uid']==fixture['plan']['targetUid'] for row in active['board'] for u in row)
            await page.reload();await page.locator('.combat-screen').wait_for();assert await stored(page,BATTLE)==active
        await click(page.locator('.combat-menu-link'),touch)
        await click(page.locator('#nav [data-page="alchemy"]'),touch)
        assert await page.locator('[data-fusion-id] button:enabled').count()==0
        await click(page.locator('#nav [data-page="trials"]'),touch)
        assert 'Fusions débloquées' in await page.locator(f'[data-trial-id="{s["id"]}"]').inner_text()
        assert await stored(page)==final
        assert not await page.evaluate("'profile' in window||'battle' in window")
        assert not errors,errors
        assert not external,external
        await ctx.close()
        print(f'Ascension {faction} {label}: {s["trial"]["to"]}, {"combat UI complet" if config["full"] else "reprise après panne"}, déblocage sans cadeau, fusion, export/import et vraie invocation/reprise PASS',flush=True)
        if faction=='forge':
            await run_forge_tactical_case(browser,config,address,final,s['trial']['to'],make_case,click,stored)
            await run_golem_case(browser,config,address,final,s['trial']['to'],make_case,click,stored)
        if faction=='ether':
            await run_ether_divine_case(browser,config,address,final,make_case,click,stored)
            await run_ether_flight_case(browser,config,address,make_case,click,stored)
            await run_ether_impact_case(browser,config,address,make_case,click,stored)
            await run_last_ether_divines_case(browser,config,address,make_case,click,stored)
