import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {GroundedSkybox} from 'three/addons/objects/GroundedSkybox.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {tyreStep} from './dynamics.js'
import {portal} from './portal.js'
const ads=portal(),tyres={u:0,v:0,r:0,ax:0,angle:0,slip:0}
function stopMotion(){speed=0;Object.assign(tyres,{u:0,v:0,r:0,ax:0,slip:0})}
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
const $=s=>document.querySelector(s), money=n=>'$'+Math.round(n).toLocaleString('en-US'), clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), rnd=(a,b)=>a+Math.random()*(b-a);
const MODELS=[['Kite GT',0x9e3434,5200,'coupe'],['Rook 4x4',0x455c68,7700,'suv'],['Atlas Truck',0xbc9258,9200,'truck'],['Comet RS',0x344d79,12900,'coupe'],['Nova Taxi',0xd8b13f,6500,'sedan'],['Vintage Roadster',0x782020,6100,'coupe'],['Vintage Pickup',0x346c60,4900,'truck'],['Ferrari 458 Italia',0xd82417,19800,'coupe'],['BMW M4 Competition',0x194274,14800,'coupe'],['Rolls-Royce',0x283241,18400,'sedan'],['Nissan GT-R',0x373945,13500,'coupe'],['Toyota Hilux 97',0x92503d,5600,'truck'],['Chevrolet Camaro',0xcc8621,9900,'coupe'],['Toyota AE86',0xeaeaea,6900,'coupe']];
const bends=[0,0,110,-62,100,-45,155,20,180,-20,135,0]
function center(s){
 const u=clamp(s/160,0,11),i=Math.min(10,Math.floor(u)),t=clamp((u-i-.1)/.8,0,1)
 return bends[i]+(bends[i+1]-bends[i])*t*t*(3-2*t)
}
const incline=s=>.09*(s-160/(2*Math.PI)*Math.sin(s*Math.PI/80))
const grade=s=>Math.atan(.09*(1-Math.cos(s*Math.PI/80)))
const LOCS=['Dealership','Pine Café','Workshop','Sales lot','Trailhead','Auction','Harbor','Summit'].map((n,i)=>{
 const s=[0,160,320,480,640,960,1280,1760][i]
 return {n,x:center(s),z:10-s,s}
})
const trailX=d=>center(640)+8+d,trailZ=d=>-630+5*Math.sin(d*.19)
const trailH=d=>incline(640)+Math.max(0,d)*.26
const newStock=()=>[0,5,6,7,8,9,10,11,12,13,1,2,3,4].map(m=>{const hp=Math.round(rnd(53,88));return {m,hp,ask:Math.round(MODELS[m][2]*(hp/100+.08+rnd(0,.1))),cut:0}});
function initial(){return {cash:8500,cars:[{m:0,hp:94,paid:0}],id:0,stock:newStock(),sales:0,x:0,z:10,a:0,profit:0}}
let g=initial();try{const v=JSON.parse(localStorage.motorDistrict2||'null');if(v&&v.cars?.length)g={...g,...v};else{const old=JSON.parse(localStorage.motorDistrict1||'null');if(old&&old.cars?.length)g={...g,cash:old.cash,cars:old.cars,id:old.id||0,sales:old.sales||0,stock:old.stock?.length?old.stock:g.stock}}}catch{}
if(!g.valley){Object.assign(g,{x:2,z:10,a:0,valley:true,leg:1})}
if(!g.classics4){for(const v of newStock().filter(v=>v.m>=5))if(!g.stock.some(c=>c.m===v.m))g.stock.push(v);g.classics4=true}
g.id=clamp(g.id,0,g.cars.length-1);const car=()=>g.cars[g.id], val=c=>Math.round(MODELS[c.m][2]*c.hp/100), save=()=>{try{localStorage.motorDistrict2=JSON.stringify(g)}catch{}};
const scene=new T.Scene();scene.background=new T.Color(0xb9cbd0);scene.fog=new T.FogExp2(0x859497,.0026);const camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.1,650);let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(error){$('#loading').innerHTML='<h1>MOTOR DISTRICT</h1><p>WebGL 2 is unavailable on this browser.</p><p class="hint">Open the game in a hardware-accelerated version of Chrome, Edge or Firefox.</p><p class="hint">Your saved progress is safe.</p>';throw error;}const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info'),software=debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(software?1:Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=!software;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;$('#game').append(renderer.domElement);renderer.domElement.tabIndex=-1;renderer.domElement.style.outline='none';
const pmrem=new T.PMREMGenerator(renderer);const env=new RoomEnvironment();scene.environment=pmrem.fromScene(env,.04).texture;env.dispose();scene.environmentIntensity=.65;const hemi=new T.HemisphereLight(0xe5f1ff,0x736a58,1.35);scene.add(hemi);const sun=new T.DirectionalLight(0xffe8c4,3.5);sun.position.set(-27,42,18);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:.5,far:120});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0002;sun.shadow.normalBias=.026;scene.add(sun);
const mat=(c,r=.7,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});const asphalt=mat(0x474a4a,.96), concrete=mat(0xa9aba5,.86), steel=mat(0x3b484c,.38,.65), dark=mat(0x171d20,.6), rubber=mat(0x161719,.96), chrome=mat(0x9aa6aa,.24,.9), glass=new T.MeshPhysicalMaterial({color:0x8ba5b3,roughness:.12,metalness:.15,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide}), windowMat=mat(0x31434a,.15,.55), white=mat(0xe9e5d7,.72), green=mat(0x5b7454,.98), yellow=mat(0xe4c36c,.75), floor=mat(0xd3d0c4,.37), wood=mat(0x79624b,.63), lightMat=new T.MeshStandardMaterial({color:0xfff4d0,emissive:0xffe0a2,emissiveIntensity:2});
const geoCache=new Map();function mesh(g,m,p,x=0,y=0,z=0,rot=0,shadow=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=rot;o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}function box(p,w,h,d,m,x=0,y=0,z=0,rot=0,shadow=true){const k=[w,h,d].join(':');if(!geoCache.has(k))geoCache.set(k,new T.BoxGeometry(w,h,d));return mesh(geoCache.get(k),m,p,x,y,z,rot,shadow)}function group(p,x=0,y=0,z=0){const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}function cylinder(p,r1,r2,h,m,x,y,z,segments=24){return mesh(new T.CylinderGeometry(r1,r2,h,segments),m,p,x,y,z)}
// Original layered PBR-style driving car meshes; forward is local -Z.
// Rounded cross sections for lower body, shoulders and glasshouse.
function coachwork(root,l,w,type,paint){
 const pickup=type==='truck',tall=pickup||type==='suv',belt=tall?1.06:.87;
 function shell(rings,material){
  const points=[],faces=[],N=24
  for(const [z,width,base,top] of rings){
   for(let j=0;j<N;j++){
    const a=j*2*Math.PI/N,curve=x=>Math.sign(x)*Math.pow(Math.abs(x),.36)
    points.push(curve(Math.cos(a))*width*w*.5,base+(top-base)*(.5+.5*curve(Math.sin(a))),z*l)
   }
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){
   const a=i*N+j,b=i*N+(j+1)%N
   faces.push(a,b,a+N,b,b+N,a+N)
  }
  const last=(rings.length-1)*N
  for(let j=1;j<N-1;j++)faces.push(0,j+1,j,last,last+j,last+j+1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(faces);geo.computeVertexNormals();mesh(geo,material,root)
 }
 shell([[-.5,.82,.35,belt-.18],[-.47,.97,.24,belt-.08],[-.35,1,.22,belt],[-.18,.99,.22,belt+.045],[.21,.99,.22,belt+.04],[.39,1,.25,belt],[.49,.96,.29,belt-.04],[.5,.83,.34,belt-.08]],paint)
 const h=belt+(tall?.73:.55),back=pickup?.095:type==='suv'?.45:.31
 shell([[-.31,.87,belt-.07,belt+.055],[-.16,.86,belt-.06,h-.065],[-.115,.86,belt-.06,h],[back-.13,.86,belt-.06,h],[back-.075,.87,belt-.06,h-.05],[back,.89,belt-.06,belt+.06]],windowMat)
 box(root,w*.75,.048,(back-.005)*l,paint,0,h,(back-.25)*l/2)
 for(const side of [-1,1]){
  const x=side*w*.43
  box(root,.04,h-belt,.066,dark,x,(h+belt)/2,(pickup?-.06:.02)*l)
  box(root,.05,.06,l*.87,chrome,side*w*.485,belt-.065,0)
  if(type==='suv')box(root,.055,.065,l*.49,steel,x*.82,h+.068,.08*l)
  if(pickup)box(root,.12,.16,l*.36,paint,side*w*.445,belt+.05,.30*l)
 }
 if(pickup)box(root,w*.82,.03,l*.345,rubber,0,belt+.05,.30*l)
}
function makeCar(m,parent,position=[0,0,0]){const model=MODELS[m],g=group(parent,...position),paint=new T.MeshPhysicalMaterial({color:model[1],metalness:.67,roughness:.22,clearcoat:1,clearcoatRoughness:.16});const type=model[3],l=type==='truck'?5.1:type==='suv'?4.6:4.4,w=type==='truck'?2.05:1.86,hh=type==='suv'||type==='truck'?1.12:.9,rad=type==='suv'||type==='truck'?.40:.34;coachwork(g,l,w,type,paint);const roofBase=hh>.95?1.06:.87;for(const s of [-1,1]){box(g,.055,.14,.28,paint,s*w*.50,roofBase+.19,-l*.15);box(g,.063,.045,.22,chrome,s*w*.50,roofBase+.07,l*.07);box(g,.045,.045,l*.54,dark,s*w*.49,.49,0);box(g,w*.26,.105,.07,lightMat,s*w*.32,.59,-l*.496);box(g,w*.26,.11,.075,mat(0xa62d27,.24),s*w*.32,.59,l*.496)}box(g,w*.56,.20,.075,dark,0,.44,-l*.50);for(let i=0;i<6;i++)box(g,w*.53,.012,.08,chrome,0,.37+i*.028,-l*.51);box(g,.40,.13,.04,white,0,.51,l*.51);box(g,w*.84,.095,.08,dark,0,.35,l*.50);const wheels=[],steers=[];for(const z of [-l*.30,l*.30])for(const s of [-1,1]){const pivot=group(g,s*w*.485,rad,z),spin=group(pivot);const o=cylinder(spin,rad,rad,.24,rubber,0,0,0,32);o.rotation.z=Math.PI/2;const tyre=mesh(new T.TorusGeometry(rad*.84,rad*.16,8,32),rubber,spin,s*.108,0,0);tyre.rotation.y=Math.PI/2;const rim=cylinder(spin,rad*.67,rad*.67,.25,chrome,0,0,0,24);rim.rotation.z=Math.PI/2;const hub=cylinder(spin,rad*.22,rad*.22,.27,dark,0,0,0);hub.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const spoke=box(spin,.025,rad*.58,.035,dark,s*.132,Math.cos(a)*rad*.28,Math.sin(a)*rad*.28);spoke.rotation.x=a}wheels.push(spin);if(z<0)steers.push(pivot)}g.userData={wheels,steers,l,w};return g}
// Asphalt, lane paint, showroom with walkable openings and furnished customer area.
let seed=171
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
// Shared PBR maps. Keep geometry playable even if a texture fails.
const landscape=new T.LoadingManager()
let degraded=false
landscape.onError=()=>degraded=true
landscape.onLoad=()=>document.documentElement.dataset.alpine=degraded?'partial':'ready'
const maps=new T.TextureLoader(landscape).setPath('./assets/alpine/')
function detail(file,color=false){
 const t=maps.load(file)
 if(color)t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}
function surface(material,name,strength){
 material.map=detail(name+'.jpg',true)
 material.normalMap=detail(name+'-n.jpg')
 material.normalScale.setScalar(strength)
 return material
}
asphalt.color.setHex(0xaaaaaa)
surface(asphalt,'road',.43)
const outcrop=surface(mat(0xd7cdbd,.94),'rock',1.1)
const meadow=surface(mat(0xb9bc98,.94),'grass',.84)
// Blend distant scenery into the panorama before drawing glass and effects.
function feather(m){
 m.transparent=true
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
   #include <fog_fragment>
   gl_FragColor.a = 1. - smoothstep(110.,265.,vFogDepth);
  `)
 }
}
feather(meadow);feather(outcrop)
const faceNormal=detail('face-n.jpg');faceNormal.flipY=false
const fabric=surface(mat(0xffffff,.93),'cloth',.56)
for(const t of [fabric.map,fabric.normalMap]){t.repeat.set(4,4);t.flipY=false}
new HDRLoader(landscape).load('./assets/alpine/alps.hdr',hdr=>{
 hdr.mapping=T.EquirectangularReflectionMapping
 scene.background=hdr;scene.backgroundRotation.y=1.08;scene.environmentRotation.y=1.08;scene.backgroundIntensity=.75
 scene.environment=hdr;scene.environmentIntensity=.36
},undefined,()=>{degraded=true})
function strip(path,steps,m,repeat=10){
 const pts=[],uv=[],faces=[]
 for(let i=0;i<=steps;i++){
  const [a,b]=path(i)
  pts.push(...a,...b);uv.push(0,i/repeat,m.map?Math.abs(b[0]-a[0])/(repeat*(steps===945?2:1)):1,i/repeat)
  const j=i*2;if(i<steps)faces.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);geo.computeVertexNormals()
 m.side=T.DoubleSide;const part=mesh(geo,m,scene,0,0,0,0,false);if(m.transparent)part.renderOrder=-10;return part
}
function profile(s,d){
 const rise=Math.min(d>0?48:115,Math.max(0,Math.abs(d)-10))
 if(d>8&&Math.abs(s-640)<18)return incline(s)+(d-8)*.26
 return incline(s)-.06+(d<0?1:-1)*rise*(.49+.16*Math.sin(s*.042)+.13*Math.cos(d*.08)+.065*Math.sin(s*.18+d*.3)+.033*Math.cos(s*.53-d))
}
function ribbon(lo,hi,y,m){
 strip(i=>{const s=i-35,x=center(s),h=incline(s)+y,z=10-s;return [[x+lo,h,z],[x+hi,h,z]]},1830,m,5)
}
ribbon(-8,8,0,asphalt)
for(const side of [-1,1]){
 ribbon(7.45*side,7.59*side,.024,white)
 ribbon(.09*side,.18*side,.027,yellow)
 for(const [a,b] of [[8,10],[10,16],[16,24],[24,36],[36,60],[60,95],[95,165],[165,300],[300,600]]){
  strip(i=>{const s=i*2-50;return [a*side,b*side].map(d=>[center(s)+d,profile(s,d),10-s])},945,a<10||side<0&&a<24?outcrop:meadow,a<10?1.6:a<60?4:10)
 }
}
const pine=[],poles=[],rails=[]
for(let s=-30;s<1790;s+=4){
 const x=center(s),y=incline(s),z=10-s
 if(!LOCS.some(l=>Math.abs(s-l.s)<23)){
  poles.push([x+7.9,y+.42,z,.1,.95,.11,0])
  const dx=center(s+4)-x
  rails.push([x+7.9+dx/2,incline(s+2)+.64,z-2,.16,.27,Math.hypot(dx,4)+.14,-Math.atan2(dx,4)])
 }
 for(let k=0;k<4;k++){
  const d=(random()>.48?1:-1)*(12+random()*86)
  if(LOCS.some(l=>Math.abs(s-l.s)<26)&&Math.abs(d)<35||Math.abs(s-640)<20&&d>0)continue
  const h=6+random()*13
  pine.push([x+d,profile(s,d)+h*.3,z,h*.21,h,h*.21,random()*6])
 }

}
function batch(geo,material,items){
 if(items.length>120){for(let j=0;j<items.length;j+=120)batch(geo,material,items.slice(j,j+120));return}
 const obj=new T.InstancedMesh(geo,material,items.length),tmp=new T.Object3D()
 items.forEach(([x,y,z,w,h,l,a],i)=>{tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.y=a;tmp.updateMatrix();obj.setMatrixAt(i,tmp.matrix);obj.setColorAt(i,new T.Color().setScalar(.57+.43*random()))})
 if(material.transparent)obj.renderOrder=-9;obj.receiveShadow=true;scene.add(obj)
}
// Two intersecting cutouts per tree, rendered from three different fir meshes.
const branches=new T.PlaneGeometry(2/3,1).translate(0,.5,0)
for(let variant=0;variant<3;variant++){
 const needles=new T.MeshBasicMaterial({map:detail('fir'+variant+'.png',true),side:T.DoubleSide,alphaTest:.33})
 feather(needles);needles.forceSinglePass=true
 const grove=pine.filter((_,i)=>i%3===variant)
 batch(branches,needles,grove.flatMap(([x,y,z,w,h,l,a])=>[a,a+Math.PI/2].map(angle=>[x,y-.30*h-.38,z,h,h,h,angle])))
}
batch(new T.BoxGeometry(),steel,poles);batch(new T.BoxGeometry(),chrome,rails)
for(const l of LOCS){
 const h=incline(l.s),left=l.n!=='Trailhead',sx=left?-1:1
 const site=group(scene,l.x,h,l.z)
 box(site,18,.16,32,concrete,sx*16,-.08,0)
 if(l.s&&left){
  const lodge=group(site,-19,0,0)
  box(lodge,8,4,15,wood,0,2,0);box(lodge,9,.4,16,steel,0,4.1,0)
  for(let j=-5;j<=5;j+=2.5)box(lodge,.1,2,2.15,windowMat,4.05,2,j)
  sign(lodge,l.n.toUpperCase(),4.15,3.56,0,8,.9,Math.PI/2)
 }
 sign(site,l.n.toUpperCase(),sx*10,2.75,-6,6,.92)
 box(site,.13,2.5,.13,steel,sx*10,1.24,-6)
}
const cafe=group(scene,-11,incline(160),-150)
cylinder(cafe,.86,.86,.1,wood,0,.91,0);cylinder(cafe,.12,.24,.9,steel,0,.45,0)
for(const k of [-1,1]){box(cafe,.7,.5,.65,wood,k*1.24,.26,0);cylinder(cafe,.09,.075,.16,white,k*.4,1.04,0)}
strip(i=>[[trailX(i),trailH(i)+.09,trailZ(i)-1.35],[trailX(i),trailH(i)+.09,trailZ(i)+1.35]],85,mat(0xb79267))
for(let d=0;d<=85;d+=5)box(scene,.09,1,.09,yellow,trailX(d),trailH(d)+.5,trailZ(d)+1.4)
sign(scene,'EAGLE POINT',trailX(85),trailH(85)+1.5,trailZ(85),4,.7,-Math.PI/2)
const solids=[];function obstacle(w,d,x,z){solids.push({w,d,x,z})}function wall(p,w,h,d,m,x,y,z,solid=true){box(p,w,h,d,m,x,y,z);if(solid)obstacle(w,d,p.position.x+x,p.position.z+z)}function sign(p,txt,x,y,z,w=7,h=1.2,rot=0){const c=document.createElement('canvas');c.width=768;c.height=128;const q=c.getContext('2d');q.fillStyle='#18272d';q.fillRect(0,0,c.width,c.height);q.fillStyle='#edc57a';q.font='bold 62px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(txt,c.width/2,c.height/2);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),p,x,y,z,rot,false);return o}
const showroom=group(scene,0,0,-11);box(showroom,26,.16,16,floor,0,.06,0);wall(showroom,26,4.3,.25,concrete,0,2.15,-8);wall(showroom,.25,4.3,16,concrete,-13,2.15,0);wall(showroom,.25,4.3,16,concrete,13,2.15,0);box(showroom,26,.25,16,steel,0,4.35,0);box(showroom,26,1.05,.25,steel,0,3.85,8);for(const x of [-12.8,-8,-3.8,3.8,8,12.8]){wall(showroom,.15,3.25,.22,steel,x,1.63,8);if(Math.abs(x)>4){const xx=x<0?x+2.1:x-2.1;box(showroom,3.9,3.15,.035,glass,xx,1.65,8);obstacle(3.9,.2,xx,-3)}}// front doorway clear
sign(showroom,'NORTH HARBOR MOTORS',0,3.85,8.15,14,.9);for(let x=-11;x<=11;x+=5.5)for(let z=-5;z<=5;z+=5){box(showroom,2.3,.035,.14,lightMat,x,4.17,z)}for(let j=-12;j<=12;j+=2)box(showroom,.016,.014,15.8,mat(0xb2afa6),j,.151,0,0,false);for(let j=-7;j<=7;j+=2)box(showroom,25.8,.014,.016,mat(0xb2afa6),0,.151,j,0,false);
const desk=group(showroom,8,0,-4.7);box(desk,4,.92,1.5,wood,0,.6,0);box(desk,4.12,.12,1.62,dark,0,1.12,0);box(desk,.55,.38,.07,dark,-.9,1.38,0);box(desk,.16,.24,.16,steel,-.9,1.18,0);box(desk,.9,.07,.4,dark,.8,1.22,0);obstacle(4,1.6,8,-15.7);for(const x of [-9,-6]){box(showroom,2.1,.45,.85,mat(0x37454a),x,.40,-5.7);box(showroom,2.1,.65,.20,mat(0x37454a),x,.8,-6.1)}box(showroom,2,.45,1,wood,-7.5,.4,-4.2);for(const x of [-9,9]){cylinder(showroom,.34,.27,.6,steel,x,.3,5.6);const m=mesh(new T.SphereGeometry(.65,10,8),green,showroom,x,1.04,5.6);m.scale.set(.7,1.5,.7)}
const exhibits=new Map();for(const [x,z,m] of [[-7,0,5],[0,-3,7],[7,1,6]]){const c=makeCar(m,showroom,[x,.16,z]);c.rotation.y=Math.PI+.30;exhibits.set(m,c);obstacle(2.2,4.7,x,z-11)}
showroom.position.x=-21;showroom.position.z=10
box(scene,25,.18,26,concrete,-20,-.11,10)
const assets={car:null,person:null,loaded:0,errors:[]};const loader=new GLTFLoader();
const draco=new DRACOLoader().setDecoderPath('./assets/').setDecoderConfig({type:'js'}).setWorkerLimit(1)
loader.setDRACOLoader(draco);loader.setMeshoptDecoder(MeshoptDecoder)
const collection=new Map()
const royce=makeCar(9,showroom,[0,.16,-3]);royce.rotation.y=Math.PI+.30;royce.visible=false;exhibits.set(9,royce)
const bmw=makeCar(8,showroom,[0,.16,-3]);bmw.rotation.y=Math.PI+.3;bmw.visible=false;exhibits.set(8,bmw)

const showIds=[5,6,7,8,9,10,11,12,13]
for(const id of showIds.slice(5)){
 const c=makeCar(id,showroom,[0,.16,-3]);c.rotation.y=Math.PI+.3;c.visible=false;exhibits.set(id,c)
}
function fitVehicle(root,id){
 const original=collection.get(id)
 if(!original||root.userData.fitted)return
 const model=original.clone(true)
 model.rotation.y=[7,11].includes(id)?0:Math.PI
 model.traverse(n=>{
  if(!n.isMesh)return
  n.castShadow=n.receiveShadow=true
  if(id===7){
   if(n.name==='body'||n.material.name==='Body_Color')n.material=new T.MeshPhysicalMaterial({color:0xc51d13,roughness:.21,metalness:.62,clearcoat:1})
   if(n.name==='glass'||n.material.name==='Glass_Gray')n.material=new T.MeshPhysicalMaterial({color:0x597789,transparent:true,opacity:.46,roughness:.14,depthWrite:false})
  }
 })
 if(id===13){const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());if(size.x>size.z)model.rotation.y=Math.PI/2}
 normalize(model,id===9?5.25:id===6?4.85:4.5,'z')
 root.children.forEach(n=>n.visible=false);root.add(model);root.userData.fitted=true
 const wheels=[],steers=[]
 for(const slot of ['FL','FR','RL','RR']){
  const n=id===9?model.getObjectByName(({FL:'wheel1_Circle001',FR:'wheel1002_Circle003',RL:'wheel1001_Circle002',RR:'wheel1003_Circle004'})[slot]):model.getObjectByName(id===7?'wheel_'+slot.toLowerCase():'Wheel_'+slot)
  if(!n)continue
  const pivot=group(model);pivot.position.copy(model.worldToLocal(id===9?new T.Box3().setFromObject(n).getCenter(new T.Vector3()):n.getWorldPosition(new T.Vector3())))
  const spin=group(pivot);spin.attach(n);wheels.push(spin);if(slot[0]==='F')steers.push(pivot)
 }
 if(wheels.length===4)Object.assign(root.userData,{wheels,steers,l:id===9?5.25:id===6?4.85:4.5,spinSign:id===7?1:-1})
}
async function getVehicle(id,file){
 try{const src=await loader.loadAsync('./assets/'+file+'.glb');collection.set(id,src.scene);fitVehicle(exhibits.get(id),id);if(!g.bike&&car().m===id)fitVehicle(playerCar,id)}
 catch(e){assets.errors.push(file);console.warn(file,String(e))}
}
const base='https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/';const assetURLs={car:base+'CarConcept/glTF-Binary/CarConcept.glb',person:base+'CesiumMan/glTF-Binary/CesiumMan.glb'};
function normalize(o,size,axis='y'){o.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(o),sz=bb.getSize(new T.Vector3()),scale=size/sz[axis];o.scale.multiplyScalar(scale);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3());o.position.set(-c.x,-b.min.y,-c.z);return o}
const people=[];function makePerson(x,z,shirt=0x5d7180){const root=group(scene,x,0,z),fallback=group(root);const skin=mat(0xb98e73),cloth=mat(shirt),pants=mat(0x30383e);const torso=mesh(new T.CapsuleGeometry(.22,.40,5,12),cloth,fallback,0,1.12,0);mesh(new T.SphereGeometry(.135,16,12),skin,fallback,0,1.67,0);const limbs=[];for(const s of [-1,1]){const leg=group(fallback,s*.11,.85,0);mesh(new T.CapsuleGeometry(.083,.31,4,10),pants,leg,0,-.23,0);box(leg,.14,.10,.26,dark,0,-.48,-.06);const arm=group(fallback,s*.26,1.42,0);mesh(new T.CapsuleGeometry(.068,.29,4,10),cloth,arm,0,-.21,0);mesh(new T.SphereGeometry(.068,10,8),skin,arm,0,-.43,0);limbs.push(leg,arm)}const p={root,fallback,limbs,mixer:null,action:null,phase:rnd(0,8),x,z};people.push(p);return p}
const npc1=makePerson(-25,14,0x495b70),npc2=makePerson(-16,14,0x536554),npc3=makePerson(-13,21,0x70584f),player=makePerson(0,10,0x3c566a);player.root.visible=false;
let scan=null,heads=0
async function faceScan(){
 try{
  const [head,texture]=await Promise.all([loader.loadAsync('./assets/face.glb'),new T.TextureLoader().loadAsync('./assets/skin.jpg')])
  texture.colorSpace=T.SRGBColorSpace;texture.flipY=false
  scan=head.scene;scan.traverse(n=>{if(n.isMesh){
 const geom=n.geometry,idx=geom.index,pos=geom.attributes.position,visible=[]
 for(let i=0;i<idx.count;i+=3){
  const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)]
  if(tri.every(j=>pos.getY(j)>-1.56))visible.push(...tri)
 }
 geom.setIndex(visible)
 n.material=new T.MeshStandardMaterial({map:texture,normalMap:faceNormal,normalScale:new T.Vector2(.68,.68),color:0xc58e76,roughness:.78})
}})
 }catch(e){assets.errors.push('face')}
}
function enhancePerson(p){if(!assets.person)return;const o=clone(assets.person.scene);o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;const id=people.indexOf(p),shirt=[0x974939,0x375979,0x597547,0x353b45][id],skin=[0xb87552,0xe7ad84,0x985839,0xcb8962][id];
 n.geometry=n.geometry.clone();
 const points=n.geometry.attributes.position,colors=[],color=new T.Color()
 for(let i=0;i<points.count;i++){
  const z=points.getZ(i),side=Math.abs(points.getY(i)),x=points.getX(i)
  const hair=z>1.454||z>1.365&&x<-.025
  color.setHex(hair?[0x281812,0x603c24,0x221913,0x332620][id]:z>1.15||side>.445?skin:z<.087?0x211d1c:z<.69&&side<.24?0x253448:z<.71&&side<.23?0x352925:shirt)
  colors.push(color.r,color.g,color.b)
 }
 n.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));n.material=fabric.clone();n.material.vertexColors=true
 // Isolate clothing so hands and neck retain their own skin material.
 const skinMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.73})
 n.material=[n.material,skinMaterial]
 if(scan){
  const ix=n.geometry.index,kept=[]
  for(let j=0;j<ix.count;j+=3){
   const tri=[ix.getX(j),ix.getX(j+1),ix.getX(j+2)]
   if(tri.every(i=>points.getZ(i)<1.192))kept.push(...tri)
  }
  n.geometry.setIndex(kept)
 }
 const layers=[[],[]],ix=n.geometry.index
 for(let j=0;j<ix.count;j+=3){
  const tri=[ix.getX(j),ix.getX(j+1),ix.getX(j+2)]
  const bare=tri.some(i=>points.getZ(i)>1.15||Math.abs(points.getY(i))>.445||points.getZ(i)<.087)
  layers[+bare].push(...tri)
 }
 n.geometry.clearGroups()
 n.geometry.setIndex(layers.flat())
 n.geometry.addGroup(0,layers[0].length,0)
 n.geometry.addGroup(layers[0].length,layers[1].length,1)
 }});if(scan){
  const bone=o.getObjectByName('Skeleton_neck_joint_2')
  if(bone){
   const face=scan.clone(true);face.rotation.y=Math.PI/2
   face.scale.set(.031,.033,.036);face.position.set(-.054,1.187,0)
   face.traverse(n=>{if(n.isMesh){n.material=n.material.clone();n.material.color.setHex([0xe2b697,0xf6ccad,0x965e47,0xd29b83][people.indexOf(p)])}})
   const personId=people.indexOf(p)
   if(personId!==2){
    const cap=fabric.clone();cap.color.setHex([0x644332,0x384962,0x493533,0x40413e][personId])
    mesh(new T.SphereGeometry(1,28,16,0,Math.PI*2,0,1.72),cap,face,0,2.39,-.36).scale.set(2.59,2.15,3.02)
    if(personId!==1)mesh(new T.SphereGeometry(1,24,8),cap,face,0,2.22,2.61).scale.set(2.47,.13,1.89)
   }
   o.updateMatrixWorld(true);bone.attach(face);heads++
  }
 }
 normalize(o,[1.73,1.81,1.76,1.8][people.indexOf(p)]);const holder=group(p.root);holder.rotation.y=Math.PI/2;holder.add(o);p.fallback.visible=false;p.mixer=new T.AnimationMixer(o);p.action=p.mixer.clipAction(assets.person.animations[0]);p.action.play();p.action.timeScale=.8+people.indexOf(p)*.1}
let playerCar=g.bike?motorbike():makeCar(car().m,scene,[g.x,0,g.z]);playerCar.position.set(g.x,0,g.z);let driveVisual=null;function enhanceCar(){if(g.bike)return;if(car().m>=5){fitVehicle(playerCar,car().m);return}if(!assets.car||MODELS[car().m][3]!=='coupe')return;const a=assets.car.scene.clone(true);a.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;if(n.name.includes('License')||n.name.includes('Emblem'))n.visible=false;const name=n.material?.name||'';if(/Paint/.test(name)){n.material=n.material.clone();n.material.color.setHex(MODELS[car().m][1]);n.material.map=null;}if(/License|Mechanical|Hardware/.test(name)&&n.material?.map){n.material=n.material.clone();n.material.map=null;}}});a.updateMatrixWorld(true);const ss=new T.Box3().setFromObject(a).getSize(new T.Vector3());a.rotation.y=ss.x>ss.z?Math.PI/2:Math.PI;a.updateMatrixWorld(true);normalize(a,4.45,'z');playerCar.add(a);for(const n of playerCar.children)if(n!==a)n.visible=false;driveVisual=a;const wheels=[],steers=[];
 a.updateMatrixWorld(true);
 for(const name of ['WheelFrontL','WheelFrontR','WheelRearL','WheelRearR']){
  const wheel=a.getObjectByName(name);if(!wheel)continue
  const pivot=group(a);pivot.position.copy(a.worldToLocal(wheel.getWorldPosition(new T.Vector3())))
  const spin=group(pivot);spin.attach(wheel);wheels.push(spin);if(name.includes('Front'))steers.push(pivot)
 }
 if(wheels.length===4)Object.assign(playerCar.userData,{wheels,steers})
}
function loadAsset(k){return (k==='person'?loader.loadAsync('./assets/person.glb').catch(()=>loader.loadAsync(assetURLs[k])):loader.loadAsync(assetURLs[k])).then(v=>{assets[k]=v;assets.loaded++;if(k==='person')people.forEach(enhancePerson);else enhanceCar();}).catch(e=>{assets.errors.push(k);console.warn('Optional '+k+' asset unavailable',String(e))})}
Promise.all([loadAsset('car'),faceScan().then(()=>loadAsset('person')),getVehicle(5,'vintage-roadster'),getVehicle(6,'vintage-pickup'),getVehicle(7,'sport'),getVehicle(8,'bmw'),getVehicle(9,'royce'),getVehicle(10,'gtr'),getVehicle(11,'hilux'),getVehicle(12,'camaro'),getVehicle(13,'ae86')]).then(()=>{document.documentElement.dataset.assets=String(assets.loaded)});
let lastHUD=0,onFoot=false,speed=0,steer=0,camMode=0,walkPos=new T.Vector3(g.x,0,g.z),walkAngle=g.a,keys={},last=performance.now(),lastSave=0,noticeTimer=0,activePanel='',distanceDriven=0,carAngle=g.a||0,collisionTimer=0;
function resetCar(){scene.remove(playerCar);playerCar=g.bike?motorbike():makeCar(car().m,scene,[g.x,0,g.z]);playerCar.position.set(g.x,incline(10-g.z),g.z);playerCar.rotation.y=carAngle;driveVisual=null;enhanceCar()}
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function pos(){return onFoot?walkPos:playerCar.position}function near(){const p=pos();return LOCS.map(l=>({...l,d:Math.hypot(p.x-l.x,p.z-l.z)})).sort((a,b)=>a.d-b.d)[0]}
function trail(p){const d=p.x-trailX(0);return d>=0&&d<=86&&Math.abs(p.z-trailZ(d))<1.5?d:-1}
function blocked(x,z,r){
 const s=10-z,d=x-center(s)
 if(onFoot&&trail({x,z})>=0)return false
 if(s< -30||s>1790)return true
 const stop=LOCS.find(l=>Math.abs(l.s-s)<14)
 if(d< -8.3&&stop&&d>-(onFoot?14.5:12.5))return false
 return Math.abs(d)>8.45-r||fleet.some(t=>Math.hypot(x-t.car.position.x,z-t.car.position.z)<r+1.25)
}
function toggleWalk(){if(activePanel)return;if(!onFoot){if(Math.abs(speed)>2){toast('Stop the vehicle before exiting.');return}let p=playerCar.position;walkPos.set(p.x+Math.cos(carAngle)*1.8,0,p.z-Math.sin(carAngle)*1.8);if(blocked(walkPos.x,walkPos.z,.22))walkPos.set(p.x-Math.cos(carAngle)*1.8,0,p.z+Math.sin(carAngle)*1.8);walkAngle=carAngle;onFoot=true;player.root.visible=true;player.root.position.copy(walkPos);player.root.rotation.y=walkAngle;$('#walk').textContent='F · Enter vehicle'}else{if(Math.hypot(walkPos.x-playerCar.position.x,walkPos.z-playerCar.position.z)>4&&!(near().n==='Trailhead'&&near().d<12&&Math.abs(playerCar.position.z+630)<16)){toast('Walk closer to your vehicle.');return}onFoot=false;player.root.visible=false;$('#walk').textContent='F · Exit vehicle'}speed=0}
// Each buyer has a preferred body style and a minimum condition.
const buyers=[['Maya','coupe',85],['Omar','truck',65],['Zara','suv',78],['Sam','sedan',90]];
function quote(v){
 const [name,type,min]=buyers[(v.m+g.sales+(v.leads||0))%buyers.length];
 const match=MODELS[v.m][3]===type;
 const amount=Math.round(val(v)*(1.04+(match?.13:0)+(v.hp>=min?.07:-.04)+(v.counter||0)*.025));
 return {name,type,min,amount,limit:1+Number(match)+Number(v.hp>=min)};
}
function offerRow(v,i){
 const q=quote(v),margin=q.amount-(v.paid||0);
 return row(v,q.name+' wants a '+q.type+' · '+q.min+'% or better<br>Cost '+money(v.paid||0)+' · '+(margin>=0?'Profit ':'Loss ')+money(Math.abs(margin)),
 '<div class="price">'+money(q.amount)+'</div><div class="actions"><button data-action="counter" data-i="'+i+'" '+((v.counter||0)>=q.limit?'disabled':'')+'>Counter +2.5% of value</button><button data-action="lead" data-i="'+i+'" '+(g.cash<50?'disabled':'')+'>Next buyer $50</button><button class="primary" data-action="sell" data-i="'+i+'" '+(g.cars.length<2?'disabled':'')+'>Accept offer</button></div>');
}
// Closed lane around the showroom. Cars brake when the lane is occupied.
const fleet=[1,4,2,0,1,4].map((m,i)=>({car:makeCar(m,scene),u:(i+.5)/6,v:0}))
function traffic(dt){
 for(const t of fleet){
 const s=1780*t.u,x=center(s)-3,z=10-s
 const stop=Math.hypot(playerCar.position.x-x,playerCar.position.z-z)<7&&playerCar.position.z>z
 t.v=stop?0:8/Math.hypot(1,center(s+1)-center(s))
 t.u=(t.u-t.v*dt/1780+1)%1
 t.car.position.set(x,incline(s),z);t.car.rotation.order='YXZ';t.car.rotation.y=Math.PI-Math.atan(center(s+1)-center(s));t.car.rotation.x=-grade(s)*Math.abs(Math.cos(t.car.rotation.y))
 for(const wheel of t.car.userData.wheels)wheel.rotation.x-=t.v*dt/.36
 }
}
traffic(0);
let pitch=0,roll=0,frameCount=0,frameTime=0;
function adaptResolution(seconds){
 if(document.hidden||activePanel||seconds<=0)return;
 frameTime+=seconds;frameCount++;
 if(frameCount<45)return;
 const fps=frameCount/frameTime,ratio=renderer.getPixelRatio();
 const target=clamp(ratio+(fps<26?-.15:fps>54?.075:0),.65,software?1:Math.min(devicePixelRatio,1.6));
 if(Math.abs(target-ratio)>.01)renderer.setPixelRatio(target);
 frameTime=frameCount=0;
}
for(const x of [-7,6]){
 const light=new T.PointLight(0xffeed0,25,10,2);
 light.position.set(x-21,3.85,10);scene.add(light);
}

function suspension(dt,accel){
 pitch=T.MathUtils.damp(pitch,clamp(-accel*.006,-.055,.055),7,dt);
 roll=T.MathUtils.damp(roll,clamp(speed*speed*steer*.003,-.085,.085),6,dt);
 playerCar.rotation.order='YXZ';playerCar.rotation.x=pitch;playerCar.rotation.z=roll;
}
const conditionHTML=c=>`<div class="condition"><i style="width:${c.hp}%"></i></div><span class="muted">${c.hp}% condition · ${MODELS[c.m][3]}</span>`;
function row(c,detail,buttons){return `<div class="row"><div><h3>${MODELS[c.m][0]}</h3>${conditionHTML(c)}<div class="muted">${detail}</div></div><div style="text-align:right">${buttons}</div></div>`}
function modal(name){activePanel=name;stopMotion();keys={};$('#panel-title').textContent=name;const body=$('#panel-body');if(name==='Dealership'||name==='Auction'||name==='Harbor'){let title=name==='Auction'?'Trade prices and negotiable listings.':'Inspect vehicles, negotiate the price and purchase stock.';body.innerHTML=`<p class="muted">${title}</p>`+g.stock.map((c,i)=>row(c,`Estimated retail ${money(val(c)*1.17)}`,`<div class="price">${money(c.ask)}</div><div class="actions"><button data-action="negotiate" data-i="${i}" ${c.cut>=2?'disabled':''}>Negotiate</button><button class="primary" data-action="buy" data-i="${i}" ${g.cash<c.ask?'disabled':''}>Buy</button></div>`)).join('')+`<p><button data-action="refresh">Refresh listings ($150)</button></p>`}else if(name==='Workshop'){body.innerHTML=`<p class="muted">Restore mechanical condition before reselling. Repairs increase the vehicle's retail value.</p>`+g.cars.map((c,i)=>{let cost=Math.ceil((100-c.hp)*MODELS[c.m][2]*.005);return row(c,`Full repair: ${money(cost)}`,`<button class="primary" data-action="repair" data-i="${i}" ${c.hp>=100||g.cash<cost?'disabled':''}>Repair to 100%</button>`)}).join('')}else if(name==='Sales lot'){body.innerHTML=`<p class="muted">Customer offers reflect condition and current retail value. Keep at least one vehicle.</p>`+g.cars.map(offerRow).join('')}else if(name==='Garage'){body.innerHTML=`<p class="muted">${g.cars.length} owned vehicle${g.cars.length===1?'':'s'} · ${g.sales} sold · trading profit ${money(g.profit||0)}</p>`+g.cars.map((c,i)=>row(c,`Market value ${money(val(c))}`,`<button data-action="select" data-i="${i}" ${i===g.id?'disabled':''}>${i===g.id?'Active':'Drive'}</button>`)).join('')+`<p class="muted">Asset credits: GT-R and Rolls-Royce by David Sirera, Hilux by Muhammad Reyhan, Camaro by PuKkBuMXDD and AE86 by IvOfficial (CC BY 3.0), BMW M4 by SRT Performance, Ferrari 458 Italia by vicent091036, Vintage Roadster and Pickup by vinish.dev (CC BY 4.0), Infinite head scan by Lee Perry-Smith (CC BY 3.0), Car Concept by Eric Chadwick / Darmstadt Graphics Group and Cesium Man by Cesium (CC BY 4.0); Three.js (MIT). <a style="color:#edba62" href="https://github.com/noumankhans/play-motor-district/blob/main/ASSET-LICENSES.md" target="_blank">Full credits</a></p>`}if(name==='Workshop'&&ads.available&&car().hp<100)body.insertAdjacentHTML('beforeend','<button data-action="reward">Watch ad · restore up to 10 condition points on active car</button>');
 if(!$('#panel').open)$('#panel').showModal();ads.sync()}
function interact(){const l=near();if(l.d<16&&l.n==='Pine Café')return dateMenu();if(l.d<16&&l.n==='Trailhead'){if(!onFoot)toggleWalk();if(onFoot){walkPos.set(trailX(0),trailH(0),trailZ(0));walkAngle=-Math.PI/2;toast('Hold W to hike · S to return')}return}if(l.d<32&&l.n==='Summit'){carAngle=g.a=Math.PI;steer=0;playerCar.rotation.y=carAngle;stopMotion();toast('Summit reached · head downhill');return}if(l.d>15){toast('Approach a marked dealership, workshop or sales lot.');return}modal(l.n)}
$('#panel-body').addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b||b.disabled||ads.paused)return;const i=+b.dataset.i,a=b.dataset.action;const c=g.stock[i];if(a==='reward'){
  const vehicle=car()
  const requested=ads.request('rewarded',ok=>{
    if(ok){vehicle.hp=Math.min(100,vehicle.hp+10);save();updateHUD()}
    if(activePanel==='Workshop'){modal(activePanel);$('#panel-body').insertAdjacentHTML('afterbegin',ok?'<p>Repair applied.</p>':'<p>Ad unavailable or incomplete. No change to condition.</p>')}
  })
  if(!requested)b.textContent='Ad unavailable'
  return
 }if(a==='negotiate'&&c&&c.cut<2){c.ask=Math.max(Math.round(val(c)*.72),Math.round(c.ask*.92));c.cut++;toast('Seller accepted a lower price.')}if(a==='buy'&&c&&g.cash>=c.ask){g.cash-=c.ask;g.cars.push({m:c.m,hp:c.hp,paid:c.ask});g.stock.splice(i,1);toast('Vehicle purchased. Find it in your garage.')}if(a==='refresh'&&g.cash>=150){g.cash-=150;g.stock=newStock();toast('New listings available.')}if(a==='repair'){const v=g.cars[i],cost=Math.ceil((100-v.hp)*MODELS[v.m][2]*.005);if(g.cash>=cost){g.cash-=cost;v.hp=100;v.paid=(v.paid||0)+cost;toast('Repairs completed.')}}if(a==='lead'&&g.cash>=50){const v=g.cars[i];g.cash-=50;v.paid=(v.paid||0)+50;v.leads=(v.leads||0)+1;v.counter=0}if(a==='counter'){const v=g.cars[i];v.counter=Math.min(quote(v).limit,(v.counter||0)+1)}if(a==='sell'&&g.cars.length>1){const v=g.cars[i],price=quote(v).amount;g.cash+=price;g.profit=(g.profit||0)+price-(v.paid||0);g.sales++;g.cars.splice(i,1);if(i<g.id)g.id--;else if(i===g.id){g.id=clamp(g.id,0,g.cars.length-1);resetCar()}toast('Sale complete — '+money(price))}if(a==='select'&&g.cars[i]){g.bike=false;g.id=i;speed=0;resetCar();toast('Active vehicle changed.')}save();updateHUD();modal(activePanel);if(a==='sell')ads.request('midgame',()=>{})});
document.querySelector("dialog").onkeydown=e=>{if(ads.paused)e.preventDefault()};document.querySelector("dialog").oncancel=e=>{if(ads.paused)e.preventDefault()};function closePanel(){if(ads.paused)return;activePanel='';keys={};$('#panel').close();ads.sync();document.activeElement?.blur();renderer.domElement.focus()}$('#close').onclick=closePanel;$('#panel').addEventListener('close',()=>{if(!$('#panel').open){ads.sync();activePanel='';keys={};document.activeElement?.blur();renderer.domElement.focus()}});$('#interact').onclick=interact;$('#walk').onclick=toggleWalk;$('#garage').onclick=()=>modal('Garage');$('#camera').onclick=()=>{camMode=(camMode+1)%3;toast(['Chase camera','Driver camera','Wide camera'][camMode])};
function recover(){const s=clamp(10-g.z,0,1760);g.z=10-s;g.x=center(s)+2;carAngle=g.a=-Math.atan(center(s+1)-center(s));stopMotion();playerCar.position.set(g.x,incline(s),10-s);walkPos.copy(playerCar.position);walkAngle=carAngle;save();toast('Back on the pass')}
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!activePanel&&['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright','e','f','c','r'].includes(k))e.preventDefault();if(e.repeat)return;if(k==='e'&&!activePanel)interact();if(k==='f'&&!activePanel)toggleWalk();if(k==='c'&&!activePanel)$('#camera').click();if(k==='r'&&!activePanel)recover();keys[k]=true});window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(!activePanel&&['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright','e','f','c','r'].includes(k))e.preventDefault();keys[k]=false});window.addEventListener('blur',()=>keys={});for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys[k]=false)}
const map=$('#map').getContext('2d');function mapDraw(){
 const p=pos(),s=10-p.z,dx=x=>80+(x-p.x)*.45,dy=v=>107-(v-s)*.45
 map.fillStyle='#142829';map.fillRect(0,0,160,160)
 map.beginPath();for(let k=s-125;k<s+250;k+=2)map.lineTo(dx(center(k)),dy(k))
 map.strokeStyle='#91a29c';map.lineWidth=6;map.stroke()
 for(const l of LOCS){map.fillStyle='#ffd172';map.fillRect(dx(l.x)-4,dy(l.s)-4,8,8);map.textAlign='center';map.font='bold 11px system-ui';map.fillText(l.n,clamp(dx(l.x),34,126),dy(l.s)-8)}
 map.save();map.translate(80,107);map.rotate(onFoot?-walkAngle:-carAngle);map.fillStyle='#58f0da';map.beginPath();map.moveTo(0,-9);map.lineTo(6,6);map.lineTo(-6,6);map.fill();map.restore()
}
function updateHUD(){const l=near();$('#wallet').textContent=money(g.cash);$('#sales').textContent=`${g.sales} vehicle${g.sales===1?'':'s'} sold`;$('#speed').textContent=Math.round(Math.abs(speed)*3.6);$('#mode').textContent=onFoot?'On foot':tyres.slip>.22?'Tyre slip':speed<-.1?'Reverse':'Driving';$('#vehicle').textContent=MODELS[car().m][0];$('#condition').textContent=`Condition ${car().hp}%`;$('#location').textContent=l.d<15?l.n:'North Harbor · '+Math.round(l.d)+' m to '+l.n;$('#interact').textContent=l.d<15?'E · '+l.n:'E · Interact';const next=LOCS[g.leg||1],p=pos(),d=trail(p)
 $('#vehicle').textContent=g.bike?'Alpine 650':MODELS[car().m][0]
 ride.textContent=g.bike?'Car':'Bike'
 $('#location').textContent=(l.d<16?l.n:'Cedar Pass')+' · '+Math.round(820+p.y)+' m elevation'
 $('#objective').textContent=onFoot&&d>=0?'Eagle Point · '+Math.max(0,Math.round(85-d))+' m':next?next.n+' · '+Math.round(Math.hypot(next.x-p.x,next.z-p.z))+' m · $350':'Summit run complete'
 mapDraw()}
function motorbike(){
 const bike=group(scene),red=mat(0xb41c12,.23,.56),wheels=[],steers=[]
 for(const z of [-.76,.76]){
  const pivot=group(bike,0,.35,z),spin=group(pivot);wheels.push(spin);if(z<0)steers.push(pivot)
  mesh(new T.TorusGeometry(.27,.08,12,36),rubber,spin).rotation.y=Math.PI/2
  cylinder(spin,.16,.16,.08,chrome,0,0,0).rotation.z=Math.PI/2
  for(let i=0;i<7;i++)box(spin,.035,.52,.018,steel).rotation.x=i*Math.PI/7
  for(const k of [-1,1])box(bike,.04,.72,.045,chrome,k*.115,.63,z*.8).rotation.x=-Math.sign(z)*.46
 }
 box(bike,.4,.4,.57,steel,0,.53,0)
 box(bike,.42,.13,.78,dark,0,.86,.32)
 box(bike,.72,.045,.06,steel,0,1.13,-.52)
 box(bike,.32,.13,.08,lightMat,0,1,-.75)
 box(bike,.28,.07,.08,red,0,.86,.73)
 const oval=(x,y,z,w,h,d,m)=>{const n=mesh(new T.SphereGeometry(1,20,14),m,bike,x,y,z);n.scale.set(w,h,d);return n}
 oval(0,.89,-.24,.23,.23,.4,red);oval(0,1.22,.03,.24,.4,.17,dark).rotation.x=-.38
 oval(0,1.65,-.14,.195,.215,.21,red);oval(0,1.68,-.24,.19,.105,.16,windowMat)
 for(const k of [-1,1]){
  oval(k*.24,1.28,-.27,.08,.31,.085,dark).rotation.x=.99
  oval(k*.22,.84,-.02,.1,.13,.34,steel)
  oval(k*.23,.59,.06,.09,.27,.09,dark).rotation.x=-.45
 }
 bike.userData={wheels,steers,l:2.5};return bike
}
const ride=document.createElement('button');ride.id='ride';$('#garage').after(ride)
ride.onclick=()=>{if(onFoot||Math.abs(speed)>1||activePanel)return toast('Stop and enter your vehicle first.');exitTour();g.bike=!g.bike;resetCar();save();updateHUD()}
let guideMixer
loader.loadAsync('./assets/guide.glb').then(gl=>{
 const actor=normalize(gl.scene,1.69),anchor=group(cafe,0,0,-1.55);anchor.add(actor)
 guideMixer=new T.AnimationMixer(actor);guideMixer.clipAction(gl.animations.find(a=>a.name.endsWith('_Idle'))).play()
}).catch(()=>toast('Café character unavailable'))
function dateMenu(step=0){
 activePanel='Pine Café';stopMotion();keys={};$('#panel-title').textContent='Coffee with Aisha · 26'
 $('#panel-body').innerHTML=[
 '<p>Aisha smiles. “I just finished my climb. Want to join me for coffee?”</p><button id="yes" class="primary">Coffee date</button> <button id="no">Maybe later</button>',
 '<p>“This is my favourite stop on the pass. What brought you up here?”</p><button id="yes">The hiking trail</button> <button id="no">The mountain drive</button>',
 '<p>“Try Eagle Point. Follow the gold posts from the trailhead. I love the view up there.”</p><button id="yes">Finish coffee</button>',
 '<p>“I like the bend just past the workshop. Let’s meet here again after your next drive.”</p><button id="yes">Finish coffee</button>'
 ][step]
 $('#yes').onclick=()=>{if(step<2)return dateMenu(step+1);g.coffee=true;save();closePanel();toast('Coffee date complete')}
 if($('#no'))$('#no').onclick=()=>step===0?closePanel():dateMenu(3)
 if(!$('#panel').open)$('#panel').showModal();ads.sync()
}

const studio=new T.Scene(),eye=new T.PerspectiveCamera(39,camera.aspect,.05,180)
const photoCar=new T.Group();studio.add(photoCar)
const contact=document.createElement('canvas');contact.width=contact.height=128
const pen=contact.getContext('2d'),shade=pen.createRadialGradient(64,64,12,64,64,64)
shade.addColorStop(0,'#000f');shade.addColorStop(.58,'#000c');shade.addColorStop(1,'#0000');pen.fillStyle=shade;pen.fillRect(0,0,128,128)
const pad=new T.Mesh(new T.PlaneGeometry(3.4,6.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(contact),transparent:true,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.y=.016;studio.add(pad)
const roadShadow=pad.clone();roadShadow.material=pad.material.clone();roadShadow.material.opacity=.68;scene.add(roadShadow)
const key=new T.DirectionalLight(0xffedda,1.3);key.position.set(5,8,-4);studio.add(key,new T.HemisphereLight(0xe8f3ff,0x635548,.52))
let sky,shown=-1
Promise.all([new HDRLoader().loadAsync('./assets/studio.hdr'),new T.TextureLoader().loadAsync('./assets/studio.jpg')]).then(([hdr,pano])=>{
 hdr.mapping=T.EquirectangularReflectionMapping;studio.environment=pmrem.fromEquirectangular(hdr).texture;hdr.dispose()
 pano.colorSpace=T.SRGBColorSpace;sky=new GroundedSkybox(pano,2.9,90,96);sky.material.toneMapped=false;sky.position.y=2.9;studio.add(sky);document.documentElement.dataset.studio='ready'
}).catch(()=>{})
function renderWorld(now){
 if(inspect<0||!sky||!collection.has(showIds[inspect])){renderer.render(scene,camera);return}
 if(shown!==inspect){shown=inspect;photoCar.clear();photoCar.add(exhibits.get(showIds[inspect]).children.at(-1).clone(true))}
 const a=.76+.32*Math.sin(now*.00029),r=clamp(8.9/camera.aspect,6,13)
 eye.aspect=camera.aspect;eye.updateProjectionMatrix();eye.position.set(Math.sin(a)*r,1.42,-Math.cos(a)*r);eye.lookAt(0,.79,0);renderer.render(studio,eye)
}
let inspect=-1
const travel=document.createElement('button');travel.textContent='Route';$('#garage').after(travel)
travel.onclick=()=>{exitTour();activePanel='Route';keys={};stopMotion();$('#panel-title').textContent='Cedar Pass';$('#panel-body').innerHTML='<p>Hold W for steering assistance. A/D take manual control. Brake with Space. R returns you to the road.</p><p>Stop at a marker and press E. Each checkpoint in order earns $350.</p>'+LOCS.map((l,i)=>'<div class="row"><b>'+l.n+'</b><span>'+(i<(g.leg||1)?'Visited · ':i===(g.leg||1)?'Next · ':'')+Math.round(820+incline(l.s))+' m elevation</span></div>').join('')+'<p>At the trailhead, press E and hold W to hike. Hold S to walk back. At the summit press E to turn downhill.</p>';$('#panel').showModal();ads.sync()}
const tour=document.createElement('button');tour.textContent='Showroom';tour.id='tour'
$('#garage').after(tour)
function nextExhibit(){
 inspect=(inspect+2)%(showIds.length+1)-1
 for(const id of showIds.slice(2))exhibits.get(id).visible=id===(inspect<2?7:showIds[inspect])
 tour.textContent=inspect<0?'Showroom':inspect===showIds.length-1?'Back to driving':'Next car ›'
 if(inspect>=0){stopMotion();keys={};toast(MODELS[showIds[inspect]][0])}
}
tour.onclick=nextExhibit
const caption=document.createElement('div');caption.className='glass';caption.style.cssText='position:fixed;top:4%;left:50%;transform:translateX(-50%);display:none;font-weight:800;pointer-events:none';document.body.append(caption)

window.addEventListener('keydown',e=>{if(inspect>=0&&!e.repeat){exitTour()}},true)
function exitTour(){inspect=-1;for(const id of showIds.slice(2))exhibits.get(id).visible=id===7;tour.textContent='Showroom'}
for(const id of ['garage','walk','camera','interact'])document.getElementById(id).addEventListener('click',exitTour,true)
const camTarget=new T.Vector3(),camPos=new T.Vector3();function animate(now){requestAnimationFrame(animate);adaptResolution((now-last)/1000);const dt=Math.min(.045,(now-last)/1000);last=now;if(ads.paused||document.hidden){keys={};return}const f=keys.w||keys.arrowup?1:0,b=keys.s||keys.arrowdown?1:0,turn=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0);if(!activePanel&&inspect<0){traffic(dt);if(!onFoot){const before=speed;let target=turn*.58/(1+speed*speed*.006);if(!f||turn||speed<0)steer=T.MathUtils.damp(steer,target,8,dt);if(f&&!turn&&speed>=0){
 const s=10-g.z,look=clamp(5+speed*.43,5,14)
 const dir=Math.cos(carAngle)<0?-1:1;const heading=-Math.atan2(center(s+dir*look)+2-g.x,dir*look)
 const delta=Math.atan2(Math.sin(heading-carAngle),Math.cos(heading-carAngle))
 if(Math.abs(delta)>=1.4)steer=0;else steer=T.MathUtils.damp(steer,clamp(delta*.94,-.46,.46),16,dt)
 }
 const drive=f?(speed<0?11:[7,5,4,9,6,4.2,3.4,11,10,7,10,4.8,8,6][car().m]*(.5+car().hp/200)):b?(speed>0?-12:-5.8):0
 tyres.u=speed;tyres.angle=carAngle;
 tyreStep(tyres,{drive:drive*(g.bike?1.24:1)-(Math.abs(speed)>.3||drive?9.81*Math.sin(grade(10-g.z))*Math.cos(carAngle):0),brake:!!keys[' ']||(f&&!turn&&speed>10&&Math.abs(center(28-g.z)-2*center(19-g.z)+center(10-g.z))>1.1),steer,grip:(.65+.35*car().hp/100)*[1,.9,.84,1.12,.94,.76,.7,1.18,1.13,.95,1.16,.8,1.02,.93][car().m],length:playerCar.userData.l*.6},dt);
 speed=tyres.u;carAngle=tyres.angle;suspension(dt,tyres.ax)
 const x=playerCar.position.x-(Math.sin(carAngle)*speed+Math.cos(carAngle)*tyres.v)*dt,z=playerCar.position.z-(Math.cos(carAngle)*speed-Math.sin(carAngle)*tyres.v)*dt;
 if(blocked(x,z,1.05)){if(Math.abs(speed)>4&&now>collisionTimer){car().hp=Math.max(25,car().hp-1);collisionTimer=now+700;toast('Impact — vehicle condition reduced.')}tyres.v=tyres.r=0;speed*=-.17}else{playerCar.position.x=x;playerCar.position.z=z;distanceDriven+=Math.abs(speed)*dt}playerCar.rotation.y=carAngle;for(const w of playerCar.userData.wheels)w.rotation.x-=(playerCar.userData.spinSign||1)*speed*dt/.35;for(const w of playerCar.userData.steers)w.rotation.y=steer;g.x=playerCar.position.x;g.z=playerCar.position.z;g.a=carAngle;}else{walkAngle+=turn*2.0*dt;const v=(f-b)*3.2;let x=walkPos.x-Math.sin(walkAngle)*v*dt,z=walkPos.z-Math.cos(walkAngle)*v*dt;const along=trail(walkPos)
 if(along>=0&&(along>.05||v>0)&&Math.abs(Math.sin(walkAngle))>.5){
  const d=clamp(along-Math.sign(Math.sin(walkAngle))*v*dt,0,85)
  walkPos.x=trailX(d);walkPos.z=trailZ(d)
 }else if(!blocked(x,z,.24)){walkPos.x=x;walkPos.z=z}player.root.position.copy(walkPos);player.root.rotation.y=walkAngle;player.moving=Math.abs(v)>.1}}
for(const p of people){let moving=p===player?p.moving:!activePanel;if(p!==player&&!activePanel){const q=now*.00035+p.phase;p.root.position.x=p.x+Math.sin(q)*.85;p.root.position.z=p.z+Math.cos(q)*1.1;p.root.rotation.y=Math.atan2(-Math.cos(q)*.85,Math.sin(q)*1.1)}if(p.mixer){p.action.paused=!moving;p.mixer.update(dt)}else{const a=moving?Math.sin(now*.008+p.phase)*.45:0;p.limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*a)}}
const distS=10-playerCar.position.z
 playerCar.position.y=incline(distS)+.028
 roadShadow.position.copy(playerCar.position);roadShadow.rotation.order='XYZ';roadShadow.rotation.x=-Math.PI/2+grade(distS);roadShadow.rotation.z=carAngle;roadShadow.scale.setScalar(g.bike?.42:1)
 playerCar.rotation.x=pitch+grade(distS)*Math.cos(carAngle)
 playerCar.rotation.z=roll+grade(distS)*Math.sin(carAngle)+(g.bike?clamp(steer*speed*.09,-.45,.45):0)
 if(onFoot){const d=trail(walkPos);walkPos.y=d>=0?trailH(d)+.09:incline(10-walkPos.z);player.root.position.copy(walkPos)
 if(d>=83&&!g.hiked){g.hiked=true;g.cash+=750;save();toast('Eagle Point · $750 hiking bonus')}}
 if(guideMixer)guideMixer.update(dt)
 const next=LOCS[g.leg||1]
 if(!onFoot&&distS>=1759&&speed>0&&Math.cos(carAngle)>0){stopMotion();carAngle=g.a=Math.PI;steer=0;toast('Summit · facing downhill')}
 if(next&&!onFoot&&Math.hypot(next.x-g.x,next.z-g.z)<14){g.leg=(g.leg||1)+1;g.cash+=350;save();toast(next.n+' · $350 earned')}
 const p=pos(),a=onFoot?walkAngle:carAngle;const dist=onFoot?4.2:camMode===2?11:camMode===1?-.10:6.9,height=onFoot?2.7:camMode===2?8:camMode===1?1.27:3.15;camPos.set(p.x+Math.sin(a)*dist,height,p.z+Math.cos(a)*dist);camTarget.set(p.x-Math.sin(a)*(camMode===1?15:2.4),onFoot?1.3:camMode===1?1.15:1.88,p.z-Math.cos(a)*(camMode===1?15:2.4));camPos.y+=incline(10-camPos.z)+Math.max(0,p.y-incline(10-p.z));camTarget.y+=p.y+grade(10-p.z)*Math.cos(a)*(camMode===1?15:2.4);caption.style.display=inspect<0?'none':'block'
 if(inspect>=0){
  const id=showIds[inspect]
  const label=MODELS[id][0]+(collection.has(id)?'':' · Loading')
  if(caption.textContent!==label)caption.textContent=label
  const c=exhibits.get(showIds[inspect]),t=.64+.26*Math.sin(now*.0004)
  c.getWorldPosition(camTarget);camTarget.y=.94
  const d=clamp(6/camera.aspect,5.7,10)
  camPos.copy(camTarget).add(new T.Vector3(d*Math.sin(t),1.18,d*Math.cos(t)))
  camera.position.copy(camPos)
 }
 for(const [id,c] of exhibits){
 const far=inspect<0&&Math.hypot(p.x+21-c.position.x,p.z-10-c.position.z)>17
 if(c.userData.fitted){const last=c.children.length-1;c.children.forEach((n,i)=>n.visible=(i===last)!==far)}
}
camera.position.lerp(camPos,1-Math.exp(-dt*7));camera.lookAt(camTarget);renderWorld(now);if(now-lastSave>1000){lastSave=now;save()}if(now-lastHUD>150){lastHUD=now;updateHUD()}}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});camera.position.set(g.x,3.15,g.z+6.9);camera.lookAt(g.x,1,g.z-2);playerCar.rotation.y=carAngle;$('#loading').style.display='none';updateHUD();requestAnimationFrame(animate);
// Read-only diagnostics provide reproducible smoke tests without altering game state.
window.motorDistrict={status:()=>({leg:g.leg,bike:!!g.bike,coffee:!!g.coffee,hiked:!!g.hiked,elevation:playerCar.position.y,cash:g.cash,owned:g.cars.length,sales:g.sales,condition:car().hp,speed,position:{x:g.x,z:g.z},onFoot,location:near().n,slip:tyres.slip,ads:ads.available,heads,collection:[...collection.keys()],fitted:!!playerCar.userData.fitted,traffic:fleet.map(t=>t.u),assets:assets.loaded,assetErrors:[...assets.errors],triangles:renderer.info.render.triangles,three:T.REVISION})};
