// Offsets locaux à la ligne de frappe. Le lecteur applique la vitesse et le nettoyage.
export function attackMotion(gesture,source,target,a,b,animate,attackSprite,contact){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),sign=dx<0?-1:1;
 const width=source.getBoundingClientRect().width,unit=Math.min(1,width/90);
 const along=(x,y=0)=>`${dx/d*x}px ${dy/d*x+y}px`;
 const home=[0,0,0,0];
 function move(node,poses,delay=0){
  const duration=poses.at(-1)[0];
  animate(node,poses.map(([time,x,y,angle,z=1])=>({
   offset:time/duration,translate:along(x*unit,y*unit),rotate:angle*sign+'rad',scale:`${1/z} ${z}`
  })),{duration,delay,easing:'linear'});
 }
 function react(...poses){move(target,[home,...poses],contact);}
 if(gesture==='sword'){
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
