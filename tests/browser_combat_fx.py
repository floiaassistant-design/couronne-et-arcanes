from browser_spell_actions import target_spell
"""Actions réelles, images intermédiaires, exactitude et reprise sans réseau."""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
KEY='couronnes_arcanes_bataille_v1'
SETUP=r'''()=>{
 const unit=(uid,side,extra={})=>({uid,id:'militia',side,atk:4,hp:8,maxhp:8,armor:0,ranged:false,ability:'none',stun:0,poison:0,poisonTurns:0,...extra});
 battle.board=battle.board.map(row=>row.map(()=>null));battle.round=1;battle.phase='player';battle.status='active';battle.turnFlow='alternating';battle.nextUnitId=1000;
 for(const h of Object.values(battle.heroes))Object.assign(h,{hp:100,maxhp:100,hand:[],deck:[],discard:[],cardsPlayed:0});
 battle.board[0][4]=unit(900,'p');battle.board[0][5]=unit(901,'e',{hp:2,maxhp:5,armor:2});
 persistBattle();render();
}'''
LOT_SCENARIO=r'''({id,charged=false,knockback=false,blocked=false})=>{
 const source=battle.board[0][4],target=battle.board[0][5];
 Object.assign(source,{id,ability:id==='wolf'?'haste':'none',atk:4});
 Object.assign(target,{id:'bone',hp:20,maxhp:20,armor:0,stun:9});
 if(charged){battle.board[0][2]=source;battle.board[0][4]=null;}
 if(knockback)source.rarity='légendaire';
 if(blocked)battle.board[0][6]={...target,uid:902};
 persistBattle();render();
}'''
DAWN_HEAL_SCENARIO=r'''({healer,mode,enemy=false})=>{
 const row=battle.board[0],source=row[enemy?5:4],target=row[enemy?4:5],other=healer==='cleric'?1:0;
 const ally={...source,id:'militia',uid:902,ability:'none',rarity:'commun',stun:9,hp:mode==='full'?10:4,maxhp:10,armor:0};
 if(mode==='capped')Object.assign(ally,{barrier:2,abilityBarriers:{healBarrier:2}});
 Object.assign(source,{id:healer,rarity:'éveillée',ability:'heal',hp:12,maxhp:12});
 if(mode==='silenced')source.silenceUntil=4;
 Object.assign(target,{id:'bone',armor:0,hp:20,maxhp:20,stun:9});
 battle.board[other][enemy?6:3]=ally;
 persistBattle();render();
 return {lane:other,col:enemy?6:3,target:enemy?4:5};
}'''
ANCIENT_GUARD_SCENARIO=r'''({guardian,mode,enemy=false})=>{
 const row=battle.board[0],attacker=row[enemy?5:4],target=row[enemy?4:5];
 const guarding=mode==='guard'||mode==='riposte';
 const keeper=guarding?target:attacker;
 Object.assign(keeper,{id:guardian,rarity:'éveillée',ability:'armor',armor:0,hp:20,maxhp:20});
 Object.assign(guarding?attacker:target,{id:'bone',armor:0,hp:20,maxhp:20,stun:guarding?0:9});
 if(guarding)keeper.stun=9;
 const col=enemy?4:5;
 if(mode==='guard'){
  const end=row.length-2;
  row.fill(null);row[enemy?1:end]=attacker;
  battle.board[1][enemy?2:end-1]=keeper;
 }
 persistBattle();render();
 return {target:mode==='guard'?(enemy?2:row.length-3):col,keeper:keeper.uid,attacker:attacker.uid};
}'''
GUARD_SCENARIO=r'''({guardian,mode})=>{
 const left=battle.board[0][4],right=battle.board[0][5];
 const attacker=mode==='enemy'?right:left,defender=mode==='enemy'?left:right;
 Object.assign(attacker,{hp:20,maxhp:20,armor:0});
 Object.assign(defender,{id:'bone',hp:20,maxhp:20,armor:0,stun:9});
 if(mode==='attack'||mode==='enemy')attacker.id=guardian;
 else {
  Object.assign(attacker,{id:'archer',ranged:true,ability:'ranged'});
  Object.assign(defender,{id:guardian,rarity:'légendaire'});
 }
 if(mode==='interposed'){
  battle.board[0][4]=battle.board[0][5]=null;
  battle.board[0][9]=attacker;battle.board[0][10]=defender;
 }
 persistBattle();render();
}'''
SWORD_SCENARIO=r'''({id,riposte=false})=>{
 const player=battle.board[0][4],enemy=battle.board[0][5];
 const abilities={militia:'',scoutcaptain:'inspire',paladin:'armor',nightblade:'pierce',sylvan_trapper:'trapper'};
 Object.assign(player,{id:riposte?'bone':id,ability:riposte?'none':abilities[id],hp:20,maxhp:20});
 Object.assign(enemy,{id:riposte?id:'bone',ability:riposte?abilities[id]:'none',hp:20,maxhp:20,armor:2,stun:9});
 persistBattle();render();
}'''
SHOT_SCENARIO=r'''({id,enemy=false})=>{
 const left=battle.board[0][4],right=battle.board[0][5];
 const shooter=enemy?right:left,target=enemy?left:right;
 Object.assign(shooter,{id,ranged:true,ability:'ranged',hp:20,maxhp:20,armor:0});
 Object.assign(target,{id:'bone',hp:20,maxhp:20,armor:2,stun:9});
 battle.board[0][5]=null;battle.board[0][6]=right;
 persistBattle();render();
}'''
WOODLAND_SCENARIO=r'''({id,enemy,mode})=>{
 const row=battle.board[0],attacker=row[enemy?5:4],target=row[enemy?4:5],ranged=id==='ranger';
 const from=enemy?7:4,to=from+(enemy?-1:1)*(ranged?2:1);
 Object.assign(attacker,{id,rarity:'divine',ranged,ability:ranged?'ranged':'poison'});
 if(mode==='spent')attacker.entangleUsed=true;
 if(mode==='silenced')attacker.silenceUntil=4;
 Object.assign(target,{id:'bone',hp:mode==='fatal'?1:20,maxhp:20,armor:0,stun:9});
 row.fill(null);row[from]=attacker;row[to]=target;
 persistBattle();render();return to;
}'''
BEAST_SCENARIO=r'''({id,mode,enemy=false})=>{
 const row=battle.board[0],source=row[enemy?5:4],target=row[enemy?4:5],dir=enemy?-1:1,from=enemy?7:3;
 const distance=mode==='flight'?3:mode==='stationary'?1:2,to=from+distance*dir,allyCol=from+(mode==='flight'?dir:-dir);
 Object.assign(source,{id,rarity:'éveillée',ability:'haste'});
 Object.assign(target,{id:'bone',armor:0,hp:20,maxhp:20,stun:9});
 const ally={...source,id:'cleric',uid:902,ability:'none',rarity:'rare',stun:9,hp:3};
 if(mode==='capped')Object.assign(source,{barrier:2,abilityBarriers:{chargeBarrier:2}});
 row.fill(null);row[from]=source;row[to]=target;row[allyCol]=ally;
 persistBattle();render();
 return {source:from+(distance-1)*dir,target:to,ally:allyCol};
}'''
WARD_CASES=[('dawnbastion','feather-cut','feather-burst'),('pixie','firefly-wave','thorn-burst'),('ironwraith','iron-punch','slag-burst')]

AZURE_SCENARIO=r'''({id,active})=>{
 const row=battle.board[0],source=row[4],target=row[5];
 Object.assign(source,{id,rarity:id==='vampire'?'épique':'éveillée',
   ability:{vampire:'lifesteal',tempest:'splash',seraph:'heal'}[id]});
 Object.assign(target,{id:'bone',armor:0,hp:20,maxhp:20,stun:9});
 if(id==='vampire'&&active)battle.heroes.p.hp=80;
 if(id==='tempest'){
  row[6]={...target,uid:902};
  battle.board[1][6]={...target,uid:903};
  if(!active)source.impactExtraReadyRound=4;
 }
 persistBattle();render();
}'''
AZURE_CASES=[('vampire','ruby-claw','ruby-burst'),('tempest','tempest-wave','tempest-burst'),('seraph','azure-cut','azure-burst')]

async def check_azure(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for card,gesture,burst in AZURE_CASES:
  for active in (True,False):
   await page.evaluate(SETUP)
   if card=='seraph' and active:
    await page.evaluate(BEAST_SCENARIO,dict(id=card,mode='flight',enemy=False))
   else:await page.evaluate(AZURE_SCENARIO,dict(id=card,active=active))
   await page.evaluate("""({gesture,burst})=>{
    window.observed={};
    const selectors={gesture:'.combat-card-attack-'+gesture,impact:'.impact-'+burst,arc:'.tempest-arc',
      drain:'.combat-fx-path.lifesteal',flight:'.combat-card-attack-wingbeat',heal:'.painted-heal'};
    window.watch=new MutationObserver(()=>{
     for(const [key,selector] of Object.entries(selectors)){
      const count=document.querySelectorAll(selector).length;
      if(count)observed[key]=Math.max(observed[key]||0,count);
     }
    });
    watch.observe(document.body,{childList:true,subtree:true});
   }""",dict(gesture=gesture,burst=burst))
   await page.locator('[data-action="end-turn"]').click()
   await page.wait_for_function('battle.round===2');await idle(page)
   seen=await page.evaluate('()=>{watch.disconnect();return observed}')
   expected=dict(gesture=1,impact=(3 if active else 2) if card=='tempest' else 1)
   if active:expected.update(dict(vampire=dict(drain=1),tempest=dict(arc=1),seraph=dict(flight=1,heal=1))[card])
   assert seen==({} if reduced else expected),(card,active,seen,expected,errors)
   assert not await page.locator('.combat-card-attack,.tempest-arc,.lifesteal').count()
   if card=='vampire':assert await page.evaluate('battle.heroes.p.hp')==(82 if active else 100)
 saved=await page.evaluate('(k)=>localStorage.getItem(k)',KEY)
 await page.reload();await idle(page)
 assert await page.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved
 assert not errors,errors
 await ctx.close();print('Obsidienne et Azur PASS',viewport,reduced,flush=True)

async def check_crescents(browser,viewport):
 ctx=await browser.new_context(viewport=viewport,offline=True)
 page=await ctx.new_page()
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for card,gesture in [('dawnbastion','feather-cut'),('graveknight','grave-cut'),('bone','bone-cut'),
                      ('spectre','wraith-cut'),('plague','scythe-cut'),('mist_inquisitor','mistblade'),('ranger','melee')]:
  for enemy in (False,True):
   await page.evaluate(SETUP)
   await page.evaluate(FORGE_SCENARIO,dict(id=card,enemy=enemy,capped=False))
   # Mesurer le dessin au contact, même si une autre action précède la frappe ennemie.
   await page.evaluate("""gesture=>{
    window.crescent=null;
    const observer=new MutationObserver(()=>{
     const node=document.querySelector('.combat-card-attack-'+gesture);
     if(!node)return;
     observer.disconnect();
     const animation=node.getAnimations()[0];
     animation.pause();animation.currentTime=420;
     const m=new DOMMatrix(getComputedStyle(node).transform);
     const center=m.transformPoint(new DOMPoint(node.offsetWidth/2,node.offsetHeight/2));
     window.crescent={forward:-m.a,centered:Math.hypot(center.x,center.y)<1};
     animation.play();
    });
    observer.observe(document.body,{childList:true,subtree:true});
   }""",gesture)
   await page.locator('[data-action="end-turn"]').click()
   await page.wait_for_function('window.crescent!==null',timeout=6500)
   result=await page.evaluate('window.crescent')
   assert result['centered'] and result['forward']*(-1 if enemy else 1)>.6,(card,enemy,result)
   await skip_if_playing(page);await idle(page)
 await ctx.close();print('Croissants PASS',viewport,flush=True)

async def check_crown_wards(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for card,gesture,burst in WARD_CASES:
  await page.evaluate(SETUP)
  await page.evaluate(FORGE_SCENARIO,dict(id=card,enemy=card=='pixie',capped=False))
  await page.locator('[data-action="end-turn"]').click()
  if not reduced:
   await page.locator('.combat-card-attack-'+gesture).wait_for(state='attached',timeout=4500)
   await assert_painted_attack(page,gesture)
   assert await page.locator('.impact-'+burst).count()==1
  await page.wait_for_function('battle.round===2');await idle(page)
  assert not await page.locator('.combat-card-attack').count()
 for card,shield in [('dawnbastion',0),('pixie',19),('ironwraith',20),('ironwraith',0)]:
  await page.evaluate(SETUP)
  await page.evaluate("""({card,shield})=>{
   battle.heroes.p.shield=shield;battle.heroes.p.hand=[{id:card,wait:0}];render();
   window.wardObserver?.disconnect();window.wards=0;
   window.wardObserver=new MutationObserver(records=>{
    for(const r of records)for(const n of r.addedNodes)if(n.classList?.contains('painted-protection'))wards++;
   });
   wardObserver.observe(document.body,{subtree:true,childList:true});
  }""",dict(card=card,shield=shield))
  await page.locator('.hand-card').click()
  await page.locator('[data-action="deploy"][data-col="3"][data-lane="0"]').click()
  if not reduced and shield<20:
   await page.locator('.painted-protection').wait_for(state='attached',timeout=3000)
  await idle(page)
  assert await page.evaluate('wards')==int(not reduced and shield<20),card
  assert await page.evaluate('battle.heroes.p.shield')==min(20,shield+3),card
 saved=await page.evaluate('(k)=>localStorage.getItem(k)',KEY)
 await page.reload();await idle(page)
 assert await page.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved
 assert not await page.locator('.painted-protection').count()
 assert not errors,errors
 await ctx.close();print('Protecteurs PASS',viewport,reduced,flush=True)

ROCK_SHADOW_SCENARIO=r'''({id,mode})=>{
 const row=battle.board[0],bear=id==='bear',enemy=bear||mode==='still';
 const source=row[enemy?5:4],target=row[enemy?4:5];
 const from=enemy?5:3,to=enemy?4:5;
 Object.assign(source,{id,rarity:bear?'éveillée':'épique',ability:bear?'armor':'haste',hp:16,maxhp:16,armor:0});
 Object.assign(target,{id:'bone',armor:0,hp:20,maxhp:20,stun:bear&&mode!=='normal'?0:9});
 if(mode==='shielded')source.barrier=5;
 row.fill(null);row[from]=source;row[to]=target;
 persistBattle();render();
 return {source:enemy?5:4,target:to};
}'''
VENOM_SCENARIO=r'''({id,mode,enemy=false})=>{
 const row=battle.board[0],source=row[enemy?5:4],target=row[enemy?4:5],alchemist=id==='alchemist';
 Object.assign(source,{id,rarity:alchemist?'divine':'éveillée',ability:'poison'});
 Object.assign(target,{id:'bone',armor:0,hp:mode==='spread'?5:20,maxhp:20,stun:9});
 if(mode==='silenced')source.silenceUntil=4;
 if(mode==='catalysis')Object.assign(target,{poison:1,poisonTurns:2,poisonOrigin:{uid:source.uid,side:source.side}});
 if(mode==='spread'){
  row[6]={...target,uid:902,hp:20};
  row[8]={...target,uid:903,hp:20};
 }
 persistBattle();render();
}'''
OMEN_SCENARIO=r'''({id,rank,enemy=false,cooldown=false})=>{
 const shooter=battle.board[0][enemy?6:4];
 if(rank)shooter.rarity=rank;
 if(cooldown)shooter[id==='seer'?'stillOmenReadyRound':'retaliatoryOmenReadyRound']=4;
 persistBattle();render();
}'''
SPECTRAL_SCENARIO=r'''({mode,enemy=false})=>{
 const origin=enemy?6:4,hit=enemy?4:6;
 const shooter=battle.board[0][origin],target=battle.board[0][hit];
 shooter.rarity=mode==='base'?'épique':['howl','protected'].includes(mode)?'éveillée':'divine';
 if(mode==='cooldown')shooter.harassReadyRound=4;
 if(mode==='fatal')target.hp=1;
 if(mode==='silenced')shooter.silenceUntil=4;
 if(mode==='protected')target.attackPenalty={amount:3,remaining:2,minimum:1};
 if(mode==='howl'||mode==='protected')battle.board[0][7]={...target,uid:902,attackPenalty:undefined};
 persistBattle();render();
}'''
ZONE_SCENARIO=r'''({enemy,ward,id,gap})=>{
 const row=battle.board[0], left=row[4], right=row[5];
 const attacker=enemy?right:left, target=enemy?left:right;
 row.fill(null);
 const sourceCol=enemy?8:4, first=enemy?7:5, second=6, beyond=enemy?4:8;
 Object.assign(attacker,{id,ability:'splash',hp:20,maxhp:20,armor:0});
 Object.assign(target,{id:'bone',hp:20,maxhp:20,armor:0,stun:9});
 row[sourceCol]=attacker;row[first]=target;
 if(!gap)row[second]={...target,uid:902,barrier:ward?3:0};
 row[beyond]={...target,uid:903};
 persistBattle();render();
}'''
FORGE_SCENARIO=r'''({id,enemy,capped})=>{
 const row=battle.board[0],attacker=row[enemy?5:4],target=row[enemy?4:5];
 Object.assign(attacker,{id,hp:20,maxhp:20,armor:0});
 Object.assign(target,{id:'bone',hp:20,maxhp:20,armor:0,stun:9});
 if(['engineer','banner','mechanist'].includes(id)){
  battle.round=3;
  row[enemy?6:3]={...attacker,id:'militia',uid:902,atk:capped?12:4,stun:9};
  battle.board[1][enemy?6:3]={...row[enemy?6:3],uid:903,atk:4};
 }
 persistBattle();render();
}'''
SYLVE_SCENARIO=r'''({id,enemy,purify})=>{
 const row=battle.board[0],attacker=row[enemy?5:4],target=row[enemy?4:5];
 Object.assign(attacker,{id,rarity:id==='dryad'?'légendaire':'éveillée',ability:'heal',hp:20,maxhp:20,armor:0});
 Object.assign(target,{id:'bone',hp:30,maxhp:30,armor:0,stun:9});
 const ally={...target,id:'militia',side:attacker.side,ability:'none',uid:902,hp:10,maxhp:20};
 if(purify)Object.assign(ally,{poison:1,poisonTurns:3,movementRoot:1});
 row[enemy?6:3]=ally;
 persistBattle();render();
}'''
async def idle(page):await page.wait_for_function("!document.querySelector('.combat-playing')")
async def skip_if_playing(page):
 # La lecture peut finir entre deux appels Playwright ; cliquer le contrôle
 # courant en une opération évite de viser un ancien bouton détaché.
 return await page.evaluate("""()=>{
  if(!document.querySelector('.combat-playing'))return false;
  const button=document.querySelector('[data-action="fx-skip"]');
  if(!button||button.hidden||button.disabled)throw Error('Passer indisponible pendant une lecture active');
  button.click();return true;
 }""")

async def assert_painted_attack(page,kind,delay=420):
 assert await page.locator('.combat-fx-path,.combat-fx-projectile').count()==0
 assert await page.locator('.combat-card-attack-impact').count()==1
 mechanics=await page.evaluate("""async ({kind,delay})=>{
  const sprite=document.querySelector('.combat-card-attack-'+kind);
  const impact=document.querySelector('.combat-card-attack-impact');
  const number=document.querySelector('.combat-fx-number.damage');
  const isEmbedded=async node=>{
   const style=getComputedStyle(node).backgroundImage;
   if(!style.startsWith('url("data:image/webp;base64,'))return false;
   const picture=new Image();picture.src=style.slice(5,-2);await picture.decode();
   return picture.naturalWidth===448;
  };
  if(!sprite||!impact||!number)return false;
  const effect=impact.getAnimations()[0].effect;
  const border=getComputedStyle(document.querySelector('.fx-target')).outlineStyle;
  return border==='none'&&effect.getKeyframes()[0].opacity==='0'
    &&effect.getTiming().delay===delay&&number.getAnimations()[0].effect.getTiming().delay===delay
    &&await isEmbedded(sprite)&&await isEmbedded(impact);
 }""",{'kind':kind,'delay':delay})
 assert mechanics,(kind,delay)

async def run(browser,label,viewport,reduced=False,off=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[];network=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:network.append(r.url) if r.url.startswith(('http:','https:')) else None)
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri());await page.locator('[data-action="welcome-start"]').click()
 await page.evaluate(SETUP)
 if off:await page.locator('[data-action="toggle-animations"]').click()
 await page.locator('[data-action="end-turn"]').click()
 if not reduced and not off:
  await page.wait_for_selector('.combat-playing')
  assert await page.locator('[data-unit-id="901"]').count()==1,'La cible doit rester visible pendant le coup fatal'
  assert await page.evaluate('battle.board[0][5]===null'),'Le moteur a déjà résolu le résultat réel'
  saved=json.loads(await page.evaluate('(k)=>localStorage.getItem(k)',KEY))
  assert saved['board'][0][5] is None and 'vfx' not in saved
  assert await page.locator('[data-action="end-turn"]').is_disabled()
  await page.evaluate("act('end-turn',{})")
  assert await page.evaluate('battle.round')==1
  await assert_painted_attack(page,'sword')
  assert '−2 PV' in await page.locator('.combat-action').inner_text()
  assert 'armure : 2' in await page.locator('.combat-action').inner_text()
  # Le défilement automatique doit amener la cible et ses vrais nombres dans l'écran.
  rect=await page.locator('[data-unit-id="901"]').bounding_box()
  assert rect['x']>=-2 and rect['x']+rect['width']<=viewport['width']+2,(label,rect)
  await page.wait_for_timeout(350)
  await page.screenshot(path=f'/tmp/ca-combat-fx-{label}.png')
  await page.locator('[data-action="fx-speed"]').click()
  assert await page.locator('[data-action="fx-speed"]').inner_text()=='×2'
  await skip_if_playing(page)
 await page.wait_for_function('battle.round===2');await idle(page)
 assert await page.locator('.combat-card-attack,.combat-unit-attack').count()==0
 assert await page.locator('[data-unit-id="901"]').count()==0
 assert await page.locator('[data-action="end-turn"]').is_enabled()
 await page.locator('.combat-intel>summary').click()
 assert await page.locator('.combat-recap li').count()>=2
 await page.locator('.combat-recap>summary').click()
 assert '−2 PV' in await page.locator('.combat-recap').inner_text(),await page.locator('.combat-recap').inner_text()
 saved=await page.evaluate('(k)=>localStorage.getItem(k)',KEY)
 await page.reload();assert await page.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved
 assert await page.locator('.combat-playing,.combat-fx-layer').count()==0
 # Mouvement : la vraie carte reste à l'origine, puis rejoint sa case réelle.
 if not reduced and not off:
  await page.evaluate(SETUP)
  pace=page.locator('[data-action="fx-speed"]')
  assert await pace.inner_text()=='×2'
  await pace.click()
  assert await pace.inner_text()=='×3'
  await pace.click()
  assert await pace.inner_text()=='×1'
  await page.evaluate("()=>{battle.board[0][5]=null;persistBattle();render()}")
  await page.locator('[data-action="end-turn"]').click();await page.wait_for_selector('.combat-playing')
  assert await page.locator('[data-unit-id="900"]').evaluate('(e)=>e.closest(".battle-cell").dataset.col')=='4'
  assert await page.evaluate('battle.board[0][5]?.uid')==900
  assert await page.locator('.combat-fx-path.travel').count()==1
  # Coupure pendant la lecture : reprendre le résultat sauvé, sans rejouer l'action.
  await page.reload()
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.locator('[data-unit-id="900"]').evaluate('(e)=>e.closest(".battle-cell").dataset.col')=='5'
 assert not errors,errors
 assert not network,network
 await ctx.close();print(f'Effets {label}: attaque réelle, armure, cible, verrou, journal, vitesse, reprise et hors ligne PASS')
async def assert_firebolt_mirror(page,direction):
 assert await page.evaluate("""direction=>{
  const slash=document.querySelector('.combat-firebolt-slash');
  const trail=document.querySelector('.combat-firebolt-trail');
  const impact=document.querySelector('.combat-firebolt-impact');
  const cssMatrix=node=>new DOMMatrix(getComputedStyle(node).transform);
  const handedness=({a,b,c,d})=>a*d-b*c;
  const matrix=cssMatrix(slash);
  const centered=new DOMPoint(slash.offsetWidth/2,slash.offsetHeight/2).matrixTransform(matrix);
  const travel=slash.getAnimations()[0].effect.getKeyframes().at(-1).translate;
  const [dx,dy=0]=travel.split(' ').map(parseFloat);
  const near=(a,b)=>Math.abs(a-b)<1;
  return handedness(matrix)<0&&handedness(cssMatrix(trail))>0
    &&near(centered.x,0)&&near(centered.y,0)&&Math.sign(dx)===direction
    &&near(parseFloat(slash.style.left)+dx,parseFloat(impact.style.left))
    &&near(parseFloat(slash.style.top)+dy,parseFloat(impact.style.top));
 }""",direction), 'Croissant en miroir, centré, qui atteint l’impact dans le bon sens'

async def check_effect_types(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri());await page.locator('[data-action="welcome-start"]').click()
 for kind in ['ranged','magic']:
  await page.evaluate(SETUP)
  await page.evaluate("kind=>{const e=battle.board[0][5];e.hp=e.maxhp=20;e.armor=0;if(kind==='ranged'){battle.board[0][6]=e;battle.board[0][5]=null;battle.board[0][4].ranged=true}else battle.board[0][4].ability='splash';persistBattle();render()}",kind)
  await page.locator('[data-action="end-turn"]').click()
  await page.wait_for_selector('.combat-card-attack-'+kind,state='attached')
  await assert_painted_attack(page,kind)
  assert ('Tir à distance' if kind=='ranged' else 'Attaque magique') in await page.locator('.combat-action').inner_text()
  await skip_if_playing(page);await page.wait_for_function('battle.round===2');await idle(page)
 # Une attaque retournée démarre de la droite et atteint sa cible à ×2.
 await page.evaluate(SETUP)
 await page.evaluate("""()=>{
  battle.board[0][4].stun=9;
  Object.assign(battle.board[0][5],{id:'spark',hp:20,maxhp:20,armor:0,ranged:true});
  persistBattle();render();
 }""")
 await page.locator('[data-action="fx-speed"]').click()
 await page.locator('[data-action="end-turn"]').click()
 shot=page.locator('.combat-fx-layer[data-side="e"] .combat-card-attack-magic')
 await shot.wait_for(state='attached')
 await assert_painted_attack(page,'magic',210)
 assert await shot.evaluate("""n=>parseFloat(n.getAnimations()[0].effect.getKeyframes().at(-1).translate)<0""")
 await skip_if_playing(page);await page.wait_for_function('battle.round===2');await idle(page)
 await page.locator('[data-action="fx-speed"]').click()
 assert await page.locator('[data-action="fx-speed"]').inner_text()=='×3'
 await page.locator('[data-action="fx-speed"]').click()
 assert await page.locator('[data-action="fx-speed"]').inner_text()=='×1'
 for card in ['firebolt','healing']:
  await page.evaluate(SETUP)
  await page.evaluate("id=>{battle.heroes.p.hand=[{id,wait:0}];if(id==='healing'){battle.board[0][5]=null;battle.board[0][4].hp=7;battle.heroes.p.hp=99}else battle.board[0][4]=null;persistBattle();render()}",card)
  await page.locator('.hand [data-action="select-card"]').click()
  await target_spell(page,0)
  if card=='firebolt':
   await page.wait_for_selector('.combat-firebolt-slash',state='attached')
   assert 'Lame de feu' in await page.locator('.combat-action').inner_text()
   assert await page.locator('.combat-firebolt').count()==4
   await assert_firebolt_mirror(page,1)
   assert await page.locator('.combat-fx-projectile.magic').count()==0
   assert await page.locator('.combat-fx-number.damage').text_content()=='−2 PV'
   assert await page.evaluate("""() => {
    const delay = selector => document.querySelector(selector).getAnimations()[0].effect.getTiming().delay;
    const impact = document.querySelector('.combat-firebolt-impact').getAnimations()[0].effect;
    return impact.getKeyframes()[0].opacity === '0'
      && impact.getTiming().delay === delay('.combat-fx-number.damage');
   }""")
  else:
   await page.wait_for_selector('.combat-fx-number.healing',state='attached')
   assert await page.locator('.combat-fx-number.healing').count()==2
   assert all('+1 PV' in x for x in await page.locator('.combat-fx-number.healing').all_text_contents())
  await idle(page)
 await page.evaluate(SETUP)
 await page.evaluate("()=>{battle.board[0][5]=null;Object.assign(battle.board[0][4],{hp:1,poison:2,poisonTurns:1});persistBattle();render()}")
 await page.locator('[data-action="end-turn"]').click()
 await page.wait_for_function("document.querySelector('.combat-action')?.textContent.includes('Poison')")
 assert '−1 PV' in await page.locator('.combat-action').inner_text()
 await skip_if_playing(page);await page.wait_for_function('battle.round===2');await idle(page)
 assert not errors,errors
 await ctx.close();print('Effets distincts : tir, magie, sort nommé, soins partiels et poison plafonné PASS')

async def check_firebolt_pilot(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 # Une Lame adverse choisie par l’IA, avec le lecteur à ×2.
 await page.evaluate(SETUP)
 await page.evaluate("""()=>{battle.board[0][5]=null;battle.heroes.e.hand=[{id:'firebolt',wait:0}];persistBattle();render()}""")
 await page.locator('[data-action="fx-speed"]').click()
 await page.locator('[data-action="end-turn"]').click()
 await page.wait_for_selector('.combat-fx-layer[data-side="e"] .combat-firebolt-impact',state='attached')
 await assert_firebolt_mirror(page,-1)
 timings=await page.evaluate("""()=>{
  const delay=selector=>document.querySelector(selector).getAnimations()[0].effect.getTiming().delay;
  return [delay('.combat-firebolt-impact'),delay('.combat-fx-number.damage')];
 }""")
 assert timings==[210,210],timings
 assert await page.locator('.combat-fx-number.damage').text_content()=='−4 PV'
 await page.wait_for_function('battle.round===2')
 await idle(page)
 assert await page.locator('.combat-firebolt').count()==0
 assert not errors,errors
 await ctx.close()
 print('Lame de feu adverse : mouvement peint à ×2, impact synchronisé et nettoyage PASS')
async def check_laboratory_integration(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-guide"]').click()
 snapshot=await page.evaluate("[localStorage.getItem('couronnes_arcanes_v1'),localStorage.getItem('couronnes_arcanes_bataille_v1')]")
 await page.locator('#nav [data-page="developer"]').click()
 await page.locator('[data-lab-field="cardId"]').select_option('militia')
 await page.locator('[data-lab-field="rarity"]').select_option('divine')
 await page.locator('[data-lab-field="level"]').select_option('2')
 await page.locator('[data-action="lab-start"]').click()
 await page.evaluate("()=>{battle.heroes.p.hand=[{id:'militia',wait:0}];battle.heroes.e.hand=[];battle.heroes.e.deck=[];render()}")
 await page.locator('.hand [data-action="select-card"]').click()
 await page.locator('[data-action="deploy"][data-col="1"][data-lane="0"]').click()
 await page.wait_for_selector('.combat-playing')
 await page.locator('[data-action="fx-speed"]').click()
 assert await page.locator('[data-action="fx-speed"]').inner_text()=='×2'
 await skip_if_playing(page);await idle(page)
 assert await page.evaluate("({atk:battle.board[0][1].atk,hp:battle.board[0][1].hp,rarity:battle.board[0][1].rarity,legacy:Boolean(battle.board[0][1].labGuard)})")=={'atk':4,'hp':10,'rarity':'divine','legacy':False}
 await page.locator('[data-action="end-turn"]').click();await page.wait_for_selector('.combat-playing')
 await page.locator('[data-action="lab-back"]').first.click()
 assert await page.locator('.developer-lab').count()==1
 assert await page.locator('.combat-playing,.combat-fx-layer').count()==0
 # Une victoire calculée avant sa lecture doit rester sans récompense réelle.
 await page.locator('[data-action="lab-start"]').click()
 await page.evaluate("()=>{battle.heroes.p.hand=[{id:'militia',wait:0}];battle.heroes.e.hand=[];battle.heroes.e.deck=[];playPlayerCard(battle,0,0,1);battle.board[0][10]=battle.board[0][1];battle.board[0][1]=null;battle.heroes.e.hp=1;battle.heroes.e.shield=0;render()}")
 await page.locator('[data-action="end-turn"]').click();await page.wait_for_selector('.combat-playing')
 await skip_if_playing(page);await idle(page)
 await page.locator('.modal').wait_for()
 assert 'TEST TERMINÉ' in await page.locator('.modal').inner_text()
 assert await page.evaluate('battle.status')=='victory'
 await page.locator('.modal [data-action="lab-exit"]').click()
 assert await page.evaluate("[localStorage.getItem('couronnes_arcanes_v1'),localStorage.getItem('couronnes_arcanes_bataille_v1')]")==snapshot
 assert not errors,errors
 await ctx.close();print('Effets + laboratoire : Milicien Divin niveau 2, vitesse, passage, sortie pendant lecture et victoire sans sauvegarde PASS')
async def check_cross_lane_guard(browser,label,viewport,reduced=False,off=False,attacker='bone'):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[];network=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:network.append(r.url) if r.url.startswith(('http:','https:')) else None)
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri());await page.locator('[data-action="welcome-start"]').click()
 await page.evaluate(SETUP)
 await page.evaluate("""attacker=>{
  battle.board[0][4]=null;battle.board[0][5]=null;
  battle.board[0][10]={uid:900,id:attacker,side:'p',atk:5,hp:20,maxhp:20,armor:0,ranged:false,ability:'none',stun:0,poison:0,poisonTurns:0};
  battle.board[1][9]={uid:901,id:'shield',rarity:'éveillée',side:'e',atk:2,hp:13,maxhp:13,armor:2,ranged:false,ability:'armor',stun:99,poison:0,poisonTurns:0};
  persistBattle();render();
 }""",attacker)
 if off:await page.locator('[data-action="toggle-animations"]').click()
 if not reduced and not off:
  # Conserver la première étape pendant les mesures, même sur un navigateur lent.
  await page.clock.install(time='2026-12-13T00:00:00Z')
  await page.clock.pause_at('2026-12-13T00:01:00Z')
 await page.locator('[data-action="end-turn"]').click()
 if not reduced and not off:
  await page.wait_for_selector('.combat-playing')
  projection=await page.evaluate("""()=>{
   const position=s=>{const e=document.querySelector(s)?.closest('.battle-cell');return e?[e.dataset.lane,e.dataset.col]:null;};
   return {source:position('.fx-source'),target:position('.fx-target'),label:document.querySelector('.combat-action')?.textContent,paths:document.querySelectorAll('.combat-fx-path').length};
  }""")
  assert projection['source']==['0','10'],projection
  assert projection['target']==['1','9'],projection
  assert 'Porte-égide' in projection['label'],projection
  assert '−3 PV' in projection['label'],projection
  assert projection['paths']==0,projection
  await assert_painted_attack(page,'fist' if attacker=='golem' else 'bone-cut')
  if attacker=='bone':
   assert await page.locator('.combat-card-attack-melee').count()==0
   assert await page.locator('.impact-bone-burst').evaluate('''node=>{
    const box=document.querySelector('[data-unit-id="901"]').getBoundingClientRect();
    return Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
     &&Math.abs(parseFloat(node.style.top)-box.y-box.height/2)<1;
   }''')
  assert await page.locator('.combat-card-attack-ward').count()==1
  assert await page.locator('.combat-card-attack-steel,.combat-card-attack-crystal').count()==0
  if attacker=='golem':
   await assert_painted_attack(page,'stone')
   assert await page.locator('.combat-card-attack-stone').count()==1
  else:
   assert await page.locator('.combat-card-attack-stone').count()==0
  saved=json.loads(await page.evaluate('(k)=>localStorage.getItem(k)',KEY))
  assert saved['board'][1][9]['hp']==10 and saved['heroes']['e']['hp']==100 and 'vfx' not in saved
  await page.screenshot(path=f'/tmp/ca-guard-{label}.png')
  await page.clock.resume()
  await skip_if_playing(page)
 await page.wait_for_function('battle.round===2');await idle(page)
 state=await page.evaluate('({hp:battle.board[1][9].hp,uid:battle.board[1][9].uid,crown:battle.heroes.e.hp,attacker:battle.board[0][10].hp})')
 assert state=={'hp':10,'uid':901,'crown':100,'attacker':20},state
 await page.reload();await idle(page)
 assert await page.evaluate('battle.board[1][9].hp')==10
 assert await page.locator('[data-unit-id="901"]').evaluate('(e)=>[e.closest(".battle-cell").dataset.lane,e.closest(".battle-cell").dataset.col]')==['1','9']
 assert not errors,errors
 assert not network,network
 await ctx.close();print(f'Garde {label}: attaque interligne, ancres exactes, dégâts, couronne, reprise et hors ligne PASS')

async def assert_forge_contact(page,part,frame=2):
 await assert_painted_attack(page,part)
 contact=await page.locator('.combat-card-attack-'+part).evaluate('''(node,frame)=>{
  const effect=node.getAnimations()[0].effect,t=effect.getTiming();
  return Math.round(t.delay+t.duration*effect.getKeyframes()[frame].computedOffset);
 }''',frame)
 assert contact==420,(part,contact)

async def check_first_lot(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for id,charged,knockback,blocked in [
  ('wolf',False,False,False),('wolf',True,False,False),
  ('smith',False,True,False),('smith',False,True,True)
 ]:
  await page.evaluate(SETUP)
  await page.evaluate(LOT_SCENARIO,dict(id=id,charged=charged,knockback=knockback,blocked=blocked))
  await page.locator('[data-action="end-turn"]').click()
  kind='claw' if id=='wolf' else 'mountain-mallet'
  await page.locator(f'.combat-card-attack-{kind}:not(.is-knockback)').wait_for(state='attached')
  if id=='smith':
   await assert_forge_contact(page,kind)
   assert await page.locator('.impact-stone-split').count()==1
  else:await assert_painted_attack(page,kind)
  assert (await page.locator('.combat-card-attack-claw.is-charge').count()==1)==charged
  assert (await page.locator('.combat-action').inner_text()).startswith('Charge')==charged
  assert await page.locator('.combat-card-attack-dust.is-knockback').count()==0
  if knockback and not blocked:
   await page.locator('.combat-card-attack-dust.is-knockback').wait_for(state='attached')
   assert 'Recul de Guerrier d’ossements' in await page.locator('.combat-action').inner_text()
   assert await page.locator('.combat-fx-path').count()==0
   assert await page.locator('.fx-target').evaluate('(node)=>getComputedStyle(node).outlineStyle')=='none'
   assert await page.locator('[data-unit-id="901"]').evaluate('(node)=>node.closest(".battle-cell").dataset.col')=='5'
   assert await page.evaluate('battle.board[0][6]?.uid')==901
   # Laisser se terminer la projection du déplacement déjà calculé.
   await page.locator('.battle-cell[data-col="6"] [data-unit-id="901"]').wait_for(state="attached")
  if blocked:
   assert await page.evaluate('battle.board[0][5]?.uid')==901
  await skip_if_playing(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.locator('.combat-card-attack').count()==0
 assert not errors,errors
 await ctx.close()
 print('Premier lot : griffure, charge réelle, frappe lourde et recul réel ou bloqué PASS')

async def check_dawn_blades(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 # Garder le contact affiché pendant le décodage des images sur machine lente.
 await page.clock.install(time='2026-12-13T00:00:00Z')
 blades={'sylvan_trapper':('briar-cut','thorn-flash'),'militia':('sword',None),'nightblade':('night-cut','night-burst'),
         'scoutcaptain':('captain-dash','captain-flash'),'paladin':('solar-sweep','solar-flash')}
 for minute,(id,riposte) in enumerate([(card,False) for card in blades]+[('paladin',True)],1):
  gesture,burst=blades[id]
  await page.clock.pause_at(f'2026-12-13T00:{minute:02d}:00Z')
  await page.evaluate(SETUP)
  await page.evaluate(SWORD_SCENARIO,dict(id=id,riposte=riposte))
  await page.locator('[data-action="end-turn"]').click()
  if riposte:await page.clock.fast_forward(1600)
  strike=page.locator('.combat-card-attack-'+gesture)
  await strike.wait_for(state='attached')
  await assert_painted_attack(page,gesture)
  if burst:
   assert await page.locator('.impact-'+burst).count()==1
   assert not await page.locator('.combat-card-attack-sword').count()
   timing=await strike.evaluate('''node=>{
    const effect=node.getAnimations()[0].effect,contact=effect.getKeyframes()[2],t=effect.getTiming();
    return [t.delay,Math.round(t.delay+t.duration*contact.computedOffset),contact.transform.includes('scaleX(-1)')];
   }''')
   start={'paladin':308 if riposte else 161,'scoutcaptain':282,'nightblade':275,'sylvan_trapper':244}
   assert timing==[start[id],420,riposte],(id,timing)
  else:
   assert not await page.locator('.impact-solar-flash,.impact-captain-flash').count()
  assert (await page.locator('.combat-action').inner_text()).startswith('Riposte')==riposte
  assert await page.locator('.fx-source [data-unit-id],.fx-source[data-unit-id]').first.get_attribute('data-unit-id')==('901' if riposte else '900')
  assert await page.locator('.combat-card-attack-ward,.combat-card-attack-dust,.combat-card-attack-stone,.combat-card-attack-crystal,.combat-card-attack-steel').count()==0
  await skip_if_playing(page)
  await page.clock.resume()
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.locator('.combat-card-attack').count()==0
 assert not errors,errors
 await ctx.close()
 print('Duo de l’Aube, entaille conservée et Riposte du Paladin hors ligne PASS')

async def check_physical_projectiles(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for id,part in [('owl','feather'),('cannon','cannonball')]:
  for enemy in (False,True):
   await page.evaluate(SETUP)
   await page.evaluate(SHOT_SCENARIO,dict(id=id,enemy=enemy))
   await page.locator('[data-action="end-turn"]').click()
   projectile=page.locator(f'.combat-card-attack-{part}')
   await projectile.wait_for(state='attached')
   await assert_painted_attack(page,part)
   movement=await projectile.evaluate("""node=>{
    const [a,b]=['.fx-source','.fx-target'].map(s=>document.querySelector(s).getBoundingClientRect());
    const x=parseFloat(node.style.left),y=parseFloat(node.style.top);
    const frames=node.getAnimations()[0].effect.getKeyframes();
    return {start:Math.abs(x-a.x-a.width/2)<1 && Math.abs(y-a.y-a.height/2)<1,
     dx:parseFloat(frames.at(-1).translate),duration:node.getAnimations()[0].effect.getTiming().duration};
   }""")
   assert movement['start'] and (movement['dx']<0)==enemy and movement['duration']==420,movement
   assert await page.locator('.combat-card-attack-ranged').count()==0
   assert (await page.locator('.combat-card-attack-dust.is-shot-smoke').count()==1)==(id=='cannon')
   await skip_if_playing(page)
   await page.wait_for_function('battle.round===2');await idle(page)
   assert await page.locator('.combat-card-attack').count()==0
 assert not errors,errors
 await ctx.close()
 print('Tirs physiques : plume et boulet, trajectoires des deux camps, poudre au départ et impact commun PASS')

async def check_star_omens(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for id,rank,key,label in [
  ('mystic','divine','retaliatoryOmen','Présage rétributif'),
  ('seer','légendaire','stillOmen','Étoile immobile')
 ]:
  for mode in ('base','active','cooldown'):
   active=mode=='active'
   enemy=id=='seer' and active
   await page.evaluate(SETUP)
   await page.evaluate(SHOT_SCENARIO,dict(id=id,enemy=enemy))
   await page.evaluate(OMEN_SCENARIO,dict(id=id,rank=None if mode=='base' else rank,enemy=enemy,cooldown=mode=='cooldown'))
   await page.evaluate("""()=>{
    window.omenObserver?.disconnect();
    window.omenCount=0;
    window.omenObserver=new MutationObserver(records=>{
     for(const record of records)for(const n of record.addedNodes)
      if(n instanceof HTMLElement&&n.matches('.combat-card-attack-omen'))window.omenCount++;
    });
    window.omenObserver.observe(document.body,{subtree:true,childList:true});
   }""")
   await page.locator('[data-action="end-turn"]').click()
   shot,impact=('azure-comet','comet-burst') if id=='mystic' else ('star-chain','star-bloom')
   await page.locator('.combat-card-attack-'+shot).wait_for(state='attached')
   await assert_painted_attack(page,shot)
   assert await page.locator('.combat-card-attack-impact.impact-'+impact).count()==1
   assert await page.locator('.combat-card-attack-omen').count()==0
   if active:
    mark=page.locator('.combat-card-attack-omen')
    await mark.wait_for(state='attached')
    assert (await page.locator('.combat-action').inner_text()).startswith(label)
    assert await mark.evaluate("""(node,uid)=>{
     const target=document.querySelector('[data-unit-id="'+uid+'"]');
     const box=target.getBoundingClientRect();
     return Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
      && Math.abs(parseFloat(node.style.top)-box.y-box.height/2)<1
      && getComputedStyle(target).outlineStyle==='none';
    }""",'900' if enemy else '901')
    assert await mark.evaluate("(node)=>getComputedStyle(node).backgroundImage.startsWith('url(\"data:image/webp;base64,')")
    await skip_if_playing(page)
   await page.wait_for_function('battle.round===2');await idle(page)
   assert await page.evaluate('window.omenCount')==int(active),(id,mode)
   assert await page.evaluate('([col,key])=>!!battle.board[0][col][key]',[4 if enemy else 6,key])==active
   assert await page.locator('.combat-card-attack-omen').count()==0
 assert not errors,errors
 await ctx.close()
 print('Tirs étoilés et présages : déclenchements réels, deux camps, rang natif et recharge PASS')

async def check_spectral_shot(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for mode,enemy,marked in [
  ('base',False,[]),('cry',True,[900]),('howl',False,[901,902]),('protected',False,[902]),
  ('cooldown',False,[]),('fatal',False,[]),('silenced',False,[])
 ]:
  await page.evaluate(SETUP)
  await page.evaluate(SHOT_SCENARIO,dict(id='banshee',enemy=enemy))
  await page.evaluate(SPECTRAL_SCENARIO,dict(mode=mode,enemy=enemy))
  await page.evaluate("""()=>{
   window.harassObserver?.disconnect();
   window.harassCount=0;
   window.harassObserver=new MutationObserver(records=>{
    for(const record of records)for(const n of record.addedNodes)
     if(n instanceof HTMLElement&&n.matches('.combat-card-attack-harass'))window.harassCount++;
   });
   window.harassObserver.observe(document.body,{subtree:true,childList:true});
  }""")
  await page.locator('[data-action="end-turn"]').click()
  shot=page.locator('.combat-card-attack-spectral')
  await shot.wait_for(state='attached')
  await assert_painted_attack(page,'spectral')
  assert await page.locator('.impact-veil-echo').count()==1
  assert await shot.evaluate("node=>node.style.transform.includes('-95%')")
  assert await shot.evaluate("""(node,enemy)=>{
   const flight=node.getAnimations()[0].effect;
   return (parseFloat(flight.getKeyframes().at(-1).translate)<0)===enemy
    && flight.getTiming().duration===420;
  }""",enemy)
  assert await page.locator('.combat-card-attack-harass').count()==0
  if marked:
   mark=page.locator('.combat-card-attack-harass')
   await mark.first.wait_for(state='attached')
   assert (await page.locator('.combat-action').inner_text()).startswith('Harcèlement')
   assert await mark.evaluate_all("""async (nodes,ids)=>{
    if(nodes.length!==ids.length)return false;
    return (await Promise.all(nodes.map(async (node,i)=>{
     const target=document.querySelector('[data-unit-id="'+ids[i]+'"]');
     const box=target.getBoundingClientRect(),style=getComputedStyle(node).backgroundImage;
     if(!style.startsWith('url("data:image/webp;base64,'))return false;
     const picture=new Image();picture.src=style.slice(5,-2);await picture.decode();
     return picture.naturalWidth===448 && Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
      && Math.abs(parseFloat(node.style.top)-box.y-box.height/2)<1;
    }))).every(Boolean);
   }""",marked),mode
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.evaluate('window.harassCount')==len(marked),mode
  assert await page.locator('.combat-card-attack-harass').count()==0
  affected=await page.evaluate('battle.board[0].filter(u=>u?.attackPenalty).map(u=>[u.uid,u.attackPenalty.amount])')
  expected={
   'cry':[[900,1]],'howl':[[901,2],[902,1]],'protected':[[901,3],[902,1]]
  }.get(mode,[])
  assert affected==expected,(mode,affected)
 assert not errors,errors
 await ctx.close()
 print('Banshee : tir spectral des deux camps, Cri, Hurlement, malus fort, recharge, Silence et coup fatal PASS')

async def check_silence_glyph(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for mode,targets in [('spell',[901]),('native',[901]),('awakened',[901,902]),('cooldown',[]),('muted',[])]:
  await page.evaluate(SETUP)
  await page.evaluate("""mode=>{
   const row=battle.board[0],source=row[4],target=row[5];
   Object.assign(target,{id:'lich',ability:'splash',hp:20,maxhp:20,stun:9});
   row[6]={...target,uid:902,id:'plague',ability:'poison'};
   if(mode==='spell')battle.heroes.p.hand=[{id:'seal_silence',wait:0}];
   else Object.assign(source,{id:'mist_inquisitor',ability:'silence',rarity:mode==='awakened'?'éveillée':'rare'});
   if(mode==='cooldown')source.controlReadyRound=4;
   if(mode==='muted')source.silenceUntil=1;
   persistBattle();render();
   window.muteObserver?.disconnect();
   window.muteTargets=[];
   window.muteObserver=new MutationObserver(records=>{
    for(const record of records)for(const n of record.addedNodes){
     if(!(n instanceof HTMLElement)||!n.matches('.combat-card-attack-mute'))continue;
     const anchor=Array.from(document.querySelectorAll('.board-card[data-unit-id]')).find(el=>{
      const box=el.getBoundingClientRect();
      return Math.abs(parseFloat(n.style.left)-box.x-box.width/2)<1
       && Math.abs(parseFloat(n.style.top)-box.y-box.height/2)<1;
     });
     window.muteTargets.push(Number(anchor?.dataset.unitId));
    }
   });
   window.muteObserver.observe(document.body,{subtree:true,childList:true});
  }""",mode)
  if mode=='spell':
   await page.locator('.hand [data-action="select-card"]').click()
   await target_spell(page,0,901)
  else:await page.locator('[data-action="end-turn"]').click()
  if targets:
   mark=page.locator('.combat-card-attack-mute')
   await mark.wait_for(state='attached')
   assert await page.locator('.combat-fx-path,.combat-fx-aura.status').count()==0
   assert await mark.evaluate("""async el=>{
    const style=getComputedStyle(el).backgroundImage;
    if(!style.startsWith('url("data:image/webp;base64,'))return false;
    const picture=new Image();picture.src=style.slice(5,-2);await picture.decode();
    const frames=el.getAnimations()[0].effect.getKeyframes();
    return picture.naturalWidth===448 && parseFloat(frames[0].scale)>parseFloat(frames.at(-1).scale);
   }""")
  if mode!='spell':
   await page.locator('.combat-card-attack-mistblade').wait_for(state='attached')
   await assert_painted_attack(page,'mistblade')
   assert await page.locator('.impact-mist-bloom').count()==1
  assert await page.evaluate('window.muteTargets')==targets,mode
  await skip_if_playing(page);await idle(page)
  assert await page.locator('.combat-card-attack-mute,.combat-card-attack-mistblade').count()==0
 assert not errors,errors
 await ctx.close()
 print('Mutisme : sort, deux cibles éveillées, recharge, Silence et entaille distincte PASS')

async def check_painted_traps(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 tile=page.locator('.battle-cell[data-lane="0"][data-col="5"]')
 for kind,damage in [('rune',3),('snare',1)]:
  await page.evaluate(SETUP)
  await page.evaluate("""kind=>{
   const row=battle.board[0];row[5]=null;battle.traps=[];
   if(kind==='rune'){row[4]=null;battle.heroes.p.hand=[{id:'rune_trap',wait:0}];}
   else Object.assign(row[4],{id:'sylvan_trapper',ability:'trapper',movementRoot:1});
   persistBattle();render();
  }""",kind)
  if kind=='rune':
   await page.locator('.hand [data-action="select-card"]').click()
   await target_spell(page,0)
  else:await page.locator('[data-action="end-turn"]').click()
  armed=page.locator(f'.combat-card-attack-trap-{kind}')
  await armed.wait_for(state='attached')
  assert await armed.evaluate("""el=>{
   const box=document.querySelector('.battle-cell[data-lane="0"][data-col="5"]').getBoundingClientRect();
   return Math.abs(parseFloat(el.style.left)-box.x-box.width/2)<1
    && Math.abs(parseFloat(el.style.top)-box.y-box.height/2)<1;
  }""")
  if kind=='snare':await page.wait_for_function('battle.round===2')
  await idle(page);await page.reload()
  badge=tile.locator(f'.terrain-trap-{kind}')
  assert await badge.evaluate("""async el=>{
   const url=getComputedStyle(el,'::before').backgroundImage;
   if(!url.startsWith('url("data:image/webp;base64,'))return false;
   const picture=new Image();picture.src=url.slice(5,-2);await picture.decode();
   return picture.naturalWidth===448 && el.textContent.includes('ALLIÉ');
  }""")
  await page.evaluate("""()=>{
   const row=battle.board[0];
   if(row[4])row[4].movementRoot=1;
   row[6]={uid:901,id:'militia',side:'e',hp:12,maxhp:12,atk:1,armor:0,ranged:false,ability:'none',stun:0,poison:0,poisonTurns:0};
   persistBattle();render();
  }""")
  await page.locator('[data-action="end-turn"]').click()
  burst=page.locator('.combat-card-attack-trap-'+('burst' if kind=='rune' else 'snare'))
  await burst.wait_for(state='attached')
  assert 'Piège déclenché' in await page.locator('.combat-action').inner_text()
  assert await page.locator('.combat-fx-number.damage').text_content()==f'−{damage} PV'
  assert await burst.evaluate("""el=>{
   const sprite=el.getAnimations()[0].effect.getTiming();
   const number=document.querySelector('.combat-fx-number.damage').getAnimations()[0].effect.getTiming();
   return sprite.delay===number.delay&&number.delay===420;
  }""")
  await idle(page)
  assert await page.evaluate('battle.traps.length')==0
  assert await page.evaluate('battle.board[0].find(u=>u?.uid===901).hp')==12-damage
  assert await tile.locator('.terrain-trap').count()==0
 assert not errors,errors
 await ctx.close()
 print('Pièges peints : case armée, reprise, déclenchement uniquement à l’entrée et dégâts synchronisés PASS')

async def check_painted_portals(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for mode in ('spell','base','echo'):
  await page.evaluate(SETUP)
  await page.evaluate("""mode=>{
   const [start,arrival]=battle.board;
   arrival[4]=null;battle.traps=[];
   if(mode==='spell'){
    start[5]=null;battle.heroes.p.hand=[{id:'transposition',wait:0}];
   }else{
    Object.assign(start[4],{id:'portal_walker',ability:'portal',rarity:mode==='echo'?'divine':'rare',
     hp:7,maxhp:7,atk:4,ranged:true,movementRoot:1});
    Object.assign(start[5],{hp:20,maxhp:20,armor:0,atk:9,stun:9});
    if(mode==='base')arrival[5]={...start[5],uid:902,atk:1};
   }
   persistBattle();render();
  }""",mode)
  if mode=='spell':
   await page.locator('.hand [data-action="select-card"]').click()
   await target_spell(page,1)
  else:await page.locator('[data-action="end-turn"]').click()
  arrived=page.locator('.combat-card-attack-portal-rift.portal-arrival')
  await arrived.wait_for(state='attached')
  assert await page.locator('.portal-departure').count()==1
  variant='portal-amethyst' if mode=='spell' else 'portal-sapphire'
  assert await page.locator(f'.portal-departure.{variant},.portal-arrival.{variant}').count()==2
  assert await arrived.evaluate('''end=>{
   const start=document.querySelector('.portal-departure');
   return start.style.width===end.style.width &&
    getComputedStyle(start).backgroundImage===getComputedStyle(end).backgroundImage;
  }''')
  assert await page.locator('.combat-fx-projectile,.combat-fx-path').count()==0
  assert await arrived.evaluate("""async el=>{
   const tile=document.querySelector('.battle-cell[data-lane="1"][data-col="4"]').getBoundingClientRect();
   const picture=new Image();picture.src=getComputedStyle(el).backgroundImage.slice(5,-2);await picture.decode();
   return picture.naturalWidth===448 && Math.abs(tile.y+tile.height/2-parseFloat(el.style.top))<1
    && el.getAnimations()[0].effect.getTiming().delay===225;
  }""")
  if mode=='echo':
   await page.locator('.portal-echo').wait_for(state='attached')
   assert 'Écho de portail' in await page.locator('.combat-action').inner_text()
  if mode!='spell':
   snap=page.locator('.combat-card-attack-impact.impact-void-snap')
   await snap.wait_for(state='attached')
   assert await snap.evaluate("""async el=>{
    const ring=document.querySelector('.combat-card-attack-void-ring');
    if(!ring||ring.getAnimations()[0].effect.getTiming().duration!==420)return false;
    for(const node of [ring,el]){
     const image=new Image();image.src=getComputedStyle(node).backgroundImage.slice(5,-2);
     await image.decode();
     if(!image.src.startsWith('data:image/webp;')||image.naturalWidth!==448)return false;
    }
    return ring.style.left===el.style.left&&ring.style.top===el.style.top;
   }""")
   assert await page.locator('.portal-echo').count()==(1 if mode=='echo' else 0)
   assert await page.locator('.combat-fx-number.damage').text_content()=='−4 PV'
   assert await snap.evaluate("""(el,lane)=>{
    const target=document.querySelector(`.battle-cell[data-lane="${lane}"][data-col="5"] .board-card`).getBoundingClientRect();
    const number=document.querySelector('.combat-fx-number.damage');
    return Math.abs(target.y+target.height/2-parseFloat(el.style.top))<1
     && el.getAnimations()[0].effect.getTiming().delay===420
     && number.getAnimations()[0].effect.getTiming().delay===420;
   }""",0 if mode=='echo' else 1)
  await idle(page);await page.reload()
  assert await page.evaluate('battle.board[0][4]===null&&battle.board[1][4].uid===900')
  assert await page.locator('.combat-fx-layer').count()==0
 assert not errors,errors
 await ctx.close()
 print('Portails : sort et capacité sur les vraies cases, Écho conditionnel, fermeture à l’impact et reprise PASS')

async def check_guardian_gestures(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for guardian,material,strike in [('golem','stone','fist'),('sentinel','crystal','edge'),('shield','steel','bash')]:
  modes=('attack','enemy','ordinary','interposed') if guardian!='shield' else ('attack','enemy')
  for mode in modes:
   await page.evaluate(SETUP)
   await page.evaluate(GUARD_SCENARIO,dict(guardian=guardian,mode=mode))
   await page.locator('[data-action="end-turn"]').click()
   mark=strike if mode in ('attack','enemy') else 'impact'
   await page.locator(f'.combat-card-attack-{mark}').wait_for(state='attached')
   ward=page.locator('.combat-card-attack-ward')
   assert await ward.count()==int(mode=='interposed'),(guardian,mode)
   if mode in ('attack','enemy'):
    await assert_painted_attack(page,strike)
    outgoing=await page.locator(f'.combat-card-attack-{strike}').evaluate("""sprite=>{
     const [a,b]=['.fx-source','.fx-target'].map(s=>document.querySelector(s).getBoundingClientRect());
     const effect=sprite.getAnimations()[0].effect,frames=effect.getKeyframes();
     const timing=effect.getTiming(),x=parseFloat(sprite.style.left);
     return {
      mirrored:frames[3].transform.includes('scaleX(-1)'),
      nearSource:Math.abs(x-a.x-a.width/2)<Math.abs(x-b.x-b.width/2),
      contact:Math.round(timing.delay+timing.duration*frames[3].computedOffset),
      windsUp:timing.delay<310,advances:frames[2].translate!==frames[3].translate
     };
    }""")
    assert outgoing==dict(mirrored=mode=='enemy',nearSource=True,contact=420,windsUp=True,advances=True),(guardian,mode,outgoing)
   else:
    assert await page.locator(f'.combat-card-attack-{strike}').count()==0
   if mode in ('ordinary','interposed'):
    await assert_painted_attack(page,'ranged')
    assert await page.locator(f'.combat-card-attack-{material}').count()==0
   else:
    await assert_painted_attack(page,material)
   assert await page.evaluate('battle.heroes.e.hp')==100
   await skip_if_playing(page)
   await page.wait_for_function('battle.round===2');await idle(page)
   assert await page.locator('.combat-card-attack').count()==0
 assert not errors,errors
 await ctx.close()
 print('Gardiens : trois gestes depuis la source dans les deux sens, impacts et interceptions vérifiés hors ligne PASS')

async def check_thrusts(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for id,palette,charged in [('lancer','aube',False),('lancer','aube',True),('aetherknight','ether',False),('drill','forge',False)]:
  await page.evaluate(SETUP)
  await page.evaluate(LOT_SCENARIO,dict(id=id,charged=charged))
  await page.evaluate("""charged=>{
    const attacker=battle.board[0][charged?2:4];
    attacker.ability=attacker.id==='drill'?'armor':'pierce';
    if(charged){
     attacker.rarity='divine';
     battle.board[0][3]=attacker;battle.board[0][2]=null;
    }
    persistBattle();render();
  }""",charged)
  await page.locator('[data-action="end-turn"]').click()
  thrust=page.locator(f'.combat-card-attack-thrust.thrust-{palette}')
  await thrust.wait_for(state='attached')
  await assert_painted_attack(page,'thrust')
  assert await thrust.evaluate("(node)=>getComputedStyle(node).filter!=='none'")
  assert (await page.locator('.combat-card-attack-thrust.is-charge').count()==1)==charged
  assert (await page.locator('.combat-action').inner_text()).startswith('Charge')==charged
  await skip_if_playing(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.locator('.combat-card-attack').count()==0
 assert not errors,errors
 await ctx.close()
 print('Estoc : trois variantes, image partagée, charge réelle et retour au plateau PASS')

async def check_zone_impacts(browser,label,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 cases=[
  ('elemental','azur',False,False,False),
  ('lich','ombre',True,True,False),
  ('dragon','dragon',False,False,False),
  ('bomb','poudre',True,True,False),
  ('dragon','dragon',True,False,True),
 ]
 for card,style,enemy,ward,gap in cases:
  await page.evaluate(SETUP)
  await page.evaluate(ZONE_SCENARIO,{'id':card,'enemy':enemy,'ward':ward,'gap':gap})
  await page.locator('[data-action="end-turn"]').click()
  side='e' if enemy else 'p'
  layer=page.locator(f'.combat-fx-layer[data-side="{side}"]')
  marks=layer.locator(f'.impact-zone-{style}')
  target_ids=[] if card=='dragon' else [900 if enemy else 901]
  if not gap:target_ids.append(902)
  if not reduced:
   await layer.locator('.combat-card-attack-impact').first.wait_for(state='attached')
   assert await marks.count()==len(target_ids)
   assert await layer.locator('.combat-card-attack-impact').count()==(1 if gap else 2)
   if card in ('dragon','bomb'):
    assert await layer.locator('.combat-card-attack-magic,.combat-fx-path').count()==0
    assert await layer.locator('.combat-card-attack-claw').count()==int(card=='dragon')
   assert await marks.evaluate_all("""async(nodes,{targetIds,ombre})=>{
    const numbers=[...document.querySelectorAll('.combat-fx-number.damage')];
    return (await Promise.all(targetIds.map(async id=>{
     const box=document.querySelector('[data-unit-id="'+id+'"]').getBoundingClientRect();
     const aligned=node=>Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1;
     const node=nodes.find(aligned),number=numbers.find(aligned);
     if(!node||!number)return false;
     const delay=mark=>mark.getAnimations()[0].effect.getTiming().delay;
     const synchronized=delay(node)===420&&delay(node)===delay(number);
     const style=getComputedStyle(node),art=style.backgroundImage;
     const image=new Image();image.src=art.slice(5,-2);await image.decode();
     return art.startsWith('url("data:image/webp;base64,')&&image.naturalWidth===448
      &&synchronized&&style.filter.includes('hue-rotate(70deg)')===ombre;
    }))).every(Boolean);
   }""",{'targetIds':target_ids,'ombre':style=='ombre'})
   await skip_if_playing(page)
  else:assert await marks.count()==0
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await marks.count()==0
  assert await page.evaluate('battle.board[0][6]?.hp ?? null')==(None if gap else 20 if ward else 18)
  assert await page.evaluate('battle.board[0][6]?.barrier ?? null')==(None if gap else 1 if ward else 0)
  assert await page.evaluate('col=>battle.board[0][col].hp',4 if enemy else 8)==20
 assert not errors,errors
 await ctx.close();print(f'Impacts {label} : ondes, griffure, souffle, poudre et protections PASS',flush=True)

SHADOW_SCENARIO=r'''({id,enemy=false,mode=''})=>{
 const row=battle.board[0],col=enemy?5:4,source=row[col],target=row[9-col];
 Object.assign(source,{id,hp:14,maxhp:14,armor:0});
 Object.assign(target,{id:'militia',armor:0,hp:20,maxhp:20,stun:9});
 if(mode==='cross'||mode==='charge'){
  source.rarity='éveillée';row[mode==='charge'?3:2]=source;row[4]=null;
  if(mode==='cross')row[3]={...source,uid:902,id:'militia',rarity:'commun',stun:9};
 }
 if(mode==='death'||mode==='silence'){
  Object.assign(target,{id:'bone',rarity:'divine',hp:1,stun:0});
  if(mode==='silence')target.silenceUntil=4;
 }
 if(mode==='riposte')Object.assign(target,{id:'graveknight',stun:0});
 persistBattle();render();
}'''
async def check_shadow_cuts(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for card,style,enemy,mode in [('bone','bone',False,''),('graveknight','grave',True,''),
                               ('spectre','wraith',False,'cross'),('graveknight','grave',False,'charge'),
                               ('militia','',False,'death'),('militia','',False,'silence'),('militia','',False,'riposte')]:
  await page.evaluate(SETUP)
  await page.evaluate(SHADOW_SCENARIO,dict(id=card,enemy=enemy,mode=mode))
  await page.evaluate("""()=>{
   window.shadowWatch?.disconnect();window.marks=[];
   window.shadowWatch=new MutationObserver(records=>{
    for(const r of records)for(const n of r.addedNodes)if(n.classList?.contains('combat-card-attack'))
     marks.push(n.className);
   });
   shadowWatch.observe(document.body,{subtree:true,childList:true});
  }""")
  await page.locator('[data-action="end-turn"]').click()
  if not reduced and style:
   cut=page.locator('.combat-card-attack-'+style+'-cut:not(.is-crossing)')
   await cut.wait_for(state='attached',timeout=6500)
   await assert_painted_attack(page,style+'-cut')
   assert await page.locator('.impact-'+style+'-burst').count()==1
   if mode=='charge':assert await cut.evaluate('n=>n.getAnimations()[0].effect.getTiming().delay')==262
  await page.wait_for_function('battle.round===2');await idle(page)
  marks=await page.evaluate('marks')
  if reduced:assert not marks,marks
  else:
   assert sum('is-crossing' in m for m in marks)==int(mode=='cross'),marks
   if mode in ('death','silence'):
    assert any('impact-bone-burst' in m for m in marks)==(mode=='death'),marks
   if mode=='riposte':assert any('grave-cut is-riposte' in m for m in marks),marks
  assert not await page.locator('.combat-card-attack').count()
  if mode=='cross':
   saved=await page.evaluate('(k)=>localStorage.getItem(k)',KEY)
   await page.reload();await idle(page)
   assert await page.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved
   assert not await page.locator('.combat-card-attack').count()
 assert not errors,errors
 await ctx.close();print('Ombre PASS',viewport,reduced,flush=True)

async def check_rally_strikes(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for card,gesture,theme in [('banner','banner-pole','banner'),('mechanist','piston','forge')]:
  for capped in (False,True):
   enemy=(card=='mechanist')!=capped
   await page.evaluate(SETUP)
   await page.evaluate(FORGE_SCENARIO,dict(id=card,enemy=enemy,capped=capped))
   await page.evaluate("""()=>{
    window.rallyMarks?.disconnect();window.marks=[];
    window.rallyMarks=new MutationObserver(records=>{
     for(const r of records)for(const n of r.addedNodes){
      if(n.classList?.contains('painted-rally')){
       const box=document.querySelector('[data-unit-id="902"]').getBoundingClientRect();
       window.marks.push([n.className,Math.abs(parseFloat(n.style.left)-box.x-box.width/2),
        Math.abs(parseFloat(n.style.top)-box.y-box.height/2)]);
      }
     }
    });
    window.rallyMarks.observe(document.body,{subtree:true,childList:true});
   }""")
   await page.locator('[data-action="end-turn"]').click()
   if not reduced:
    await page.locator('.combat-card-attack-'+gesture).wait_for(state='attached',timeout=4000)
    await assert_painted_attack(page,gesture)
    burst='sun-burst' if card=='banner' else 'copper-burst'
    impact=page.locator('.impact-'+burst)
    assert await impact.evaluate('''(node,id)=>{
     const box=document.querySelector('[data-unit-id="'+id+'"]').getBoundingClientRect();
     return Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
      &&Math.abs(parseFloat(node.style.top)-box.y-box.height/2)<1;
    }''',900 if enemy else 901)
   await page.wait_for_function('battle.round===4');await idle(page)
   marks=await page.evaluate('window.marks')
   assert len(marks)==int(not reduced and not capped),(card,marks)
   if marks:
    css,x,y=marks[0]
    assert 'rally-'+theme in css and x<1 and y<1,marks
   assert await page.evaluate('col=>battle.board.slice(0,2).map(row=>row[col].atk)',6 if enemy else 3)==[12 if capped else 5,4]
   assert not await page.locator('.painted-rally,.combat-card-attack').count()
 assert not errors,errors
 await ctx.close();print('Renforts PASS',viewport,reduced,flush=True)

async def check_forge_impacts(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for card,style,enemy,capped in [('colossus','ember',False,False),('engineer','steel',True,False),('engineer','steel',False,True)]:
  await page.evaluate(SETUP)
  await page.evaluate(FORGE_SCENARIO,dict(id=card,enemy=enemy,capped=capped))
  await page.evaluate('''() => {
   window.forgeRallyObserver?.disconnect();
   window.forgeRallySeen = 0;
   window.forgeRallyObserver = new MutationObserver(records => {
    window.forgeRallySeen+=records.flatMap(r=>[...r.addedNodes]).filter(node=>node.classList?.contains('rally-forge')).length;
   });
   window.forgeRallyObserver.observe(document.body,{subtree:true,childList:true});
  }''')
  await page.locator('[data-action="end-turn"]').click()
  marker=page.locator(f'.impact-forge-{style}')
  if not reduced:
   await marker.wait_for(state='attached')
   assert await page.locator('.combat-card-attack-impact').count()==1
   assert await page.locator('.combat-card-attack-dust,.combat-fx-projectile,.combat-fx-path').count()==0
   assert await marker.evaluate('''async (impact, id) => {
    const box=document.querySelector('[data-unit-id="'+id+'"]').getBoundingClientRect();
    const number=document.querySelector('.combat-fx-number.damage');
    const art=getComputedStyle(impact).backgroundImage;
    const image=new Image();image.src=art.slice(5,-2);await image.decode();
    const time=node=>node.getAnimations()[0].effect.getTiming().delay;
    return Math.abs(parseFloat(impact.style.left)-box.x-box.width/2)<1
     &&art.startsWith('url("data:image/webp;base64,')&&image.naturalWidth===448
     &&time(impact)===420&&time(number)===420;
   }''',900 if enemy else 901)
   if card=='engineer':await assert_forge_contact(page,'gear-arc')
   if card=='engineer' and not capped:
    pulse=page.locator('.rally-forge')
    await pulse.wait_for(state='attached')
    assert await pulse.evaluate('''mark=>{
     const box=document.querySelector('[data-unit-id="902"]').getBoundingClientRect();
     return Math.abs(parseFloat(mark.style.left)-box.x-box.width/2)<1;
    }''')
    assert await page.locator('.combat-fx-tag').count()==0
  next_round=4 if card=='engineer' else 2
  await page.wait_for_function('round=>battle.round===round',arg=next_round);await idle(page)
  assert await page.evaluate('window.forgeRallySeen')==int(card=='engineer' and not capped and not reduced)
  assert await marker.count()==0
  if card=='engineer':
   assert await page.evaluate('col=>[battle.board[0][col].atk,battle.board[1][col].atk]',6 if enemy else 3)==[12 if capped else 5,4]
 assert not errors,errors
 await ctx.close();print(f'Forge {viewport["width"]} réduit={reduced} : impacts, soutien réel, plafond et nettoyage PASS',flush=True)

async def check_sylve_healing(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 for card,style,enemy,purify in [('dryad','dryad',False,False),('archdruid','druid',True,True),('archdruid','druid',False,False)]:
  await page.evaluate(SETUP)
  await page.evaluate(SYLVE_SCENARIO,dict(id=card,enemy=enemy,purify=purify))
  await page.locator('[data-action="end-turn"]').click()
  wave=page.locator(f'.impact-leaf-{style}')
  halo=page.locator('.painted-heal')
  cleanse=page.locator('.combat-card-attack-cleansing')
  if not reduced:
   await wave.wait_for(state='attached')
   gesture='petal-spiral' if card=='dryad' else 'amber-roots'
   await assert_painted_attack(page,gesture)
   timing=await page.locator('.combat-card-attack-'+gesture).evaluate('''node=>{
    const effect=node.getAnimations()[0].effect,t=effect.getTiming();
    return t.delay+t.duration*effect.getKeyframes()[2].computedOffset;
   }''')
   assert timing==420,(card,timing)
   assert await page.locator('.combat-card-attack-melee,.combat-card-attack-magic').count()==0
   await halo.wait_for(state='attached')
   assert await cleanse.count()==(2 if purify else 0)
   assert await halo.evaluate('''mark=>{
    const box=document.querySelector('[data-unit-id="902"]').getBoundingClientRect();
    return Math.abs(parseFloat(mark.style.left)-box.x-box.width/2)<1;
   }''')
   assert await page.locator('.combat-fx-tag').count()==0
  await page.wait_for_function('battle.round===2');await idle(page)
  assert not await page.locator('.combat-card-attack-petal-spiral,.combat-card-attack-amber-roots').count()
  assert await page.evaluate('col=>[battle.board[0][col].poisonTurns,battle.board[0][col].movementRoot??0]',6 if enemy else 3)==[0,0]
  if card=='dryad':
   assert await page.evaluate('battle.board[0][3].regeneration.readyRound')==2
   await page.locator('[data-action="end-turn"]').click()
   if not reduced:
    regen=page.locator('.heal-regeneration')
    await regen.wait_for(state='attached')
    assert await page.locator('.combat-fx-number.healing').inner_text()=='+1 PV'
   await page.wait_for_function('battle.round===3');await idle(page)
   assert await page.evaluate('battle.board[0][3].hp')==15
  assert await wave.count()==await halo.count()==await cleanse.count()==0
 assert not errors,errors
 await ctx.close();print(f'Sylve {viewport["width"]} réduit={reduced} : ondes, soins, régénération et purification PASS',flush=True)

async def check_woodland_strikes(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 cases=[('ranger',False,'ready','roots'),('ranger',True,'spent',None),('ranger',False,'fatal',None),
        ('thorn',True,'ready','poison'),('thorn',False,'silenced',None)]
 for card,enemy,mode,effect in cases:
  await page.evaluate(SETUP)
  target=await page.evaluate(WOODLAND_SCENARIO,dict(id=card,enemy=enemy,mode=mode))
  await page.locator('[data-action="end-turn"]').click()
  style='woodland-arrow' if card=='ranger' else 'thrust.thrust-sylve'
  shot=page.locator(f'.combat-card-attack-{style}')
  roots=page.locator('.combat-card-attack-tangle.is-shot-roots')
  thorn=page.locator('.combat-card-attack-poison-thorn')
  if not reduced:
   await shot.wait_for(state='attached')
   await assert_painted_attack(page,style)
   assert await roots.count()==int(effect=='roots')
   assert await thorn.count()==int(effect=='poison')
   if effect:
    accent=roots if effect=='roots' else thorn
    assert await accent.evaluate('''(mark,id)=>{
     const box=document.querySelector('[data-unit-id="'+id+'"]').getBoundingClientRect();
     return Math.abs(parseFloat(mark.style.left)-box.x-box.width/2)<1
      &&mark.getAnimations()[0].effect.getTiming().delay===420;
    }''',900 if enemy else 901)
   await skip_if_playing(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.evaluate('col=>Boolean(battle.board[0][col]?.movementRoot)',target)==(effect=='roots')
  assert await page.evaluate('col=>Boolean(battle.board[0][col]?.poisonTurns)',target)==(effect=='poison')
  assert await shot.count()==await roots.count()==await thorn.count()==0
 assert not errors,errors
 await ctx.close();print(f'Tir et estoc Sylve {viewport["width"]} réduit={reduced} : dégâts, entrave, poison, Silence et nettoyage PASS',flush=True)

async def check_venom_strikes(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 cases=[('alchemist','normal',False,True),('alchemist','catalysis',False,False),
        ('plague','silenced',True,False),('plague','spread',False,True)]
 for card,mode,enemy,applies in cases:
  await page.evaluate(SETUP)
  await page.evaluate(VENOM_SCENARIO,dict(id=card,mode=mode,enemy=enemy))
  await page.locator('[data-action="end-turn"]').click()
  style='impact.impact-alchemy' if card=='alchemist' else 'scythe-cut'
  sprite=page.locator('.combat-card-attack-'+style)
  vapor=page.locator('.combat-card-attack-poison-vapor')
  if not reduced:
   await sprite.wait_for(state='attached')
   if card=='alchemist':await assert_forge_contact(page,'ember-flask',8)
   else:await assert_painted_attack(page,style)
   assert await vapor.count()==int(applies)
   if applies:
    assert await vapor.evaluate('''async (node,ember)=>{
     const url=getComputedStyle(node).backgroundImage, image=new Image();
     image.src=url.slice(5,-2);await image.decode();
     return url.startsWith('url("data:image/webp;base64,')&&image.naturalWidth===448
      &&node.classList.contains('vapor-ember')===ember&&node.getAnimations()[0].effect.getTiming().delay===420;
    }''',card=='alchemist')
   if mode=='spread':
    await page.wait_for_function('document.querySelector(".combat-action").textContent.startsWith("Contagion")')
    assert await vapor.count()==1
    assert await vapor.evaluate('''node=>{
     const box=document.querySelector('[data-unit-id="902"]').getBoundingClientRect();
     return Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
      &&node.getAnimations()[0].effect.getTiming().delay===0;
    }''')
   await skip_if_playing(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  if mode=='spread':
   assert await page.evaluate('battle.board[0][5]===null&&battle.board[0][6].poisonTurns===2&&!battle.board[0][8].poisonTurns')
  else:
   col=4 if enemy else 5
   assert await page.evaluate('col=>Boolean(battle.board[0][col].poisonTurns)',col)==applies
   if mode=='catalysis':assert await page.evaluate('battle.board[0][4].catalysisReadyRound===4&&battle.board[0][5].hp===14')
  assert not await vapor.count() and not await sprite.count()
 assert not errors,errors
 await ctx.close();print(f'Venins {viewport["width"]} réduit={reduced} : dégâts, poison, catalyse, Silence et contagion PASS',flush=True)

async def check_astral_beasts(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 cases=[('griffin','flight',False),('griffin','walking',True),('stag','advance',False),('stag','capped',True),('stag','stationary',False)]
 for card,mode,enemy in cases:
  await page.evaluate(SETUP)
  cells=await page.evaluate(BEAST_SCENARIO,dict(id=card,mode=mode,enemy=enemy))
  await page.evaluate('''()=>{
   window.wingPlayed=false;
   window.wingObserver?.disconnect();
   window.wingObserver=new MutationObserver(()=>{
    if(document.querySelector('.combat-card-attack-wingbeat'))window.wingPlayed=true;
   });
   window.wingObserver.observe(document.body,{childList:true,subtree:true});
  }''')
  await page.locator('[data-action="end-turn"]').click()
  style='talon-sweep' if card=='griffin' else 'antler-sweep'
  hit=page.locator('.combat-card-attack-'+style)
  wings=page.locator('.combat-card-attack-wingbeat')
  shell=page.locator('.combat-fx-aura.painted-protection')
  if not reduced:
   if mode=='flight':
    await wings.wait_for(state='attached')
    assert not await page.locator('.combat-fx-path.travel').count()
    assert await wings.evaluate('''async node=>{
     const url=getComputedStyle(node).backgroundImage,picture=new Image();
     picture.src=url.slice(5,-2);await picture.decode();
     return url.startsWith('url("data:image/webp;base64,')&&picture.naturalWidth===448
      &&node.getAnimations()[0].effect.getKeyframes().some(frame=>parseFloat(frame.translate.split(' ')[1])<-18);
    }''')
   await hit.wait_for(state='attached')
   await assert_painted_attack(page,style)
   assert await hit.evaluate('(node)=>node.classList.contains("is-charge")')==(mode!='stationary')
   if card=='stag' and mode!='stationary':
    expected=[900,902] if mode=='advance' else [902]
    for uid in expected:
     await page.wait_for_function('''id=>{
      const aura=document.querySelector('.painted-protection');
      const box=document.querySelector('[data-unit-id="'+id+'"]')?.getBoundingClientRect();
      return aura&&box&&Math.abs(parseFloat(aura.style.left)-box.x-box.width/2)<1;
     }''',arg=uid)
    await skip_if_playing(page)
   elif mode!='stationary':await skip_if_playing(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.evaluate('window.wingPlayed')==(mode=='flight' and not reduced)
  assert await page.evaluate('''({cells,card,mode})=>{
   const row=battle.board[0],source=row[cells.source],target=row[cells.target],ally=row[cells.ally];
   return source.id===card&&target.hp===(mode==='stationary'?16:14)
    &&(source.barrier||0)===(card==='stag'&&mode!=='stationary'?2:0)
    &&(ally.barrier||0)===(card==='stag'&&mode!=='stationary'?2:0)
    &&Boolean(ally.flightWake)===(mode==='flight');
  }''',dict(cells=cells,card=card,mode=mode))
  assert await hit.count()==await wings.count()==await shell.count()==0
 assert not errors,errors
 await ctx.close();print(f'Cerf et Griffon {viewport["width"]} réduit={reduced} : Charge, Vol, Sillage et barrières PASS',flush=True)

async def check_rock_and_shadow(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 cases=[('bear','normal'),('bear','furious'),('bear','shielded'),('shade','charge'),('shade','still')]
 for card,mode in cases:
  await page.evaluate(SETUP)
  cells=await page.evaluate(ROCK_SHADOW_SCENARIO,dict(id=card,mode=mode))
  await page.locator('[data-action="end-turn"]').click()
  style='bear-paw' if card=='bear' else 'shadow-rake'
  sprite=page.locator('.combat-card-attack-'+style)
  dust=page.locator('.combat-card-attack-dust')
  if not reduced:
   await sprite.wait_for(state='attached')
   await assert_painted_attack(page,style)
   assert await sprite.evaluate('''(node,mode)=>node.classList.contains('is-furious')===(mode==='furious')
    &&node.classList.contains('is-charge')===(mode==='charge')''',mode)
   if card=='bear':
    assert await dust.evaluate('node=>node.getAnimations()[0].effect.getTiming().delay===420')
   else:
    assert await page.locator('.combat-card-attack-impact.impact-shadow-rake').count()==1
   if mode=='furious':assert 'Fureur' in await page.locator('.combat-action').inner_text()
   await skip_if_playing(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.evaluate('''({cells,mode})=>{
   const row=battle.board[0],source=row[cells.source],target=row[cells.target];
   return target.hp===(mode==='furious'?13:mode==='charge'?14:16)&&!source.fury
    &&source.hp===(mode==='furious'?12:16);
  }''',dict(cells=cells,mode=mode))
  assert not await sprite.count() and not await dust.count()
 assert not errors,errors
 await ctx.close();print(f'Ours et Ombre {viewport["width"]} réduit={reduced} : Fureur, absorption, Charge et nettoyage PASS',flush=True)

async def check_ancient_guardians(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 cases=[('treant','attack',False),('crypt','attack',True),('treant','riposte',False),
        ('treant','guard',False),('crypt','guard',True)]
 for guardian,mode,enemy in cases:
  await page.evaluate(SETUP)
  cells=await page.evaluate(ANCIENT_GUARD_SCENARIO,dict(guardian=guardian,mode=mode,enemy=enemy))
  await page.locator('[data-action="end-turn"]').click()
  style='root-fist' if guardian=='treant' else 'crypt-fist'
  hit=page.locator('.combat-card-attack-'+style)
  ward=page.locator('.combat-card-attack-ward')
  if not reduced:
   if mode=='guard':
    await ward.wait_for(state='attached')
    assert not await hit.count()
    assert await ward.evaluate('''(node,uid)=>{
     const box=document.querySelector('[data-unit-id="'+uid+'"]').getBoundingClientRect();
     return Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<20
      &&node.getAnimations()[0].effect.getTiming().delay<420;
    }''',cells['keeper'])
   else:
    await hit.wait_for(state='attached')
    await assert_painted_attack(page,style)
    assert not await ward.count()
    assert await hit.evaluate('(node)=>node.classList.contains("is-riposte")')==(mode=='riposte')
    if mode=='riposte':
     assert 'Riposte' in await page.locator('.combat-action').inner_text()
     assert await hit.evaluate('node=>node.getAnimations()[0].effect.getTiming().delay')==308
    impact=page.locator('.impact-bark-burst' if guardian=='treant' else '.impact-crypt-burst')
    assert await impact.evaluate('(node)=>node.style.transform.includes("scaleX(-1)")')==(enemy or mode=='riposte')
   await skip_if_playing(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.evaluate('''({mode,cells,enemy})=>{
   const row=battle.board[mode==='guard'?1:0];
   return row[cells.target].hp<20&&battle.heroes[enemy?'p':'e'].hp===100
    &&(mode!=='riposte'||battle.board[0][4].hp===16&&battle.board[0][5].lastRiposteRound===1);
  }''',dict(mode=mode,cells=cells,enemy=enemy))
  assert not await hit.count() and not await ward.count()
 assert not errors,errors
 await ctx.close();print(f'Gardiens bois et pierre {viewport["width"]} réduit={reduced} : frappe, Riposte, Garde interligne et nettoyage PASS',flush=True)

async def check_dawn_healers(browser,viewport,reduced=False):
 ctx=await browser.new_context(viewport=viewport,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri())
 await page.locator('[data-action="welcome-start"]').click()
 cases=[('cleric','wounded',False),('sunpriest','wounded',True),('sunpriest','capped',False),
        ('sunpriest','full',False),('cleric','silenced',True)]
 for healer,mode,enemy in cases:
  await page.evaluate(SETUP)
  cells=await page.evaluate(DAWN_HEAL_SCENARIO,dict(healer=healer,mode=mode,enemy=enemy))
  await page.locator('[data-action="end-turn"]').click()
  style='dawn-staff' if healer=='cleric' else 'sun-staff'
  hit=page.locator('.combat-card-attack-'+style)
  halo=page.locator('.combat-fx-aura.heal-'+('dawn' if healer=='cleric' else 'solar'))
  shell=page.locator('.combat-fx-aura.painted-protection.after-heal')
  if not reduced:
   await hit.wait_for(state='attached')
   await assert_painted_attack(page,style)
   assert not await halo.count() and not await shell.count()
   if mode in ('wounded','capped'):
    await halo.wait_for(state='attached')
    assert await shell.count()==int(healer=='sunpriest' and mode=='wounded')
    assert await halo.evaluate('''node=>{
     const box=document.querySelector('[data-unit-id="902"]').getBoundingClientRect();
     return Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
      &&getComputedStyle(node).backgroundImage.startsWith('url("data:image/webp;base64,');
    }''')
    if healer=='sunpriest' and mode=='wounded':
     assert await shell.evaluate('''node=>{
      const halo=document.querySelector('.heal-solar');
      return node.style.left===halo.style.left&&node.style.top===halo.style.top
       &&node.getAnimations()[0].effect.getTiming().delay>halo.getAnimations()[0].effect.getTiming().delay
       &&getComputedStyle(node).backgroundImage.startsWith('url("data:image/webp;base64,');
     }''')
    await skip_if_playing(page)
   else:
    await idle(page)
  await page.wait_for_function('battle.round===2');await idle(page)
  assert await page.evaluate('''({cells,healer,mode})=>{
   const ally=battle.board[cells.lane][cells.col];
   return battle.board[0][cells.target].hp===(healer==='sunpriest'?15:16)
    &&ally.hp===(mode==='full'?10:mode==='silenced'?4:7)
    &&(ally.barrier||0)===(healer==='sunpriest'&&['wounded','capped'].includes(mode)?2:0);
  }''',dict(cells=cells,healer=healer,mode=mode))
  assert not await hit.count() and not await halo.count() and not await shell.count()
 assert not errors,errors
 await ctx.close();print(f'Soins de l’Aube {viewport["width"]} réduit={reduced} : frappe, soins, barrière au plafond et Silence PASS',flush=True)

async def check_skip_while_active(browser):
 ctx=await browser.new_context(viewport={'width':1366,'height':900},offline=True)
 page=await ctx.new_page()
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri());await page.locator('[data-action="welcome-start"]').click()
 await page.evaluate(SETUP);await page.locator('[data-action="end-turn"]').click()
 await page.wait_for_selector('.combat-playing')
 assert await skip_if_playing(page),'le bouton doit arrêter une lecture encore active'
 await page.wait_for_function('battle.round===2');await idle(page)
 assert await page.locator('[data-action="end-turn"]').is_enabled()
 assert await page.evaluate('battle.board[0][5]===null')
 await ctx.close();print('Passer : contrôle actif réellement déclenché, résultat conservé et commandes rétablies PASS')

async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(headless=True,args=['--no-sandbox'])
  for label,vp,reduce,off in [('desktop',{'width':1366,'height':900},False,False),('portrait',{'width':390,'height':844},False,False),('landscape',{'width':844,'height':390},False,False),('reduced',{'width':390,'height':844},True,False),('off',{'width':1366,'height':900},False,True)]:
   await run(b,label,vp,reduce,off)
   await check_cross_lane_guard(b,label,vp,reduce,off)
  await check_cross_lane_guard(b,'golem-intercepte',{'width':1366,'height':900},attacker='golem')
  await check_skip_while_active(b)
  await check_zone_impacts(b,'desktop',{'width':1366,'height':900})
  await check_zone_impacts(b,'portrait',{'width':390,'height':844})
  await check_zone_impacts(b,'reduced',{'width':390,'height':844},True)
  await check_azure(b,dict(width=1366,height=900))
  await check_azure(b,dict(width=390,height=844),True)
  await check_crescents(b,dict(width=1366,height=900))
  await check_crown_wards(b,{'width':1366,'height':900})
  await check_crown_wards(b,{'width':390,'height':844})
  await check_crown_wards(b,{'width':390,'height':844},True)
  await check_shadow_cuts(b,{'width':1366,'height':900})
  await check_shadow_cuts(b,{'width':390,'height':844})
  await check_shadow_cuts(b,{'width':390,'height':844},True)
  await check_rally_strikes(b,{'width':1366,'height':900})
  await check_rally_strikes(b,{'width':390,'height':844})
  await check_rally_strikes(b,{'width':390,'height':844},True)
  await check_forge_impacts(b,{'width':1366,'height':900})
  await check_forge_impacts(b,{'width':390,'height':844})
  await check_forge_impacts(b,{'width':390,'height':844},True)
  await check_sylve_healing(b,{'width':1366,'height':900})
  await check_sylve_healing(b,{'width':390,'height':844})
  await check_sylve_healing(b,{'width':390,'height':844},True)
  await check_woodland_strikes(b,{'width':1366,'height':900})
  await check_woodland_strikes(b,{'width':390,'height':844},True)
  await check_venom_strikes(b,{'width':1366,'height':900})
  await check_venom_strikes(b,{'width':390,'height':844},True)
  await check_astral_beasts(b,{'width':1366,'height':900})
  await check_astral_beasts(b,{'width':390,'height':844},True)
  await check_rock_and_shadow(b,{'width':1366,'height':900})
  await check_rock_and_shadow(b,{'width':390,'height':844},True)
  await check_ancient_guardians(b,{'width':1366,'height':900})
  await check_ancient_guardians(b,{'width':390,'height':844},True)
  await check_dawn_healers(b,{'width':1366,'height':900})
  await check_dawn_healers(b,{'width':390,'height':844},True)
  await check_effect_types(b)
  await check_first_lot(b)
  await check_dawn_blades(b)
  await check_physical_projectiles(b)
  await check_star_omens(b)
  await check_spectral_shot(b)
  await check_silence_glyph(b)
  await check_painted_traps(b)
  await check_painted_portals(b)
  await check_guardian_gestures(b)
  await check_thrusts(b)
  await check_firebolt_pilot(b)
  await check_laboratory_integration(b)
  await b.close()
if __name__=='__main__':asyncio.run(main())
