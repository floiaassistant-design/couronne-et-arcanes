// Cartes : temps, avancée, hauteur, rotation, échelle verticale.
// Griffes : temps relatif au contact, avancée, hauteur, rotation, échelle, opacité.
// Les gardiens partent de la source. À distance variable, le contact reste
// au bord de la cible. Les griffes, elles, sont ancrées sur la cible.
const MOTIONS={
 bash:{
  material:'steel',size:1.06,
  strike:[[235,-4,2,-.04,1],[336,-4,2,-.04,1],[420,24,0,.048,1],[441,24,0,.048,1],[522,4,0,-.015,1],[597,0,0,0,1]],
  hit:[[43,10,0,.03,1],[118,-2,0,-.027,1],[205,0,0,0,1]],
  sweep:[[-166,15,4,-.15,.66,0],[-100,29,2,-.08,.91,1],[-74,32,1,-.05,.95,1],[0,88,0,.01,1,1],[22,88,0,.01,1,1],[109,38,1,-.1,.84,0]]
 },
 fist:{
  material:'stone',size:1.32,
  strike:[[280,-15,4,-.115,.96],[321,-15,4,-.115,.96],[420,25,3,.105,1],[473,25,3,.105,1],[641,8,2,.014,1],[826,0,0,0,1]],
  hit:[[58,14,5,.08,.945],[105,14,5,.08,.945],[215,6,-2,.013,1.015],[346,-1,1,-.01,1],[460,0,0,0,1]],
  sweep:[[-254,12,6,-.13,.71,0],[-139,21,6,-.18,.92,1],[-96,21,6,-.18,.92,1],[0,85,3,.015,1.12,1],[53,85,3,.015,1.12,1],[207,29,7,-.14,.74,0]]
 },
 edge:{
  material:'crystal',size:1.41,
  strike:[[246,-7,9,-.08,.96],[315,-5,9,-.08,.96],[420,18,-9,.07,1],[493,15,-14,.108,1],[713,0,0,0,1]],
  hit:[[92,7,-13,.135,1],[158,7,-12,.105,1],[267,2,3,-.03,.984],[389,0,0,0,1]],
  sweep:[[-213,17,8,.95,.6,0],[-103,35,28,.76,.95,1],[-45,61,17,.4,1,1],[0,88,0,-.05,1.05,1],[83,101,-28,-.48,1.08,.92],[171,105,-39,-.62,.93,0]]
 },

 claw:{
  strike:[[235,-9,6,-.045,.944],[294,-10,7,-.05,.94],[370,12,-10,.055],[420,27,-4,.11],
   [449,26,-3,.10],[543,9,-7,-.04],[648,-2,1,-.01,.99],[716,0,0,0]],
  hit:[[39,9,-2,.075],[122,2,1,-.033],[202,0,0,0]],
  rake:[[-55,-50,-15,-.21,.61,0],[-10,-25,-6,-.07,1.15,1],[24,-9,2,0,1.18,.98],[105,9,14,.12,1.25,0]]
 },
 'bear-paw':{
  strike:[[239,-10,-3,-.13],[322,-12,-6,-.15],[420,19,3,.12,.98],
   [482,19,3,.12,.98],[620,6,4,.02,.99],[831,0,0,0]],
  hit:[[74,13,-6,.168,.987],[130,13,-5,.155,.993],[270,4,1,-.039],[430,0,0,0]],
  rake:[[-122,-66,31,-.42,.64,0],[-55,-44,17,-.27,.91,.85],[0,-19,-1,.05,1.05,1],
   [62,-7,-10,.21,1.06,1],[210,9,-24,.38,1.1,0]]
 },
 'talon-sweep':{
  strike:[[190,-5,-16,-.055],[284,-1,-27,-.075],[321,3,-27,.02],[420,22,4,.14],
   [452,21,5,.11],[594,7,-12,-.04],[775,0,0,0]],
  hit:[[52,5,11,.055,.91],[84,6,11,.053,.91],[200,1,-3,-.02,1.022],[338,0,0,0]],
  rake:[[-95,-43,-46,1.18,.74,0],[-40,-29,-24,1.29,1.06,.97],[0,-17,-4,1.41,1.26,1],
   [58,-9,10,1.47,1.25,.84],[173,0,24,1.55,1.1,0]]
 }
};

// Le Dragon partage l'image du Loup, mais conserve sa frappe de zone.
export function motionFor(sourceId,gesture,kind){
 if(sourceId==='archer'&&kind==='ranged')return 'bolt';
 if(gesture==='sword'||gesture==='mountain-mallet')return gesture;
 return sourceId!=='dragon'&&MOTIONS[gesture]?gesture:null;
}

// Offsets locaux à la ligne de frappe. Le lecteur applique la vitesse et le nettoyage.
export function attackMotion(gesture,source,target,a,b,animate,attackSprite,contact,{charged,furious,materialImpact}){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),sign=dx<0?-1:1;
 const width=source.getBoundingClientRect().width,unit=Math.min(1,width/90);
 const along=(x,y=0)=>`${dx/d*x}px ${dy/d*x+y}px`;
 const profile=MOTIONS[gesture];
 const home=[0,0,0,0];
 function move(node,poses,delay=0){
  const duration=poses.at(-1)[0];
  animate(node,poses.map(([time,x,y,angle,z=1])=>({
   offset:time/duration,easing:profile?'ease-in-out':'linear',translate:along(x*unit,y*unit),rotate:angle*sign+'rad',scale:`${1/z} ${z}`
  })),{duration,delay,easing:'linear'});
 }
 function react(...poses){move(target,[home,...poses],contact);}
 if(profile){
  const {strike,hit,rake,sweep,material,size}=profile;
  const paw=gesture==='bear-paw',leap=charged&&!paw&&!sweep;
  const poses=leap?strike.map(([t,x,y,...rest])=>[t,x>0?x*1.18:x,y,...rest]):strike;
  move(source,[home,...poses]);
  react(...hit);
  const sprite=sweep?attackSprite(gesture,source,a.x,a.y,size)
   :attackSprite(gesture,target,b.x,b.y,paw?1.46:1.11);
  if(leap)sprite.classList.add('is-charge');
  if(paw){
   materialImpact(target,'dust',false,true);
   if(furious)sprite.classList.add('is-furious');
  }
  if(material)materialImpact(target,material);
  const axis=Math.atan2(dy*sign,dx*sign);
  const path=sweep||rake,start=path[0][0],duration=path.at(-1)[0]-start;
  // Les coordonnées de la maquette utilisent des cartes de 90 px à 124 px d’écart.
  const reach=sweep?Math.max(d*.55,d-(124-sweep[3][1])*target.getBoundingClientRect().width/90):0;
  animate(sprite,path.map(([time,x,y,angle,scale,opacity])=>{
   const advance=sweep?reach*x/sweep[3][1]:x*unit;
   return {
    offset:(time-start)/duration,translate:along(advance,y*unit),
    transform:`rotate(${axis+angle*sign}rad) scaleX(${sign}) translate(-50%, -50%)`,
    scale:scale*(leap?1.1:1),opacity
   };
  }),{duration,delay:contact+start,fill:'both'});
 }else if(gesture==='sword'){
  move(source,[home,[285,-8,2,-.06],[320,-8,2,-.06],[contact,21,-4,.09],[contact+31,21,-4,.09],[640,0,0,0]]);
  react([66,9,4,.088],[204,-1,0,-.014],[298,0,0,0]);
  const inset=target.getBoundingClientRect().width*.22;
  const slash=attackSprite('sword',target,b.x-dx/d*inset,b.y-dy/d*inset,1.06);
  slash.style.transform=`rotate(${Math.atan2(dy,dx)}rad) scaleY(${sign}) translate(-50%, -50%)`;
  animate(slash,[
   {translate:along(-24*unit,-17*unit),scale:.64,opacity:0},
   {translate:along(-7*unit,-5*unit),scale:1,opacity:1,offset:41/171},
   {translate:along(4*unit,3*unit),scale:1.18,opacity:1,offset:73/171},
   {translate:along(22*unit,15*unit),scale:1.24,opacity:0}
  ],{delay:contact-49,duration:171,fill:'both'});
 }else if(gesture==='mountain-mallet'){
  const hold=65;
  move(source,[home,[290,-13,-12,-.12],[318,-13,-12,-.12],[contact,23,4,.09],[contact+hold,23,4,.09],[820,0,0,0]]);
  react([40,6,10,.07,.915],[102,6,10,.07,.915],[242,2,-3,.018,1.021],[420,0,0,0]);
  const hammer=attackSprite(gesture,source,a.x,a.y,1.42);
  const reach=d-Math.min(d*.42,target.getBoundingClientRect().width*.42);
  const angle=Math.atan2(dy*sign,dx*sign);
  const pose=(x,y,r,scale,opacity,time)=>({
   translate:along(x,y*unit),transform:`rotate(${angle+r*sign}rad) scaleX(${sign}) translate(-50%, -50%)`,
   scale,opacity,offset:time/565
  });
  animate(hammer,[
   pose(10*unit,-10,-1,.6,0,0),
   {...pose(28*unit,-45,-1.61,.94,1,220),easing:'ease-in'},
   pose(reach,6,0,1,1,360),pose(reach,6,0,1,1,360+hold),
   pose(reach-17*unit,-10,-.37,.84,0,565)
  ],{delay:contact-360,duration:565,fill:'both'});
 }else{
  move(source,[home,[212,3,-2,.025],[257,-6,0,-.05],[411,0,0,0]]);
  react([34,7,0,.014],[112,-1,0,-.009],[184,0,0,0]);
  const bolt=attackSprite('ranged',target,a.x,a.y,1.55);
  const travel=Math.max(d*.3,d-parseFloat(bolt.style.width)*.42-target.getBoundingClientRect().width*.24);
  bolt.style.transform=`rotate(${Math.atan2(dy,dx)}rad) translate(-50%, -50%)`;
  animate(bolt,[
   {translate:'0 0',scale:.7,opacity:0},{translate:'0 0',scale:1,opacity:1,offset:70/301},
   {translate:along(travel),scale:1,opacity:1,offset:270/301},
   {translate:along(travel+3*unit),scale:1,opacity:0}
  ],{delay:contact-270,duration:301,fill:'both'});
 }
}
