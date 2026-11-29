import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const sceneRoot=document.querySelector('#scene');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x78b9cf);scene.fog=new THREE.Fog(0x78b9cf,28,95);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,180);camera.position.set(0,5.4,10.5);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;sceneRoot.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc8efff,0x35432d,2));
const sun=new THREE.DirectionalLight(0xffe3b1,2.2);sun.position.set(-12,20,10);sun.castShadow=true;scene.add(sun);
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat(0x176a86,.35));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.55;scene.add(ocean);
const island=new THREE.Mesh(new THREE.CylinderGeometry(18,20,2.8,64),mat(0x3b8050));island.position.y=-.15;island.receiveShadow=true;scene.add(island);
const sand=new THREE.Mesh(new THREE.CylinderGeometry(19,20,1,64),mat(0xc6a66c));sand.position.y=-.8;scene.add(sand);
const grass=new THREE.Mesh(new THREE.CylinderGeometry(15.5,17,1.2,64),mat(0x3d9656));grass.position.y=.9;grass.receiveShadow=true;scene.add(grass);
const obstacles=[];
function tree(x,z,s=1){obstacles.push({x,z,r:.78});let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,1.7,7),mat(0x68452d));trunk.position.set(x,1.6,z);trunk.castShadow=true;scene.add(trunk);for(let i=0;i<3;i++){let crown=new THREE.Mesh(new THREE.ConeGeometry(.9-i*.12,1.7,7),mat(i===0?0x176b52:0x25835b));crown.position.set(x,2.4+i*.48,z);crown.scale.setScalar(s);crown.castShadow=true;scene.add(crown)}}
for(let i=0;i<18;i++){let a=i*Math.PI*2/18,r=12+(i%3)*1.4;tree(Math.cos(a)*r,Math.sin(a)*r,.8+(i%4)*.1)}
// Ruines, rochers et chemin
for(let i=0;i<9;i++){let a=i*.7,r=5+i*.45;let rx=Math.cos(a)*r,rz=Math.sin(a)*r;obstacles.push({x:rx,z:rz,r:1.0});let rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+(i%3)*.2),mat(0x687d83));rock.position.set(rx,1.1,rz);rock.rotation.set(i*.3,i*.6,0);rock.castShadow=true;scene.add(rock)}
const shrine=new THREE.Group();for(let x of [-1.5,1.5]){let p=new THREE.Mesh(new THREE.BoxGeometry(.3,3,.3),mat(0xd8c6a0));p.position.set(x,2, -5);shrine.add(p)}let roof=new THREE.Mesh(new THREE.BoxGeometry(4,.35,1.4),mat(0x263e51));roof.position.set(0,3.6,-5);shrine.add(roof);scene.add(shrine);obstacles.push({x:-1.5,z:-5,r:.48},{x:1.5,z:-5,r:.48});
// Personnage principal anime stylisé : aventurière aux cheveux rouge sombre,
 // tenue de combat noire et or, cape courte et lame dans le dos.
const hero=new THREE.Group();
const skin=mat(0xf0c3a6), cloth=mat(0x171b2b), cloth2=mat(0x30394d), gold=mat(0xd6a84f), hair=mat(0x751f2c), hairHi=mat(0xa63242), steel=mat(0x9eafc2);
function addHero(geo,material,x,y,z,rx=0,ry=0,rz=0){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;hero.add(o);return o}
const legParts=[],armParts=[];
function limb(x,y,z,len,r,angle,material,kind="other"){
 const o=addHero(new THREE.CapsuleGeometry(r,len,5,9),material,x,y,z,0,0,angle);
 if(kind==="leg")legParts.push({mesh:o,side:Math.sign(x)||1});
 if(kind==="arm")armParts.push({mesh:o,side:Math.sign(x)||1});
 return o;
}
// silhouette du corps et armure
addHero(new THREE.SphereGeometry(.43,20,16),skin,0,2.63,0);
addHero(new THREE.CapsuleGeometry(.34,.78,6,12),cloth,0,1.78,0);
addHero(new THREE.BoxGeometry(.78,.22,.48),cloth2,0,2.16,0);
addHero(new THREE.BoxGeometry(.48,.14,.52),gold,0,2.13,.02);
addHero(new THREE.SphereGeometry(.12,12,10),gold,0,1.83,.34);
addHero(new THREE.ConeGeometry(.42,.78,8),cloth,0,1.12,0,Math.PI,0,0);
addHero(new THREE.BoxGeometry(.9,.16,.48),gold,0,1.42,0);
// jupe / pans de tissu
for(let i=0;i<5;i++){let a=i*Math.PI*2/5;addHero(new THREE.BoxGeometry(.22,.72,.12),i%2?cloth:cloth2,Math.sin(a)*.29,1.13,Math.cos(a)*.25,0,a,Math.sin(a)*-.12)}
// bras, gants et épaulières
for(const side of [-1,1]){
 limb(side*.48,1.85,0,.55,.13,side*.12,cloth2,"arm");
 addHero(new THREE.SphereGeometry(.22,12,10),gold,side*.49,2.12,0,0,0,side*.2);
 limb(side*.58,1.38,.02,.35,.12,side*.1,skin,"arm");
 addHero(new THREE.SphereGeometry(.16,12,10),cloth,side*.58,1.17,.03);
 // jambes et bottes
 limb(side*.2,.58,0,.48,.14,side*.03,cloth2,"leg");
 addHero(new THREE.BoxGeometry(.3,.22,.48),cloth,side*.2,.24,.09);
 addHero(new THREE.BoxGeometry(.34,.09,.5),gold,side*.2,.34,.08);
}
// cheveux longs en mèches épaisses
addHero(new THREE.SphereGeometry(.47,18,14),hair,0,2.91,-.04);
for(let i=0;i<7;i++){let x=(i-3)*.105;addHero(new THREE.CapsuleGeometry(.105,.88+(i%3)*.16,5,8),i%2?hair:hairHi,x,2.42,-.25,0,0,(i-3)*.045)}
for(let i=0;i<5;i++){let x=(i-2)*.15;addHero(new THREE.ConeGeometry(.13,.48,7),hairHi,x,2.88,.24,0,0,(i-2)*-.12)}
// visage : yeux et frange
for(const x of [-.16,.16])addHero(new THREE.SphereGeometry(.045,10,8),mat(0x43202b),x,2.66,.385);
addHero(new THREE.BoxGeometry(.5,.12,.12),hair,0,2.78,.36,-.15,0,0);
// cape courte
addHero(new THREE.ConeGeometry(.55,.9,5),mat(0x571d2d),0,1.78,-.34,Math.PI,0,0);
// Fourreau visible dans le dos + katana indépendant pouvant être dégainé.
const sheath=addHero(new THREE.CylinderGeometry(.075,.075,1.58,8),cloth,.48,2.15,-.34,0,0,-.5);
addHero(new THREE.CylinderGeometry(.09,.09,.12,8),gold,.48,2.91,-.34,0,0,-.5);
const sword=new THREE.Group();
const blade=new THREE.Mesh(new THREE.CylinderGeometry(.018,.055,1.38,8),steel);
blade.position.y=.77;blade.castShadow=true;sword.add(blade);
const guard=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.12),gold);guard.position.y=.08;sword.add(guard);
const grip=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.34,8),cloth);grip.position.y=-.13;sword.add(grip);
const pommel=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),gold);pommel.position.y=-.32;sword.add(pommel);
hero.add(sword);
const swordBack={position:new THREE.Vector3(.48,2.15,-.34),rotation:new THREE.Euler(0,0,-.5)};
sword.position.copy(swordBack.position);sword.rotation.copy(swordBack.rotation);swordHand.position.set(.34,.68,.20);
scene.add(hero);hero.scale.setScalar(.58);hero.position.set(0,1.48,3);
// Main hand: follows the weapon grip during the draw and attack animation.
const swordHand=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),skin);
swordHand.position.set(.34,.68,.20);hero.add(swordHand);
const enemies=[];
const enemyMats=[mat(0x292c48),mat(0x432c3e),mat(0x263e48)];
function createHumanoidEnemy(i){
 const e=new THREE.Group(), tone=enemyMats[i%enemyMats.length], armor=mat(i%2?0x8c3c4d:0x526b83), glow=mat(i%2?0xff5b72:0x65d8ff);
 const mesh=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;e.add(o);return o};
 // torso, neck and head
 mesh(new THREE.CapsuleGeometry(.29,.58,5,10),tone,0,1.12,0);
 mesh(new THREE.CylinderGeometry(.10,.12,.16,8),armor,0,1.56,0);
 mesh(new THREE.SphereGeometry(.23,14,12),tone,0,1.82,0);
 mesh(new THREE.BoxGeometry(.42,.16,.30),armor,0,1.42,0);
 // eyes glow under a dark brow
 for(const x of [-.09,.09])mesh(new THREE.SphereGeometry(.035,8,8),glow,x,1.84,.205);
 // arms and legs, with separated feet
 for(const side of [-1,1]){
  const arm=mesh(new THREE.CapsuleGeometry(.105,.52,4,8),tone,side*.39,1.12,0);arm.rotation.z=side*-.18;
  mesh(new THREE.SphereGeometry(.13,10,8),armor,side*.42,.78,.02);
  const leg=mesh(new THREE.CapsuleGeometry(.12,.52,4,8),tone,side*.16,.43,0);
  mesh(new THREE.BoxGeometry(.22,.13,.36),armor,side*.16,.12,.08);
  mesh(new THREE.BoxGeometry(.22,.18,.14),armor,side*.39,1.35,0);
 }
 // horns / ragged crown to make silhouettes distinct
 for(let h=-1;h<=1;h+=2){const horn=mesh(new THREE.ConeGeometry(.075,.36,6),armor,h*.17,2.08,-.02);horn.rotation.z=h*-.28}
 e.position.set(Math.cos(i*1.25)*7,1.5,Math.sin(i*1.25)*7-1);
 e.userData.hp=2+i%3;e.userData.maxHp=e.userData.hp;e.userData.alive=true;e.userData.level=1+i*2;
 const aura=new THREE.Mesh(new THREE.TorusGeometry(.58,.035,6,24),glow);aura.rotation.x=Math.PI/2;aura.position.y=.06;e.add(aura);
 scene.add(e);enemies.push(e);
}
for(let i=0;i<5;i++)createHumanoidEnemy(i);
// Portail dimensionnel : anneau lumineux, arche et particules décoratives.
const portal=new THREE.Group();portal.position.set(-7,1.5,-7);
const portalRing=new THREE.Mesh(new THREE.TorusGeometry(1.55,.13,12,64),new THREE.MeshStandardMaterial({color:0x65d9ff,emissive:0x168dff,emissiveIntensity:2.1,metalness:.35,roughness:.25}));
portalRing.position.y=1.8;portal.add(portalRing);
const portalCore=new THREE.Mesh(new THREE.CircleGeometry(1.43,48),new THREE.MeshBasicMaterial({color:0x164b83,transparent:true,opacity:.48,side:THREE.DoubleSide}));portalCore.position.set(0,1.8,0);portal.add(portalCore);
const portalBase=new THREE.Mesh(new THREE.CylinderGeometry(1.35,1.6,.22,32),mat(0x344b62));portalBase.position.y=.1;portal.add(portalBase);
for(let i=0;i<8;i++){const rune=new THREE.Mesh(new THREE.OctahedronGeometry(.12),new THREE.MeshStandardMaterial({color:0x8ceaff,emissive:0x218cff,emissiveIntensity:1.5}));const a=i*Math.PI/4;rune.position.set(Math.cos(a)*1.8,1.8+Math.sin(a)*1.8,0);portal.add(rune)}
scene.add(portal);
let hp=100,energy=100,kills=0,coins=250,move={x:0,y:0},yaw=0,attackCooldown=0;
const velocity=new THREE.Vector3(),clock=new THREE.Clock();
let gaitTime=0,swordState="back",swordTimer=0,attackSwing=0,jumpVelocity=0,jumpHeight=0,combo=0,comboTimer=0,selectedEnemy=null;
const slashEffects=[];
const $=s=>document.querySelector(s);function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',1500)}
function refresh(){$('#hp').textContent=hp;$('#hpBar').style.width=hp+'%';$('#energy').textContent=energy;$('#energyBar').style.width=energy+'%';$('#coins').textContent=coins;$('#questProgress').textContent=`Progression : ${kills} / 3`}
function drawKatana(){
 if(swordState==="back"){swordState="draw";swordTimer=0;}
 attackSwing=.42;
}
function showCombo(){
 const el=document.querySelector('#combo');if(el){el.textContent=combo+' HIT COMBO';el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}
}
function addSlashEffect(target){
 const g=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:0x8beaff,transparent:true,opacity:.95});
 const arc=new THREE.Mesh(new THREE.TorusGeometry(.9,.035,6,32,Math.PI*1.35),m);arc.rotation.set(Math.PI/2,0,.4);g.add(arc);
 g.position.copy(target.position);g.position.y+=1.2;scene.add(g);slashEffects.push({g,life:.28});
 const flash=new THREE.PointLight(0x70cfff,3,5);flash.position.copy(g.position);scene.add(flash);slashEffects.push({g:flash,life:.14});
}
function strike(power=1){
 drawKatana();
 if(comboTimer>0)combo++;else combo=1;comboTimer=1.15;showCombo();
 let target=null,dist=4.5;
 for(const e of enemies){if(!e.userData.alive)continue;const d=hero.position.distanceTo(e.position);if(d<dist){dist=d;target=e}}
 if(!target){toast('Aucune créature à portée');return}
 selectedEnemy=target;addSlashEffect(target);
 target.userData.hp-=power;
 if(target.userData.hp<=0){target.userData.alive=false;scene.remove(target);kills++;coins+=35;toast('Créature vaincue · +35 pièces')}
 else toast(`Impact ! Ennemi niveau ${target.userData.level}`);
 refresh();
}
$('#attack').onclick=()=>strike(1);$('#skill').onclick=()=>{if(energy<30){toast('Énergie insuffisante');return}energy-=30;for(const e of enemies){if(e.userData.alive&&hero.position.distanceTo(e.position)<6){e.userData.hp-=2;if(e.userData.hp<=0){e.userData.alive=false;scene.remove(e);kills++;coins+=35}}}refresh();const wave=new THREE.Mesh(new THREE.TorusGeometry(2.4,.08,8,48),new THREE.MeshBasicMaterial({color:0x65dfff,transparent:true,opacity:.9}));wave.rotation.x=Math.PI/2;wave.position.copy(hero.position);wave.position.y+=.2;scene.add(wave);slashEffects.push({g:wave,life:.55});toast('ÉCLAT : onde d’énergie !')};
$('#jump').onclick=()=>{if(jumpHeight===0)jumpVelocity=5.8;};
const stick=$('#stick'),knob=$('#knob');let active=false;
let cameraDrag=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*.38)cameraDrag={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointermove',e=>{if(cameraDrag){const dx=e.clientX-cameraDrag.x;cameraDrag.x=e.clientX;cameraDrag.y=e.clientY;hero.rotation.y-=dx*.006}});
renderer.domElement.addEventListener('pointerup',()=>cameraDrag=null);function stickMove(ev){const r=stick.getBoundingClientRect(),p=ev.touches?ev.touches[0]:ev;let dx=p.clientX-(r.left+r.width/2),dy=p.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=34;if(len>max){dx=dx/len*max;dy=dy/len*max}move.x=dx/max;move.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);stickMove(e)});stick.addEventListener('pointermove',e=>{if(active)stickMove(e)});stick.addEventListener('pointerup',()=>{active=false;move={x:0,y:0};knob.style.transform='translate(0,0)'});
$('#pauseBtn').onclick=()=>toast('Pause : utilise les panneaux pour consulter le jeu');
const panel=$('#panel'),body=$('#panelBody');function openPanel(which){panel.classList.remove('hidden');if(which==='content'){$('#panelTitle').textContent='CONTENU DU JEU';body.innerHTML=`<table><tr><th>Élément</th><th>État actuel</th></tr><tr><td>Île 3D explorable</td><td class="yes">Disponible</td></tr><tr><td>Océan, forêt, ruines</td><td class="yes">Disponible</td></tr><tr><td>Personnage 3D</td><td class="partial">Prototype</td></tr><tr><td>Créatures ennemies</td><td class="yes">Disponible</td></tr><tr><td>Attaque et compétence</td><td class="partial">Basiques</td></tr><tr><td>Collision avec obstacles et bord de l’île</td><td class="yes">Disponible</td></tr><tr><td>Animation de course simplifiée</td><td class="partial">Disponible</td></tr><tr><td>Dégainage et rengainage du katana</td><td class="partial">Disponible</td></tr><tr><td>Accélération et freinage</td><td class="yes">Disponible</td></tr><tr><td>Saut et joystick mobile</td><td class="yes">Disponible</td></tr><tr><td>Pièces et quête</td><td class="partial">Démo</td></tr><tr><td>Inventaire d’armes complet</td><td class="planned">À développer</td></tr><tr><td>Guildes et clans</td><td class="planned">À développer</td></tr><tr><td>Multijoueur en ligne</td><td class="planned">À développer</td></tr><tr><td>Histoire complète / dimensions</td><td class="planned">À développer</td></tr></table><p>Ce tableau décrit honnêtement cette version de démonstration. Les éléments « à développer » ne sont pas encore jouables.</p>`}
else if(which==='inventory'){$('#panelTitle').textContent='SAC & ÉQUIPEMENT';body.innerHTML='<table><tr><th>Objet</th><th>Quantité / état</th></tr><tr><td>Épée d’entraînement</td><td class="yes">Équipée</td></tr><tr><td>Pièces</td><td>'+coins+'</td></tr><tr><td>Éclat d’énergie</td><td>'+energy+' énergie</td></tr><tr><td>Gemmes</td><td>12 (démo)</td></tr></table><p>Les armes et équipements supplémentaires seront ajoutés dans une prochaine étape.</p>'}
else{$('#panelTitle').textContent='CARTE DE L’ÎLE';body.innerHTML='<p>Zone actuelle : Île de départ</p><p>◆ Sanctuaire ancien — au nord-ouest</p><p>◆ Forêt côtière — autour de la zone centrale</p><p>◆ Créatures — réparties autour du joueur</p><p>Les autres îles et dimensions ne sont pas encore intégrées.</p>'}}
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>openPanel(b.dataset.panel));$('#closePanel').onclick=()=>panel.classList.add('hidden');
function blocked(x,z){
 // Bord de l'île : empêche de marcher dans l'océan ou hors du terrain.
 if(Math.hypot(x,z)>14.25)return true;
 for(const o of obstacles){const dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz<(o.r+.48)*(o.r+.48))return true;}
 // Zone occupée par le sanctuaire.
 if(Math.abs(x)<2.05&&z<-4.05&&z>-5.95)return true;
 return false;
}
function animateSword(dt){
 if(swordState==="draw"){
  swordTimer=Math.min(1,swordTimer+dt*4.5);
  const t=swordTimer, eased=t*t*(3-2*t);
  sword.position.set(THREE.MathUtils.lerp(swordBack.position.x,.62,eased),THREE.MathUtils.lerp(swordBack.position.y,1.55,eased),THREE.MathUtils.lerp(swordBack.position.z,.28,eased));
  sword.rotation.set(THREE.MathUtils.lerp(-.5,-1.25,eased),0,THREE.MathUtils.lerp(-.5,.12,eased));
  swordHand.position.lerp(new THREE.Vector3(.62,1.36,.32),1-Math.exp(-12*dt));if(t>=1)swordState="hand";
 }else if(swordState==="hand"){
  sword.position.set(.62,1.55,.28);swordHand.position.set(.62,1.36,.32);
  if(attackSwing>0){attackSwing=Math.max(0,attackSwing-dt);const k=attackSwing/.42;sword.rotation.set(-1.25,0,.12-Math.sin((1-k)*Math.PI)*1.65)}
  else {sword.rotation.set(-1.25,0,.12);swordTimer+=dt;if(swordTimer>2.1){swordState="return";swordTimer=0}}
 }else if(swordState==="return"){
  swordTimer=Math.min(1,swordTimer+dt*3.5);const t=swordTimer,e=t*t*(3-2*t);
  sword.position.set(THREE.MathUtils.lerp(.62,swordBack.position.x,e),THREE.MathUtils.lerp(1.55,swordBack.position.y,e),THREE.MathUtils.lerp(.28,swordBack.position.z,e));
  sword.rotation.set(0,0,THREE.MathUtils.lerp(.12,-.5,e));
  swordHand.position.lerp(new THREE.Vector3(.34,.68,.20),1-Math.exp(-12*dt));if(t>=1)swordState="back";
 }else{
  sword.position.copy(swordBack.position);sword.rotation.copy(swordBack.rotation);swordHand.position.set(.34,.68,.20);
 }
}
function loop(){
 requestAnimationFrame(loop);
 const dt=Math.min(clock.getDelta(),.04);
 const inputLen=Math.min(1,Math.hypot(move.x,move.y));
 const desired=new THREE.Vector3(move.x,0,move.y);
 if(desired.lengthSq()>0)desired.normalize().multiplyScalar(4.1*inputLen);
 // Accélération progressive et freinage doux plutôt qu'une vitesse instantanée.
 velocity.x=THREE.MathUtils.damp(velocity.x,desired.x,move.x||move.y?7.5:10,dt);
 velocity.z=THREE.MathUtils.damp(velocity.z,desired.z,move.x||move.y?7.5:10,dt);
 const nx=hero.position.x+velocity.x*dt,nz=hero.position.z+velocity.z*dt;
 if(!blocked(nx,hero.position.z))hero.position.x=nx;else velocity.x=0;
 if(!blocked(hero.position.x,nz))hero.position.z=nz;else velocity.z=0;
 const speed=Math.hypot(velocity.x,velocity.z);
 if(speed>.12){
  hero.rotation.y=Math.atan2(velocity.x,velocity.z);
  gaitTime+=dt*(5+speed*1.8);
 }
 // Alternance des jambes et balancement des bras ; petite oscillation du corps.
 const gait=Math.sin(gaitTime)*Math.min(1,speed/1.5);
 for(const leg of legParts)leg.mesh.rotation.x=gait*leg.side*.62;
 for(const arm of armParts)arm.mesh.rotation.x=-gait*arm.side*.38;
 if(jumpVelocity!==0||jumpHeight>0){
  jumpHeight=Math.max(0,jumpHeight+jumpVelocity*dt);
  jumpVelocity-=12*dt;
  if(jumpHeight===0)jumpVelocity=0;
 }
 hero.position.y=1.45+jumpHeight+Math.abs(gait)*.025;
 animateSword(dt);
 if(comboTimer>0){comboTimer-=dt;if(comboTimer<=0){combo=0;const el=document.querySelector('#combo');if(el)el.textContent=''}}
 portalRing.rotation.z+=dt*.45;portalCore.material.opacity=.35+Math.sin(performance.now()*.002)*.12;
 for(let i=slashEffects.length-1;i>=0;i--){const fx=slashEffects[i];fx.life-=dt;if(fx.g.material&&fx.g.material.opacity!==undefined)fx.g.material.opacity=Math.max(0,fx.life*3);if(fx.life<=0){scene.remove(fx.g);slashEffects.splice(i,1)}}
 camera.position.lerp(new THREE.Vector3(hero.position.x,hero.position.y+4.8,hero.position.z+8.5),1-Math.exp(-4.5*dt));
 camera.lookAt(hero.position.x,hero.position.y+1,hero.position.z);
 renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});refresh();$('#loading').style.display='none';loop();
