"""Clic/toucher des vraies cartes, aperçu pur, restrictions et confirmations uniques."""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
KEY='couronnes_arcanes_bataille_v1'
PLAYER_CROWN='.arena-hero-slot[data-side="p"],.fighter:not(.enemy)'
SETUP=r'''({id,legacy})=>{
 battle=createBattle(profile,{id:'01',name:'Ciblage direct',enemy:'Bastion',hp:100,difficulty:1,deck:[]},71,{turnFlow:'alternating'});
 if(legacy)battle.board=Array.from({length:3},()=>Array(7).fill(null));
 const u=(uid,side,extra={})=>({uid,id:'militia',side,atk:3,hp:8,maxhp:12,armor:1,barrier:1,ranged:false,ability:'',stun:0,poison:0,poisonTurns:0,...extra});
 battle.board[0][2]=u(900,'p');battle.board[0][3]=u(901,'e');battle.board[0][4]=u(902,'e');
 battle.board[1][3]=u(903,'e');battle.board[1][4]=u(904,'e');battle.board[1][2]=u(905,'p');
 battle.heroClass=id.startsWith('skill_cleric')?'clerc':id.startsWith('skill_arc')?'arcaniste':id.startsWith('skill_ranger')?'rodeur':'gardien';
 battle.heroes.p.hand=[{id,wait:0},{id:'militia',wait:0}];battle.heroes.p.cardsPlayed=0;
 battle.heroes.p.hp=10;battle.heroes.p.shield=0;battle.heroes.e.hand=[];battle.heroes.e.deck=[];battle.heroes.e.discard=[];
 selectedCard=-1;persistBattle();render();
}'''
async def idle(page):await page.wait_for_function("!document.querySelector('.combat-playing')")
async def assert_painted_support(page,selector,targets):
 marks=page.locator(selector)
 assert await marks.count()==len(targets)
 assert (await page.locator('.combat-fx-number.healing').count())==len(targets)
 assert await page.locator('.combat-fx-path,.combat-fx-projectile,.combat-fx-aura.status').count()==0
 assert await marks.evaluate_all("""async (nodes,targets)=>{
  return (await Promise.all(nodes.map(async (node,i)=>{
   const anchors=document.querySelectorAll(targets[i]);
   const visible=Array.from(anchors).some(anchor=>{
    const box=anchor.getBoundingClientRect();
    return Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
     && Math.abs(parseFloat(node.style.top)-box.y-box.height/2)<1;
   });
   const style=getComputedStyle(node).backgroundImage;
   if(!visible||!style.startsWith('url("data:image/webp;base64,'))return false;
   const picture=new Image();picture.src=style.slice(5,-2);await picture.decode();
   const art=node.getAnimations()[0].effect.getTiming();
   const amount=document.querySelectorAll('.combat-fx-number.healing')[i].getAnimations()[0].effect.getTiming();
   return picture.naturalWidth===448 && art.delay===amount.delay && art.delay===420;
  }))).every(Boolean);
 }""",targets)
async def assert_immobilization(page,selector,vertical,delay=420):
 art=page.locator(selector)
 assert await art.count()==1
 assert await page.locator('.combat-fx-path,.combat-fx-projectile,.combat-fx-aura.status').count()==0
 assert await art.evaluate("""async (node,{vertical,delay})=>{
  const box=document.querySelector('[data-unit-id="901"]').getBoundingClientRect();
  const style=getComputedStyle(node).backgroundImage;
  if(!style.startsWith('url("data:image/webp;base64,'))return false;
  const picture=new Image();picture.src=style.slice(5,-2);await picture.decode();
  return picture.naturalWidth===448 && Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
   && Math.abs(parseFloat(node.style.top)-box.y-box.height*(.5+vertical))<1
   && node.getAnimations()[0].effect.getTiming().delay===delay;
 }""",{'vertical':vertical,'delay':delay})
async def assert_painted_cast(page,part,target):
 beam=part=='crown-beam'
 if beam:
  assert await page.locator('.royal-orbit').count()==1
 else:
  assert await page.locator('.piercing-wake').count()==1
  assert await page.locator('.piercing-wave').evaluate('n=>n.getAnimations()[0].effect.getTiming().delay')==420
 shot=page.locator('.combat-crown-beam' if beam else f'.combat-card-attack-{part}')
 assert await shot.count()==1
 assert await page.locator('.combat-fx-path,.combat-fx-projectile').count()==0
 assert await page.locator('.combat-celestial-crown').count()==int(beam)
 if beam:assert await page.locator('.fx-source,.combat-card-attack:not(.combat-card-attack-impact)').count()==0
 result=await shot.evaluate("""async (node,{part,target,beam})=>{
  const mark=document.querySelector('.impact-'+part);
  const box=document.querySelector(target).getBoundingClientRect();
  const effect=node.getAnimations()[0].effect;
  const frames=effect.getKeyframes();
  const at=(node,axis)=>parseFloat(node.style[axis]);
  const {duration:timing,delay}=effect.getTiming();
  const style=getComputedStyle(node);
  const angle=parseFloat(style.rotate)*Math.PI/180;
  const width=at(node,'width');
  const [dx,dy=0]=beam?[width*Math.cos(angle),width*Math.sin(angle)]:frames.at(-1).translate.split(' ').map(parseFloat);
  const placed=Math.abs(at(mark,'left')-box.x-box.width/2)<1 && Math.abs(at(mark,'top')-box.y-box.height/2)<1;
  const arrived=Math.abs(at(node,'left')+dx-at(mark,'left'))<1 && Math.abs(at(node,'top')+dy-at(mark,'top'))<1;
  const impact=mark.getAnimations()[0].effect.getTiming().delay;
  const amount=document.querySelector('.combat-fx-number.damage').getAnimations()[0].effect.getTiming().delay;
  const beamAtImpact=!beam||frames.some(({clipPath,opacity,computedOffset})=>
   clipPath==='inset(0px)'&&Number(opacity)===1&&Math.abs(delay+computedOffset*timing-impact)<.01);
  const asset=async background=>{
   if(!background.startsWith('url("data:image/webp;base64,'))return null;
   const image=new Image();image.src=background.slice(5,-2);await image.decode();
   return [image.naturalWidth,image.naturalHeight];
  };
  const crown=document.querySelector('.combat-celestial-crown');
  const skyAligned=!beam||(Math.abs(at(crown,'left')-at(node,'left'))<1&&
   Math.abs(at(crown,'top')+at(crown,'width')*.51-at(node,'top'))<1&&at(node,'top')<box.top);
  const crownArt=crown?getComputedStyle(crown).backgroundImage:'';
  const crownStartsFirst=!beam||crown.getAnimations()[0].effect.getTiming().delay<delay;
  return {placed,arrived,direction:beam?Math.abs(dx)<1&&dy>0:dx>0,timing,delay,impact,amount,
   beamAtImpact,skyAligned,crownStartsFirst,image:await asset(style.backgroundImage),crown:await asset(crownArt)};
 }""",{'part':part,'target':target,'beam':beam})
 assert result==dict(placed=True,arrived=True,direction=True,timing=520 if beam else 420,delay=120 if beam else 0,
                     impact=420,amount=420,beamAtImpact=True,skyAligned=True,crownStartsFirst=True,
                     image=[672,224],crown=[384,256] if beam else None),result
async def run(browser,label,vp,touch=False,reduced=False,legacy=False):
 ctx=await browser.new_context(viewport=vp,has_touch=touch,is_mobile=touch,offline=True,reduced_motion='reduce' if reduced else 'no-preference')
 page=await ctx.new_page();errors=[];network=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:network.append(r.url) if r.url.startswith(('http:','https:')) else None)
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri());await page.locator('[data-action="welcome-start"]').click()
 async def click(selector):
  n=page.locator(selector)
  if await n.get_attribute('aria-disabled')=='true':
   await n.scroll_into_view_if_needed();box=await n.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
   if touch:await page.touchscreen.tap(x,y)
   else:await page.mouse.click(x,y)
  elif touch:await n.tap()
  else:await n.click()
 async def select_hand():
  await click('.hand [data-index="0"]')
  if touch:
   assert await page.evaluate('selectedCard')==-1
   await click('.hand [data-index="0"]')
 async def setup(id):
  await page.evaluate(SETUP,{'id':id,'legacy':legacy});await select_hand()
 await setup('firebolt')
 snapshot=await page.evaluate('(key)=>localStorage.getItem(key)',KEY)
 state=await page.evaluate('JSON.stringify(battle)')
 assert await page.locator('[data-unit-id="901"]').get_attribute('data-action')=='spell-target'
 assert await page.locator('[data-unit-id="902"]').get_attribute('aria-disabled')=='true'
 await click('[data-unit-id="902"]')
 assert await page.locator('[data-action="spell-confirm"]').count()==0
 await click('[data-unit-id="900"]')
 assert await page.locator('[data-action="spell-confirm"]').count()==0
 await click('[data-unit-id="901"]')
 assert '−2 PV' in await page.locator('.spell-prediction').inner_text()
 assert '−1 protection' in await page.locator('.spell-prediction').inner_text()
 assert await page.locator('.board-card.spell-affected').count()==1
 assert await page.evaluate('JSON.stringify(battle)')==state
 assert await page.evaluate('(key)=>localStorage.getItem(key)',KEY)==snapshot
 # Changer de cible et annuler avant de consommer ; le clavier reste disponible.
 await click('[data-action="spell-lane"][data-lane="1"]')
 assert await page.locator('[data-unit-id="903"]').get_attribute('class') and await page.locator('[data-unit-id="903"].spell-affected').count()==1
 await click('[data-action="spell-cancel"]')
 assert await page.locator('.spell-targeting').count()==0
 assert await page.evaluate('JSON.stringify(battle)')==state
 await select_hand();await click('[data-unit-id="901"]')
 await page.screenshot(path=f'/tmp/ca-targeting-{label}.png')
 await click('[data-action="spell-confirm"]')
 assert await page.evaluate('battle.board[0][3].hp')==6
 assert await page.evaluate('battle.heroes.p.cardsPlayed')==1
 if not reduced:
  await page.wait_for_selector('.combat-playing')
  await page.wait_for_selector('.combat-fx-layer[data-faction="forge"]')
  assert await page.locator('.combat-fx-layer[data-faction="forge"]').count()==1
  assert await page.locator('.blade-spark').count()==6
  await page.screenshot(path=f'/tmp/ca-targeting-{label}-impact.png')
  await page.evaluate("act('spell-confirm',{});act('spell-target',{lane:'0',unitId:'902'})")
  assert await page.evaluate('battle.heroes.p.cardsPlayed')==1
  await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
 await idle(page)
 saved=await page.evaluate('(k)=>localStorage.getItem(k)',KEY)
 await page.reload();assert await page.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved
 assert await page.locator('.spell-targeting,.combat-fx-layer').count()==0
 # Le faisceau continu et le projectile suivent les cibles calculées par le moteur.
 for id,part,hp in [('sundawn','crown-beam',6),('skill_ranger_pierce','piercing-arrow',4)]:
  await page.evaluate(SETUP,{'id':id,'legacy':legacy})
  if id=='skill_ranger_pierce':await page.evaluate('battle.board[0][3].armor=7')
  await select_hand();await click('[data-unit-id="901"]');await click('[data-action="spell-confirm"]')
  assert await page.evaluate('[battle.board[0][3].hp,battle.board[0][3].barrier,battle.board[0][4].hp]')==[hp,0,8]
  if not reduced:await assert_painted_cast(page,part,'[data-unit-id="901"]')
  else:assert await page.locator('.combat-fx-layer').count()==0
  await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
  await idle(page);assert await page.locator('.combat-fx-layer').count()==0
 # Sans ennemi, le Rayon rejoint la couronne de la ligne même si elle absorbe tout.
 await page.evaluate(SETUP,{'id':'sundawn','legacy':legacy})
 await page.evaluate("()=>{battle.board[0][3]=null;battle.board[0][4]=null;battle.heroes.e.shield=2;persistBattle();render()}")
 await select_hand();await click('.spell-lanes [data-action="spell-lane"][data-lane="0"]')
 await click('[data-action="spell-confirm"]')
 assert await page.evaluate('[battle.heroes.e.hp,battle.heroes.e.shield]')==[100,0]
 if not reduced:await assert_painted_cast(page,'crown-beam','.lane-row:has([data-lane="0"]) .lane-gate.enemy')
 else:assert await page.locator('.combat-fx-layer').count()==0
 await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
 await idle(page)
 # Deux orages partagent le ciblage de ligne et l'ordre réel des impacts.
 for id in ['storm','arcflare']:
  obsidian=id=='arcflare'
  await page.evaluate(SETUP,{'id':id,'legacy':legacy})
  if obsidian:
   await page.evaluate('''()=>{
    Object.assign(battle.board[1][3],{hp:1,barrier:0});
    battle.board[1][4].barrier=5;persistBattle();render();
   }''')
  await select_hand();await click('[data-unit-id="904"]')
  assert await page.locator('.spell-affected').count()==2
  assert await page.evaluate('battle.board[1][3].hp')==(1 if obsidian else 8)
  await click('[data-action="spell-confirm"]')
  result=await page.evaluate('[battle.board[0][3].hp,battle.board[1][3]?.hp??null,battle.board[1][4].hp,battle.board[1][4].barrier]')
  assert result==([8,None,8,3] if obsidian else [8,7,7,0]),result
  if not reduced:
   await page.wait_for_selector('.combat-playing')
   impacts=page.locator('.combat-card-attack-storm-impact');bolts=page.locator('.painted-storm-bolt')
   assert await impacts.count()==2 and await bolts.count()==2
   assert await page.locator('.rune-seal').count()==(0 if obsidian else 2)
   assert await page.locator('.obsidian-shard').count()==(8 if obsidian else 0)
   assert await page.locator('.combat-fx-path,.combat-fx-projectile').count()==0
   assert await page.locator('.combat-fx-number').all_text_contents()==(['−1 PV','−2 ⬡'] if obsidian else ['−1 PV · −1 ⬡','−1 PV · −1 ⬡'])
   assets=await impacts.evaluate_all('''(nodes,obsidian)=>nodes.map((node,i)=>{
    const box=document.querySelector('[data-unit-id="'+(903+i)+'"]').getBoundingClientRect();
    const delay=node.getAnimations()[0].effect.getTiming().delay;
    const aligned=Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
     && Math.abs(parseFloat(node.style.top)-box.y-box.height*.93)<1;
    return {image:getComputedStyle(node).backgroundImage,delay,aligned,variant:node.classList.contains('storm-obsidian')===obsidian};
   })''',obsidian)
   shots=await bolts.evaluate_all('''nodes=>nodes.map(node=>({
    image:getComputedStyle(node).backgroundImage,delay:node.getAnimations()[0].effect.getTiming().delay
   }))''')
   assert all(asset['delay']==375 and asset['aligned'] and asset['variant'] for asset in assets)
   assert [shot['delay'] for shot in shots]==[240,330]
   assert all(asset['image'].startswith('url("data:image/webp;base64,') for asset in assets+shots)
   dimensions=await page.evaluate('''async assets=>Promise.all(assets.map(async asset=>{
    const image=new Image();image.src=asset.image.slice(5,-2);await image.decode();
    return [image.naturalWidth,image.naturalHeight];
   }))''',[assets[0],shots[0]])
   assert dimensions==[[576,384 if obsidian else 288],[672,224]],dimensions
   await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
  else:assert await page.locator('.combat-card-attack-storm-impact,.painted-storm-bolt').count()==0
  await idle(page)
  assert await page.locator('.combat-card-attack-storm-impact,.painted-storm-bolt').count()==0
 # L'Arc frappe deux cibles au maximum, même si la première tombe.
 for chain in [True,False]:
  await page.evaluate(SETUP,{'id':'skill_arc_chain','legacy':legacy})
  await page.evaluate('''chain=>{
   const row=battle.board[0];
   if(chain){
    row[5]={...row[4],uid:909};
    Object.assign(row[3],{hp:1,armor:0,barrier:0});
    Object.assign(row[4],{armor:0,barrier:5});
   }else row[4]=null;
   persistBattle();render();
  }''',chain)
  await select_hand();await click('[data-unit-id="901"]')
  assert await page.locator('.spell-affected').count()==1+int(chain)
  await click('[data-action="spell-confirm"]')
  state=await page.evaluate('battle.board[0].slice(3,6).map(u=>u?[u.hp,u.barrier]:null)')
  assert state==([None,[8,3],[8,1]] if chain else [[7,0],None,None]),state
  if not reduced:
   marks=page.locator('.combat-card-attack-storm-impact.storm-chain')
   bolts=page.locator('.painted-storm-bolt.storm-chain')
   numbers=page.locator('.combat-fx-number.damage')
   assert await marks.count()==await bolts.count()==1+int(chain)
   assert await numbers.all_text_contents()==(['−1 PV','−2 ⬡'] if chain else ['−1 PV · −1 ⬡'])
   delay="nodes=>nodes.map(node=>node.getAnimations()[0].effect.getTiming().delay)"
   assert await marks.evaluate_all(delay)==await numbers.evaluate_all(delay)==([330,420] if chain else [420])
   assert await bolts.evaluate_all(delay)==([240,330] if chain else [330])
   pulses=page.locator('.arc-pulse')
   assert await pulses.evaluate_all(delay)==await bolts.evaluate_all(delay)
   assert await page.locator('.combat-fx-path,.combat-fx-projectile').count()==0
   await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
  else:assert await page.locator('.storm-chain').count()==0
  await idle(page);assert await page.locator('.storm-chain,.arc-pulse').count()==0
 # Soin, protection et immobilisation : états réels persistants.
 for id,uid,expected in [('healing',900,10),('skill_cleric_bless',900,5),('entangle',901,2)]:
  await setup(id);await click(f'[data-unit-id="{uid}"]');assert await page.locator('.spell-prediction').inner_text()
  await click('[data-action="spell-confirm"]')
  if not reduced:
   await page.wait_for_selector('.combat-playing')
   if id=='healing':await assert_painted_support(page,'.painted-heal.heal-souffle',['[data-unit-id="900"]',PLAYER_CROWN])
   elif id=='skill_cleric_bless':await assert_painted_support(page,'.painted-protection.ward-wings',['[data-unit-id="900"]'])
   else:
    await assert_immobilization(page,'.combat-card-attack-binding-ivy',.54)
    assert await page.locator('.binding-painted').count()==1
   await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
  await idle(page)
  if id=='healing':assert await page.evaluate('battle.board[0][2].hp')==expected
  elif id=='skill_cleric_bless':assert await page.evaluate('battle.board[0][2].barrier')==expected
  else:assert await page.evaluate('battle.board[0][3].stun')==expected
  if id=='skill_cleric_bless':
   protected=page.locator('[data-unit-id="900"]')
   assert await protected.locator('.card-ward').count()==0
   assert await protected.evaluate("card=>card.classList.contains('protected-card') && getComputedStyle(card,'::before').boxShadow!=='none'")
   assert f'Barrière {expected}' in await protected.get_attribute('aria-label')
  elif id=='entangle':
   immobilized=page.locator('[data-unit-id="901"]')
   assert await immobilized.locator('.combat-statuses [data-effect="stun"]').text_content()==f'❄{expected}'
   assert f'Immobilisation {expected}' in await immobilized.get_attribute('aria-label')
 for id,variant,hero_gain in [('skill_cleric_light','heal-concorde',0),('bloodpact','heal-pacte',5)]:
  await page.evaluate(SETUP,{'id':id,'legacy':legacy})
  await page.evaluate("""()=>{
   const row=battle.board[0],ally=row[2];
   ally.hp=11;row[1]={...ally,uid:906,hp:12};
   persistBattle();render();
  }""")
  await select_hand();await click('[data-unit-id="900"]')
  await click('[data-action="spell-confirm"]')
  if not reduced:
   targets=['[data-unit-id="900"]']+([PLAYER_CROWN] if hero_gain else [])
   await assert_painted_support(page,f'.painted-heal.{variant}',targets)
   amounts=await page.locator('.combat-fx-number.healing').all_text_contents()
   assert amounts==['+1 PV']+(['+5 PV'] if hero_gain else [])
  else:assert await page.locator('.painted-heal').count()==0
  await idle(page)
  assert await page.evaluate('[battle.board[0][1].hp,battle.board[0][2].hp,battle.heroes.p.hp]')==[12,12,10+hero_gain]
 await page.evaluate(SETUP,{'id':'healing','legacy':legacy})
 await page.evaluate("""()=>{
  const hero=battle.heroes.p;hero.hp=hero.maxhp;
  battle.board[0][2].healingPenalty={amount:2,expiresRound:3};
  persistBattle();render();
 }""")
 await select_hand();await click('[data-unit-id="900"]')
 await click('[data-action="spell-confirm"]')
 assert await page.locator('.painted-heal,.combat-fx-aura.status,.combat-fx-number.healing').count()==0
 await idle(page)
 assert await page.evaluate('battle.board[0][2].hp===8&&!battle.board[0][2].healingPenalty')
 for id,initial_stun,initial_hp,applied in [
  ('vines',0,8,True),('vines',2,8,False),('skill_arc_freeze',0,8,True),
  ('skill_arc_freeze',2,8,False),('skill_arc_freeze',0,1,False)
 ]:
  await page.evaluate(SETUP,{'id':id,'legacy':legacy})
  await page.evaluate("""([stun,hp])=>{
   Object.assign(battle.board[0][3],{stun,hp,armor:0,barrier:0});persistBattle();render();
  }""",[initial_stun,initial_hp])
  await select_hand();await click('[data-unit-id="901"]')
  await click('[data-action="spell-confirm"]')
  frost=id=='skill_arc_freeze'
  pieces=page.locator('.binding-painted')
  assert await pieces.count()==int(applied and not reduced)
  if not reduced:
   if frost:await assert_immobilization(page,'.combat-card-attack-frosthit',.05)
   if applied:
    selector='.combat-card-attack-binding-frost' if frost else '.combat-card-attack-binding-roots'
    await assert_immobilization(page,selector,.54)
   else:assert await page.locator('.combat-card-attack-tangle,.binding-painted').count()==0
   await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
  else:assert await page.locator('.combat-card-attack').count()==0
  await idle(page)
  assert await pieces.count()==0
  result=await page.evaluate('battle.board[0][3]&&[battle.board[0][3].hp,battle.board[0][3].stun]')
  assert result==(None if initial_hp==1 else [initial_hp-int(frost),2]),(id,initial_stun,result)
 # Coup fatal : l’aperçu doit encore montrer les vrais dégâts après retrait de la cible.
 await setup('firebolt')
 await page.evaluate("()=>{battle.board[0][3].hp=1;persistBattle();render()}")
 await click('[data-unit-id="901"]')
 assert '−1 PV' in await page.locator('.spell-prediction').inner_text()
 assert 'est vaincu' in await page.locator('.spell-prediction').inner_text()
 assert await page.evaluate('battle.board[0][3].hp')==1
 await click('[data-action="spell-confirm"]')
 assert await page.evaluate('battle.board[0][3]') is None
 await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
 await idle(page)
 await setup('sanctuary')
 assert await page.locator('[data-action="spell-lane"]').count()==0
 assert await page.locator('[data-action="spell-confirm"]').count()==1
 await click('[data-action="spell-confirm"]')
 if not reduced:await assert_painted_support(page,'.painted-protection.ward-crown',[PLAYER_CROWN])
 else:assert await page.locator('.painted-protection').count()==0
 await idle(page)
 assert await page.evaluate('battle.heroes.p.shield')==5
 await page.evaluate(SETUP,{'id':'skill_guard_wall','legacy':legacy})
 await page.evaluate("""()=>{
  const ally=battle.board[0][2],row=battle.board[0];
  row[1]={...ally,uid:906,barrier:3};
  row[4]={...ally,uid:907,barrier:4};
  persistBattle();render();
 }""")
 await select_hand();await click('[data-unit-id="900"]')
 await click('[data-action="spell-confirm"]')
 if not reduced:await assert_painted_support(page,'.painted-protection.ward-wall',['[data-unit-id="906"]','[data-unit-id="900"]'])
 await idle(page)
 assert await page.evaluate('[1,2,4].map(col=>battle.board[0][col].barrier)')==[4,3,4]
 await page.evaluate(SETUP,{'id':'sanctuary','legacy':legacy})
 await page.evaluate('()=>{battle.heroes.p.shield=15;persistBattle();render()}')
 await select_hand();await click('[data-action="spell-confirm"]')
 assert await page.locator('.painted-protection,.combat-fx-aura.status').count()==0
 await idle(page)
 assert await page.evaluate('battle.heroes.p.shield')==15
 for id,expected_marks,boost in [('warcry',2,2),('skill_guard_rally',1,0)]:
  await page.evaluate(SETUP,{'id':id,'legacy':legacy})
  await page.evaluate("""()=>{
   const row=battle.board[0];
   row[1]={...row[2],uid:906,rallyUntil:battle.round};
   persistBattle();render();
  }""")
  if label=='landscape' and not boost:
   # Forcer un bandeau de lecture plus haut pour exposer le déplacement de l’arène.
   await page.add_style_tag(content='.combat-playing .combat-action {max-width:110px;line-height:50px}')
  await select_hand();await click('[data-unit-id="900"]')
  await click('[data-action="spell-confirm"]')
  marks=page.locator('.painted-rally')
  if not reduced:
   assert await marks.count()==expected_marks
   tags=await page.locator('.combat-fx-tag').all_text_contents()
   assert tags==(['+2 ATQ','+2 ATQ'] if boost else ['prolongé','+1 ATQ'])
   # Capturer les styles vivants avant le décodage asynchrone de l'image :
   # le lecteur peut avoir nettoyé le calque lorsque le décodage se termine.
   measured=await marks.evaluate_all("""async(nodes,royal)=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const ids=royal?[900]:[906,900];
    const snapshots=nodes.map((n,i)=>{
     const card=document.querySelector('[data-unit-id="'+ids[i]+'"]').getBoundingClientRect();
     const style=getComputedStyle(n);
     return {id:ids[i],background:style.backgroundImage,delay:style.animationDelay,
      dx:parseFloat(n.style.left)-card.x-card.width/2,
      dy:parseFloat(n.style.top)-card.y-card.height/2,royal:n.classList.contains('rally-royal'),
      ancients:n.classList.contains('rally-ancients'),filter:style.filter};
    });
    return Promise.all(snapshots.map(async({background,...snapshot})=>{
     const embedded=background.startsWith('url("data:image/webp;base64,');
     const picture=new Image();picture.src=background.slice(5,-2);await picture.decode();
     return {...snapshot,embedded,width:picture.naturalWidth};
    }));
   }""",not boost)
   assert len(measured)==expected_marks,measured
   assert all(m['embedded'] and m['width']==448 and abs(m['dx'])<1 and abs(m['dy'])<1
              and m['delay']=='0.42s' and m['royal']==(not boost)
              and m['ancients']==bool(boost) and m['filter']=='none' for m in measured),measured
   assert await page.locator('.combat-fx-path,.combat-fx-aura.status').count()==0
  else:assert await marks.count()==0
  await page.evaluate("document.querySelector('[data-action=\"fx-skip\"]:not([hidden])')?.click()")
  await idle(page);await page.reload()
  assert await page.evaluate('[1,2].map(col=>battle.board[0][col].atk)')==[3+boost,3+boost]
  assert await page.evaluate('battle.board[1][2].atk')==3
  assert await page.evaluate('battle.board[0][3].atk')==3
  if not boost:
   assert await page.evaluate('[1,2].map(col=>battle.board[0][col].rallyUntil)')==[2,2]
   await page.evaluate("""()=>{
    battle.heroes.p.hand=[{id:'skill_guard_rally',wait:0}];persistBattle();render();
   }""")
   await select_hand();await click('[data-unit-id="900"]')
   await click('[data-action="spell-confirm"]')
   assert await marks.count()==0
   await idle(page)
   assert await page.evaluate('[1,2].map(col=>battle.board[0][col].rallyUntil)')==[2,2]
 for id,anchor,waits in [
  ('hourglass_surge','.hand [data-index="1"]',[[1,2,4],[5,0]]),
  ('time_bind','.enemy-hand-count',[[1,4,4],[5,2]])
 ]:
  await page.evaluate(SETUP,{'id':id,'legacy':legacy})
  await page.evaluate("""()=>{
   battle.heroes.p.hand.splice(1,1,{id:'militia',wait:1},{id:'archer',wait:4},{id:'lich',wait:4});
   battle.heroes.e.hand=[{id:'dragon',wait:5},{id:'banshee',wait:0}];
   persistBattle();render();
  }""")
  await select_hand();await click('[data-action="spell-confirm"]')
  mark=page.locator('.combat-hourglass')
  if reduced:assert await mark.count()==0
  else:
   assert await mark.count()==1
   assert await page.locator('.combat-fx-tag,.combat-fx-path,.combat-fx-aura.status').count()==0
   assert await mark.evaluate("""async (node,anchor)=>{
    const box=document.querySelector(anchor).getBoundingClientRect();
    const enemy=anchor==='.enemy-hand-count';
    const center=Math.max(54,Math.min(box.y+box.height*(enemy ? .5 : .16),innerHeight-54));
    const style=getComputedStyle(node).backgroundImage;
    const aligned=Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1
     && Math.abs(parseFloat(node.style.top)-center)<1;
    const animation=node.getAnimations()[0];
    const timing=animation.effect.getTiming().duration;
    const frames=animation.effect.getKeyframes();
    const slow=node.classList.contains('time-bind');
    const turn=frames.find(frame=>frame.rotate===(slow?'-180deg':'180deg'));
    if(!turn)return false;
    animation.pause();
    animation.currentTime=timing*turn.computedOffset;
    const flipped=node.getBoundingClientRect();
    const stayedCentered=Math.abs(flipped.x+flipped.width/2-box.x-box.width/2)<1;
    const picture=new Image();picture.src=style.slice(5,-2);await picture.decode();
    return aligned&&stayedCentered&&frames[0].rotate==='0deg'&&slow===enemy
     &&turn.computedOffset===(slow?.8:.54)&&timing===(slow?790:650)
     &&style.startsWith('url("data:image/webp;base64,')&&picture.naturalWidth===448;
   }""",anchor)
  await idle(page);await page.reload()
  assert await page.evaluate("['p','e'].map(side=>battle.heroes[side].hand.map(c=>c.wait))")==waits
  assert await page.locator('.enemy-hand-count').inner_text()=='· Main 2'
  assert await page.locator('.hand [data-id="banshee"],.hand [data-id="dragon"]').count()==0
 for extra,count in [(4,2),(6,1)]:
  await page.evaluate(SETUP,{'id':'skill_ranger_draw','legacy':legacy})
  await page.evaluate("""extra=>{
   battle.heroes.p.hand.splice(1,1,...Array.from({length:extra},()=>({id:'militia',wait:0})));
   battle.heroes.p.deck=['wolf','archer'];
   persistBattle();render();
  }""",extra)
  await select_hand();await click('[data-action="spell-confirm"]')
  marks=page.locator('.combat-draw-arrival')
  assert await marks.count()==(0 if reduced else count)
  assert await page.locator('.combat-fx-tag,.combat-fx-path,.combat-fx-aura.status').count()==0
  if not reduced:
   assert await marks.evaluate_all("""async(nodes,start)=>{
    return (await Promise.all(nodes.map(async(node,i)=>{
     const card=document.querySelector('.hand [data-index="'+(start+i)+'"]');
     const box=card.getBoundingClientRect();
     const centered=Math.abs(parseFloat(node.style.left)-box.x-box.width/2)<1;
     const timing=node.getAnimations()[0].effect.getTiming();
     const cardTiming=card.getAnimations()[0].effect.getTiming();
     const art=getComputedStyle(node).backgroundImage;
     const img=new Image();img.src=art.slice(5,-2);await img.decode();
     return centered&&box.right>0&&box.left<innerWidth&&art.startsWith('url("data:image/webp;base64,')
      &&img.naturalWidth===448&&timing.duration===620&&timing.delay===i*115&&cardTiming.delay===timing.delay;
    }))).every(Boolean);
   }""",extra)
  await idle(page);await page.reload()
  assert await page.evaluate("(extra)=>battle.heroes.p.hand.slice(extra).map(card=>card.id)",extra)==['archer','wolf'][:count]
 # Annulation au clavier puis validation réelle du tour et IA automatique.
 await setup('firebolt');await page.keyboard.press('Escape')
 assert await page.locator('.spell-targeting').count()==0
 await page.evaluate("()=>{animationsEnabled=false;render()}")
 await click('[data-action="end-turn"]')
 await page.wait_for_function('battle.round===2&&battle.phase==="player"');await idle(page)
 assert not errors,errors;assert not network,network
 assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 await ctx.close();print(f'Ciblage {label}: souris/tactile, restrictions, annulation, aperçu pur, 1 lancement, zone, soins, états, reprise et IA PASS',flush=True)
async def failure_fallback(browser):
 page=await browser.new_page(viewport={'width':1366,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri());await page.locator('[data-action="welcome-start"]').click()
 await page.evaluate(SETUP,{'id':'firebolt','legacy':False})
 await page.evaluate("()=>{Element.prototype.animate=function(){throw Error('Animation indisponible pour ce test')}}")
 await page.locator('.hand [data-index="0"]').click();await page.locator('[data-unit-id="901"]').click();await page.locator('[data-action="spell-confirm"]').click()
 await idle(page);assert await page.evaluate('battle.heroes.p.cardsPlayed')==1
 assert await page.locator('.combat-fx-layer').count()==0
 assert not errors,errors
 await page.close();print('Repli après erreur du lecteur : résultat conservé, verrou libéré, aucun doublon PASS',flush=True)
async def enemy_storm(browser):
 page=await browser.new_page(viewport={'width':1366,'height':900},offline=True)
 await page.goto((ROOT/'tests/JOUER.test.html').as_uri());await page.locator('[data-action="welcome-start"]').click()
 await page.evaluate(SETUP,{'id':'storm','legacy':False})
 await page.evaluate('''()=>{
  battle.board[0][1]={...battle.board[0][2],uid:906};
  battle.heroes.e.hand=[{id:'arcflare',wait:0}];
  battle.phase='enemy';persistBattle();
 }''')
 await page.reload()
 layer=page.locator('.combat-fx-layer[data-side="e"]')
 await layer.locator('.combat-card-attack-storm-impact.storm-obsidian').first.wait_for(state='attached')
 assert await layer.locator('.combat-card-attack-storm-impact.storm-obsidian').count()==2
 assert await layer.locator('.painted-storm-bolt').count()==2
 assert await page.evaluate('[battle.board[0][1].hp,battle.board[0][2].hp,battle.board[1][2].hp]')==[7,7,8]
 await page.close();print('Orage adverse : variante violette sur les deux alliés réellement touchés PASS',flush=True)
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True,args=['--no-sandbox'])
  for label,vp,touch,reduced,legacy in [('desktop',{'width':1366,'height':900},False,False,False),('portrait',{'width':390,'height':844},True,False,False),('landscape',{'width':844,'height':390},True,False,False),('legacy',{'width':1000,'height':800},False,True,True),('reduced',{'width':390,'height':844},True,True,False)]:
   await run(b,label,vp,touch,reduced,legacy)
  await failure_fallback(b);await enemy_storm(b);await b.close()
if __name__=='__main__':asyncio.run(main())
