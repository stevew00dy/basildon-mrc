import {thumbstick} from './thumbstick.js?v=e6f2c49a99c2'
import {catalogue} from './catalogue.js?v=58499ff64679'
import * as T from './three.js?v=08fd7545d13d'
const $=s=>document.getElementById(s), V=T.Vector3, pi=Math.PI, TAU=2*pi,clamp=T.MathUtils.clamp
let render
try{render=new T.WebGLRenderer({antialias:true})}catch(error){
 document.body.innerHTML='<main style="max-width:480px;margin:18vh auto;padding:24px"><h1>Exhibition Yard</h1><p>This 3D game needs WebGL 2. Try Chrome, Edge or Safari with graphics acceleration enabled. <a href="../">Return to the club</a></p></main>'
 throw error
}
const scene=new T.Scene,cam=new T.PerspectiveCamera(40,1,.055,210)
document.body.prepend(render.domElement)
// Keeps the game smooth on a slow graphics card. When frames run slow the picture is drawn at a lower resolution,
// and it is raised again when there has been time to spare for a while. A drop that does not help is undone,
// because then the resolution is not what is holding the frame back.
const gov={grade:0,avg:1/60,since:0,calm:0,wait:8,rose:99,trial:0,locked:4,lock:60,slow:0,plain:false}
const grades=()=>[...new Set([1.6,1.3,1,.8,.65].map(v=>Math.min(v,devicePixelRatio||1)))]
function pace(real,light){
 // A long gap is a hidden tab or a one-off stall, not the speed of the machine.
 if(!(real>0)||real>.5)return false
 let g=gov,most=grades().length-1
 // The small rooms are quick to draw, so time to spare in one says nothing about the halls: it does not count towards a rise.
 g.avg+=(real-g.avg)*Math.min(1,real*2);g.since+=real;g.rose+=real;g.calm=light?0:g.calm+real;g.slow=g.avg>1/42?g.slow+real:0
 // Frames still under 27 a second after a quarter of a minute of running slow: shadows are given up for the rest of the visit.
 if(g.avg>1/27&&g.slow>15&&!g.plain){g.plain=true;sun.castShadow=false}
 if(g.locked>0){g.locked-=real;return false}
 if(g.trial&&g.since>2){
  let helped=g.avg<g.trial*.9;g.trial=0
  if(!helped){g.grade--;g.locked=g.lock;g.lock=Math.min(600,g.lock*3);g.since=0;return true}
 }
 if(g.slow>2&&g.since>2&&g.grade<most){
  // Dropping again soon after a rise means the rise was a mistake, so the next one waits longer.
  if(g.rose<12)g.wait=Math.min(120,g.wait*2)
  g.trial=g.avg;g.grade++;g.since=0;return true
 }
 if(g.avg<1/56&&g.since>g.wait&&g.calm>g.wait&&g.grade>0){g.grade--;g.since=0;g.rose=0;return true}
 return false
}
function resize(){let list=grades();gov.grade=Math.min(gov.grade,list.length-1);render.setPixelRatio(list[gov.grade]);render.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}window.onresize=resize;resize()
render.autoClear=false;render.setClearColor(0x9fbaca);scene.fog=new T.FogExp2(0xb7c3b5,.024)
let sky=new T.HemisphereLight(0xfff8e6,0xa2aabb,1.75),sun=new T.DirectionalLight(0xffefd2,2.24)
sun.position.set(-11,18,9);scene.add(sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-15,top:15,far:55});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.005;sun.shadow.bias=-.000095;render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;scene.add(sky,sun)
// A lumpy ball for foliage and rocks on a table, shaded smoothly. The coarse one is for scrub, which is small and plentiful.
function clumpShape(detail){
 let g=new T.IcosahedronGeometry(.5,detail),p=g.attributes.position,v=new T.Vector3,n=[]
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);let u=v.clone().normalize()
  // The same point on the ball always moves the same way, so the faces that share it stay joined.
  let k=1+.2*Math.sin(u.x*9.1+u.y*5.3)*Math.cos(u.z*7.7-u.y*3.1)
  p.setXYZ(i,v.x*k,v.y*k,v.z*k);n.push(u.x,u.y,u.z)
 }
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g
}
const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,16),new T.ConeGeometry(.5,1,9),new T.DodecahedronGeometry(.5),clumpShape(1),clumpShape(0)], mat=new T.MeshStandardMaterial({roughness:.78,flatShading:true}),dummy=new T.Object3D
let batch,root,seed=1
// Scenery on a table is drawn more like a real model than the room round it. While scenic is set, every part goes through
// a skin: a material that lays a fine detail picture over the part's own colour, sized in table units so it never stretches.
// skin names the picture for the next parts, or is left null for it to be chosen from the part's shape and colour.
let scenic=false,skin=null,batch2={}
const PLAIN=0,LEAF=1,BRICK=2,STONE=3,ROOF=4,BARK=5,WATER=6
// How many table units one repeat of each picture covers, across and up.
const skinSize=[[1.1,1.1],[.7,.7],[.54,.38],[1,.75],[.6,.42],[.35,.9],[1.6,1.6]]
function skinPicture(kind){
 let c=document.createElement('canvas'),S=256;c.width=c.height=S
 let b=c.getContext('2d'),keep=seed;seed=4201+kind*77
 const grey=(v,a=1)=>'rgba('+[v,v,v].map(Math.round).join()+','+a+')'
 // Mid grey leaves a part's colour as it is. Lighter and darker marks lift and soil it.
 b.fillStyle=grey(128);b.fillRect(0,0,S,S)
 const dabs=(n,size,spread,a)=>{for(let i=0;i<n;i++){b.fillStyle=grey(128+(rnd()*2-1)*spread,a);let w=size*(.4+rnd()),h=size*(.4+rnd());b.fillRect(rnd()*S-w/2,rnd()*S-h/2,w,h)}}
 if(kind===PLAIN){dabs(60,60,26,.3);dabs(5000,2.5,34,.5)}
 if(kind===LEAF){dabs(60,30,40,.3);dabs(3200,6,85,.6);dabs(6000,2.6,110,.55)}
 if(kind===BRICK){
  b.fillStyle=grey(176);b.fillRect(0,0,S,S)
  for(let row=0;row<16;row++)for(let i=-1;i<8;i++){b.fillStyle=grey(104+rnd()*44);b.fillRect((i+(row%2)/2)*32+1.5,row*16+1.5,29,13)}
  dabs(40,50,30,.22);dabs(2500,2.2,30,.35)
 }
 if(kind===STONE){
  dabs(70,60,34,.35)
  for(let row=0;row<4;row++){b.fillStyle=grey(92,.5);b.fillRect(0,row*64,S,2);for(let i=0;i<3;i++){b.fillRect((i+(row%2)/2)*86,row*64,2,64)}}
  dabs(4000,2.5,30,.45)
  // Rain streaks run down the face.
  for(let i=0;i<26;i++){b.fillStyle=grey(84,.16);b.fillRect(rnd()*S,rnd()*S,2+rnd()*5,40+rnd()*90)}
 }
 if(kind===ROOF){
  for(let row=0;row<8;row++){
   for(let i=-1;i<6;i++){b.fillStyle=grey(108+rnd()*46);b.fillRect((i+(row%2)/2)*43,row*32,42,32)}
   b.fillStyle=grey(60,.75);b.fillRect(0,row*32,S,3)
   for(let i=0;i<7;i++){b.fillStyle=grey(70,.6);b.fillRect((i+(row%2)/2)*43,row*32,1.5,32)}
  }
  dabs(3000,2.4,28,.4)
 }
 if(kind===BARK){for(let i=0;i<420;i++){b.fillStyle=grey(128+(rnd()*2-1)*70,.5);b.fillRect(rnd()*S,rnd()*S,1.5+rnd()*4,30+rnd()*120)}}
 // Still water: long soft ripples across a dark surface.
 if(kind===WATER)for(let i=0;i<260;i++){b.fillStyle=grey(128+(rnd()*2-1)*46,.35);b.fillRect(rnd()*S,rnd()*S,20+rnd()*70,1.5+rnd()*3)}
 seed=keep
 let tx=new T.CanvasTexture(c);tx.colorSpace=T.NoColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4
 return tx
}
const skins=new Map
function skinMat(kind,boxy){
 let key=kind*2+ +boxy
 if(!skins.has(key)){
  let m=new T.MeshStandardMaterial(kind===WATER?{roughness:.16,metalness:.25}:{roughness:kind===LEAF?.96:.86}),detail=skinPicture(kind),[sx,sy]=skinSize[kind]
  if(boxy)m.defines={BOXY:''}
  m.onBeforeCompile=sh=>{
   sh.uniforms.detail={value:detail};sh.uniforms.detailScale={value:new T.Vector2(1/sx,1/sy)}
   // A box takes the picture flat on each face, with courses level across boxes stacked on each other.
   // Round shapes take it on a slant, so it has no seam.
   sh.vertexShader='varying vec2 vDetail;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 mat3 skinM=mat3(instanceMatrix);vec3 lp=position*vec3(length(skinM[0]),length(skinM[1]),length(skinM[2])),at=instanceMatrix[3].xyz;
 #ifdef BOXY
 vec3 an=abs(normal);
 vDetail=an.y>.7?lp.xz+at.xz:an.x>an.z?vec2(lp.z+at.z,lp.y+at.y):vec2(lp.x+at.x,lp.y+at.y);
 #else
 vDetail=vec2(lp.x+lp.y*.6+at.x,lp.z+lp.y*.8+at.z);
 #endif
#else
 vDetail=position.xz;
#endif`)
   sh.fragmentShader='uniform sampler2D detail;uniform vec2 detailScale;varying vec2 vDetail;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=texture2D(detail,vDetail*detailScale).rgb*2.;')
  }
  m.customProgramCacheKey=()=>'skin'+ +boxy
  skins.set(key,m)
 }
 return skins.get(key)
}
const toned=new T.Color,hsl={}
// The picture for a part that was not given one: leaves on green lumps, brick or stone on walls, slates on sloping slabs.
function guessSkin(type,w,h,d,rx,rz){
 let {h:hue,s:sat,l}=hsl
 if(hue>.16&&hue<.46&&sat>.18&&Math.min(w,h,d)>=.1&&(type>1||h>.1))return LEAF
 if(type)return PLAIN
 if((rx||rz)&&Math.min(w,h,d)<.16&&Math.max(w,d)>.5&&l<.5)return ROOF
 if(!rx&&!rz&&h>=.4&&Math.max(w,d)>=.6&&Math.min(w,d)>=.25){
  if((hue<.1||hue>.97)&&sat>.25&&sat<.72&&l>.28&&l<.62)return BRICK
  if(sat<.5&&l>.5)return STONE
 }
 return PLAIN
}
// On a table larger than the first hall's, the station and its furniture move out with the track. lift is that distance,
// applied to anything built in the station's strip of the table while it is set.
let lift=0
const lifted=(x,z)=>lift&&z>1.9&&z<4.75&&Math.abs(x)<6.6?z+lift:z
const fineSize=.2
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
function begin(parent,x=0,y=0,z=0){root=new T.Group;parent.add(root);root.position.set(x,y,z);batch=shapes.map(()=>[]);batch2={};return root}
// While a placed model is drawn, turn holds its centre, its angle and its scale, and every part is drawn through it.
let turn=null
function spun(x,z){let dx=(x-turn.x)*turn.k,dz=(z-turn.z)*turn.k;return [turn.x+dx*turn.c+dz*turn.s,turn.z-dx*turn.s+dz*turn.c]}
function box(x,y,z,w,h,d,c,ry=0,type=0,rx=0,rz=0){if(turn){[x,z]=spun(x,z);y*=turn.k;w*=turn.k;h*=turn.k;d*=turn.k;ry+=turn.a}z=lifted(x,z);dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
 if(!scenic){batch[type].push([dummy.matrix.clone(),new T.Color(c)]);return}
 // On a table the bright colours of the room are toned down, greens most of all, and faceted lumps become smooth ones, fine for large and coarse for small.
 toned.set(c).getHSL(hsl);let green=hsl.h>.16&&hsl.h<.46
 let kind=skin??guessSkin(type,w,h,d,rx,rz),key=(type===3?Math.max(w,h,d)>.8?4:5:type)+':'+kind+':'+(Math.max(w,h,d)<fineSize?1:0)
 ;(batch2[key]??=[]).push([dummy.matrix.clone(),new T.Color().setHSL(hsl.h,hsl.s*(green?.72:.84),hsl.l*(green?.86:.95))])}
function finish(){batch.forEach((arr,i)=>{if(!arr.length)return;let m=new T.InstancedMesh(shapes[i],mat,arr.length);arr.forEach(([a,c],j)=>{m.setMatrixAt(j,a);m.setColorAt(j,c)});m.receiveShadow=m.castShadow=true;root.add(m)})
 for(let key in batch2){
  let arr=batch2[key],[type,kind,fine]=key.split(':').map(Number),m=new T.InstancedMesh(shapes[type],skinMat(kind,type===0),arr.length)
  // The smallest parts of a table's scenery cast no shadow and are left out when the table is seen from far off.
  arr.forEach(([a,c],j)=>{m.setMatrixAt(j,a);m.setColorAt(j,c)});m.receiveShadow=true;m.castShadow=!fine;m.userData.fine=!!fine;root.add(m)
 }
}
function clear(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.mist){o.material.dispose()}else if(o.userData.part||o.userData.ground){o.geometry.dispose()}else if(o.material?.map){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}});g.clear()}
function sign(txt,x,y,z,w,h,bg='#123262',fg='#fff',ang=0){if(turn){[x,z]=spun(x,z);y*=turn.k;w*=turn.k;h*=turn.k;ang+=turn.a}z=lifted(x,z);let c=document.createElement('canvas');c.width=768;c.height=144;let ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,768,144);ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(7,7,754,130);ctx.fillStyle=fg;ctx.font='bold '+(txt.length>22?55:92)+'px Arial';ctx.textAlign='center';ctx.fillText(txt,384,txt.length>22?93:106,710);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));root.add(m);m.position.set(x,y,z);m.rotation.y=ang}
const wallTurn={rear:0,front:Math.PI,left:Math.PI/2,right:-Math.PI/2}
const charcoal=0x243137,ivory=0xffedd0,glass=0x325468,oak=0x885737,steel=0x808b90
function line(a,b,y,w,h,c){let x=b.x-a.x,z=b.z-a.z;box(a.x+x/2,y,a.z+z/2,Math.hypot(x,z)+.012,h,w,c,-Math.atan2(z,x))}
// The serving hatch is a window in the left wall of Hall 1, 10.4 wide over all, centred here along the wall.
// hole is the opening cut through the wall for it: half its width, then its bottom and top.
const hatchAt=-17,hatchHalf=5.2,hole=[5,-.6,3.1]
begin(scene);box(0,-3.22,0,80,.32,60,0x717776)
for(let j of [-1,1]){for(let s of [-1,1])box(s*21.05,5,j*28,34.9,17,.4,0x52606a);box(0,8.65,j*28,7.2,9.7,.4,0x52606a);for(let s of [-1,1]){
 // The rear half of the left wall is built round the hole for the serving hatch.
 if(j<0&&s<0){let [hw,y0,y1]=hole,a=hatchAt-hw,b=hatchAt+hw;box(-38,5,(a-28)/2,.4,17,a+28,0x58636a);box(-38,5,(b-3.6)/2,.4,17,-3.6-b,0x58636a);box(-38,(y1+13.5)/2,hatchAt,.4,13.5-y1,2*hw,0x58636a);box(-38,(y0-3.5)/2,hatchAt,.4,y0+3.5,2*hw,0x58636a)}
 else box(j*38,5,s*15.8,.4,17,24.4,0x58636a)}
box(j*38,8.65,0,.4,9.7,7.2,0x58636a)
for(let x=-36;x<=36;x+=6){if(x)box(x,5,27.6*j,.32,17,.55,charcoal);else box(0,8.85,27.6*j,.32,9.3,.55,charcoal);box(x,10,0,.25,.36,56,charcoal);if(x<36)for(let k=0;k<4;k++)box(x+.69+k*1.36,6,j*27.7,1.23,4.6,.36,0xd1e7ed)}
for(let z=-26;z<28;z+=6){
 // A column that crosses the hatch stops below it and starts again above it.
 if(j<0&&Math.abs(z-hatchAt)<hole[0]){box(-37.6,(hole[2]+13.5)/2,z,.5,13.5-hole[2],.36,charcoal);box(-37.6,(hole[1]-3.5)/2,z,.5,hole[1]+3.5,.36,charcoal)}
 else if(z+2)box(37.6*j,5,z,.5,17,.36,charcoal);else box(37.6*j,8.85,z,.5,9.3,.36,charcoal);box(0,11,z,76,.4,.25,steel);for(let x=-30;x<=30;x+=10){box(x,9.5,z,5,.23,.64,charcoal);box(x,9.35,z,4.85,.1,.52,0xfff9db)}}}
box(0,13,0,80,.5,60,0x525b63)
hallArt()
const warehouse=root,signFaces=root.children.filter(o=>!o.isInstancedMesh)
finish()
// The ribs of the steel cladding are drawn on their own, so a timber or plasterboard lining can cover the walls without them.
const ribs=[begin(warehouse)]
for(let s of [-1,1])for(let j=-37;j<=37;j++)if(Math.abs(j)>3)box(j,5,s*27.48,.06,14,.06,0x728089);else box(j,8.1,s*27.48,.06,7.8,.06,0x728089)
finish()
// The lining stands a hair inside each wall, behind the windows, the columns and anything hung on the wall. Its picture is chosen per hall in stage().
const lineMat=new T.MeshStandardMaterial({roughness:.9}),wallLining=new T.Group,tile=16,lineTop=12.75,lineFloor=-3.05
// One panel on a wall, from a to b along it and from y0 to y1. Its picture repeats every tile units and lines up with its neighbours.
function panel(parent,w,a,b,y0,y1){
 let g=new T.PlaneGeometry(b-a,y1-y0),uv=g.attributes.uv,flip=w==='front'||w==='left'?-1:1
 for(let i=0;i<uv.count;i++)uv.setXY(i,(a+uv.getX(i)*(b-a))/tile,(y0-lineFloor+uv.getY(i)*(y1-y0))/tile)
 let m=new T.Mesh(g,lineMat),mid=(a+b)/2*flip,side=w==='left'||w==='right',d=side?37.79:27.79
 m.position.set(w==='left'?-d:w==='right'?d:mid,(y0+y1)/2,w==='rear'?-d:w==='front'?d:-mid);m.rotation.y=wallTurn[w]
 parent.add(m)
}
warehouse.add(wallLining)
for(let w of ['rear','front','left','right']){
 let end=w==='left'||w==='right'?27.8:37.8
 if(w==='left'){
  let [hw,y0,y1]=hole,a=hatchAt-hw,b=hatchAt+hw
  panel(wallLining,w,-end,a,lineFloor,lineTop);panel(wallLining,w,b,-3.6,lineFloor,lineTop);panel(wallLining,w,a,b,lineFloor,y0);panel(wallLining,w,a,b,y1,lineTop)
 }else panel(wallLining,w,-end,-3.6,lineFloor,lineTop)
 panel(wallLining,w,3.6,end,lineFloor,lineTop);panel(wallLining,w,-3.6,3.6,3.8,lineTop)
}
// Every wall has a doorway. A plug fills it wherever there is no open door.
const plugs={}
for(let [name,j] of [['front',1],['rear',-1]]){
 plugs[name]=begin(warehouse)
 box(0,.15,j*28,7.2,7.3,.4,0x52606a);box(0,.35,27.6*j,.32,7.7,.55,charcoal)
 box(0,-1.91,j*27.28,7.2,2.26,.21,0x183c40);box(0,-.69,j*27.18,7.2,.135,.13,0xeec465);box(0,2.6,j*27.1,7.2,.21,.214,0x2d4042)
 finish()
 ribs.push(begin(plugs[name]));for(let i=-3;i<=3;i++)box(i,1.1,j*27.48,.06,6.2,.06,0x728089)
 finish()
}
for(let [name,j] of [['right',1],['left',-1]]){
 plugs[name]=begin(warehouse)
 box(j*38,.15,0,.4,7.3,7.2,0x58636a);box(37.6*j,.35,-2,.5,7.7,.36,charcoal)
 finish()
}
for(let w in plugs)panel(plugs[w],w,-3.6,3.6,lineFloor,3.8)
// Only Hall 1 has the hatch. In every other hall this fills the hole: the piece of wall, the columns and the lining.
const hatchPlug=begin(warehouse),hatchLining=new T.Group
{let [hw,y0,y1]=hole;box(-38,(y0+y1)/2,hatchAt,.4,y1-y0,2*hw,0x58636a);for(let z=-26;z<28;z+=6)if(Math.abs(z-hatchAt)<hw)box(-37.6,(y0+y1)/2,z,.5,y1-y0,.36,charcoal)
 finish();panel(hatchLining,'left',hatchAt-hw,hatchAt+hw,y0,y1);hatchPlug.add(hatchLining)}
warehouse.traverse(m=>{m.castShadow=false})
function circuit(i){
 const z=4.926, r=5.14-i*.25
 let a=[[-5,z],[-2.5,z],[0,z],[2.5,z],[5,z]]
 for(let j=1;j<=6;j++)a.push([5+Math.sin(j*pi/6)*r,Math.cos(j*pi/6)*z])
 a.push([2.5,-z+.25*i],[0,-z+.36*i],[-2.5,-z+.25*i],[-5,-z])
 for(let j=1;j<6;j++)a.push([-5-Math.sin(j*pi/6)*(5+i*.12),-Math.cos(j*pi/6)*z])
 return a
}
let defaults=['Basildon Central','Essex Woodland','Coastal Branch','The Goods Yard'].map((name,i)=>({name,points:circuit(i),stock:['Electric','Steam','Diesel','Freight'][i],paint:['#c6271d','#225745','#174f85','#d48b21'][i],count:3,items:[],style:i}))
// Portable exhibition state. Each board owns its track, scenery, stock and map provenance.
// Each scene is a closed railway in table coordinates. Special structures follow
// the track centreline, including after the control points have been edited.
const choices=[
 ['Basildon Central','Town station, Brooke House and an electric express'],
 ['Weald Tunnel','A wooded cutting and a brick tunnel through the ridge'],
 ['Crouch Estuary','Two steel bridges across a tidal river and a quay'],
 ['The Goods Yard','An industrial freight circuit with stacked containers'],
 ['Marsh Junction','A winding waterside line through reed beds and two bridges'],
 ['Essex Highlands','A broad S bend with a hill tunnel and a river crossing']
]
const alignments={
 1:[[-5,4.95],[-2,4.94],[2,4.94],[5,4.96],[8.3,4.28],[10.45,1.37],[9.56,-1.52],[6.62,-2.58],[3.9,-4.63],[1,-5],[-2,-5],[-4.5,-4.3],[-7.48,-3.81],[-10.1,-1.12],[-9.73,2.08],[-7.72,4.12]],
 2:[[-6,4.98],[-4.36,4.97],[-2,4.95],[1,4.95],[5,4.97],[8.52,4.02],[10.18,1.08],[9.15,-2.57],[6,-4.87],[2.72,-4.06],[-.47,-2.22],[-3.6,-2.52],[-6,-3.62],[-9.14,-3.26],[-10.6,-.44],[-9,3.49]],
 4:[[-6,4.95],[-3,4.96],[0,4.93],[4,4.96],[7.35,4.8],[10.31,2.9],[10.1,-.36],[7.28,-1.67],[4,-2.04],[1.84,-4.14],[-1,-5.26],[-4,-4.51],[-6.1,-2.73],[-9.16,-1.38],[-10.46,1.38],[-9.33,3.88]],
 5:[[-6,4.97],[-3,4.95],[0,4.95],[3.72,4.95],[6.82,4.52],[8.46,2.2],[10.2,-.09],[10.27,-3.32],[7.65,-5.17],[4.57,-4.87],[1.24,-4.32],[-1.92,-3.61],[-5.08,-4.03],[-8.41,-4.69],[-10.62,-1.99],[-9.8,1.36],[-8.27,3.89]]
}
for(let i of [1,2,4,5]){
 let d=structuredClone(defaults[i===5?1:i===4?2:i])
 d.name=choices[i][0];d.preset=i;d.points=alignments[i];d.water=i!==1;d.tunnel=i===5||i===1
 defaults[i]=d
}
function waterway(t){
 const water=0x3d6468
 skin=WATER;box(-5.29,.006,0,2.47,.034,2*HZ-.035,water);skin=null
 for(let j=0;j<106;j++){
  let z=rnd()*(2*HZ-.24)-(HZ-.12)
  box(-6.26+rnd()*1.852,.024,z,.04+.242*rnd(),.003,.009+rnd()*.019,j%2?0x72a8a7:0x3c7178,rnd()*.33)
  if(Math.abs(z)<1.85){
   for(let a of sides){
    let x=-5.29+1.212*a+.087*(rnd()-.5)
    box(x,.048,z,.161,rnd()*.17,.106,j%3?0x837d65:0x737844,j,3)
    box(x+.031,.103,z,.022,.205,.026,0x718045,0,2)
   }
  }
 }
 box(-4.491,.115,.57,.88,.073,.431,oak)
 for(let i=0;i<9;i++)box(-4.88+i*.097,.164,.57,.084,.039,.44,0xb38354)
 for(let s of sides)box(-4.87,.142,.57+s*.2,.062,.292,.065,iron,0,1)
 const segments=Math.ceil(t.len/.282)
 for(let i=0;i<segments;i++){
  let a=t.path.getPointAt(i/segments),b=t.path.getPointAt((i+1)/segments)
  if(Math.abs((a.x+b.x)/2+5.29)>1.55)continue
  let v=t.path.getTangentAt(i/segments),w=t.path.getTangentAt((i+1)/segments)
  line(a,b,.036,1.136,.023,0x434c52)
  for(let s of sides){
   let p=a.clone().addScaledVector(new V(-v.z,0,v.x),s*.588),q=b.clone().addScaledVector(new V(-w.z,0,w.x),s*.588)
   line(p,q,.098,.064,.101,0x334a50);line(p,q,.655,.056,.061,0x9f4129)
   box(p.x,.372,p.z,.048,.59,.045,0x733322)
   girder(p.clone().setY(i%2?.124:.644),q.clone().setY(i%2?.644:.124),.048,0xb55431)
  }
 }
}
function ridge(t){
 let path=t.path,u=0,score=1e3
 for(let i=0;i<240;i++){
  let p=path.getPointAt(i/240),d=Math.hypot(p.x-1.29,p.z+4.56)
  if(d<score){score=d;u=i/240}
 }
 let count=26,len=5.65
 for(let i=0;i<=count;i++){
  let v=T.MathUtils.euclideanModulo(u+(i/count-.5)*len/t.len,1),p=path.getPointAt(v),a=path.getTangentAt(v)
  let n=new V(-a.z,0,a.x),ang=-Math.atan2(a.z,a.x),end=i===0||i===count
  const place=(x,y,z,w,h,d,col,roll=0,kind=0)=>box(p.x+a.x*x+n.x*z,y,p.z+a.z*x+n.z*z,w,h,d,col,ang,kind,roll)
  for(let s of sides){
   place(0,.56,s*.888,.263,1.13,.315,end?0x804735:0x39302a)
   if(end)for(let j=0;j<11;j++)place(0,.053+j*.1,s*.924,.32,.092,.371,j%2?0x975941:0x9e6146)
   if(!end){
    place(0,1.056,s*1.12,.95,2.53,.72,0x5d7241,0,3)
    place(0,.492,s*1.338,.69,1.5,.715,0x697940,0,3)
   }
  }
  for(let j=0;j<16;j++){
   let r=(j+.5)*pi/16
   place(0,1.105+.825*Math.sin(r),.825*Math.cos(r),end?.391:.263,.178,.235,end?(j%2?0xb29673:0xbda683):0x342f2b,pi/2-r)
  }
  place(0,2.034,0,.292,.27,1.986,end?0x9e6647:0x536538)
  if(!end){
   let h=2.202+Math.sin(i/count*pi)*.766
   place(0,(h+1.83)/2,0,.847,h-1.36,2.91,i%3?0x718e48:0x778d42,0,3)
   if(i%3===0)for(let j=0;j<3;j++)place(0,h+.21+j*.19,.443*Math.sin(i),.676-j*.124,.768,.676-j*.124,0x315c38,0,2)
  }
 }
}

// These three playable interpretations use the club's listed names, themes and gauges.
for(let [source,name,gauge,theme] of [[1,'Dinas Mawddwy','O','Welsh branch line · 1930s GWR'],[4,'Kadeleigh','OO','Country station'],[2,'Felsham Road','OO','Branch line halt']]){
 let preset=choices.length
 choices.push([name,theme+' · Inspired by the BMRC layout',true])
 defaults.push({...structuredClone(defaults[source]),preset,name,gauge,stock:'Steam',paint:'#245037'})
}
// The club's own layouts, as listed on its website, come first wherever a layout is chosen.
const layoutOptions=()=>choices.map(([s,,club],i)=>[club?0:1,new Option(club?'Club layout · '+s:s,i)]).sort((a,b)=>a[0]-b[0]).map(o=>o[1])
const gauges={Z:[220,6.5],N:[148,9],OO9:[76,9],HO:[87,16.5],OO:[76,16.5],O:[43,32],'O-16.5':[43,16.5]}
const gaugeOptions=Object.entries(gauges).map(([g,[scale,mm]])=>'<option value="'+g+'">'+g+' · 1∶'+scale+' · '+mm+' mm</option>').join('')
const exists=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k)
function dimensions(q){
 const [scale,mm]=gauges[q.d.gauge]||gauges.OO
 // Compress the scale range so all seven sizes fit the same table and portals.
 q.size=S*Math.pow(76/scale,.37)
 q.width=S*Math.pow(mm/16.5,.52)
}
// The club calendar follows the club's website: open days, family and regional shows, a weekend with the twinned Rail
// Club de Meaux, and the annual BMRC Show across two halls. minimum is the tables needed, fees the cost of holding one
// and rest how many game hours must pass after one closes before the same event can be held again.
const shows=['Club open day','Family exhibition','Regional show','Rail Club de Meaux weekend','The BMRC Show'],minimum=[1,2,4,6,8],fees=[0,35,120,220,450],rest=[6,12,24,48,72]
// Each event draws a different crowd. mix scales adult, child and family tickets, hours is how long the doors stay open,
// gauges is what each extra gauge on show adds and luck lists what can happen on the day.
const eventKinds=[
 {hours:3,mix:[1,1,1],gauges:1,blurb:'Free to run. A small local crowd.',luck:[['A quiet afternoon',.8],['A steady trickle of visitors',1],['Word got round the town',1.25]]},
 {hours:5,mix:[1.2,2,2.5],gauges:1,blurb:'Mostly children and family tickets.',luck:[['Sunshine kept families at the park',.75],['A normal weekend',1],['School holidays helped',1.2],['A rainy Saturday filled the hall',1.35]]},
 {hours:7,mix:[2.4,1.5,1.8],gauges:3,blurb:'A big crowd. A mix of gauges brings in more enthusiasts.',luck:[['A bigger show ran the same weekend',.7],['A normal turnout',1],['A coach party arrived',1.2],['A railway magazine featured the club',1.4]]},
 {hours:6,mix:[3.4,1.2,1.6],gauges:4,blurb:'The club is twinned with the Rail Club de Meaux in France. Their members come over for a weekend, and enthusiasts come to see them.',luck:[['The ferry was delayed',.7],['A good turnout',1],['The French layouts drew a crowd',1.2],['The twinning made the local paper',1.35]]},
 {hours:7,mix:[3.8,3.2,3.8],gauges:3,blurb:'The annual exhibition, 10am to 5pm: layouts across two halls and a day out for the whole family. The highlight of the club calendar.',luck:[['A wet bank holiday kept people at home',.75],['A normal year',1],['A record advance sale',1.2],['Queues round the car park',1.4]]}
]
// Game minutes until an event can be held again, or 0 when it can.
const resting=k=>Math.max(0,(ledger.ran[k]??-1e9)+rest[k]*60-ledger.minute),hoursLeft=m=>m>90?Math.ceil(m/60)+' hours':Math.ceil(m)+' minutes'
// A table can be entered for a competition. Two judges come and mark that one table. parts gives the marks out of 100
// for each thing they look at, rivals the usual marks of the three other clubs entered and need the stars a table must have.
const contests=[
 {name:'Best Scenic Layout',fee:20,prizes:[120,60,25],rest:24,need:0,rivals:[52,66,80],parts:{Landscape:50,Scenery:28,Variety:8,Landmark:14},blurb:'Judged on the landscape and the models on it.'},
 {name:'Operating Cup',fee:30,prizes:[200,100,40],rest:24,need:0,rivals:[55,68,82],parts:{Running:40,Reliability:20,Train:25,Junction:15},blurb:'Judged on how the railway runs: clean corners, no breakdowns, a full train and a junction.'},
 {name:'Layout of the Year',fee:75,prizes:[750,350,150],rest:72,need:4,rivals:[70,80,90],parts:{Landscape:28,Scenery:18,Variety:5,Landmark:10,Junction:6,Train:10,Running:16,Reliability:7},blurb:'The regional prize. Everything is judged, and only tables of ★ 4 or better may enter.'}
],judgingTime=150

const miniatures=catalogue(box)
const landmarks=['Eiffel Tower','Elizabeth Tower','Brooke House',...miniatures.sections.find(([k])=>k==='World sights')[1]]
let chance=Math.random
// Things that are drawn flat on the board by a map import. They are not models.
const flat=['block','road','rail']
// Models that are meant to stand over or across the line, so they never count as an obstruction.
const spans=['Footbridge','Road bridge','Tunnel mouth','Level crossing']
// What a table is judged on. Each row is [name, score, most it can score, what was found, what would raise it].
function merits(d){
 let cells=new Set(),types=new Set()
 for(const [kind,x,z] of d.items){
  cells.add(Math.round(x*2)+','+Math.round(z*2))
  if(!flat.includes(kind))types.add(kind)
  if(cells.size>=10&&types.size>=4)break
 }
 let n=cells.size,kinds=types.size,mark=d.items.some(o=>landmarks.includes(o[0])),j=d.branches?.length||0
 return [
  ['Landscape',d.blank?Math.min(2,n*.15+Math.min(4,kinds)*.125)*(n?1:0):1.5+(d.water?.25:0)+(d.tunnel?.25:0),2,d.blank?(n?'Custom landscape':'A bare board'):'Finished landscape'+(d.water?', water':'')+(d.tunnel?', tunnel':''),d.blank&&(n<10||kinds<4)?'spread different models across the table':''],
  ['Scenery',Math.min(1,n/10),1,Math.min(10,n)+' of 10 places filled',n<10?'place '+(10-n)+' more models in separate places':''],
  ['Variety',kinds>=4?.25:0,.25,Math.min(4,kinds)+' of 4 different kinds of model',kinds<4?'use '+(4-kinds)+' more kinds of model':''],
  ['Landmark',mark?.5:0,.5,mark?'A landmark stands on the table':'No landmark',mark?'':'add a landmark'],
  ['Junction',j?.25:0,.25,j?j+(j>1?' junctions':' junction'):'No junction',j?'':'add a junction'],
  ['Train',d.count/12,.5,d.count+' of 6 trailing vehicles',d.count<6?'add trailing vehicles under Engines in Drive':'']
 ]
}
// Visitor appeal of one table, from 1 to 5 stars. A stock preset scores 2.75.
function rating(d){
 let stars=1+merits(d).reduce((sum,m)=>sum+m[1],0)
 // A table with broken track loses a star until it is repaired.
 return Math.max(1,Math.min(5,stars)-(d.fault?1:0))
}
const verdict=v=>v<2?'Poor':v<3?'Fair':v<4?'Good':v<4.75?'Very good':'Excellent'
// Track breaks where a corner is tighter than this radius, or where a model stands on the line.
// Below sharpRadius no train gets round at all. Between the two a train must keep under the corner's speed limit.
const sharpRadius=.6,curveLimit=r=>r>=tightRadius?1e4:1.4+(r-sharpRadius)*4
const tightRadius=1.1,onLine=.4,repairCost=q=>q.num>10?50:q.num>4?35:20
// The weak spots on the route the train is running, cached until the table or its points change.
function hazards(q){
 if(q.haz&&q.hazRail===q.rail)return q.haz
 let len=q.railLen,K=Math.max(8,Math.round(len/.25)),pts=q.rail.getSpacedPoints(K),s=len/K,out=[],run=null,R=new Float32Array(K)
 for(let j=0;j<K;j++){
  let a=pts[mod(j-1,K)],b=pts[j],c=pts[(j+1)%K],ux=b.x-a.x,uz=b.z-a.z,vx=c.x-b.x,vz=c.z-b.z
  let r=R[j]=Math.min(1e4,s/Math.max(1e-9,Math.abs(Math.atan2(ux*vz-uz*vx,ux*vx+uz*vz))))
  if(r>=tightRadius)continue
  // Neighbouring tight samples are one corner, marked at its tightest point.
  if(run&&j-run.j<=4){if(r<run.r)Object.assign(run,{x:b.x,z:b.z,r});run.j=j}
  else out.push(run={j,x:b.x,z:b.z,r,kind:'tight'})
 }
 for(let o of q.d.items){
  if(flat.includes(o[0])||spans.includes(o[0]))continue
  if(pts.some(p=>Math.hypot(p.x-o[1],p.z-o[2])<onLine))out.push({x:o[1],z:o[2],kind:'blocked'})
 }
 for(let h of out)if(h.kind==='tight'&&h.r<sharpRadius)h.sharp=true
 q.haz=out;q.hazRail=q.rail;q.hazPts=pts;q.hazR=R
 return out
}
// The radius of the curve under a point on the route, taking the tightest of the samples either side of it.
function radiusAt(q,dist){
 hazards(q)
 let R=q.hazR,K=R.length,j=Math.round(mod(dist,q.railLen)/q.railLen*K)
 return Math.min(R[mod(j-1,K)],R[mod(j,K)],R[mod(j+1,K)])
}
// The lowest speed limit on the stretch of track the train is about to run over.
function limitAhead(q,reach=3){
 let lim=1e4
 for(let e=0;e<=reach;e+=.25)lim=Math.min(lim,curveLimit(radiusAt(q,q.distance+q.dir*e)))
 return lim
}
// Every route over a table: the main loop, and the loop with each junction set to its branch.
function trackTest(q){
 if(q.report)return q.report
 let d=q.d,spots=[],minR=1e4
 for(let c of [q.path,...(d.branches||[]).map(br=>curve(routePoints(d,[br])))]){
  let f={d,rail:c,railLen:c.getLength()}
  for(let h of hazards(f))if(!spots.some(o=>o.kind===h.kind&&Math.hypot(o.x-h.x,o.z-h.z)<.6))spots.push(h)
  minR=Math.min(minR,...f.hazR)
 }
 let sharp=spots.filter(h=>h.sharp).length,tight=spots.filter(h=>h.kind==='tight').length-sharp,blocked=spots.filter(h=>h.kind==='blocked').length
 const kmh=v=>Math.round(v*3.6/q.size),n=(k,one)=>k+' '+one+(k>1?'s':'')
 let limit=Math.min(5,curveLimit(minR)),result=sharp?'fail':tight||blocked?'caution':'pass'
 let say=sharp?'Fails · '+n(sharp,'corner')+' too sharp for any train. The train comes off there and stays off until the corner is eased.'
  :tight||blocked?'Runs with care · '+[tight?n(tight,'tight corner')+', safe below '+kmh(limit)+' km/h and likely to wear':'',blocked?n(blocked,'model')+' on the line':''].filter(Boolean).join(' · ')
  :limit<5?'Runs clean · Safe up to '+kmh(limit)+' km/h on the tightest corner':'Runs clean · Safe at full speed'
 return q.report={result,say,sharp,tight,blocked,minR,limit,spots,lap:q.len}
}
// Tight corners are opened out by drawing each offending node towards the middle of its neighbours, a little at a time.
function ease(q){
 let d=q.d,n=d.points.length,moved=0
 for(let pass=0;pass<60;pass++){
  q.path=curve(d.points);q.report=null
  let bad=trackTest(q).spots.filter(h=>h.kind==='tight')
  if(!bad.length)break
  for(let h of bad){
   // The nearest node of the loop or of a branch, with the nodes either side of it.
   let best=1e9,hitNode=null
   d.points.forEach((p,i)=>{let e=Math.hypot(p[0]-h.x,p[1]-h.z);if(e<best){best=e;hitNode=[p,d.points[mod(i-1,n)],d.points[(i+1)%n]]}})
   for(let br of d.branches||[])br.pts.forEach((p,i)=>{let e=Math.hypot(p[0]-h.x,p[1]-h.z);if(e<best){best=e;hitNode=[p,br.pts[i-1]||d.points[br.a],br.pts[i+1]||d.points[br.b]]}})
   let [p,a,b]=hitNode
   p[0]+=((a[0]+b[0])/2-p[0])*.3;p[1]+=((a[1]+b[1])/2-p[1])*.3;moved++
  }
 }
 for(let p of [...d.points,...(d.branches||[]).flatMap(br=>br.pts)]){p[0]=Math.round(p[0]*100)/100;p[1]=Math.round(p[1]*100)/100}
 return moved
}
// Ready-made track plans, each sized to the table it is laid on.
const plans={
 Oval:(u)=>[Math.cos(u),Math.sin(u)],
 'Rounded rectangle':(u)=>{let c=Math.cos(u),s=Math.sin(u);return [Math.sign(c)*Math.abs(c)**.5,Math.sign(s)*Math.abs(s)**.5]},
 'Dog bone':(u)=>[Math.cos(u),Math.sin(u)*(.5+.5*Math.cos(u)**2)],
 Kidney:(u)=>[Math.cos(u),Math.sin(u)*(Math.sin(u)>0?1-.45*Math.exp(-(((u-pi/2)/.7)**2)):1)]
}
function planPoints(name,q){
 let f=plans[name],a=q.hx-1.8,b=q.hz-1.5
 return Array.from({length:16},(_,i)=>{let [x,z]=f(i/16*TAU);return [Math.round(x*a*100)/100,Math.round(z*b*100)/100]})
}
// A train that has left the rails stays where it fell until it is put back.
function derail(q,kind){
 let p=onTrack(q,q.distance)
 q.d.fault=[Math.round(p.x*100)/100,Math.round(p.z*100)/100,kind];q.speed=0;q.held=true;faultMark(q);save();updateHud()
 notice(kind==='sharp'?'Derailed on table '+tag(q.num)+' · The corner is too sharp for any train · Ease it in Build':'Derailed on table '+tag(q.num)+' · Too fast for the corner · Click the red marker to put the train back')
}
function riskAdvice(q){
 let h=hazards(q),tight=h.filter(o=>o.kind==='tight').length,blocked=h.length-tight,parts=[]
 if(tight)parts.push(tight+(tight>1?' tight corners':' tight corner'))
 if(blocked)parts.push(blocked+(blocked>1?' models':' model')+' on the line')
 return parts.length?' Track at risk of breaking: '+parts.join(' and ')+'. Red squares mark them under the Track tool.':''
}
const faultMat=new T.MeshBasicMaterial({color:0xe2301f})
const breakMats=[0x2b2622,0xb7b2a4,0x5d4839,0x4a433c,0xd8dee2,0x57c26a].map(color=>new T.MeshStandardMaterial({color,roughness:.8,flatShading:true}))
const broken=q=>!!q.d.fault&&['tight','blocked'].includes(q.d.fault[2])
// A fault carries a tall red beacon that can be seen across the hall. Broken track also looks broken: the rails are torn up over a
// short stretch, with bent rail ends, loose sleepers and rubble. A train off the rails keeps the plain red plate.
function faultMark(q){
 if(q.mark){q.g.remove(q.mark);q.mark=null}
 let f=q.d.fault
 if(!f){q.fixing=null;return}
 q.mark=new T.Group;q.mark.position.set(f[0],0,f[1])
 const part=(parent,shape,mat,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>{let m=new T.Mesh(shapes[shape],mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz,'YXZ');parent.add(m);return m}
 let base=new T.Group,icon=new T.Group;q.mark.add(base,icon)
 if(broken(q)){
  // Turned to lie along the track at the break.
  let pts=q.hazPts||[],at=0,best=1e9
  pts.forEach((p,j)=>{let e=Math.hypot(p.x-f[0],p.z-f[1]);if(e<best){best=e;at=j}})
  let a=pts[Math.max(0,at-1)],b=pts[Math.min(pts.length-1,at+1)]
  if(a&&b&&a!==b)base.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x)
  let w=q.width||1,g=.7175*w
  base.scale.set(1.45,1.3,1)
  part(base,0,breakMats[0],0,.1,0,1.5,.15,2.1*w)
  for(let k of [-1,1])for(let e of [-1,1]){
   // Each rail is snapped and its two ends are bent up and aside.
   part(base,0,breakMats[1],e*.5,.3,k*g+e*k*.08,.62,.05,.05,e*k*.25,e*.75)
   part(base,0,breakMats[0],e*.76,.12,k*g,.08,.12,.12)
  }
  ;[[-.3,.2,.3,.5,.3],[.25,.22,-.25,-.7,-.2],[.05,.19,.55,1.3,.1]].forEach(([x,y,z,ry,rz])=>part(base,0,breakMats[2],x,y,z,.11,.07,1.1*w,ry,rz))
  ;[[-.5,-.7,.2],[.45,.6,.17],[.1,-.2,.22],[-.15,.85,.15],[.6,-.5,.14],[-.62,.3,.16]].forEach(([x,z,r],i)=>part(base,3,breakMats[3],x,.17+r/3,z*w,r,r,r,i))
 }else part(base,0,faultMat,0,.16,0,1,.1,1)
 part(icon,0,faultMat,0,1.6,0,.1,2.9,.1);q.mark.userData.beacon=part(icon,3,faultMat,0,3.3,0,.7,.7,.7);q.mark.userData.icon=icon
 if(q.fixing){
  // A spanner works at the break while it is being mended, with a bar beneath it that fills as the job goes on.
  let tool=new T.Group,arm=new T.Group;tool.add(arm);tool.position.y=.75
  part(arm,0,breakMats[4],0,.62,0,.13,1,.06);for(let e of [-1,1])part(arm,0,breakMats[4],e*.14,.02,0,.1,.3,.07,0,e*-.35)
  part(arm,1,breakMats[4],0,1.16,0,.3,.07,.3,0,0,pi/2)
  part(tool,0,breakMats[0],0,-.3,0,1.3,.14,.05);q.mark.userData.bar=part(tool,0,breakMats[5],0,-.3,.01,1.24,.09,.05)
  q.mark.add(tool);Object.assign(q.mark.userData,{tool,arm});icon.visible=false
 }
 q.g.add(q.mark)
}
// Moves the beacons and the spanners, and finishes any repair whose time is up.
function stepRepairs(dt,now){
 for(let q of tables){
  let m=q.mark,f=q.fixing
  if(m){
   m.userData.beacon.scale.setScalar(.7+.18*Math.sin(now/140));m.userData.icon.scale.y=mode==='Hall'?2.3:1
   if(m.userData.tool&&f){
    let {tool,arm,bar}=m.userData,k=mode==='Hall'?1.7:1,done=clamp(1-f.left/f.total,0,1)
    // The spanner faces the camera and rocks about its jaws, as if tightening a bolt, with a quick jerk at the end of each turn.
    tool.quaternion.copy(cam.quaternion);tool.scale.setScalar(k);tool.position.y=.75*k
    let u=now/260%1;arm.rotation.z=.55-1.1*(u<.7?u/.7:1-(u-.7)/.3)
    bar.scale.x=Math.max(.001,1.24*done);bar.position.x=-.62*(1-done)
   }
  }
  if(f&&(f.left-=dt)<=0)finishRepair(q)
 }
}
function breakTrack(q,h){
 q.d.fault=[h.x,h.z,h.kind];q.held=false;faultMark(q);save();updateHud()
 notice('Track broken on table '+tag(q.num)+' · '+(h.kind==='tight'?'The corner is too tight':'A model is on the line')+' · Click the red marker to repair it for '+money(repairCost(q)))
}
function repair(q){
 if(!q.d.fault)return
 let cost=repairCost(q),kind=q.d.fault[2]
 // A corner no train can take is put right in Build, not with money.
 if(kind==='sharp')return fixBend(tables.indexOf(q))
 if(kind==='derail'){
  delete q.d.fault;q.held=false;q.target=Math.min(q.target,Math.max(.3,limitAhead(q)*.8));faultMark(q);save();updateHud()
  if(q===t&&mode==='Drive'&&$('power'))$('power').value=q.target
  return notice('The train is back on the rails · Keep under the limit on that corner')
 }
 if(q.fixing)return notice('Repair under way on table '+tag(q.num)+' · About '+Math.ceil(q.fixing.left)+' seconds to go')
 if(q.d.fault[3]!=='paid'&&ledger.cash<cost)return notice('Repairing this track costs '+money(cost)+' · Club funds are '+money(ledger.cash))
 // The job takes a few seconds, never more than ten. It is paid for as it starts, and the money shows leaving above the spanner.
 // The fault is marked as paid, so a repair cut short by closing the game is not charged twice.
 let time=2+Math.random()*8,f=q.d.fault,paid=f[3]==='paid';q.fixing={left:time,total:time}
 if(!paid){ledger.cash-=cost;cashSeen-=cost;f[3]='paid';cashPop(-cost,new V(f[0],mode==='Hall'?3.3:2,f[1]).add(q.g.position));save();updateHud()}
 faultMark(q)
 notice('Repairing the track on table '+tag(q.num)+(paid?' · Already paid for':' for '+money(cost))+' · About '+Math.ceil(time)+' seconds')
}
// Money coming in or going out pops up for a moment and drifts away: green with a plus for income, red with a minus for spending.
// With a place in the hall it appears there, as over a repair. Otherwise it appears under the club funds.
const pops=[]
let cashSeen=0,cashOf=null,popNext=0
function cashPop(sum,at){
 if(!sum)return
 let text=(sum>0?'+':'−')+money(Math.abs(sum)),x=null,y=null
 if(at&&globalThis.innerWidth){let v=at.clone().project(cam);if(v.z<1&&Math.abs(v.x)<1.2&&Math.abs(v.y)<1.5){x=clamp((v.x+1)*innerWidth/2,70,innerWidth-70);y=clamp((1-v.y)*innerHeight/2,150,innerHeight-130)}}
 if(x==null){let r=$('cash').getBoundingClientRect?.();x=r?r.left+r.width/2:90;y=r?r.bottom+52:110}
 pops.push({sum,text,x,y});if(pops.length>20)pops.shift()
 let el=document.createElement('div');el.className='pop '+(sum>0?'gain':'loss');el.textContent=text
 if(el.style){el.style.left=x+'px';el.style.top=y+'px'}
 document.body?.append?.(el);globalThis.setTimeout?.(()=>el.remove?.(),1900)
}
// Called every frame. Any change in club funds not already shown is shown, at most about once a second, so ticket income
// arriving minute by minute is added up into one figure. A different club loaded from a backup starts afresh.
function cashWatch(now){
 if(cashOf!==ledger){cashOf=ledger;cashSeen=ledger.cash;return}
 let diff=Math.round(ledger.cash-cashSeen)
 if(diff&&now>=popNext){cashPop(diff);cashSeen=ledger.cash;popNext=now+1100}
}
function finishRepair(q){
 let cost=repairCost(q),kind=q.d.fault?.[2]
 q.fixing=null
 if(!broken(q))return
 delete q.d.fault;q.held=false;faultMark(q);save();updateHud()
 notice('Track repaired for '+money(cost)+' · '+(kind==='tight'?'Ease the corner in Build or it may break again':'Move the model off the line in Build or it may break again'))
}
// Once a game minute, a running train may break the track at one of the table's weak spots.
function wear(){
 for(let q of tables){
  if(q.d.fault||q.speed<.05)continue
  let h=hazards(q)
  if(h.length&&chance()<Math.min(.008,h.length*.0015))breakTrack(q,h[Math.floor(chance()*h.length)%h.length])
 }
}
// True once the train has reached the break on its route. A break on track the train is not using does not stop it.
function blocked(q){
 let f=q.d.fault
 if(!f)return q.held=false
 if(q.held)return true
 hazards(q)
 let pts=q.hazPts,K=pts.length-1,best=1,at=-1
 for(let j=0;j<K;j++){let e=Math.hypot(pts[j].x-f[0],pts[j].z-f[1]);if(e<best){best=e;at=j}}
 if(at<0)return false
 let gap=mod((at/K*q.railLen-q.distance)*q.dir,q.railLen)
 return q.held=gap<2.4+q.speed*q.speed/2.8
}
function ratingAdvice(d){
 let todo=merits(d).map(m=>m[4]).filter(Boolean)
 return 'Visitor appeal ★ '+rating(d).toFixed(1)+' of 5. '+(todo.length&&rating(d)<5?'To raise it, '+todo.join(', ')+'.':'This table is at its best.')
}
// The scorecard in the workshop: a verdict, then one bar for each thing the table is judged on, then how the track runs.
function scoreCard(q){
 let d=q.d,v=rating(d),test=trackTest(q)
 return '<div class=verdict><b>'+verdict(v)+'</b><span>★ '+v.toFixed(1)+' of 5</span></div>'
  +merits(d).map(m=>'<div class=merit title="'+(m[4]?'To raise it, '+m[4]:'Full marks')+'"><span>'+m[0]+'</span><i><u style="width:'+Math.round(m[1]/m[2]*100)+'%"></u></i><em>'+m[3]+'</em></div>').join('')
  +'<div class="run '+test.result+'">'+(d.fault?'Track broken · One star lost until it is put right<br>':'')+test.say+'</div>'
}
const mod=(a,n)=>(a%n+n)%n
// A branch leaves the main loop at point a and rejoins it at point b, in place of the points between them.
const covered=(br,n)=>Array.from({length:mod(br.b-br.a,n)+1},(_,k)=>(br.a+k)%n)
function validBranches(d){
 let list=d.branches,n=d.points.length,seen=new Set
 if(list==null)return true
 return Array.isArray(list)&&list.length<=3&&list.every(br=>br&&[br.a,br.b].every(i=>Number.isInteger(i)&&i>=0&&i<n)&&br.a!==br.b&&mod(br.b-br.a,n)<=n-2
  &&Array.isArray(br.pts)&&br.pts.length>=1&&br.pts.length<=20&&br.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<24))
  &&(br.on==null||typeof br.on==='boolean')&&covered(br,n).every(i=>!seen.has(i)&&seen.add(i)))
}
// The closed circuit a train follows when the given branches are switched in.
function routePoints(d,use){
 let n=d.points.length,out=[],start=use.length?use[0].b:0,i=start
 do{
  out.push(d.points[i])
  let br=use.find(x=>x.a===i)
  if(br){out.push(...br.pts);i=br.b}else i=(i+1)%n
 }while(i!==start&&out.length<400)
 return out
}
function curve(pts){let c=new T.CatmullRomCurve3(pts.map(([x,z])=>new V(x,0,z)),true);c.arcLengthDivisions=1600;return c}
const pointsKey=d=>(d.branches||[]).map(br=>+!!br.on).join('')
function setRoute(t){
 let list=t.d.branches||[]
 if(t.set==null||t.set.length!==list.length)t.set=pointsKey(t.d)
 let use=list.filter((br,i)=>t.set[i]==='1')
 t.rail=use.length?curve(routePoints(t.d,use)):t.path;t.railLen=t.rail.getLength();t.want=null
}
// Points change only once the whole train is on track shared by the old and new routes.
function setPoints(q){
 let key=pointsKey(q.d)
 if(key===q.set)return
 if(q.want?.key!==key){let c=curve(routePoints(q.d,q.d.branches.filter(br=>br.on))),len=c.getLength(),k=Math.ceil(len/.05);q.want={key,c,len,k,pts:c.getSpacedPoints(k)}}
 let w=q.want,back=q.cars.reduce((sum,car)=>sum+car.userData.l*2+.21,0)+.6
 const near=d=>{
  let p=onTrack(q,d),best=1e9,at=0
  for(let i=0;i<w.k;i++){let e=(w.pts[i].x-p.x)**2+(w.pts[i].z-p.z)**2;if(e<best){best=e;at=i}}
  return best<.0016?at:-1
 }
 for(let d=q.distance+.6;d>q.distance-back;d-=.4)if(near(d)<0)return
 q.distance=near(q.distance)/w.k*w.len;q.set=key;q.rail=w.c;q.railLen=w.len;q.want=null
}
const appeal=()=>data.reduce((sum,d)=>sum+rating(d),0)
// The tea room sells from what has been made. Each click on the urn, the coffee machine or the snack shelf makes one batch.
const menu={tea:{batch:10,cost:2,price:1,one:'a tea',made:'Brewed an urn of tea'},coffee:{batch:10,cost:4,price:2,one:'a coffee',made:'Made a jug of coffee'},snacks:{batch:12,cost:6,price:1,one:'a snack',made:'Stocked the snack shelf'}},hatchPrice=150,cupboard=30
// The club dog. Its bowls hold up to four portions each, and the sack holds scoops of food still to be served.
// fed and wet run from 1, just had a meal or a drink, down to 0, starving or parched.
const dogDeal={price:60,name:'Buffer',bowl:4,bag:8,cost:4,most:16}
// The dog answers to the name the club gives it. Until then it is the name it came with.
const dogName=()=>ledger.dog.name||dogDeal.name,cleanName=v=>String(v??'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16)
const blankDog=()=>({owned:false,name:'',follow:false,food:0,water:0,sack:0,fed:1,wet:1})
function parseDog(v){
 let d=blankDog()
 if(v&&typeof v==='object'){
  d.owned=!!v.owned;d.follow=v.follow===true;if(typeof v.name==='string')d.name=cleanName(v.name)
  for(let [k,most] of [['food',dogDeal.bowl],['water',dogDeal.bowl],['sack',dogDeal.most]])if(Number.isFinite(v[k])&&v[k]>0)d[k]=Math.min(most,Math.floor(v[k]))
  for(let k of ['fed','wet'])if(Number.isFinite(v[k]))d[k]=clamp(v[k],0,1)
 }
 return d
}
// What the dog wants, or '' when it is content. A content dog wanders round the halls.
const dogNeed=(d=ledger.dog)=>!d.owned?'':d.fed<.25&&d.wet<.25?'hungry and thirsty':d.fed<.25?'hungry':d.wet<.25?'thirsty':''
// Once a game minute the dog gets a little hungrier and thirstier, and takes a portion from a bowl when it wants one.
function dogMinute(){
 let d=ledger.dog
 if(!d.owned)return
 let was=dogNeed()
 d.fed=Math.max(0,d.fed-1/480);d.wet=Math.max(0,d.wet-1/300)
 if(d.fed<.5&&d.food){d.food--;d.fed=Math.min(1,d.fed+.5)}
 if(d.wet<.5&&d.water){d.water--;d.wet=Math.min(1,d.wet+.5)}
 let now=dogNeed()
 if(now&&now!==was)notice(dogName()+' is '+now+' · Fill the bowls by the dog bed in the workshop')
}
const blankCafe=()=>({hatch:false,tea:0,coffee:0,snacks:0})
function parseCafe(v){
 let c=blankCafe()
 if(v&&typeof v==='object'){c.hatch=!!v.hatch;for(let k in menu)if(Number.isFinite(v[k])&&v[k]>0)c[k]=Math.min(cupboard,Math.floor(v[k]))}
 return c
}
// How each hall's walls are finished. kind is steel (the bare warehouse), wood (a timber shed, the default) or board (plasterboard).
// boarded records that plasterboard has been fitted, and look is what is on it.
const wallKinds={steel:['Warehouse','Bare steel cladding'],wood:['Wooden shed','Timber boards'],board:['Plasterboard','Smooth walls you can decorate']}
const paints={magnolia:['Magnolia','#efe3c8'],sage:['Sage green','#a9bd9c'],sky:['Sky blue','#a8cfe0'],terracotta:['Terracotta','#c9805c'],slate:['Slate grey','#7d8a92'],sunshine:['Sunshine yellow','#f0d36a']}
const papers={stripes:['Regency stripes','#f1e6cc','#b9463c'],diamonds:['Diamonds','#e9e2d0','#2f6b6b'],dots:['Polka dots','#f6e3d8','#c0553f'],trellis:['Trellis','#eef0e2','#55784a'],signal:['Signal red and cream','#f3ead2','#a32a22']}
const blankWall=()=>({kind:'wood',boarded:false,look:'bare'}),validLook=k=>k==='bare'||k in paints||k in papers
function parseWalls(v){
 let out={}
 for(let r of [1,2,3,4,5]){
  let w=v?.[r],o=blankWall()
  if(w&&typeof w==='object'){o.boarded=w.boarded===true||w.kind==='board';if(w.kind in wallKinds)o.kind=w.kind;if(o.boarded&&validLook(w.look))o.look=w.look}
  out[r]=o
 }
 return out
}
// The administration office is shut for the club's first two days and opens on day three.
const officeOpens=2880,officeOpen=()=>ledger.minute>=officeOpens
// The club can borrow from the bank at the office computer. Interest is added to what is owed at the start of every day.
const loanDeal={sums:[250,500,1000],most:2000,rate:.02}
function parseLoan(v){
 let owed=Number.isFinite(v?.owed)&&v.owed>0?Math.min(1e6,Math.round(v.owed)):0
 return {owed,day:Number.isInteger(v?.day)&&v.day>=0?v.day:0}
}
function borrow(sum){
 let l=ledger.loan
 if(!loanDeal.sums.includes(sum))return false
 if(l.owed+sum>loanDeal.most){notice('The bank will lend the club no more than '+money(loanDeal.most)+' in all');return false}
 if(!l.owed)l.day=Math.floor(ledger.minute/1440)
 l.owed+=sum;ledger.cash+=sum;notice('Borrowed '+money(sum)+' · '+money(l.owed)+' owed');save();updateHud();return true
}
function repay(sum){
 let l=ledger.loan,pay=Math.min(sum,l.owed,Math.floor(ledger.cash))
 if(pay<=0){notice(l.owed?'No funds to repay with':'Nothing is owed');return false}
 l.owed-=pay;ledger.cash-=pay;notice('Repaid '+money(pay)+' · '+(l.owed?money(l.owed)+' still owed':'The loan is cleared'));save();updateHud();return true
}
// Called every game minute. Each new day adds a day's interest, rounded up to a whole pound.
function loanInterest(){
 let l=ledger.loan,today=Math.floor(ledger.minute/1440)
 if(!l.owed){l.day=today;return}
 let added=0
 for(;l.day<today;l.day++){let i=Math.ceil(l.owed*loanDeal.rate);l.owed+=i;added+=i}
 if(added)notice('Loan interest '+money(added)+' added · '+money(l.owed)+' owed')
}
// Lifetime figures for the records in the office: where the money came from, the competitions entered, the most visitors
// at one event and how many times each event has been held.
const blankLife=()=>({tickets:0,donations:0,cafe:0,prizes:0,contests:0,best:0,held:shows.map(()=>0)})
function parseLife(v,earned=0){
 let l=blankLife()
 // A club saved before these were counted has only its total, nearly all of it from tickets.
 if(!v||typeof v!=='object'){l.tickets=earned;return l}
 for(let k of ['tickets','donations','cafe','prizes','contests','best'])if(Number.isFinite(v[k])&&v[k]>0)l[k]=Math.min(1e12,Math.floor(v[k]))
 l.held=l.held.map((_,i)=>Number.isInteger(v.held?.[i])&&v.held[i]>0?Math.min(1e6,v.held[i]):0)
 return l
}
function blankLedger(){return {life:blankLife(),loan:parseLoan(),walls:parseWalls(),dog:blankDog(),cafe:blankCafe(),cash:125,minute:540,shows:0,visitors:0,earned:0,event:null,ran:{},judged:{},trophies:0,contest:null,verdict:'',donations:0,receipt:'Hold your first open day to earn ticket income.',paused:false}}
let ledger=blankLedger(),room=1,hover=null,noticeTime=0,displayMinute=-1,choice=0,eventPick=0
const share=v=>Number.isFinite(v)&&v>0?Math.min(.5,v):0
function parseLedger(v){
 if(v==null)return blankLedger()
 for(let k of ['cash','minute','shows','visitors','earned'])if(!Number.isFinite(v[k])||v[k]<0||v[k]>1e12)throw Error('Invalid finances')
 let e=v.event,event=null
 if(e!=null){
  if(!shows[e.type]||!Number.isInteger(e.type)||!Number.isFinite(e.at)||e.at<0||e.at>v.minute+1441)throw Error('Invalid booking')
  event={type:e.type,at:e.at,...(e.scheduled===true&&!e.open?{scheduled:true}:{})}
  if(e.open){
   if(!['end','paid','adults','kids','families'].every(k=>Number.isFinite(e[k])&&e[k]>=0&&e[k]<1e7))throw Error('Invalid booking')
   Object.assign(event,{open:true,end:e.end,paid:e.paid,adults:e.adults,kids:e.kids,families:e.families,note:String(e.note||'').slice(0,80),word:share(e.word),down:Number.isFinite(e.down)&&e.down>0?Math.min(1e6,e.down):0})
  }
 }
 const times=(o,n)=>{let out={};for(let k=0;k<n;k++)if(Number.isFinite(o?.[k])&&o[k]>=0)out[k]=Math.min(o[k],v.minute);return out}
 let c=v.contest,contest=null
 if(c&&contests[c.kind]&&Number.isInteger(c.bay)&&Number.isFinite(c.end)&&c.end<=v.minute+judgingTime+1)contest={kind:c.kind,bay:c.bay,end:c.end,down:Number.isFinite(c.down)&&c.down>0?Math.min(1e4,c.down):0}
 return {...blankLedger(),...v,event,contest,ran:times(v.ran,shows.length),judged:times(v.judged,contests.length),trophies:Number.isInteger(v.trophies)&&v.trophies>0?Math.min(999,v.trophies):0,verdict:String(v.verdict||'').slice(0,500),life:parseLife(v.life,v.earned),loan:parseLoan(v.loan),walls:parseWalls(v.walls),dog:parseDog(v.dog),cafe:parseCafe(v.cafe),word:share(v.word),donations:Number.isFinite(v.donations)&&v.donations>0?Math.min(9999,Math.floor(v.donations)):0,paused:!!v.paused,receipt:String(v.receipt||'').slice(0,240)}
}
const dayOf=m=>'Day '+(1+Math.floor(m/1440)),timeOf=m=>[Math.floor(m/60)%24,Math.floor(m)%60].map(n=>String(n).padStart(2,'0')).join(':')
function notice(s){$('notice').textContent=s;$('notice').hidden=false;noticeTime=5}
// The club's lifetime records, as [name, figure, whether it is part of the line above].
function records(){
 let l=ledger.life,n=v=>v.toLocaleString('en-GB')
 return [
  ['Days running',n(1+Math.floor(ledger.minute/1440))],
  ['Visitors in total',n(ledger.visitors)],
  ['Most visitors at one event',n(l.best)],
  ['Events held',n(ledger.shows)],
  ...shows.map((name,i)=>[name,n(l.held[i]),true]).filter(r=>r[1]!=='0'),
  ['Money made in total',money(ledger.earned)],
  ['Ticket sales',money(l.tickets),true],['Donations',money(l.donations),true],['Tea room',money(l.cafe),true],['Competition prizes',money(l.prizes),true],
  ['Competitions entered',n(l.contests)],
  ['Trophies won',n(ledger.trophies)],
  ['Tables',tables.length+' of '+limit],
  ['Halls open',(1+opened.length)+' of 5']
 ]
}
function milestones(){
 return [['First open day',ledger.shows,1],['A growing club',tables.length,2],['100 visitors',ledger.visitors,100],['Full first hall',data.filter(d=>d.bay<=4).length,4],['Second hall',+has(2),1],['Show organiser',ledger.shows,10],['First trophy',ledger.trophies,1],['The BMRC Show',+(ledger.ran[4]!=null),1],['Grand exhibition',tables.length,8],['All five halls',1+opened.length,5]]
}
let pauseShown=null
function updateHud(){
 let ev=ledger.event
 $('cash').textContent=money(ledger.cash)
 $('day').textContent=dayOf(ledger.minute).toUpperCase()
 $('clock').textContent=paused?'Paused':timeOf(ledger.minute)
 // The button shows what a click will do: two bars while the clock runs, a triangle while it is paused.
 if(pauseShown!==paused){
  pauseShown=paused;$('pause').title=paused?'Play':'Pause';$('pause').setAttribute?.('aria-label',paused?'Play':'Pause')
  $('pause').innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true" style="display:block">'+(paused?'<path d="M7 4.5v15l12.5-7.5z"/>':'<rect x="6" y="4.5" width="4.2" height="15" rx="1"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1"/>')+'</svg>'
 }
 $('venue').textContent=mode==='Hall'?(room?roomName(room):'CAR PARK'):'TABLE '+tag(t.num)
 $('stars')?.replaceChildren(ratingAdvice(t.d)+riskAdvice(t))
 if(mode==='Build'&&$('score'))$('score').innerHTML=scoreCard(t)
 $('info').textContent=ev?.open?tally(ev,arrivedShare(ev)).visitors+' visitors · '+Math.max(0,Math.ceil((ev.end-ledger.minute)/3))+'s':mode==='Hall'?tables.length+(tables.length>1?' tables':' table')+(data.some(d=>d.fault)?' · '+data.filter(d=>d.fault).length+' with broken track':''):t.d.fault?(t.d.fault[2]==='sharp'?'Derailed · Ease the corner in Build':t.d.fault[2]==='derail'?'Derailed · Click the red marker':'Track broken · Click the red marker'):(t.d.gauge||'OO')+' gauge · ★ '+rating(t.d).toFixed(1)
 $('events').textContent=ev?.scheduled?'Booked · '+Math.max(0,Math.ceil((ev.at-ledger.minute)/3))+'s':ev?'Show open':'Events'
 // An alert shows while its problem lasts. Clicking it puts it away until the problem is fixed or changes. raise(id, key) takes
 // the problem as a string, empty for none, and shows the alert unless that same problem has been put away.
 const raise=(id,key)=>{if(!key)delete hushed[id];alerts[id]=key;$(id).hidden=!key||hushed[id]===key}
 // While a show is open the tea room says what it has run out of.
 let dry=Object.keys(menu).filter(k=>!ledger.cafe[k])
 raise('cafe',ledger.cafe.hatch&&ev?.open&&dry.length?dry.join():'')
 $('cafe').textContent='Tea room · Out of '+dry.join(', ')
 raise('dog',dogNeed())
 $('dog').textContent='🐕 '+dogName()+' is '+dogNeed()
 // The alert stays up in every mode for as long as any table has broken track.
 let bad=tables.filter(q=>q.d.fault)
 raise('alert',bad.map(q=>q.num+q.d.fault[2]).join())
 tableList()
 if(bad.length)$('alert').textContent='⚠ '+(bad.every(q=>['sharp','derail'].includes(q.d.fault[2]))?'Derailed':'Track broken')+' · Table '+bad.map(q=>tag(q.num)).join(', ')+(ev?.open?' · Visitors are watching':'')
}
const hushed={},alerts={}
// Puts an alert away. It comes back when its problem is fixed and happens again, or changes.
function dismiss(id){hushed[id]=alerts[id];$(id).hidden=true}
for(let b of document.querySelectorAll?.('#flags .x')||[])b.onclick=()=>dismiss(b.dataset.for)
// The alert walks the player to the first broken table, or says how to fix the one already open.
$('alert').onclick=()=>{
 let q=tables.find(q=>q.d.fault&&q!==t)||tables.find(q=>q.d.fault)
 if(!q)return
 dismiss('alert')
 if(q.d.fault[2]==='sharp')return fixBend(tables.indexOf(q))
 if(q!==t||mode==='Hall')goTable(tables.indexOf(q))
 let kind=q.d.fault[2]
 notice('Table '+tag(q.num)+' · '+(kind==='sharp'?'The train came off at a corner too sharp for it · Ease the corner in Build':kind==='derail'?'The train came off the rails · Click the red marker to put it back':'Click the red marker on the track to repair it for '+money(repairCost(q))))
}
// Expected tickets for an event. Better and more numerous tables, a mix of gauges,
// the club's reputation and the luck of the day all scale the crowd.
function turnout(type,luck=1){
 // Word of broken track at the last event keeps some visitors away from this one.
 let [a,k,f]=eventKinds[type].mix,n=appeal()/2.75,draw=luck*(1-(ledger.word||0))
 let bonus=Math.min(10,ledger.shows)+(new Set(data.map(d=>d.gauge)).size-1)*eventKinds[type].gauges+2*Math.min(5,ledger.trophies)
 return tally({adults:Math.floor((5+4*n+bonus)*a*draw),kids:Math.floor((2+n)*k*draw),families:Math.floor((1+n)*f*draw)})
}
const ticket={adults:8,kids:5,families:20}
// Tickets and takings once the given share of an event's visitors has arrived.
function tally(ev,share=1){
 let adults=Math.floor(ev.adults*share),kids=Math.floor(ev.kids*share),families=Math.floor(ev.families*share)
 return {adults,kids,families,visitors:adults+kids+families*4,gross:ticket.adults*adults+ticket.kids*kids+ticket.families*families}
}
// Visitors arrive over the first three quarters of the opening hours.
function arrivedShare(ev){let u=clamp((ledger.minute-ev.at)/((ev.end-ev.at)*.75),0,1);return u*u*(3-2*u)}
function openShow(ev){
 let kind=eventKinds[ev.type],[note,luck]=kind.luck[Math.min(kind.luck.length-1,Math.floor(chance()*kind.luck.length))]
 let {adults,kids,families}=turnout(ev.type,luck*(.92+chance()*.16))
 // The bad word is spent on this event, which also takes fewer donations.
 Object.assign(ev,{open:true,end:ev.at+kind.hours*60,paid:0,adults,kids,families,note,word:ledger.word||0,down:0});ledger.word=0
 notice(shows[ev.type]+' is open · '+note+(ev.word?' · Word of broken track kept '+Math.round(ev.word*100)+'% away':'')+(paused?' · Press Play to run the clock':''));save()
}
function closeShow(ev){
 let {visitors,gross,adults,kids,families}=tally(ev)
 // down counts one for each broken table in each minute of the show. The longer visitors saw broken track, the worse the word.
 let seen=clamp((ev.down||0)/((ev.end-ev.at)*data.length),0,1)
 ledger.word=seen>0?Math.round(Math.min(.5,.1+.8*seen)*100)/100:0
 ledger.event=null;ledger.shows++;ledger.visitors+=visitors;ledger.ran[ev.type]=ledger.minute;ledger.life.held[ev.type]++;ledger.life.best=Math.max(ledger.life.best,visitors)
 ledger.receipt=shows[ev.type]+' · '+ev.note+' · '+visitors+' visitors · '+money(gross)+' in ticket sales. '+adults+' adult, '+kids+' child and '+families+' family tickets.'+(ledger.word?' Visitors saw broken track. Word will spread: about '+Math.round(ledger.word*100)+'% fewer visitors and donations at your next event.':'')
 let award=ledger.shows===1?'First open day':ledger.shows===10?'Show organiser':ledger.visitors>=100&&ledger.visitors-visitors<100?'100 visitors':''
 notice((award?'Achievement · '+award+' · ':'')+ledger.receipt);save()
}
let officeWas=null
function tick(dt){

 if(paused)return
 ledger.minute+=dt*3
 if(Math.floor(ledger.minute)===displayMinute)return
 displayMinute=Math.floor(ledger.minute)
 let ev=ledger.event
 // A booking saved by an older version opens straight away.
 if(ev&&!ev.open&&(!ev.scheduled||ledger.minute>=ev.at)){
  ev.at=ledger.minute;delete ev.scheduled;openShow(ev)
 }
 if(ev?.open){
  let due=tally(ev,arrivedShare(ev)).gross-ev.paid
  ev.paid+=due;ledger.cash+=due;ledger.earned+=due;ledger.life.tickets+=due
  ev.down=(ev.down||0)+data.filter(d=>d.fault).length
  if(ledger.minute>=ev.end)closeShow(ev)
 }
 let c=ledger.contest
 if(c){
  let d=data.find(d=>d.bay===c.bay)
  if(!d){ledger.contest=null;ledger.cash+=contests[c.kind].fee;notice('The table entered has gone · The entry fee is returned')}
  else{if(d.fault)c.down++;if(ledger.minute>=c.end)judge(c)}
 }
 wear();dogMinute();loanInterest()
 // The office door opens by itself on the morning of day three.
 if(officeWas===null)officeWas=officeOpen()
 if(officeOpen()!==officeWas){officeWas=officeOpen();if(mode==='Hall'){rebuildHall();if(officeWas)notice('The administration office is now open')}}
 if(displayMinute%15===0)save()
 updateHud()
}
function office(){
 let ev=ledger.event
 const range=k=>[turnout(k,eventKinds[k].luck[0][1]*.92),turnout(k,eventKinds[k].luck.at(-1)[1]*1.08)]
 const locked=k=>tables.length<minimum[k]||ledger.cash<fees[k]||resting(k)>0
 let k=eventPick,fee=fees[k],kind=eventKinds[k],[low,high]=range(k)
 $('report').textContent=ev?.open?shows[ev.type]+' is open until '+timeOf(ev.end)+' · '+ev.note+' · '+tally(ev,arrivedShare(ev)).visitors+' visitors and '+money(ev.paid)+' so far.':ev?shows[ev.type]+' · '+dayOf(ev.at)+' at '+timeOf(ev.at)+' · '+Math.ceil((ev.at-ledger.minute)/3)+' seconds of play until opening.':ledger.receipt
 $('booking').hidden=$('book').hidden=!!ev
 $('cancelEvent').hidden=!ev?.scheduled
 $('startDelay').onchange=()=>{$('book').textContent=+$('startDelay').value?'Schedule event':'Start event'}
 $('startDelay').onchange()
 // The loan is arranged in person, at the computer in the administration office.
 let l=ledger.loan,atDesk=mode==='Hall'&&room===7
 $('loanBox').hidden=!atDesk
 if(atDesk){
  $('loanNote').textContent=(l.owed?money(l.owed)+' owed. ':'Nothing owed. ')+'The bank lends up to '+money(loanDeal.most)+' in all and adds '+Math.round(loanDeal.rate*100)+'% interest to what is owed at the start of every day'+(l.owed?', which is '+money(Math.ceil(l.owed*loanDeal.rate))+' tomorrow.':'.')
  $('loanBtns').innerHTML=loanDeal.sums.map(v=>'<button data-borrow='+v+(l.owed+v>loanDeal.most?' disabled':'')+'>Borrow '+money(v)+'</button>').join('')+(l.owed?'<button data-repay=100'+(ledger.cash<1?' disabled':'')+'>Repay '+money(Math.min(100,l.owed))+'</button><button data-repay='+l.owed+(ledger.cash<1?' disabled':'')+'>Repay all</button>':'')
  for(let b of $('loanBtns').children)b.onclick=()=>{b.dataset.borrow?borrow(+b.dataset.borrow):repay(+b.dataset.repay);office()}
 }
 $('kinds').innerHTML=shows.map((name,i)=>{
  let [a,b]=range(i)
  return '<button data-kind='+i+' class="'+(i===k?'on':'')+(locked(i)?' shut':'')+'"><b>'+name+'</b><small>'+(fees[i]?money(fees[i])+' fee':'Free')+' · '+eventKinds[i].hours+' hours</small><small>'+a.visitors+' to '+b.visitors+' visitors</small><small>'+(tables.length<minimum[i]?'Needs '+minimum[i]+' tables':resting(i)?'Again in '+hoursLeft(resting(i)):ledger.cash<fees[i]?'Needs '+money(fees[i]):'Ready')+'</small></button>'
 }).join('')
 for(let b of $('kinds').children)b.onclick=()=>{eventPick=+b.dataset.kind;office()}
 $('pitch').textContent=kind.blurb+' Your '+tables.length+(tables.length>1?' tables average ★ ':' table rates ★ ')+(appeal()/tables.length).toFixed(1)+' of 5. Better tables bring more visitors.'+(ledger.word?' Visitors saw broken track at your last event, so about '+Math.round(ledger.word*100)+'% fewer will come to the next one and donations will be down.':'')
 const nextBay=bayPlan.findIndex((b,n)=>b&&has(b[0])&&!data.some(d=>d.bay===n))
 const nextHall=[2,3,4,5].find(id=>!has(id)&&has(hallPlan[id].from))
 const needed=nextBay>0?prices[nextBay-1]:hallPlan[nextHall]?.price
 $('nextGoal').textContent=(needed?(nextBay>0?'Table '+tag(nextBay):'Next hall')+' · '+(ledger.cash<needed?money(needed-ledger.cash)+' to go':'Ready for '+money(needed))+' · ':'')+(ledger.cash<35&&!resting(0)?'Run a free open day to earn ticket income.':resting(0)?'Free open day in '+Math.ceil(resting(0)/3)+' seconds of play.':'Free open day available.')
 $('forecast').textContent='Can be held again '+rest[k]+' hours after it closes. '+money(low.gross-fee)+' to '+money(high.gross-fee)+' profit, depending on the day. '+(paused?'Time is paused.':'One second advances three game minutes.')
 $('book').disabled=locked(k)
 contestMenu()
 $('records').innerHTML=records().map(([name,value,sub])=>'<div'+(sub?' class=sub':'')+'>'+name+'<span>'+value+'</span></div>').join('')
 $('goals').innerHTML=milestones().map(([s,n,m])=>'<div class="'+(n>=m?'done':'')+'">'+s+'<span>'+(n>=m?'✓ Complete':n+' / '+m)+'</span></div>').join('')
}
// What the judges make of one table, each part from 0 to 1. down is the minutes of judging its track lay broken.
function marks(q,down=0){
 let out={},test=trackTest(q)
 for(let [name,got,most] of merits(q.d))out[name]=clamp(got/most,0,1)
 out.Running=test.result==='pass'?1:test.result==='caution'?.5:0
 out.Reliability=q.d.fault?0:clamp(1-down/30,0,1)
 return out
}
const contestScore=(k,q,down)=>{let m=marks(q,down);return Math.round(Object.entries(contests[k].parts).reduce((sum,[name,w])=>sum+w*m[name],0))}
const contestRest=k=>Math.max(0,(ledger.judged[k]??-1e9)+contests[k].rest*60-ledger.minute)
let contestPick=0,entryPick=null
// Why a table cannot be entered, or '' when it can.
function barred(k,q){
 let c=contests[k]
 return ledger.contest?'The judges are already at a table':contestRest(k)?'Held again in '+hoursLeft(contestRest(k)):!q?'Pick a table':rating(q.d)<c.need?'Needs a table of ★ '+c.need+' or better':q.d.fault?'Repair its track first':ledger.cash<c.fee?'Needs '+money(c.fee):''
}
function enterContest(k,q){
 if(barred(k,q))return false
 ledger.cash-=contests[k].fee;ledger.contest={kind:k,bay:q.d.bay,end:ledger.minute+judgingTime,down:0}
 sendJudges();notice(contests[k].name+' · The judges are on their way to Table '+tag(q.num)+(paused?' · Press Play to run the clock':''));save();updateHud();return true
}
// The judges walk in at the entrance and go round the table that was entered until the judging ends.
function sendJudges(){
 let c=ledger.contest,hall=hallFor(c.bay)
 for(let i=0;i<2;i++){
  let p=Object.assign(newVisitor(false,1),{judge:true,top:new T.Color(i?0x6b2230:0x1c2740),legs:new T.Color(0x23262b),s:1,stay:1e9,x:i*1.2-.6})
  if(hall>1)p.path=journey(1,hall,p.x*.6)
  crowd.push(p)
 }
}
// The marks are set against three other clubs. First, second and third take a prize, and a first is a trophy.
function judge(c){
 let k=c.kind,kind=contests[k],q=tables.find(q=>q.d.bay===c.bay),m=marks(q,c.down)
 let score=clamp(contestScore(k,q,c.down)+Math.round((chance()-.5)*6),0,100),rivals=kind.rivals.map(v=>v+Math.round((chance()-.5)*12))
 let place=1+rivals.filter(v=>v>=score).length,prize=kind.prizes[place-1]||0
 let weak=Object.entries(kind.parts).map(([name,w])=>[name,w*(1-m[name])]).sort((a,b)=>b[1]-a[1])[0]
 ledger.contest=null;ledger.judged[k]=ledger.minute;ledger.cash+=prize;ledger.earned+=prize;ledger.life.prizes+=prize;ledger.life.contests++
 if(place===1)ledger.trophies++
 ledger.verdict=kind.name+' · Table '+tag(q.num)+' scored '+score+' of 100 and came '+['first','second','third','fourth'][place-1]+' of four'+(prize?', winning '+money(prize):', out of the prizes')+'. '+(place===1?'A trophy for the club: every trophy brings more visitors to your events. ':'The winner scored '+Math.max(...rivals)+'. ')+(weak[1]>=1?'Most marks lost on '+weak[0].toLowerCase()+'.':'The judges found nothing to fault.')
 notice((place===1?'🏆 ':'')+ledger.verdict);save();updateHud()
}
function contestMenu(){
 let k=contestPick,kind=contests[k],now=ledger.contest
 if(!tables.some(q=>q.d.bay===entryPick))entryPick=t?.d.bay??tables[0]?.d.bay
 let q=tables.find(q=>q.d.bay===entryPick),why=barred(k,q)
 $('contests').innerHTML=contests.map((c,i)=>'<button data-kind='+i+' class="'+(i===k?'on':'')+(contestRest(i)||ledger.cash<c.fee?' shut':'')+'"><b>'+c.name+'</b><small>'+money(c.fee)+' entry</small><small>Prizes '+c.prizes.map(money).join(', ')+'</small><small>'+(contestRest(i)?'Again in '+hoursLeft(contestRest(i)):'Open for entries')+'</small></button>').join('')
 for(let b of $('contests').children)b.onclick=()=>{contestPick=+b.dataset.kind;office()}
 $('entry').innerHTML=tables.map(q=>'<option value='+q.d.bay+(q.d.bay===entryPick?' selected':'')+'>'+safe('Table '+tag(q.num)+' · '+q.d.name)+' · ★ '+rating(q.d).toFixed(1)+'</option>').join('')
 $('entry').onchange=()=>{entryPick=+$('entry').value;office()}
 $('contestNote').textContent=now?contests[now.kind].name+' · The judges are at Table '+tag(tables.find(q=>q.d.bay===now.bay)?.num||0)+' until '+timeOf(now.end)+'. Keep its track in good order.':ledger.verdict||'Enter one table and two judges come to mark it against three other clubs. Prizes for first, second and third, and a trophy for first.'
 $('contestPitch').textContent=kind.blurb+' Held again '+kind.rest+' hours after the result.'+(q?' The judges would give this table about '+contestScore(k,q,0)+' of 100. The other clubs usually score about '+kind.rivals.join(', ')+'.':'')
 $('enter').disabled=!!why;$('enter').textContent=why||'Enter Table '+tag(q.num)+' · '+money(kind.fee)
 $('enter').onclick=()=>{if(enterContest(k,q)){$('eventsBox').close()}}
}
$('events').onclick=()=>{keys={};office();$('eventsBox').showModal()}
$('eventClose').onclick=()=>$('eventsBox').close()
$('cancelEvent').onclick=()=>{
 const ev=ledger.event
 if(!ev?.scheduled)return
 ledger.cash+=fees[ev.type];ledger.event=null;ledger.receipt='Booking cancelled · Fee refunded'
 save();office();updateHud()
}
$('book').onclick=()=>{
 let type=eventPick
 if(ledger.event||tables.length<minimum[type]||ledger.cash<fees[type]||resting(type))return
 const delay=Number($('startDelay').value)||0
 ledger.cash-=fees[type];ledger.event={type,at:ledger.minute+delay}
 $('eventsBox').close();$('startDelay').value='0'
 if(delay){
  ledger.event.scheduled=true;save()
  notice(shows[type]+' booked · '+dayOf(ledger.event.at)+' at '+timeOf(ledger.event.at))
 }else openShow(ledger.event)
 updateHud()
}
const limit=12,clubKey='bmrc.exhibition.v1',prices=[0,100,250,450,500,600,900,1000,1200,1400,2500,2500],tag=n=>String(n).padStart(2,'0')
const money=v=>(v<0?'−':'')+'£'+Math.abs(v).toLocaleString('en-GB')
// Hall 1 leads to Hall 2 through its rear wall, and Hall 2 leads on to Halls 3, 4 and 5 through its rear, left and right walls.
const hallPlan={2:{from:1,wall:'rear',price:800,name:'second',pitch:'Two standard tables, two large 32 by 18 tables and doors to three more halls.'},3:{from:2,wall:'rear',price:1500,name:'third',pitch:'Two long 24 by 44 tables, one either side of the aisle.'},4:{from:2,wall:'left',price:2500,name:'fourth',pitch:'A hall given over to one full-size 48 by 28 table.'},5:{from:2,wall:'right',price:2500,name:'fifth',pitch:'A hall given over to one full-size 48 by 28 table.'},
 // Two small rooms open off the first hall. They cost nothing, hold no tables and are always open.
 6:{from:1,wall:'left',name:'WORKSHOP'},7:{from:1,wall:'right',name:'ADMINISTRATION OFFICE'},
 // The tea room opens off the workshop.
 8:{from:6,wall:'right',name:'TEA ROOM'}}
const roomName=r=>hallPlan[r]?.price?'HALL '+r:hallPlan[r]?.name||'HALL '+r
// Bay number to hall, centre and half size.
const bayPlan=[,[1,-15,-11,12,7],[1,15,-11,12,7],[1,-15,11,12,7],[1,15,11,12,7],[2,-20,15,12,7],[2,20,15,12,7],[2,-23,-16,16,9],[2,23,-16,16,9],[3,-24,0,12,22],[3,24,0,12,22],[4,0,0,24,14],[5,0,0,24,14]]
let preventOverwrite=false;let archived=[],opened=[],currentBay=1,saveError=false
const has=r=>r===7?officeOpen():r===1||r>5||opened.includes(r)
function newBoard(style,name){
 const board=structuredClone(defaults[style<0?0:style])
 if(style<0){board.blank=true;board.name='New layout'}
 if(name?.trim())board.name=name.trim().slice(0,28)
 return board
}
function validBoard(d){
 return d&&(d.gauge==null||typeof d.gauge==='string'&&exists(gauges,d.gauge))&&(d.preset==null||Number.isInteger(d.preset)&&!!defaults[d.preset])&&typeof d.name==='string'&&d.name.length<=100&&Number.isInteger(d.count)&&d.count>=0&&d.count<=6&&typeof d.paint==='string'&&/^#[a-f0-9]{6}$/i.test(d.paint)&&['Steam','Electric','Diesel','Freight'].includes(d.stock)&&(d.trailer==null||['Coach','Wagon'].includes(d.trailer))&&Number.isInteger(d.style)&&d.style>=0&&d.style<=3&&Array.isArray(d.points)&&d.points.length>=4&&d.points.length<=100&&d.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<24))&&new Set(d.points.map(p=>p.join())).size>=4&&Array.isArray(d.items)&&d.items.length<=5000&&d.items.every(o=>Array.isArray(o)&&typeof o[0]==='string'&&o.length>=({block:6,road:5,rail:5}[o[0]]||3)&&o.slice(1).every(n=>Number.isFinite(n)&&Math.abs(n)<1000))&&validBranches(d)&&(d.lift==null||Number.isFinite(d.lift)&&Math.abs(d.lift)<24)&&(d.fault==null||Array.isArray(d.fault)&&(d.fault.length===3||d.fault.length===4&&d.fault[3]==='paid')&&d.fault.slice(0,2).every(n=>Number.isFinite(n)&&Math.abs(n)<24)&&['tight','blocked','sharp','derail'].includes(d.fault[2]))
}
function parseClub(state){
 if(!state||![1,2,3,4].includes(state.schema)||!Array.isArray(state.tables)||!state.tables.length||state.tables.length>limit||!state.tables.every(validBoard))throw Error('Invalid exhibition')
 // Before schema 3 the second hall held four large tables, numbered 5 to 8. They keep their size in the large bays of today's halls.
 // Schema 4 gave the second hall a fourth table, number 8, so the tables of Halls 3 to 5 moved up by one.
 let bays=new Set(),moved=state.schema<3?{5:7,6:9,7:10,8:11}:state.schema===3?{8:9,9:10,10:11,11:12}:{},halls=new Set(state.schema>=3&&Array.isArray(state.halls)?state.halls.filter(h=>hallPlan[h]?.price):[])
 let tables=state.tables.map((d,i)=>{
  let bay=state.schema===1?i+1:moved[d.bay]||d.bay
  if(!Number.isInteger(bay)||bay<1||bay>limit||bays.has(bay)||state.schema===2&&d.bay>8||state.schema===3&&d.bay>11)throw Error('Invalid table number')
  bays.add(bay);return {...d,bay}
 })
 if(!bays.has(1))throw Error('Missing first table')
 if(state.schema<3&&state.extended===true)halls.add(2)
 for(let b of bays)halls.add(bayPlan[b][0])
 for(let h of [...halls])if(h>2)halls.add(2)
 halls.delete(1)
 let current=moved[state.currentBay]||state.currentBay
 return {schema:4,ledger:parseLedger(state.ledger),tables,halls:[...halls].sort(),currentBay:bays.has(current)?current:1,archived:Array.isArray(state.archived)?state.archived.filter(validBoard).slice(0,4):[]}
}
let baseline=null,stale=false,hasWriter=true,claiming=false,revision=0
const rescueKey=clubKey+'.recovery'
function readClub(){
 try{
  const src=baseline=localStorage.getItem(clubKey)
  if(src){let raw=JSON.parse(src),state=parseClub(raw);revision=Number.isSafeInteger(raw.revision)?raw.revision:0;opened=state.halls;archived=state.archived;currentBay=state.currentBay;ledger=state.ledger;return state.tables}
  let old=JSON.parse(localStorage.getItem('bmrcYard3')||'null')
  if(Array.isArray(old)&&old.length&&old.every(validBoard)){archived=old.slice(0,4);return [{...old[0],bay:1}]}
 }catch{saveError=true;preventOverwrite=true}
 return [{...newBoard(0),bay:1}]
}
let data=readClub()
function clubState(){return {schema:4,revision,ledger,currentBay,halls:opened,tables:data,archived}}
function saveStatus(){
 const trouble=saveError||stale||!hasWriter&&!claiming
 $('settings').className=trouble?'warn':''
 $('settings').title=trouble?'Open Settings to keep a backup':'Settings'
 $('saveWarning').hidden=!trouble
 $('saveWarning').textContent=stale?'Newer club saved elsewhere · Export or reload':!hasWriter?'Another tab is saving · Open Settings':'Cannot save · Download a backup'
}
function changedElsewhere(){
 stale=true;saveStatus()
}
function save(){
 if(stale||!hasWriter||preventOverwrite){saveStatus();return}
 try{
  const raw=JSON.stringify({...clubState(),revision:revision+1})
  if(localStorage.getItem(clubKey)!==baseline)return changedElsewhere()
  localStorage.setItem(clubKey,raw);baseline=raw;revision++;saveError=false
 }catch{saveError=true}
 saveStatus()
}
window.addEventListener?.('storage',e=>{
 if((e.key===clubKey||e.key===null)&&localStorage.getItem(clubKey)!==baseline)changedElsewhere()
})
let releaseWriter=null,queued=null
function holdWriter(){
 hasWriter=true;claiming=false
 try{if(localStorage.getItem(clubKey)!==baseline)changedElsewhere()}catch{saveError=true}
 saveStatus()
 return new Promise(done=>{releaseWriter=done})
}
// Only one tab may write the club. A tab that misses the lock waits in line, so it takes over when the other one closes.
function claimWriter(){
 if(!globalThis.navigator?.locks?.request||releaseWriter||queued||claiming)return
 hasWriter=false;claiming=true
 navigator.locks.request(clubKey,{ifAvailable:true},lock=>{
  if(lock)return holdWriter()
  claiming=false;saveStatus()
  if(!globalThis.AbortController)return
  const wait=queued=new AbortController
  navigator.locks.request(clubKey,{signal:wait.signal},()=>{if(queued===wait)queued=null;return holdWriter()}).catch(()=>{if(queued===wait)queued=null})
 }).catch(()=>{hasWriter=true;claiming=false;saveStatus()})
}
window.onpagehide=()=>{save();queued?.abort();queued=null;releaseWriter?.();releaseWriter=null}
window.addEventListener?.('pageshow',e=>{if(e.persisted)claimWriter()})
$('saveWarning').onclick=()=>$('settings').onclick()
$('reloadClub').onclick=()=>location.reload()
$('recoverClub').onclick=()=>{try{reviewSave(JSON.parse(localStorage.getItem(rescueKey)))}catch{$('saveReport').textContent='No valid recovery copy is available.'}}

let staging=null
function modal(){return $('shelfBox').open||$('wallsBox').open||$('addBoard').open||$('eventsBox').open||$('settingsBox').open||$('arcadeBox').open||$('dogBox').open||$('bedBox').open}
// The house button puts the player just inside the front door of Hall 1, from any room or any table.
$('home').onclick=()=>{if(mode!=='Hall')setMode('Hall');enter(1);notice('You are at the front door')}
$('settings').onclick=()=>{
 keys={};staging=null;$('restoreInput').value='';$('restoreConfirm').hidden=true
 $('reloadClub').hidden=!stale&&hasWriter
 try{$('recoverClub').hidden=!localStorage.getItem(rescueKey)||stale||!hasWriter}catch{$('recoverClub').hidden=true}
 $('restoreInput').disabled=stale||!hasWriter
 $('saveReport').textContent=stale||!hasWriter?'Saving stopped to protect your other tab. Download this version before reloading. Close the other tab first.':saveError?'Local storage unavailable. Download a backup before leaving.':'Progress saves in this browser only. Download a backup before switching devices or clearing site data.'
 $('settingsBox').showModal()
}
$('settingsClose').onclick=()=>$('settingsBox').close()
// A click on the dimmed page around the Settings or Events window closes it.
for(let id of ['settingsBox','eventsBox'])$(id).onclick=e=>{
 let box=$(id),r=box.getBoundingClientRect()
 if(e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))box.close()
}
$('clubDownload').onclick=()=>{
 let a=document.createElement('a');a.download='BMRC-Club-'+new Date().toISOString().slice(0,10)+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(clubState())],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
}
function reviewSave(state){
 staging=parseClub(state)
 $('saveReport').textContent='Restore '+staging.tables.length+' table(s), starting with '+staging.tables[0].name+'? This will replace the current club on this device.'
 $('restoreConfirm').hidden=false
}
$('restoreInput').onchange=async e=>{
 staging=null;$('restoreConfirm').hidden=true
 try{let f=e.target.files[0];if(f.size>9e6)throw Error();reviewSave(JSON.parse(await f.text()))}catch{$('saveReport').textContent='Choose a valid BMRC club backup.'}
}
$('restoreConfirm').onclick=()=>{
 if(!staging||stale||!hasWriter)return
 try{
  if(localStorage.getItem(clubKey)!==baseline)return changedElsewhere()
  localStorage.setItem(rescueKey,JSON.stringify(clubState()))
 }catch{$('saveReport').textContent='Could not store a recovery copy. Download a backup and free some space before restoring.';return}
 brewing.tea=brewing.coffee=0;brew=null;gulp=sway=0;showCup()
 spawnWait=0;arrivals=[];sold=null;dogAt.room=-1;dogAt.goal=null;warming=null
 for(let car of cars)if(car.mode!=='road'){car.mode='spare';car.g.visible=false}
 for(let bay of bays)bay.car=null
 for(let id of Object.keys(hushed))delete hushed[id]
 for(let q of tables){scene.remove(q.g);clear(q.g)}
 preventOverwrite=false;crowd.length=0;spawnKey=null;ledger=staging.ledger;paused=ledger.paused;displayMinute=-1;data=staging.tables;opened=staging.halls;archived=staging.archived;currentBay=staging.currentBay
 tables.splice(0,tables.length,...data.map(createTable));tables.forEach(build)
 mode='Drive';select(data.findIndex(d=>d.bay===currentBay));setMode('Hall');enter(1);$('settingsBox').close();staging=null
}

function advance(q,dt){
 q.speed+=Math.max(-dt*1.4,Math.min(dt*.69,(blocked(q)?0:q.target)-q.speed))
 const travel=q.dir*q.speed*dt
 q.distance=mod(q.distance+travel,q.railLen)
 q.travel+=travel
 // A moving train leaves the rails on a corner too sharp for it, or one it takes above the corner's limit.
 if(q.speed>.05&&!q.d.fault){
  let r=radiusAt(q,q.distance)
  if(r<sharpRadius)derail(q,'sharp');else if(q.speed>curveLimit(r))derail(q,'derail')
 }
}
// Club enamel sign. The roundel and wordmark share a single high resolution face.
function clubSign(x,y,z){
 const face=document.createElement('canvas');face.width=2048;face.height=416
 const c=face.getContext('2d'),gold='#eac171',paper='#fff6da',navy='#113638'
 c.fillStyle=navy;c.fillRect(0,0,2048,416)
 c.strokeStyle=gold;c.lineWidth=9;c.strokeRect(14,14,2020,388);c.lineWidth=2;c.strokeRect(30,30,1988,356)
 function circle(x,y,r,color,fill=true){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=c.strokeStyle=color;if(fill)c.fill();else c.stroke()}
 for(let x of [56,1992])for(let y of [57,359])circle(x,y,8,gold)
 c.lineWidth=7;circle(240,208,148,gold,false);circle(240,208,133,gold)
 c.fillStyle=navy;c.fillRect(177,136,126,106);c.fillRect(162,125,156,18);c.fillRect(155,243,170,20)
 c.fillStyle=gold;c.fillRect(191,158,98,57);c.fillStyle=navy;c.fillRect(234,159,12,61)
 circle(240,223,44,navy);circle(240,223,31,gold,false);circle(240,222,8,gold)
 for(let a of [-1,1]){circle(240+a*61,243,14,navy);c.beginPath();c.moveTo(240+a*37,258);c.lineTo(240+a*78,308);c.strokeStyle=navy;c.lineWidth=13;c.stroke()}
 c.textAlign='center';c.fillStyle=paper;c.font='900 186px Arial';c.fillText('B A S I L D O N',1086,223,1196)
 c.font='bold 72px Arial';c.fillStyle=gold;c.fillText('MODEL  RAILWAY  CLUB',1086,325,1155)
 c.fillRect(1744,83,4,251);c.font='bold 52px Arial';c.fillText('EST.',1874,177)
 c.fillStyle=paper;c.font='bold 74px Arial';c.fillText('1979',1874,265)
 const map=new T.CanvasTexture(face);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let m=new T.Mesh(new T.PlaneGeometry(13.3,2.7),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);root.add(m)
 let back=m.clone();back.position.z=z-.264;back.rotation.y=pi;root.add(back)
 box(x,y,z-.132,13.5,2.865,.24,0x152526)
 for(let a of [-1,1]){box(x+4.85*a,(11+y)/2,z-.12,.084,11-y,.084,charcoal);box(x+4.85*a,y+1.545,z-.12,.34,.23,.16,0xb38236)}
}
function hallArt(){
 clubSign(0,6.71,.132)
 for(let s of [-1,1]){
  for(let e of [-1,1]){box(e*20.55,-1.91,s*27.28,33.9,2.26,.21,0x183c40);box(e*20.55,-.69,s*27.18,33.9,.135,.13,0xeec465);box(e*4.71,2.6,s*27.1,2.22,.21,.214,0x2d4042)
   // The rail runs through the corner bays as well, so every bay of the wall looks the same.
   box(e*33.71,2.6,s*27.1,7.78,.21,.214,0x2d4042)}
  for(let i=-2;i<=2;i++)if(i)box(i*12,2.6,s*27.1,11.64,.21,.214,0x2d4042)
 }
}
function boardRim(d,num){
 const walnut=0x5b3e2c,slats=Math.floor((HX-.14)/.228)
 for(let s of sides){
  for(let j=-HX;j<HX;j++)box(j+.5,-.262,s*(HZ+.002),1.002,.501,.046,walnut)
  for(let j=-HX;j<HX;j++)box(j+.5,-.059,s*(HZ+.031),1.003,.063,.036,0xbc8653)
  box(0,-.497,s*(HZ+.023),2*HX,.043,.039,0x2a2521)
  box(0,-1.735,s*(HZ-.15),2*HX-.08,2.369,.066,0x123234)
  for(let j=-slats;j<=slats;j++)box(j*.228,-1.735,s*(HZ-.09),.113,2.369,.082,0x17393b)
  box(s*(HX-.13),-1.735,0,.061,2.369,2*HZ-.32,0x17393b)
  for(let i=1-HX;i<HX;i++)box(i,-.273,s*(HZ+.038),.049,.05,.05,brass,0,1,pi/2)
 }
 sign(tag(num)+'    '+d.name,0,-.287,HZ+.056,3.271,.39,'#102e31','#fbd88e')
 sign('Basildon Model Railway Club',0,-1.662,HZ-.001,7.19,1.056,'#112c30','#fceacf')
}
function bloom(x,z){
 box(x,.058,z,.404,.098,.159,0x915331)
 for(let j=-3;j<=3;j++){
  box(x+j*.056,.127,z,.096,.109,.161,0x3f722e,0,3)
  box(x+j*.056,.181+rnd()*.03,z,.051,.05,.052,j%2?0xdd432f:0xffdd72,0,3)
 }
}
function lamp(x,z){
 box(x,.421,z,.038,.833,.038,0x253934,0,1)
 box(x,.099,z,.079,.198,.079,iron,0,1)
 box(x,.892,z,.134,.151,.134,0xffe8a3,0,1)
 box(x,1.009,z,.217,.114,.217,0x1d3b3c,0,2)
 box(x,.815,z,.155,.035,.155,0x1d3b3c,0,1)
}
function fence(x,z,length,angle=0){
 for(let j=0;j<=Math.ceil(length/.48);j++){
  let offset=(j/Math.ceil(length/.48)-.5)*length
  box(x+Math.cos(angle)*offset,.167,z-Math.sin(angle)*offset,.042,.332,.046,0x936740,angle)
 }
 for(let h of [.103,.252])box(x,h,z,length,.033,.027,0xb18d5f,angle)
}
function scenicFinish(wet){
 let panels=Math.floor((2*HX-3)/5.2)
 for(let x of [-1.69,-.44,2.48,3.59])bloom(x,3.882)
 for(let x of [-2.957,4.94])lamp(x,4.01)
 for(let s of sides){
  for(let i=0;i<panels;i++)fence((i-(panels-1)/2)*5.2,s*(HZ-.262),5.2)
  for(let x of [-1.39,3.39])box(x,0.889,3.746,.055,1.141,.062,0x383d3a)
 
 }
 for(let x of [-.708,2.663]){
  box(x,.877,3.787,.296,.454,.031,ivory)
  box(x,.877,3.809,.264,.411,.016,0x256485)
  box(x,.97,3.823,.195,.025,.016,ivory)
  box(x,.847,3.824,.205,.126,.017,0xe3a647)
 }
 for(let x of [-2.996,5])for(let j=0;j<5;j++)box(x,.045+j*.053,3.5,.84-j*.149,.074,1.14,0xbab0a0)
 // Grass tufts, flocks of foliage and gravel along the verge
 for(let j=0;j<Math.round(22.5*HX);j++){
  let x=rnd()*(2*HX-3)-(HX-1.5),z=(HZ-1.46+rnd()*1.35)*(j%2?1:-1)
  if(wet&&Math.abs(x+5.29)<1.29)continue;for(let i=-1;i<=1;i++)box(x+i*.026,.022,z,.019,.036+.067*rnd(),.021,[0x929f41,0x6c853b,0xb6b953][i+1],rnd()*pi,2,i*.34)
  if(j%7===0)box(x,.061,z,.031,.028,.032,j%3?0xffdf70:0xfff5eb,0,3)
  if(j%5===0)box(x,.02,z+.034,.129,.062,.09,0x938777,rnd(),3)
 }
 for(let i=0;i<57;i++){
  let x=rnd()*18-9
  if(Math.abs(x)<3.6||wet&&Math.abs(x+5.29)<1.56)continue
  let z=HZ-.79+rnd()*.431
  box(x,.084,z,.41+rnd()*.35,.19+rnd()*.198,.36,i%2?0x517823:0x667e35,rnd(),3)
 }
}
function girder(a,b,r,c){
 if(turn){
  const rotate=p=>{let [x,z]=spun(p.x,p.z);return new V(x,p.y*turn.k,z)}
  a=rotate(a);b=rotate(b);r*=turn.k
 }
 let d=b.clone().sub(a),pos=a.clone().lerp(b,.5)
 dummy.position.copy(pos);dummy.quaternion.setFromUnitVectors(unitY,d.clone().normalize());dummy.scale.set(r,d.length(),r);dummy.updateMatrix();batch[0].push([dummy.matrix.clone(),new T.Color(c)])
}
function tower(x,z,s){
 const metal=0x725342,trim=0x473e37
 let levels=[[0,1.21],[1.24,.653],[2.15,.388],[3.3,.218],[5.05,.094]]
 function P(i,a,b){let [y,r]=levels[i];return new V(x+s*a*r,y*s,z+s*b*r)}
 for(let a of sides)for(let b of sides){
  box(x+s*a*1.21,.071*s,z+s*b*1.21,.386*s,.159*s,.386*s,0x967a60)
  for(let j=0;j<4;j++){
   let p=P(j,a,b),q=P(j+1,a,b),r=P(j,-a,b),v=P(j+1,-a,b)
   let t0=P(j,a,-b),t1=P(j+1,a,-b)
   girder(p,q,(.132-j*.026)*s,metal)
   for(let k=0;k<3;k++){
    let u=p.clone().lerp(q,k/3),w=p.clone().lerp(q,(k+1)/3)
    if(j===0){
     let inner=w.clone().lerp(r.clone().lerp(v,(k+1)/3),.17)
     girder(u,inner,.041*s,metal);girder(u,w.clone().lerp(t0.clone().lerp(t1,(k+1)/3),.17),.041*s,metal)
    }else{
     girder(u,r.clone().lerp(v,(k+1)/3),.026*s,metal)
     girder(u,t0.clone().lerp(t1,(k+1)/3),.026*s,metal)
     girder(w,r.clone().lerp(v,(k+1)/3),.022*s,trim)
     girder(w,t0.clone().lerp(t1,(k+1)/3),.022*s,trim)
    }
   }
  }
 }
 for(let a of sides)for(let j=0;j<14;j++){
  let c=i=>new V(.862*Math.cos(i*pi/14),.2+.907*Math.sin(i*pi/14),a*(1.12-.36*Math.sin(i*pi/14)))
  for(let k=0;k<2;k++){
   let p=c(j),q=c(j+1)
   if(k){[p.x,p.z]=[p.z,p.x];[q.x,q.z]=[q.z,q.x]}
   girder(p.multiplyScalar(s).add(new V(x,0,z)),q.multiplyScalar(s).add(new V(x,0,z)),.062*s,metal)
  }
 }
 for(let j of [1,2,4]){let [h,w]=levels[j];box(x,h*s,z,(w*2+.24)*s,.151*s,(w*2+.24)*s,trim);box(x,(h+.08)*s,z,(w*2+.184)*s,.063*s,(w*2+.184)*s,0xc49d67)}
 box(x,5.34*s,z,.037*s,.58*s,.037*s,metal,0,1)
}
function clock(x,y,z,r,a=0){
 const dx=Math.sin(a),dz=Math.cos(a)
 box(x,y,z,2.28*r,.073*r,2.28*r,0x463c30,a,1,pi/2)
 box(x+.042*r*dx,y,z+.042*r*dz,2*r,.072*r,2*r,0xfff4ce,a,1,pi/2)
 for(let j=0;j<12;j++){
  let u=Math.sin(j*pi/6)*.841*r
  box(x+Math.cos(a)*u+.088*r*dx,y+.841*r*Math.cos(j*pi/6),z-Math.sin(a)*u+.088*r*dz,.068*r,.149*r,.029*r,coal,a,0,0,-j*pi/6)
 }
 for(let b of [-1.02,.68])box(x+.133*r*dx-.308*r*Math.sin(b)*Math.cos(a),y+.308*r*Math.cos(b),z+.133*r*dz+.308*r*Math.sin(b)*Math.sin(a),.085*r,.722*r,.045*r,coal,a,0,0,b)
}
function westminster(x,z,s){
 let stone=0xba945d,roof=0x2f5456
 box(x,1.84*s,z,s,3.68*s,s,stone)
 for(let a of sides)for(let b of sides)box(x+a*.492*s,2.21*s,z+b*.492*s,.143*s,4.42*s,.143*s,0xd6b687)
 for(let j=0;j<4;j++){
  let a=j*pi/2;clock(x+Math.sin(a)*s*.515,3.112*s,z+Math.cos(a)*s*.515,.361*s,a)
  for(let i=-2;i<=2;i++)box(x+s*(Math.sin(a)*.507+i*.177*Math.cos(a)),1.33*s,z+s*(Math.cos(a)*.507-i*.177*Math.sin(a)),.069*s,2.29*s,.03*s,0x624d34,a)
 }
 for(let y of [.123,1.287,2.572,3.666,4.211])box(x,y*s,z,1.274*s,.125*s,1.274*s,0xd5b27b)
 box(x,3.926*s,z,.94*s,.481*s,.94*s,roof)
 for(let j=0;j<15;j++)box(x,(4.33+j*.089)*s,z,(1.14-.073*j)*s,.106*s,(1.14-.073*j)*s,roof)
 box(x,5.663*s,z,.061*s,.43*s,.061*s,brass)
}
function brooke(x,z,s){
 for(let a of sides)for(let b of sides)box(x+a*1.916*s,1.1*s,z+b*.612*s,.26*s,2.2*s,.44*s,charcoal)
 box(x,3*s,z,4.8*s,3.9*s,1.85*s,0xbdb498)
 for(let a of sides){
  for(let i=0;i<6;i++)for(let j=-5;j<=5;j++){
   box(x+j*.43*s,(1.45+i*.605)*s,z+a*.946*s,.354*s,.457*s,.043*s,(i+j)%4?0x395363:0x819493)
   box(x+j*.43*s,(1.31+i*.605)*s,z+a*.97*s,.359*s,.126*s,.03*s,0x8b8c7f)
  }
  for(let i=-6;i<=6;i++)box(x+i*.393*s,2.996*s,z+a*1.016*s,.039*s,3.928*s,.14*s,0xddd3b9)
 }
 box(x,5*s,z,4.902*s,.133*s,2.074*s,0xa29780)
 sign('BROOKE HOUSE',x,4.69*s,z+1.104*s,2.8*s,.41*s,'#ede3ca','#222')
}
function addProp(kind,x,z,size){
 let s=size||.63
 if(kind==='Eiffel Tower')tower(x,z,s)
 if(kind==='Elizabeth Tower')westminster(x,z,s)
 if(kind==='Brooke House')brooke(x,z,s)
 if(kind==='Fence')fence(x,z,1.92)
 if(kind==='Lamp')lamp(x,z)
 if(kind==='Planter')bloom(x,z)
 if(kind==='Hedge')for(let j=-3;j<=3;j++)box(x+j*.19,.183,z,.361,.456,.345,j%2?0x47713d:0x547d41,j,3)
}
// Everything the workshop can place, by section of the tool panel.
const kit=[['Buildings',['House','Station','Platform','Signal box','Shop','Church','Engine shed','Goods shed','Water tower']],
 ['Foliage',['Tree','Pine','Bush','Hedge','Planter','Flower bed','Rock','Pond']],
 ['Lineside',['Signal','Lamp','Fence','Telegraph pole','Level crossing']],
 ['Bridges and tunnels',['Footbridge','Road bridge','Viaduct','Tunnel mouth']],
 ['Landmarks',landmarks],...miniatures.sections.filter(([k])=>k!=='World sights')]
const models=kit.flatMap(k=>k[1]),isModel=k=>models.includes(k)
const stone=0x9a8f7c,slate=0x55606a
function prop(kind,x,z,h,name,rot=0,k=1){
 turn=rot||k!==1?{x,z,a:rot,c:Math.cos(rot),s:Math.sin(rot),k}:null
 addProp(kind,x,z,h)
 miniatures.all.get(kind)?.draw(x,z,h)
 if(kind==='Tree')tree(x,z)
 if(kind==='House')house(x,z)
 if(kind==='Station'){box(x,.55,z,2,1.1,1.1,0xbe8158);box(x,1.15,z,2.25,.12,1.38,charcoal);if(name)sign(name,x,.89,z+.57,1.8,.32)}
 if(kind==='Platform'){box(x,.11,z,4,.22,.7,0xb9b3a4);box(x,.225,z-.3,4,.02,.08,ivory);box(x,.33,z+.15,.6,.07,.2,oak);for(let e of [-.25,.25])box(x+e,.27,z+.15,.05,.1,.18,charcoal)}
 if(kind==='Signal box'){
  box(x,.3,z,1.1,.6,.7,0xa5583c);box(x,.85,z,1.2,.5,.8,0xf1e8ca);for(let e of [-1,1])box(x,.87,z+e*.405,1,.3,.02,glass)
  box(x,1.17,z,1.36,.14,.96,0x3b4a4f);for(let i=0;i<4;i++)box(x+.72,.08+i*.14,z+.2-i*.14,.3,.06,.16,oak)
 }
 if(kind==='Shop'){
  box(x,.45,z,1.3,.9,.9,0xe1bd86);box(x,.95,z,1.4,.1,1,0x6b4a2c);box(x,.62,z+.6,1.3,.05,.4,0xc33921,0,0,.35)
  box(x-.25,.35,z+.455,.6,.4,.03,glass);box(x+.4,.3,z+.455,.26,.58,.03,charcoal)
 }
 if(kind==='Church'){
  box(x,.5,z,1.9,1,.9,0xcfc4a8);for(let e of [-1,1])box(x,1.13,z+e*.24,2,.08,.64,slate,0,0,e*.6)
  box(x-1.2,.9,z,.7,1.8,.7,0xc4b89b);box(x-1.2,2.3,z,.7,1,.7,slate,0,2);box(x+.96,.3,z,.04,.55,.3,charcoal)
  for(let i=-1;i<=1;i++)for(let e of [-1,1])box(x+i*.5,.55,z+e*.455,.18,.5,.03,glass)
 }
 if(kind==='Engine shed'){
  box(x,.6,z,2.6,1.2,1.3,0x9a5a40);for(let e of [-1,1]){box(x,1.33,z+e*.34,2.7,.08,.86,0x4d5a60,0,0,e*.5);box(x+e*1.31,.5,z,.03,.95,.8,0x243137)}
  for(let i=-2;i<=2;i++)for(let e of [-1,1])box(x+i*.5,.7,z+e*.655,.22,.4,.03,glass)
 }
 if(kind==='Goods shed'){
  box(x,.45,z,1.8,.9,1,0x8a633b);box(x,.96,z+.2,2,.1,1.6,slate);box(x,.12,z+.75,2,.24,.5,0xb9b3a4)
  box(x-.5,.36,z+.75,.3,.24,.3,oak);box(x-.15,.34,z+.8,.2,.2,.2,0xc9a36c);box(x+.3,.5,z+.505,.5,.6,.03,0x243137)
 }
 if(kind==='Water tower'){
  for(let a of [-1,1])for(let b of [-1,1])box(x+a*.3,.5,z+b*.3,.07,1,.07,iron)
  box(x,1.25,z,.95,.6,.95,0x6b4a2c,0,1);box(x,1.58,z,1,.06,1,charcoal,0,1);box(x+.6,.95,z,.5,.06,.06,iron)
 }
 if(kind==='Pine'){box(x,.25,z,.09,.5,.09,barkShades[1],0,1);for(let i=0;i<5;i++)box(x,.42+i*.25,z,.85-i*.15,.48-i*.03,.85-i*.15,new T.Color(0x35522f).multiplyScalar(.7+i*.09).getHex(),i*1.3,2)}
 if(kind==='Bush')for(let i=0;i<4;i++)box(x+.17*Math.sin(i*1.7),.17+(i%2)*.06,z+.17*Math.cos(i*1.7),.4,.34,.4,leafShades[i],i,4)
 if(kind==='Flower bed'){box(x,.03,z,1,.06,.6,0x6b4a2c);for(let i=0;i<10;i++)box(x-.4+(i%5)*.2,.1,z-.15+Math.floor(i/5)*.3,.1,.1,.1,[0xdd432f,0xffdd72,0xd9d2c0,0x8a4a6b][i%4],0,3)}
 if(kind==='Rock'){box(x,.16,z,.6,.36,.5,0x8c8f8a,.4,3);box(x+.3,.1,z+.15,.34,.22,.3,0x7b7f7a,1,3)}
 if(kind==='Pond'){let was=skin;skin=WATER;box(x,.012,z,2.2,.02,1.5,0x3d6468,0,1);skin=was;for(let i=0;i<4;i++)box(x+.9*Math.cos(i*1.7),.14,z+.6*Math.sin(i*1.7),.05,.28,.05,0x66883b)}
 if(kind==='Signal'){
  box(x,.6,z,.05,1.2,.05,ivory,0,1);box(x,1.1,z+.04,.16,.36,.08,charcoal);box(x,.5,z-.07,.1,1,.02,iron)
  box(x,1.2,z+.09,.07,.07,.02,0xc6271d,0,1,pi/2);box(x,1.02,z+.09,.07,.07,.02,0x3fae5a,0,1,pi/2)
 }
 if(kind==='Telegraph pole'){box(x,.8,z,.05,1.6,.05,0x5a4632,0,1);box(x,1.45,z,.5,.04,.04,0x5a4632);box(x,1.3,z,.4,.04,.04,0x5a4632)}
 // The crossing, the bridges and the tunnel mouth are built for a line running left to right through their middle. Turn them to suit the track.
 if(kind==='Level crossing'){
  box(x,.104,z,1,.016,2.8,0x62676b)
  for(let e of [-1,1]){box(x,.42,z+e*.8,1.2,.06,.04,0xc6271d);box(x,.3,z+e*.8,1.2,.04,.03,ivory);for(let a of [-1,1])box(x+a*.6,.27,z+e*.8,.07,.54,.07,ivory)}
 }
 if(kind==='Footbridge'){
  for(let e of [-1,1]){
   box(x,1.05,z+e*1.4,.5,2.1,.5,0x7a3b2a)
   for(let i=0;i<9;i++)box(x+.36+i*.2,2.02-i*.23,z+e*1.4,.2,.06,.5,0x4d5a60)
   box(x+1.16,1.02,z+e*1.4,2.5,.07,.08,0x7a3b2a,0,0,0,-.855)
  }
  box(x,2.14,z,.6,.08,3.3,0x4d5a60);for(let a of [-1,1])box(x+a*.28,2.33,z,.03,.3,3.3,ivory)
 }
 if(kind==='Road bridge'){
  for(let e of [-1,1]){box(x,1,z+e*1.45,1.3,2,.5,stone);box(x,1.02,z+e*2.72,1.3,.2,2.95,0x62676b,0,0,e*.8);box(x,.5,z+e*2.3,1.2,1,1.2,0x6f8c47)}
  box(x,2.1,z,1.3,.2,3.4,0x62676b);for(let a of [-1,1])box(x+a*.62,2.32,z,.08,.26,3.4,stone)
 }
 if(kind==='Viaduct'){
  for(let i=-2;i<=2;i++)box(x+i*1.1,.6,z,.28,1.2,.6,stone)
  for(let i=-2;i<2;i++)for(let j=0;j<6;j++){let r=(j+.5)*pi/6;box(x+i*1.1+.55+.4*Math.cos(r),.85+.36*Math.sin(r),z,.24,.12,.6,j%2?0xb29673:0xa89a80,0,0,0,r-pi/2)}
  box(x,1.33,z,4.9,.2,.7,stone);for(let e of [-1,1])box(x,1.5,z+e*.33,4.9,.16,.06,0xa89a80)
 }
 if(kind==='Tunnel mouth'){
  for(let e of [-1,1])box(x,.56,z+e*1.1,.4,1.13,.32,0x804735)
  for(let j=0;j<12;j++){let r=(j+.5)*pi/12;box(x,1.1+1.05*Math.sin(r),z+1.05*Math.cos(r),.4,.2,.34,j%2?0xb29673:0xbda683,0,0,pi/2-r)}
  box(x,2.38,z,.42,.25,2.6,0x9e6647);box(x-1.6,.95,z,3,3.1,3.7,0x6f8c47,0,3);box(x-1.4,1.8,z+.3,1.3,1.6,1.5,0x5d7241,1,3)
 }
 turn=null
}
// The ground a model covers, measured once from its own parts.
const footprints=new Map
function footprint(kind,size,rot=0,k=1){
 let key=[kind,size,rot,k].join()
 if(!footprints.has(key)){
  let keep=[root,batch,seed],f=[9,9,-9,-9],c=new V
  begin(new T.Group);prop(kind,0,0,size,undefined,rot,k)
  for(let parts of batch)for(let [m] of parts)for(let i=0;i<8;i++){
   c.set(i&1?.5:-.5,i&4?.5:-.5,i&2?.5:-.5).applyMatrix4(m)
   f=[Math.min(f[0],c.x),Math.min(f[1],c.z),Math.max(f[2],c.x),Math.max(f[3],c.z)]
  }
  ;[root,batch,seed]=keep
  footprints.set(key,f)
 }
 return footprints.get(key)
}
const hallFor=n=>bayPlan[n][0],baysIn=r=>bayPlan.flatMap((b,n)=>b&&b[0]===r?[n]:[])
// Every hall after the first is a fifth larger. Tables are 24 by 14, 32 by 18 or 48 by 28, and the two in Hall 3 are 24 by 44:
// each fills one side of the hall, where two tables would stand, with the aisle down the middle.
const roomScale=r=>r===8?.32:r>5?.45:r>1?1.2:1
const halfSize=n=>bayPlan[n].slice(3),ctlX=()=>2.75
// Half the width and depth of the table being built.
let HX=12,HZ=7
function positionFor(n){return new V(bayPlan[n][1],0,bayPlan[n][2])}
// Walls are named from inside a hall facing away from its entrance: front is behind you, rear is ahead.
const sideWall=w=>w==='left'||w==='right'
const wallDist=(r,w)=>(sideWall(w)?38.2:28.2)*roomScale(r)
// The middle of a doorway, or a point that far inside it.
function doorPoint(r,w,inset=0){let d=wallDist(r,w)-inset;return w==='rear'?{x:0,z:-d}:w==='front'?{x:0,z:d}:w==='left'?{x:-d,z:0}:{x:d,z:0}}
const wallTo=(a,b)=>hallPlan[b]?.from===a?hallPlan[b].wall:'front'
const chain=r=>{let c=[r];while(c[0]>1)c.unshift(hallPlan[c[0]].from);return c}
// The halls passed through on the way from one to another, both ends included.
function route(a,b){let A=chain(a),B=chain(b),i=0;while(A[i+1]&&A[i+1]===B[i+1])i++;return [...A.slice(i+1).reverse(),...B.slice(i)]}
// Open doorways out of a hall, as [wall, hall beyond], and the doors still to be bought.
function exits(r){
 let out=r>1?[['front',hallPlan[r].from]]:[]
 for(let h in hallPlan)if(hallPlan[h].from===r&&has(+h))out.push([hallPlan[h].wall,+h])
 return r>0?out:[]
}
const shut=r=>Object.keys(hallPlan).map(Number).filter(h=>hallPlan[h].from===r&&!has(h))
// Each hall keeps its own coordinates. hallMatrix places a hall in the coordinates of Hall 1, and a hall
// joins its parent through its own front wall, so the side halls are turned a quarter.
const hallMatrix=[,new T.Matrix4],hallAngle=[0,0]
for(let h of [2,3,4,5,6,7,8]){
 let {from,wall}=hallPlan[h],o=doorPoint(from,wall,-wallDist(h,'front'))
 hallMatrix[h]=hallMatrix[from].clone().multiply(new T.Matrix4().makeRotationY(wallTurn[wall]).setPosition(o.x,0,o.z))
 hallAngle[h]=hallAngle[from]+wallTurn[wall]
}
const crossings=new Map
// Takes a point in hall a to the same place in the coordinates of hall b.
function between(a,b){
 let key=a*16+b
 if(!crossings.has(key))crossings.set(key,hallMatrix[b].clone().invert().multiply(hallMatrix[a]))
 return crossings.get(key)
}
// Keep a layout made for a larger table on the board it is placed on.
// A stock layout is drawn for a table of the first hall. On a larger table its track is stretched to fill the table
// and the station follows the platform straight, which lies 4.95 from the middle before stretching.
function growBoard(d,n){
 let [hx,hz]=halfSize(n),sx=hx/12,sz=hz/7
 if(sx===1&&sz===1)return d
 const r=v=>Math.round(v*100)/100
 d.lift=r(4.95*(sz-1))
 // A table much longer than it is wide would pull the stock curves into corners too tight to run. It gets a plain long
 // circuit in their place: the platform straight at the front, a straight down each side and easy curves at both ends.
 if(sz>1.5*sx){
  let F=r(4.95*sz),B=-(hz-1.6),X=hx-1.8,R=5,sideX=2*(X-R),sideZ=F-B-2*R,arc=Math.PI*R/2
  // Nodes are spaced evenly round the circuit, which keeps the curve through them smooth.
  let legs=[sideX,arc,sideZ,arc,sideX,arc,sideZ,arc],total=legs.reduce((a,b)=>a+b),n=Math.round(total/2.6)
  d.points=Array.from({length:n},(_,i)=>{
   let u=i/n*total,k=0;while(u>legs[k]){u-=legs[k];k++}
   let f=u/legs[k],a=f*Math.PI/2,S=Math.sin(a),C=Math.cos(a)
   let p=[[-X+R+u,F],[X-R+R*S,F-R+R*C],[X,F-R-u],[X-R+R*C,B+R-R*S],[X-R-u,B],[-X+R-R*S,B+R-R*C],[-X,B+R+u],[-X+R-R*C,F-R+R*S]][k]
   return [r(p[0]),r(p[1])]
  })
  return d
 }
 d.points=d.points.map(([x,z])=>[r(x*sx),r(z*sz)])
 return d
}
function fitBoard(d,n){
 let [hx,hz]=halfSize(n),inside=(x,z)=>Math.abs(x)<=hx-.2&&Math.abs(z)<=hz-.2
 const pin=([x,z])=>[clamp(x,.6-hx,hx-.6),clamp(z,.6-hz,hz-.6)]
 d.points=d.points.map(pin)
 for(let br of d.branches||[])br.pts=br.pts.map(pin)
 d.items=d.items.filter(o=>inside(o[1],o[2])&&(!['road','rail'].includes(o[0])||inside(o[3],o[4])))
 return d
}
function createTable(d){
 d.gauge=exists(gauges,d.gauge)?d.gauge:'OO'
 const g=new T.Group;scene.add(g);g.position.copy(positionFor(d.bay))
 let [hx,hz]=halfSize(d.bay)
 return {g,d,num:d.bay,hx,hz,cars:[],distance:6.94,speed:1.19,target:1.19,dir:1}
}
const carpark=new T.Group,hallSets=[1,2,3,4,5,6,7,8].map(r=>({r,doors:new T.Group,pads:new T.Group}))
scene.add(carpark,...hallSets.flatMap(h=>[h.doors,h.pads]))
const padsOf=r=>hallSets[r-1]?.pads
// What the real club says about itself, copied from the club website (src/App.tsx and src/layouts-data.ts) so that the
// posters and the staff in the game say the same things. The game tests check every line here is still on the website.
const club={
 about:['Founded in 1979','proud members of the Chiltern Model Railway Association','In 1999 we were fortunate to obtain our own clubhouse','every Wednesday evening','twinning association with the Rail Club de Meaux in France','from the young to the old, beginner to expert'],
 stats:[['Every Wednesday','Weekly club night'],['6+ Gauges','Z to O gauge'],['30+ Layouts','Member exhibitions'],['Since 1979','45+ years strong']],
 show:{name:'The BMRC Show',hours:'10:00am – 5:00pm',prices:['Adults £8','Children aged 5-18 £5','Family (2 adults + up to 2 children aged 5-18) £20'],what:'15+ layouts across two halls, trade stands, and refreshments',parking:'Large car park available'},
 join:{head:'New Members Welcome',call:'Come along and say hello',how:'just turn up on a Wednesday and introduce yourself',email:'basildonmrc@gmail.com'},
 gauges:[['Z','1:220','The smallest commercial gauge'],['N','1:148','Popular for compact layouts'],['OO9','1:76','Narrow gauge on N track'],['HO','1:87','International standard'],['OO','1:76','The British favourite'],['O','1:43','The larger scale classic'],['O-16.5','1:43','Narrow gauge on OO track']],
 layouts:[['Dinas Mawddwy','O','Welsh branch line, 1930s GWR','Barry Tresadern'],['Kadeleigh','OO','Country station','Club layout'],['Felsham Road','OO','Branch line halt','Club layout']],
 // The website names no committee members. Its contact form lists these desks, so each member of staff carries one as
 // a role. Put a person's name in `name` and it is shown on their badge above the role.
 staff:[{role:'Secretary',desk:'Secretary',name:''},{role:'Treasurer',desk:'Treasury',name:''},{role:'Membership Secretary',desk:'Membership',name:''},{role:'Exhibition Manager',desk:'Exhibition Booking',name:''}],
 // Pictures served by the website, one folder up from the game.
 photos:{hero:'../hero-bg.jpg',layout:'../layout-1.jpg',logo:'../bmrc-logo-green.png'}
}
const upper=s=>s[0].toUpperCase()+s.slice(1)
// A printed poster in a frame on a wall, at a point on the wall's face. rows are [text, size, colour, bold].
// photo is a picture from the website, drawn under the title once it has loaded; share is how much of the poster it fills.
function poster(x,y,z,w,h,ang,{title,rows=[],photo,share=.45,paper='#fff6da',ink='#1d2a2c',band='#0d3434'}){
 let c=document.createElement('canvas');c.width=800;c.height=Math.round(800*h/w)
 let ctx=c.getContext('2d'),map=new T.CanvasTexture(c),H=c.height;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const paint=img=>{
  let top=0;ctx.fillStyle=paper;ctx.fillRect(0,0,800,H);ctx.textAlign='center'
  if(title){ctx.fillStyle=band;ctx.fillRect(0,0,800,96);ctx.fillStyle='#ffe1a0';ctx.font='bold 56px Arial';ctx.fillText(title,400,67,750);top=96}
  if(photo){
   let ph=Math.round((H-top)*share);ctx.fillStyle='#c9c2ae';ctx.fillRect(0,top,800,ph)
   // The picture is cropped to fill its space, not squashed.
   if(img){let k=Math.max(800/img.width,ph/img.height),sw=800/k,sh=ph/k;ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,0,top,800,ph)}
   top+=ph
  }
  top+=14
  for(let [text,size=34,colour=ink,bold] of rows){
   ctx.font=(bold?'bold ':'')+size+'px Arial';ctx.fillStyle=colour
   let line=''
   const put=()=>{top+=size*1.2;ctx.fillText(line,400,top,750)}
   for(let word of text.split(' ')){let next=line?line+' '+word:word;if(line&&(ctx.measureText?.(next).width||0)>740){put();line=word}else line=next}
   put();top+=size*.32
  }
  map.needsUpdate=true
 }
 paint()
 if(photo&&globalThis.Image){let img=new Image;img.onload=()=>paint(img);img.src=photo}
 let nx=Math.sin(ang),nz=Math.cos(ang),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 box(x+nx*.03,y,z+nz*.03,w+.22,h+.22,.06,0x2a2f33,ang)
 m.position.set(x+nx*.07,y,z+nz*.07);m.rotation.y=ang;root.add(m)
}
// The workshop and the administration office are small rooms with their own walls, floor and furniture.
// clicks are the things in a room that can be clicked, as [x, z, half width, top, half depth, key].
// solid are the footprints the player cannot walk through, as [x, z, half width, half depth].
const dens={6:{g:new T.Group,clicks:[[0,-10.7,6.2,1.9,1.7,'bench'],[-11.5,10.4,1.9,-1.7,1.5,'bed'],[-8.3,11.1,.6,-2,.6,'dogfood'],[-6.9,11.1,.6,-2,.6,'dogwater'],[-14.7,10.7,.9,-.6,.9,'sack'],[10.3,-11.2,1.8,1.4,1.2,'decor']],solid:[[10.3,-11.3,1.8,1.1],[0,-10.9,6.3,1.5],[-15.4,-1,1.4,6.2],[15.2,-8.5,1.6,4],[9.5,7.5,3.1,2.1]]},
 7:{g:new T.Group,clicks:[[0,-6.5,3.7,1.6,1.6,'desk']],solid:[[0,-6.5,3.7,1.5],[0,-9.6,1.1,1],[-15.5,-6,1.2,5.2],[15.5,-3,1.2,6.2],[-11,8.5,2.2,1.2]]},
 8:{g:new T.Group,clicks:[[-4.6,-7.6,1.7,1.5,1.3,'tea'],[4.6,-7.6,1.7,1.5,1.3,'coffee'],[-10.78,-1.5,1.2,3.4,4.2,'snacks'],[-7.25,-7.3,.95,1,1.1,'cuptea'],[7.25,-7.3,.95,1,1.1,'cupcoffee'],[11.3,0,.8,3.4,5.2,'hatch']],
  solid:[[0,-7.58,8.4,1.3],[-10.78,-1.5,1.2,4.3],[8.6,7.5,2.2,1.5],[10.95,0,1.05,5.3]]}}
function makeDens(){
 const F=-3.05,wall={6:0xd8d2c4,7:0xcfd9d6,8:0xefe6cf},floor={6:0x8d7557,7:0x35585a,8:0xb9b3a4}
 const skirt=(x,z,w,d)=>box(x,F+.35,z,w,.7,d,0x2f4a4c)
 for(let r of [6,7,8]){
  let W=38.2*roomScale(r),D=28.2*roomScale(r),g=dens[r].g;scene.add(g);begin(g)
  // Floor, ceiling and four walls. The walls stand just inside the edge of the room, clear of the wall of the room next door,
  // so the two are never drawn in the same place. The front wall has the doorway back the way the player came.
  box(0,F-.16,0,2*W,.32,2*D,floor[r]);box(0,6.4,0,2*W,.3,2*D,0xf1efe8)
  box(0,1.6,.15-D,2*W,9.3,.2,wall[r]);box(.15-W,1.6,0,.2,9.3,2*D,wall[r])
  // The workshop has a second doorway, in its right wall, into the tea room.
  if(r===6){for(let e of [-1,1])box(W-.15,1.6,e*(3.6+(D-3.6)/2),.2,9.3,D-3.6,wall[r]);box(W-.15,5.02,0,.2,2.46,7.2,wall[r])}
  // The tea room's right wall has the hole for the serving hatch, in the middle.
  else if(r===8){let [hw,y0,y1]=hole;for(let e of [-1,1])box(W-.15,1.6,e*(hw+D)/2,.2,9.3,D-hw,wall[r]);box(W-.15,(y1+6.25)/2,0,.2,6.25-y1,2*hw,wall[r]);box(W-.15,(y0-3.05)/2,0,.2,y0+3.05,2*hw,wall[r])}
  else box(W-.15,1.6,0,.2,9.3,2*D,wall[r])
  for(let s of [-1,1])box(s*(3.6+(W-3.6)/2),1.6,D-.15,W-3.6,9.3,.2,wall[r]);box(0,5.02,D-.15,7.2,2.46,.2,wall[r])
  skirt(.28-W,0,.06,2*D);skirt(0,.28-D,2*W,.06)
  for(let e of [-1,1]){skirt(e*(4.6+(W-4.6)/2),D-.28,W-4.6,.06);if(r===6)skirt(W-.28,e*(4.6+(D-4.6)/2),.06,D-4.6)}
  if(r!==6)skirt(W-.28,0,.06,2*D)
  for(let x of [-.52,0,.52])for(let z of [-.47,.47]){box(x*W,6.2,z*D,4.6,.12,.7,0xfffbe6);box(x*W,6.23,z*D,5,.1,1,0x8c9aa0)}
  if(r===6){
   // Floorboards.
   for(let i=-8;i<=8;i++)box(i*2.02,F+.006,0,.05,.012,2*D,0x6f5a41)
   // The workbench stands against the far wall: a thick top, a shelf, a vice, a lamp and a layout module being built.
   box(0,-.2,-10.9,12.4,.3,2.8,0xb98a55);box(0,-2,-10.9,12,.16,2.4,0x8a633b)
   for(let x of [-5.9,5.9])for(let z of [-9.7,-12.1])box(x,-1.7,z,.34,2.75,.34,0x6b4a2c)
   box(-1.2,.05,-10.6,5.2,.2,1.9,0x7a5a3a);box(-1.2,.17,-10.6,5,.06,1.7,0x86ad52)
   for(let i=-11;i<=11;i++)box(-1.2+i*.2,.215,-10.6,.07,.03,.62,0x4a3a2e);for(let z of [-10.82,-10.38])box(-1.2,.25,z,4.9,.04,.04,0x9aa3a8)
   box(-2.6,.5,-10.9,.7,.6,.5,0xb46748);box(-2.6,.86,-10.9,.8,.14,.6,0x7a3b2a);box(.3,.42,-11.1,.24,.44,.24,0x427549,0,3)
   box(4.2,.12,-10.3,1.1,.5,.7,0x4d5a60);box(4.2,.5,-10.3,.5,.3,.9,0x39444a);box(4.9,.36,-10.3,.9,.1,.1,0xb9c1c4)
   box(2.6,.22,-10.2,1.5,.5,.8,0xb5322a);box(2.6,.52,-10.2,.5,.1,.12,0x2a2a2a)
   box(-5.3,1,-11.7,.1,2.1,.1,0x2f3a3e);box(-5,2,-11.3,.1,.1,.9,0x2f3a3e);box(-5,1.9,-10.8,.7,.3,.7,0xffe8a3,0,2)
   for(let x of [-4.4,-3.4])box(x,.1,-9.9,.5,.3,.3,[0xc6271d,0x174f85][x<-4?0:1])
   // A pegboard of tools above the bench.
   box(0,2.6,-12.42,11,3.2,.12,0xc9a36c)
   for(let i=0;i<9;i++){let x=-4.4+i*1.1;box(x,3.1,-12.3,.14,1.2+.3*(i%3),.08,[0x9aa3a8,0x4d5a60,0xb5322a][i%3]);box(x,2.3-.2*(i%2),-12.3,.4,.4,.1,[0xe1aa48,0x236684,0x3e4657][i%3])}
   sign('WORKSHOP   ·   BROWSE MODELS',0,4.9,-12.4,9,.9,'#0d3434','#ffe1a0')
   // Oak display cabinet. The twelve bays share their stock with the catalogue.
   box(-16.51,.86,-1,.17,8.98,12.18,0x494034)
   for(let j=0;j<4;j++){
    let y=2.17-2.19*j
    box(-15.46,y,-1,2.13,.24,12.18,0x9f6635)
    box(-14.4,y+.1,-1,.065,.052,12.2,0xe3ac61)
   }
   for(let i=0;i<=4;i++)box(-15.46,1.05,-7+i*3,2.13,6.68,.082,0x845430)
   box(-15.46,4.43,-1,2.16,.21,12.22,0xa46e35)
   box(-15.46,-2.63,-1,2.14,.83,12.1,0x25423d)
   // The decorating corner, right of the workbench: a cupboard of paint tins, rolls of wallpaper, a roller tray and a stepladder.
   box(10.3,-2.05,-11.3,3.4,2,1.7,0x2f5d62);box(10.3,-1,-11.3,3.6,.14,1.9,0xd9c9a3)
   ;[0xefe3c8,0xa9bd9c,0xa8cfe0,0xc9805c,0x7d8a92,0xf0d36a].forEach((c,i)=>{box(9+i%3*.62,-.66+Math.floor(i/3)*.56,-11.6,.5,.54,.5,c,0,1);box(9+i%3*.62,-.38+Math.floor(i/3)*.56,-11.6,.52,.04,.52,0xb9c1c4,0,1)})
   ;[0xb9463c,0x2f6b6b,0xc0553f,0x55784a].forEach((c,i)=>box(11+i*.3,-.2,-11.75,.24,1.5,.24,c,0,1,.12))
   box(10.9,-.88,-10.85,1.1,.1,.7,0x8c9aa0);box(10.9,-.76,-10.85,.9,.2,.2,0xefe3c8,0,1,0,pi/2);box(10.3,-.8,-10.75,.1,.1,.9,0x885737,.5)
   for(let e of [-1,1])for(let k of [-1,1])box(12.75+e*.42,-.9,-11.35+k*.5,.09,4.5,.09,0xb9c1c4,0,0,k*.2);for(let i=0;i<5;i++)box(12.75,-2.5+i*.78,-11.35+(i<4?.42-i*.1:0),.9,.07,.3,0xb9c1c4)
   sign('DECORATING',10.3,3.1,-12.42,5.2,.9,'#0d3434','#ffe1a0')
   // Timber and a sheet of baseboard against the right wall, and a trestle with a module under repair.
   for(let i=0;i<6;i++)box(15.9-i*.16,.6+i*.1,-5.6,.14,7.3+i*.2,1.1,0xc9a36c,0,0,0,-.09)
   box(15.6,-.4,-8.4,.2,5.3,3.4,0xb98a55,0,0,0,-.1);box(15.4,-2.6,-11.3,1.6,.9,2.2,0x4d5a60)
   box(9.5,-.6,7.5,6,.22,4,0x86ad52);box(9.5,-.76,7.5,6.1,.2,4.1,0x7a5a3a);for(let x of [7.2,11.8])for(let z of [6,9]){box(x,-1.95,z,.2,2.2,.2,0x6b4a2c)}
   for(let i=-9;i<=9;i++)box(9.5+i*.3,-.47,7.5,.09,.03,.62,0x4a3a2e);for(let z of [7.28,7.72])box(9.5,-.43,z,5.8,.04,.04,0x9aa3a8)
   box(10.6,-.17,8.6,1,.6,.8,0xb46748);box(10.6,.2,8.6,1.1,.16,.9,0x7a3b2a)
  }else if(r===8){
   // Floor tiles.
   for(let i=-5;i<=5;i++)box(i*2.02,F+.006,0,.04,.012,2*D,0xa39c8c);for(let j=-4;j<=4;j++)box(0,F+.006,j*2.02,2*W,.012,.04,0xa39c8c)
   // Kitchen units along the far wall, with wall cupboards and a tiled splashback.
   box(0,-1.95,-7.58,16.4,2.2,2.2,0xe6dfcd);box(0,-.76,-7.53,16.8,.18,2.4,0x59636a);box(0,.9,-8.72,16.4,2.3,.08,0xcfe0dc)
   box(0,3.1,-8.03,16.4,1.9,1.1,0xe6dfcd)
   for(let i=-4;i<4;i++){box(i*2.05+1.02,-1.9,-6.46,1.9,1.9,.04,0xd3cab4);box(i*2.05+1.75,-1.3,-6.42,.1,.4,.06,0x8c9aa0);box(i*2.05+1.02,3.1,-7.46,1.9,1.7,.04,0xd3cab4)}
   // The tea urn and a teapot. The cups that are ready stand on a tray beside it.
   box(-4.6,.25,-7.68,1.3,1.8,1.3,0xb9c1c4,0,1);box(-4.6,1.2,-7.68,1.4,.14,1.4,0x2a2f33,0,1);box(-4.6,1.36,-7.68,.3,.2,.3,0x2a2f33,0,1)
   box(-4.6,-.25,-6.93,.14,.14,.4,0x2a2f33);box(-4.6,-.1,-6.78,.3,.1,.1,0xc6271d)
   box(-2.9,-.32,-7.38,.8,.7,.8,0x8a4a6b,0,3);box(-2.4,-.3,-7.38,.5,.1,.1,0x8a4a6b)
   // The sink.
   box(0,-.66,-7.48,2.4,.06,1.5,0xb9c1c4);box(0,-.7,-7.48,1.9,.1,1.1,0x6f7c82);box(0,-.3,-8.18,.14,.8,.14,0xb9c1c4,0,1);box(0,.06,-7.93,.12,.12,.6,0xb9c1c4)
   // The coffee machine, its jug, a mug and a jar of beans.
   box(4.6,.2,-7.78,2.2,1.7,1.4,0x2a2f33);box(4.6,.75,-7.06,1.8,.4,.06,0xc6271d);box(4.6,-.6,-7.08,1.6,.1,.9,0x8c9aa0)
   box(4.2,-.3,-7.03,.5,.5,.5,0x4a2c1a,0,1);box(5.1,-.35,-7.03,.36,.4,.36,0xfff6da,0,1);box(2.5,-.3,-7.48,.7,.75,.7,0x6b4a2c,0,1)
   // Snack shelves on the left wall.
   for(let y of [-2.2,-.9,.4,1.7])box(-10.78,y,-1.5,1.8,.12,8,0x8a633b)
   for(let z of [-5.5,-1.5,2.5])for(let s of [-1,1])box(-10.78+s*.8,-.3,z,.14,5.4,.14,0x4d5a60)
   // One table against the front wall, in the corner beside the door, so the middle of the room is clear to walk through.
   box(8.6,-.95,7.9,3.8,.14,1.8,0xc9a36c);for(let x of [7,10.2])box(x,-2,7.9,.16,2.1,1.4,0x4d5a60)
   box(7.8,-.7,8,.3,.36,.3,0xfff6da,0,1);box(9.4,-.84,7.8,.8,.06,.8,0xfff6da,0,1);box(9.4,-.74,7.8,.5,.16,.5,0xe1aa48,0,1)
   for(let x of [7.6,9.6]){box(x,-1.75,6.5,1,.14,1,0x236684);box(x,-2.4,6.5,.16,1.2,.16,0x2f3a3e,0,1);box(x,-.95,6.05,1,1.5,.14,0x236684)}
  }else{
   // A rug, then the desk with the club computer, facing the door.
   box(0,F+.02,-5.5,13,.03,9,0x7a3b2a);box(0,F+.03,-5.5,12.2,.03,8.2,0xa8553a)
   box(0,-.75,-6.5,7.2,.24,2.9,0x7a5a3a);for(let s of [-1,1])box(s*3.1,-1.95,-6.5,.9,2.2,2.7,0x6b4a2c);box(0,-1.6,-7.75,5.3,1.5,.12,0x6b4a2c)
   box(0,-.5,-6.9,1.1,.1,.8,0x2a2f33);box(0,-.2,-7,.2,.6,.2,0x2a2f33);box(0,.62,-7,3,1.9,.16,0x1b2023)
   box(0,-.56,-5.75,2,.07,.6,0x2a2f33);box(1.6,-.57,-5.7,.3,.06,.44,0x2a2f33)
   box(-2.6,-.4,-6.1,.36,.46,.36,0xc6271d,0,1);box(2.7,-.6,-6.6,1.3,.06,1.7,0xfff6da);box(2.7,-.55,-6.6,1.2,.05,1.6,0xe3cf9f)
   box(-2.9,.1,-7.2,.14,1.4,.14,0x2f3a3e);box(-2.6,.8,-6.9,.6,.3,.6,0xffe8a3,0,2)
   // The office chair behind the desk.
   box(0,-1.5,-9.6,1.7,.3,1.7,0x243137);box(0,-.2,-10.35,1.7,2.4,.3,0x243137);box(0,-2.3,-9.6,.24,1.4,.24,0x4d5a60,0,1);box(0,-2.95,-9.6,1.6,.14,1.6,0x4d5a60,0,1)
   // Filing cabinets on the left, bookcases on the right, a seat for visitors and a plant by the door.
   for(let i=0;i<4;i++){let z=-10+i*2.6;box(-15.6,-.9,z,2,4.3,2.4,0x6f7c82);for(let y of [-2.3,-.9,.5])box(-14.57,y,z,.06,1.2,2.1,0x8c9aa0),box(-14.52,y+.2,z,.06,.12,.8,0x2a2f33)}
   box(15.7,.2,-3,1.8,6.5,12.2,0x6b4a2c);for(let y of [-2.2,-.6,1,2.6])for(let i=0;i<14;i++)box(15.3,y+.1,-8.4+i*.83,1,1.1+.2*(i%3),.5+.1*(i%2),[0xc33921,0x236684,0xe1aa48,0x2f6b4f,0x8a4a6b,0xd9d2c0][(i*5+Math.round(y))%6+0|0])
   box(-11,-1.9,8.5,4.2,.5,2.2,0x35585a);box(-11,-1.2,9.45,4.2,1.9,.4,0x35585a);for(let s of [-1,1])box(-11+s*1.9,-2.6,8.5,.3,.9,2,0x243137)
   box(11,-2.4,9.5,1.3,1.3,1.3,0xb46748,0,1);box(11,-.9,9.5,2.2,2.4,2.2,0x427549,0,3)
   // The events calendar and the club's notices on the far wall.
   box(-6.5,2.2,-12.42,6,3.6,.12,0xfff6da);for(let i=0;i<7;i++)for(let j=0;j<4;j++)box(-9.05+i*.85,3.1-j*.75,-12.34,.7,.6,.04,(i+j*3)%5?0xe3cf9f:0xc6271d)
   box(6.5,2.2,-12.42,6,3.6,.12,0xa8774a)
   // The notices pinned to the board, and the posters round the walls, carry what the club's website says.
   let {about,stats,show,join,gauges,layouts,photos}=club,green='#0d5c3a',red='#a8322a'
   poster(4.6,2.2,-12.36,1.7,3,0,{title:'CLUB NIGHT',paper:'#ffe1a0',rows:[[upper(about[3]),92,red,true],[stats[0][1],70],[about[5],60]]})
   poster(6.5,2.2,-12.36,1.7,3,0,{title:'JOIN US',rows:[[join.head,92,green,true],[upper(join.how),64]]})
   poster(8.4,2.2,-12.36,1.7,3,0,{title:'CONTACT',paper:'#d1e7ed',rows:[['Write to the club at',64],[join.email,58,green,true],[join.call,70,red,true]]})
   poster(-W+.25,3.4,-8.3,4.7,3.8,pi/2,{title:show.name.toUpperCase(),rows:[[show.hours,70,red,true],[upper(show.what),38],...show.prices.map(t=>[t,t.length>30?30:44,green,true]),[show.parking,36]]})
   poster(-W+.25,3.4,-2.9,4.7,3.8,pi/2,{title:'ABOUT THE CLUB',photo:photos.hero,share:.34,rows:[[about[0],44,green,true],[upper(about[1]),28],[about[2],28],['We meet '+about[3],28],[upper(about[4]),28]]})
   poster(-W+.25,3.4,3.4,4.7,3.8,pi/2,{title:'CLUB & MEMBER LAYOUTS',photo:photos.layout,share:.38,rows:layouts.flatMap(([name,gauge,theme,owner])=>[[name+' · '+gauge+' gauge',38,green,true],[theme+' · '+owner,29]])})
   poster(W-.25,3.4,7.9,4.2,4.4,-pi/2,{title:'GAUGES WE MODEL',rows:gauges.flatMap(([name,scale,what])=>[[name+' · '+scale,40,green,true],[what,27]])})
   poster(8.6,2.9,D-.25,3,3,pi,{photo:photos.logo,share:1,paper:'#03571b'})
   poster(-10.6,3.2,D-.25,4.4,3.2,pi,{title:'THE CLUB IN NUMBERS',rows:stats.flatMap(([big,small])=>[[big,46,green,true],[small,28]])})
   sign('EVENTS CALENDAR',-6.5,4.5,-12.4,5.6,.8,'#0d3434','#ffe1a0');sign('CLUB NOTICES',6.5,4.5,-12.4,5.6,.8,'#0d3434','#ffe1a0')
   sign('EVENTS   ·   CLICK TO BOOK',0,.62,-6.88,2.8,.52,'#103a5c','#d6f0ff');box(0,.62,-6.905,2.8,1.7,.02,0x1d4f7a)
  }
  finish();g.traverse(m=>{m.castShadow=false});g.visible=false
 }
}
makeDens()
// The serving hatch is drawn twice: from inside the tea room, and on the left wall of Hall 1 where visitors queue.
// The tea room lies behind that wall. The hatch is 10.4 wide. In the hall it is centred one column bay along from the
// corner, with wall either side of it between the workshop door and the end of the hall; in the tea room it is centred on
// the wall. The two views are painted, not seen through, so the two halves need not line up exactly.
// It is rebuilt whenever it is bought or the stock behind it changes.
const cafeIn=new T.Group,cafeOut=new T.Group
dens[8].g.add(cafeIn);scene.add(cafeOut)
let cafeShown=''
// The dog's corner of the workshop is redrawn whenever the bowls, the sack or the dog change.
const kennel=new T.Group;dens[6].g.add(kennel)
// Fills the hatch hole in the tea room's wall whenever the hatch is not being looked through.
const teaBlind=new T.Mesh(shapes[0],new T.MeshStandardMaterial({color:0xefe6cf,roughness:.9}))
teaBlind.position.set(38.2*roomScale(8)-.15,(hole[1]+hole[2])/2,0);teaBlind.scale.set(.2,hole[2]-hole[1],2*hole[0]);dens[8].g.add(teaBlind)
// Stands in for the workshop beyond the tea room's door when the tea room is seen through the hatch.
const teaDoorBlind=new T.Mesh(shapes[0],new T.MeshStandardMaterial({color:0xd8d2c4,roughness:.9}))
teaDoorBlind.position.set(0,.2,28.2*roomScale(8)+.3);teaDoorBlind.scale.set(9,7.4,.1);teaDoorBlind.visible=false;dens[8].g.add(teaDoorBlind)
// Tea and coffee take a moment to make. While they do, steam rises and a bar fills on the board above.
const brewing={tea:0,coffee:0},brewTime=3,steam={tea:[],coffee:[]},brewBar={}
for(let [k,x,z] of [['tea',-4.6,-7.68],['coffee',4.6,-7.4]]){
 for(let i=0;i<5;i++){let m=new T.Mesh(shapes[0],new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));m.userData={x,z,i};m.visible=false;dens[8].g.add(m);steam[k].push(m)}
 brewBar[k]=new T.Mesh(shapes[0],new T.MeshBasicMaterial({color:0xe1aa48}));brewBar[k].visible=false;dens[8].g.add(brewBar[k])
}
function brewStep(dt){
 let c=ledger.cafe,time=performance.now()
 for(let k of ['tea','coffee']){
  if(brewing[k]>0&&(brewing[k]-=dt)<=0){brewing[k]=0;stocked(k)}
  let on=brewing[k]>0,hot=on||c[k]>0,top=k==='tea'?1.5:1.1
  for(let m of steam[k]){
   let {x,z,i}=m.userData,f=(time/(on?800:2600)+i/5)%1
   m.visible=hot;m.position.set(x+Math.sin(i*2.4+f*5)*.25,top+f*(on?1.5:.7),z+Math.cos(i*1.7)*.2+f*(on?.9:.3));m.scale.setScalar((on?.34:.16)*(.5+f));m.material.opacity=(on?.8:.4)*(1-f)
  }
  let bar=brewBar[k],f=on?1-brewing[k]/brewTime:0;bar.visible=on;bar.scale.set(5.2*f||.001,.2,.06);bar.position.set((k==='tea'?-4.6:4.6)-2.6+2.6*f,3,-7.4)
 }
}
let kennelShown=''
function dogArt(){
 let d=ledger.dog,key=[d.owned,d.food,d.water,d.sack,d.name].join()
 if(key===kennelShown)return
 kennelShown=key
 const F=-3.05
 clear(kennel);begin(kennel)
 // The bed: a low cushion with a raised rim, open at the front.
 box(-11.5,F+.2,10.4,3.4,.4,2.6,0x8a4a3a);box(-11.5,F+.5,10.4,2.7,.3,1.9,0xd9c9a8)
 box(-11.5,F+.55,11.55,3.4,.7,.3,0x8a4a3a);for(let e of [-1,1])box(-11.5+e*1.55,F+.55,10.4,.3,.7,2.6,0x8a4a3a)
 box(-10.7,F+.72,10.9,.9,.14,.6,0xc33921)
 // Two bowls on a mat. What is in each shows as a disc that rises with the level.
 box(-7.6,F+.03,11.1,3,.05,1.4,0x3e4657)
 for(let [x,n,colour] of [[-8.3,d.food,0x7a4a2a],[-6.9,d.water,0x4aa3d8]]){
  box(x,F+.22,11.1,1,.36,1,0xc9d2d6,0,1)
  box(x,F+.3+.03*n,11.1,.82,.24,.82,n?colour:0x8f989c,0,1)
 }
 // The sack of dog food in the corner, slumped when it is empty.
 box(-14.7,F+(d.sack?1.1:.35),10.7,1.4,d.sack?2.2:.7,1.2,0xc9a36c);box(-14.7,F+(d.sack?1.2:.4),10.08,1,d.sack?.9:.3,.04,0xb5322a)
 if(d.sack)box(-14.7,F+2.3,10.7,1.2,.25,.9,0xb98a55)
 if(d.owned)sign(dogName().toUpperCase(),-11.5,1.75,12.4,4.2,.9,'#ffe1a0','#0d3434',pi)
 sign(d.owned?'FOOD '+d.food+'   ·   WATER '+d.water+'   ·   SACK '+d.sack:'DOG BED   ·   '+money(dogDeal.price)+'   ·   CLICK TO GET A DOG',-10.4,.6,12.4,8.6,.8,'#0d3434','#ffe1a0',pi)
 finish()
}
// The dog itself: a group built once, nose towards +z, with a tail that wags on its own.
const dog=new T.Group,dogTail=new T.Mesh(shapes[0],new T.MeshStandardMaterial({color:0xe9dcc0,roughness:.8,flatShading:true})),dogAt={room:-1,x:0,z:0,h:0,step:0,moving:false,goal:null,rest:0,stuck:0}
function makeDog(){
 const coat=0xb9773a,pale=0xe9dcc0
 begin(dog)
 box(0,.95,0,.7,.7,1.5,coat);box(0,.86,.2,.72,.4,1,pale)
 box(0,1.5,.95,.66,.62,.66,coat);box(0,1.36,1.38,.36,.3,.4,pale);box(0,1.46,1.6,.14,.12,.1,0x1a1a1a)
 for(let e of [-1,1]){box(e*.3,1.72,.84,.2,.42,.12,0x6b4020,0,0,.2,e*.3);box(e*.17,1.6,1.285,.08,.08,.03,0x1a1a1a)}
 for(let e of [-1,1])for(let z of [-.55,.55]){box(e*.24,.32,z,.2,.64,.2,coat);box(e*.24,.07,z+.04,.22,.14,.28,pale)}
 box(0,1.32,.62,.72,.12,.5,0xc33921)
 finish()
 dogTail.scale.set(.14,.14,.7);dog.add(dogTail);dog.visible=false;scene.add(dog)
}
const bedSpot=[-11.5,10.3]
// Whether a dog could stand at a spot: clear of the tables and the furniture of that room.
const dogClear=(r,x,z,m=.6)=>!tables.some(({g,num,hx,hz})=>hallFor(num)===r&&Math.abs(g.position.x-x)<hx+m&&Math.abs(g.position.z-z)<hz+m)&&!(dens[r]?.solid||[]).some(([sx,sz,hx,hz])=>Math.abs(sx-x)<hx+m&&Math.abs(sz-z)<hz+m)
// Somewhere at random on the open floor of a room.
function dogSpot(r){
 let wide=roomScale(r),bx=(r>5?38.2*wide-.9:37*wide)-1.5,bz=(r>5?28.2*wide-.9:25.52*wide)-1.5
 for(let i=0;i<40;i++){let x=(Math.random()*2-1)*bx,z=(Math.random()*2-1)*bz;if(dogClear(r,x,z,1.4))return {x,z}}
 return null
}
// A content dog wanders on its own: it trots to a spot picked at random, has a look round, and picks another.
// Now and then the spot is a doorway, and it carries on into the room beyond. A hungry or thirsty dog stays on its bed.
// Told to follow, the dog keeps a few steps from the player and goes through doorways after them. It waits in Hall 1
// while the player is out in the car park.
function heel(dt){
 let a=dogAt,here=room===a.room
 a.goal=null;a.rest=0
 if(!room&&a.room===1){a.moving=false;return}
 let aim=walk
 if(!here){
  let next=route(a.room,room||1)[1],way=exits(a.room).find(e=>e[1]===next)
  if(!way){a.moving=false;return}
  aim=doorPoint(a.room,way[0],1.2)
  if(Math.hypot(aim.x-a.x,aim.z-a.z)<.6){
   let p=doorPoint(next,exits(next).find(e=>e[1]===a.room)[0],2.6)
   a.room=next;a.x=p.x;a.z=p.z;a.stuck=0;return
  }
 }
 let dx=aim.x-a.x,dz=aim.z-a.z,far=Math.hypot(dx,dz)
 // It stops a little way off, and does not set off again until the player has moved away.
 if(here&&far<(a.moving?2.6:3.6)){a.moving=false;a.stuck=0;if(far>.1){let turn=Math.atan2(dx,dz)-a.h;a.h+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*6)}return}
 let go=Math.min(far,(far>9?13:7)*dt),was=[a.x,a.z]
 for(let [axis,part] of [['x',dx],['z',dz]]){
  let next={x:a.x,z:a.z};next[axis]+=part/far*go
  if(dogClear(a.room,next.x,next.z))a[axis]=next[axis]
 }
 a.moving=true;a.step+=dt*14;a.h=Math.atan2(dx,dz)
 // Held up by a table for a while, it comes round to the player's side.
 if(Math.hypot(a.x-was[0],a.z-was[1])<go*.5){
  if((a.stuck+=dt)>1.5&&here)for(let [ox,oz] of [[2,0],[-2,0],[0,2],[0,-2]])if(dogClear(a.room,walk.x+ox,walk.z+oz)){a.x=walk.x+ox;a.z=walk.z+oz;a.stuck=0;break}
 }else a.stuck=0
}
// A click on the bed of a dog the club owns says how it is and lets the club rename it.
function bedMenu(){
 let d=ledger.dog
 keys={}
 $('bedTitle').textContent=dogName()+'’s bed'
 $('bedNote').textContent=dogName()+' is '+(dogNeed()||'happy')+' · Food bowl '+d.food+' of '+dogDeal.bowl+' · Water bowl '+d.water+' of '+dogDeal.bowl+' · '+d.sack+' scoops in the sack'
 $('petName').value=dogName();$('bedBox').showModal()
}
function renameDog(){
 let was=dogName(),name=cleanName($('petName').value)||dogDeal.name
 ledger.dog.name=name===dogDeal.name?'':name;$('bedBox').close();save();updateHud()
 notice(name===was?name+' keeps the name':was+' is now called '+name)
}
$('petSave').onclick=renameDog;$('bedClose').onclick=()=>$('bedBox').close()
if($('petName'))$('petName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();renameDog()}}
// A click on the dog asks whether it should follow the player or roam the halls.
function dogMenu(){
 let d=ledger.dog,need=dogNeed()
 keys={}
 $('dogName').textContent=dogName()
 $('dogNote').textContent=need?dogName()+' is '+need+' and is staying on the bed. Fill the bowls by the dog bed in the workshop.':d.follow?dogName()+' is following you.':dogName()+' is roaming the halls.'
 $('dogFollow').className=d.follow?'on':'';$('dogRoam').className=d.follow?'':'on'
 $('dogBox').showModal()
}
function dogTold(follow){
 ledger.dog.follow=follow;$('dogBox').close();save()
 notice(dogName()+(follow?' will follow you'+(dogNeed()?' once fed and watered':'')+' · Click '+dogName()+' to change that':' is free to roam the halls'))
}
$('dogFollow').onclick=()=>dogTold(true);$('dogRoam').onclick=()=>dogTold(false);$('dogClose').onclick=()=>$('dogBox').close()
function stepDog(dt,now){
 let d=ledger.dog,a=dogAt
 if(!d.owned||mode!=='Hall')return
 if(dogNeed()||a.room<1){a.room=6;a.x=bedSpot[0];a.z=bedSpot[1];a.h=pi*.8;a.moving=false;a.goal=null;a.rest=dogNeed()?0:1}
 else if(d.follow)heel(dt)
 else if(a.rest>0){a.rest-=dt;a.moving=false}
 else if(!a.goal){
  let ways=exits(a.room)
  if(ways.length&&Math.random()<.3){let [w,to]=ways[Math.floor(Math.random()*ways.length)];a.goal={...doorPoint(a.room,w,1.2),to}}
  else a.goal=dogSpot(a.room)
  a.stuck=0
 }else{
  let dx=a.goal.x-a.x,dz=a.goal.z-a.z,far=Math.hypot(dx,dz),go=Math.min(far,5.5*dt),was=[a.x,a.z]
  if(far<.4){
   if(a.goal.to){
    // Through the doorway: the dog comes out of the matching door of the next room.
    let from=a.room,to=a.goal.to,back=exits(to).find(e=>e[1]===from),p=doorPoint(to,back[0],2.6)
    a.room=to;a.x=p.x;a.z=p.z;a.rest=0
   }else a.rest=1+Math.random()*4
   a.goal=null;a.moving=false
  }else{
   for(let [axis,part] of [['x',dx],['z',dz]]){
    let next={x:a.x,z:a.z};next[axis]+=part/far*go
    if(dogClear(a.room,next.x,next.z))a[axis]=next[axis]
   }
   a.moving=true;a.step+=dt*14;a.h=Math.atan2(dx,dz)
   // Held up by a table in the way, it gives up on that spot and picks another.
   if(Math.hypot(a.x-was[0],a.z-was[1])<go*.5&&(a.stuck+=dt)>.6){a.goal=null;a.rest=.4}
  }
 }
 let lying=!!dogNeed()
 dog.position.set(a.x,floorY+(lying?.45:a.moving?Math.abs(Math.sin(a.step))*.18:0),a.z);dog.rotation.set(0,a.h,0);dog.scale.set(1,lying?.62:1,1)
 dogTail.position.set(lying?0:Math.sin(now/90)*.22,1.25,-.95);dogTail.rotation.set(lying?.5:-.7,lying?0:Math.sin(now/90)*.5,0)
}
function cafeArt(){
 let c=ledger.cafe,key=JSON.stringify(c)+(brewing.tea>0)+(brewing.coffee>0)
 if(key===cafeShown)return
 cafeShown=key
 let H=0;const X=-37.5,Z=hatchAt,stock='TEA '+c.tea+'   ·   COFFEE '+c.coffee+'   ·   SNACKS '+c.snacks,drinks=c.tea+c.coffee,deal='SERVING HATCH   ·   '+money(hatchPrice)+'   ·   CLICK TO BUY'
 clear(cafeIn);clear(cafeOut)
 begin(cafeIn)
 // The surround is a frame round the opening when the hatch is open, and a solid back for the shutter when it is not.
 const frame=(x,deep,wide,y0,y1,inW,in0,in1)=>{
  if(!c.hatch)return box(x,(y0+y1)/2,H,deep,y1-y0,wide,0x143d3d)
  box(x,(in1+y1)/2,H,deep,y1-in1,wide,0x143d3d);box(x,(y0+in0)/2,H,deep,in0-y0,wide,0x143d3d)
  for(let e of [-1,1])box(x,(in0+in1)/2,H+e*(wide+inW)/4,deep,in1-in0,(wide-inW)/2,0x143d3d)
 }
 frame(11.9,.16,10.6,-1,3.4,9.5,-.55,2.95);box(11,-.75,H,1.9,.2,10.6,0xb98a55);box(11.15,-1.95,H,1.5,2.2,10.3,0xe6dfcd)
 if(c.hatch){
  // Open: the hall is seen through the opening, and what is ready to serve waits on the counter.
  for(let i=0;i<Math.min(8,drinks);i++)box(10.5+(i%2)*.5,-.47,H-4.4+i*.4,.3,.36,.3,i%2?0xfff6da:0xc33921,0,1)
  for(let i=0;i<Math.min(3,c.snacks);i++)box(10.7,-.5,H+2.6+i*.6,.7,.3,.4,[0xe1aa48,0x236684][i%2])
 }else{box(11.8,1.2,H,.08,3.7,9.9,0x8c9aa0);for(let y=-.5;y<3;y+=.45)box(11.74,y,H,.04,.05,9.9,0x6f7c82)}
 sign(c.hatch?stock:deal,11.75,3.95,H,5.2,.7,'#0d3434','#ffe1a0',-pi/2)
 // Each thing that is made has a board: red when there is none, amber while it is being made, green when it is ready.
 const board=(k,name,x,y,z,w,ang,how,full)=>{
  let n=c[k],on=brewing[k]>0,[bg,fg]=on?['#e1aa48','#2a1a00']:n?['#2f6b4f','#fff']:['#c22a1c','#fff']
  sign(name+'  ·  '+(on?'BREWING…':n?n+' READY':'EMPTY'),x,y,z,w,w*.15,bg,fg,ang)
  sign(on?'READY IN A MOMENT':n+menu[k].batch>cupboard?full:how+' · '+money(menu[k].cost),x,y-w*.2,z,w,w*.12,'#0d3434','#ffe1a0',ang)
 }
 board('tea','TEA URN',-4.6,3.55,-7.43,5.4,0,'CLICK TO BREW','FULL · TAKE A CUP')
 board('coffee','COFFEE',4.6,3.55,-7.43,5.4,0,'CLICK TO MAKE','FULL · TAKE A CUP')
 board('snacks','SNACKS',-11.93,4.3,-1.5,7,pi/2,'CLICK TO STOCK','SHELVES ARE FULL')
 // A bar under the tea and coffee boards shows how much is left. The urn's light is green when there is tea in it.
 for(let [k,x] of [['tea',-4.6],['coffee',4.6]]){
  let f=c[k]/cupboard;box(x,3,-7.43,5.3,.24,.04,0x20282b);if(f)box(x-2.6+2.6*f,3,-7.415,5.2*f,.16,.04,0x4fae7c)
  // The tray of cups ready to pick up.
  let tx=k==='tea'?-7.25:7.25,ready=Math.min(6,c[k]);box(tx,-.64,-7.25,1.7,.06,1.5,0x8c9aa0)
  for(let i=0;i<ready;i++){let cx=tx-.5+(i%3)*.5,cz=-7.55+(i/3|0)*.6;box(cx,-.42,cz,.32,.38,.32,0xfff6da,0,1);box(cx,-.225,cz,.26,.012,.26,k==='tea'?0xb5763c:0x4a2c1a,0,1)}
 }
 box(-4.6,-.1,-6.78,.32,.12,.12,c.tea||brewing.tea>0?0x39d07a:0xc6271d);box(4.6,.75,-7.04,1.8,.4,.06,c.coffee||brewing.coffee>0?0x39d07a:0xc6271d)
 // The shelves hold as many boxes as there are snacks to sell, filled from eye level.
 {let n=Math.ceil(c.snacks/cupboard*32),i=0;for(let y of [.4,1.7,-.9,-2.2])for(let j=0;j<8&&i<n;j++,i++)box(-10.78,y+.42,-5+j,1.2,.7,.78,[0xc33921,0xe1aa48,0x236684,0x2f6b4f,0x8a4a6b,0xd9d2c0][(j*5+Math.round(y*3)+12)%6])}
 finish();cafeIn.traverse(m=>{m.castShadow=false})
 begin(cafeOut)
 // The surround lines the hole through the wall. The two wall columns that stand within its width stop at it.
 H=Z;frame(-37.725,.95,2*hatchHalf,-1.15,3.35,9.7,-.5,3)
 if(c.hatch){
  // Open: the tea room is seen through the opening, over a counter with an awning above it.
  box(X+.8,-.6,Z,1.5,.2,10.4,0xb98a55);for(let s of [-1,0,1])box(X+.6,-1.1,Z+s*4.8,1,.8,.14,0x143d3d)
  for(let i=0;i<Math.min(8,drinks);i++)box(X+1,-.32,Z-2.3+i*.5,.3,.36,.3,i%2?0xfff6da:0xc33921,0,1)
  if(c.snacks){box(X+.9,-.45,Z+2.2,.9,.1,.9,0xfff6da,0,1);box(X+.9,-.25,Z+2.2,.7,.3,.7,0xb46748,0,1)}
  for(let i=0;i<16;i++)box(X+1,3.75,Z-4.93+i*.657,1.9,.12,.66,i%2?0xfff6da:0xc33921,0,0,0,-.3)
  sign('TEA '+money(menu.tea.price)+'   ·   COFFEE '+money(menu.coffee.price)+'   ·   SNACKS '+money(menu.snacks.price),X+.3,4.7,Z,5.2,.74,'#0d3434','#ffe1a0',pi/2)
  if(!drinks&&!c.snacks)sign('SOLD OUT',X+.3,5.6,Z,3.6,.8,'#c22a1c','#fff',pi/2)
 }else{
  box(X+.27,1.25,Z,.08,3.5,9.7,0x8c9aa0);for(let y=-.3;y<3;y+=.45)box(X+.33,y,Z,.04,.05,9.7,0x6f7c82)
  sign(deal,X+.3,4.1,Z,5.2,.74,'#0d3434','#ffe1a0',pi/2)
 }
 finish()
}
// One batch of tea, coffee or snacks, made by hand in the tea room.
function make(k){
 let c=ledger.cafe,m=menu[k]
 if(c[k]+m.batch>cupboard)return notice('There is plenty of '+k+' already · '+c[k]+' ready to serve')
 if(ledger.cash<m.cost)return notice('That needs '+money(m.cost)+' of supplies')
 if(brewing[k]>0)return notice(k==='tea'?'The tea is still brewing':'The coffee is still being made')
 if(k==='snacks')return stocked(k)
 brewing[k]=brewTime;notice(k==='tea'?'Brewing an urn of tea…':'Making a jug of coffee…')
}
function stocked(k){
 let c=ledger.cafe,m=menu[k]
 if(ledger.cash<m.cost)return notice('That needs '+money(m.cost)+' of supplies')
 ledger.cash-=m.cost;c[k]+=m.batch;save();updateHud()
 notice(m.made+' for '+money(m.cost)+' · '+c[k]+' ready to serve'+(c.hatch?'':' · Add the serving hatch so visitors can buy'))
}
// The player's own brew is drawn over the hall in a scene of its own, so it never passes through a wall or a table.
const hand=new T.Scene,handCam=new T.PerspectiveCamera(40,1,.05,10),cup=new T.Group
hand.add(new T.HemisphereLight(0xffffff,0x9aa0a8,2.6),cup)
// A cup holds five drinks. gulp runs from 1 to 0 while the cup is at the player's mouth.
const sips=5,gulpTime=1.3
let brew=null,sway=0,gulp=0
// An open cup, so that what is left in it shows as a level inside.
function showCup(){
 clear(cup)
 if(!brew)return
 begin(cup)
 for(let d of [-.145,.145]){box(d,0,0,.03,.26,.32,0xfff6da,0,1);box(0,0,d,.26,.26,.03,0xfff6da,0,1)}
 box(0,-.115,0,.26,.03,.26,0xd9ccaa,0,1);box(.2,0,0,.12,.16,.06,0xfff6da)
 if(brew.left){let h=.22*brew.left/sips;box(0,-.1+h/2,0,.26,h,.26,brew.kind==='tea'?0xb5763c:0x4a2c1a,0,1)}
 finish()
}
// Where the cup is held on screen, as [x, y, half width, half height] with x and y running from -1 to 1.
const cupSpot=()=>[1-.423/cam.aspect,-.5,.3/cam.aspect,.34]
// One drink from the cup in hand. An empty cup is put down.
function drink(){
 if(!brew||gulp>0)return
 if(!brew.left){let k=brew.kind;brew=null;showCup();return notice('You put the empty cup down · Pick up another '+k+' in the tea room')}
 gulp=1
}
// One cup picked up from a tray. It replaces the cup already in hand.
function pour(k){
 let c=ledger.cafe
 if(!c[k])return notice('No '+k+' is made · Click the '+(k==='tea'?'urn':'coffee machine')+' first')
 if(brew?.kind===k&&brew.left===sips)return notice('You are holding a full '+k)
 c[k]--
 brew={kind:k,left:sips};gulp=0;showCup();save();updateHud()
 notice('You picked up a '+k+' · Click the cup to drink')
}
// The cup sways with the player's steps. A drink lowers what is left by a fifth, at the moment the cup is at the mouth.
function sip(dt){
 if(!brew||paused)return
 if(stickPower||keys.w||keys.a||keys.s||keys.d)sway+=dt*9
 if(gulp>0){
  let was=gulp;gulp=Math.max(0,gulp-dt/gulpTime)
  if(was>.5&&gulp<=.5){brew.left--;showCup();notice(brew.left?'You drank some '+brew.kind+' · '+brew.left*20+'% left':'You finished your '+brew.kind+' · The cup is empty')}
 }
}
const sightMatrix=new T.Matrix4,doorBox=new T.Box3
// Looking through the serving hatch, the tea room is placed so that the hatch in its wall lies exactly behind the hatch in
// the wall of Hall 1, back to back. That is not where the tea room is when walked to through the workshop: the hatch was
// moved along the hall wall, and the two rooms are only ever seen together through this window.
const hatchInto8=new T.Matrix4().makeTranslation(38.2*roomScale(8)-.05+38.2,0,-hatchAt),hatchInto1=hatchInto8.clone().invert()
// The opening through both walls, in the tea room's coordinates.
const hatchBox=new T.Box3(new V(11.8,hole[1],-hole[0]),new V(13.2,hole[2],hole[0]))
// The part of the screen a box covers, as [left, bottom, right, top] running from -1 to 1, or null when none of it is in
// view. The box is in the coordinates of the room the player is in.
const corners=Array.from({length:8},()=>new T.Vector4),cut=new T.Vector4,wholeScreen=[-1,-1,1,1]
function boxOnScreen(box){
 let {min,max}=box,near=.01,x0=1,y0=1,x1=-1,y1=-1
 // A box the camera is inside, or all but inside, is all round it.
 if(box.distanceToPoint(cam.position)<.3)return wholeScreen
 corners.forEach((p,i)=>p.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z,1).applyMatrix4(sightMatrix))
 const see=p=>{let x=p.x/p.w,y=p.y/p.w;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 // Each edge of the box is cut off where it passes behind the camera, so the rectangle stays right close up.
 for(let i=0;i<8;i++)for(let bit of [1,2,4]){
  let a=corners[i],b=corners[i|bit];if(i&bit||a.w<near&&b.w<near)continue
  see(a.w<near?cut.copy(a).lerp(b,(near-a.w)/(b.w-a.w)):a);see(b.w<near?cut.copy(b).lerp(a,(near-b.w)/(a.w-b.w)):b)
 }
 x0=Math.max(-1,x0);y0=Math.max(-1,y0);x1=Math.min(1,x1);y1=Math.min(1,y1)
 return x1>x0&&y1>y0?[x0,y0,x1,y1]:null
}
// Where two such rectangles overlap, or null.
function overlap(a,b){
 if(!a||!b)return null
 let x0=Math.max(a[0],b[0]),y0=Math.max(a[1],b[1]),x1=Math.min(a[2],b[2]),y1=Math.min(a[3],b[3])
 return x1>x0&&y1>y0?[x0,y0,x1,y1]:null
}
// Limits drawing to a rectangle of the screen, a pixel over so no seam shows, or to all of it when none is given.
function clip(rect){
 render.setScissorTest?.(!!rect);if(!rect)return
 let x=Math.floor((rect[0]+1)/2*innerWidth)-1,y=Math.floor((rect[1]+1)/2*innerHeight)-1
 render.setScissor?.(x,y,Math.ceil((rect[2]+1)/2*innerWidth)+1-x,Math.ceil((rect[3]+1)/2*innerHeight)+1-y)
}
// The part of the screen the serving hatch covers.
const hatchSeen=new T.Box3
function hatchRect(){hatchSeen.copy(hatchBox);if(room===1)hatchSeen.applyMatrix4(hatchInto1);return boxOnScreen(hatchSeen)}
// The part of the screen covered by the doorway out of hall u towards hall v, seen from the hall the player is in.
function doorRect(u,v){
 let w=wallTo(u,v),p=doorPoint(u,w,.9),a=sideWall(w)?1:3.1,b=sideWall(w)?3.1:1
 doorBox.min.set(p.x-a,-3.05,p.z-b);doorBox.max.set(p.x+a,3.5,p.z+b)
 return boxOnScreen(doorBox.applyMatrix4(between(u,room)))
}
const doorSeen=(u,v)=>!!doorRect(u,v)
// Everything seen of a hall beyond the one the player is in is seen through every doorway on the way to it.
function viewInto(r){
 let way=route(room,r),rect=wholeScreen
 for(let i=0;rect&&i<way.length-1;i++)rect=overlap(rect,doorRect(way[i],way[i+1]))
 return rect
}
// The donations box stands beside the entrance of Hall 1 and shows what is waiting to be collected.
const pot=new T.Group,potFace=document.createElement('canvas'),potMap=new T.CanvasTexture(potFace)
potFace.width=512;potFace.height=256;potMap.colorSpace=T.SRGBColorSpace;scene.add(pot)
let potShown=-1
// Three arcade machines stand in the middle of the back wall of Hall 3. Each is [key, name, colour, x].
const arcade=new T.Group,cabinets=[['snake','SNAKE',0x2f7d4a,-3],['invaders','SPACE INVADERS',0x4a3f9a,0],['pacman','PAC-MAN',0xc79a1e,3]],arcadeZ=-31.9
scene.add(arcade)
// The picture on each screen: a few squares that suggest the game.
const screenArt={
 snake:c=>{c.fillStyle='#0b1a12';c.fillRect(0,0,64,64);c.fillStyle='#4fc26a';for(let [x,y,w,h] of [[10,40,30,5],[35,22,5,18],[35,22,16,5]])c.fillRect(x,y,w,h);c.fillStyle='#b6f08a';c.fillRect(51,22,5,5);c.fillStyle='#e8483a';c.fillRect(20,14,5,5)},
 invaders:c=>{c.fillStyle='#07091a';c.fillRect(0,0,64,64);for(let j=0;j<3;j++)for(let i=0;i<5;i++){c.fillStyle=['#f0f0f0','#7fe0ff','#9cf07a'][j];c.fillRect(8+i*10,10+j*9,6,4)}c.fillStyle='#58d07a';c.fillRect(27,54,10,4);c.fillRect(31,51,2,3);c.fillStyle='#fff';c.fillRect(31,40,2,6)},
 pacman:c=>{c.fillStyle='#000';c.fillRect(0,0,64,64);c.fillStyle='#3d5bff';for(let [x,y,w,h] of [[4,4,56,2],[4,58,56,2],[4,4,2,56],[58,4,2,56],[16,18,32,2],[16,44,32,2]])c.fillRect(x,y,w,h);c.fillStyle='#ffd9b0';for(let i=0;i<5;i++)c.fillRect(26+i*7,31,2,2);c.fillStyle='#ffe21a';c.fillRect(10,26,11,11);c.fillStyle='#000';c.fillRect(17,30,4,3);c.fillStyle='#ff3b30';c.fillRect(42,8,8,8);c.fillStyle='#35d6e8';c.fillRect(30,48,8,8)}
}
function makeArcade(){
 begin(arcade)
 for(let [key,name,colour,x] of cabinets){
  let z=arcadeZ,dark=0x16191f
  // Side panels, lower body, sloping control panel, screen surround and lit marquee.
  for(let e of [-1,1])box(x+e*1.08,-.05,z,.12,6,1.9,colour)
  box(x,-1.75,z-.1,2.04,2.6,1.7,dark);box(x,-.3,z+.5,2.04,.14,.9,0x2a2f38,0,0,.22)
  box(x,1,z-.45,2.04,2.6,1,dark);box(x,1.1,z+.02,2.04,2.2,.06,0x0c0e12)
  box(x,2.55,z,2.04,.8,1.9,colour);box(x,2.99,z,2.3,.1,2,dark)
  box(x-.45,-.12,z+.5,.07,.3,.07,0x9aa3ad,0,1);box(x-.45,.06,z+.5,.2,.2,.2,0xd8342a,0,3)
  for(let i=0;i<2;i++)box(x+.25+i*.4,-.19,z+.55,.2,.06,.2,[0xffd24a,0x4aa3d8][i],0,1)
  box(x,-2.2,z+.76,.5,.7,.03,0x2a2f38);box(x,-2.1,z+.78,.12,.2,.02,0xffd24a)
  sign(name,x,2.55,z+.96,1.9,.6,'#0c0e12','#ffe9a8')
 }
 finish()
 for(let [key,,,x] of cabinets){
  let face=document.createElement('canvas');face.width=face.height=64
  screenArt[key](face.getContext('2d'))
  let map=new T.CanvasTexture(face);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter
  let m=new T.Mesh(new T.PlaneGeometry(1.7,1.9),new T.MeshBasicMaterial({map}));m.position.set(x,1.1,arcadeZ+.06);arcade.add(m)
 }
}
// Cars. One model, nose towards +x, about as long as a parking bay and as tall as a visitor's shoulder.
const carPaint=[0xc33921,0x236684,0xd9d2c0,0x3e4657,0x2f6b4f,0x9aa3a8,0x1f2a33,0xe1aa48,0x8a4a6b,0xf2f2ee]
function makeCar(colour){
 let g=new T.Group;begin(g)
 box(0,1.45,0,11.4,1.8,5,colour);box(-.5,3.1,0,6.2,1.5,4.6,colour);box(-.5,3.95,0,6,.2,4.5,colour)
 box(-.5,3.1,0,5.4,1.1,4.66,0x26323a);box(-.5,3.1,0,6.26,1.1,4,0x26323a)
 for(let x of [-3.6,3.6])for(let z of [-2.3,2.3])box(x,.85,z,1.7,.7,1.7,0x1a1a1a,0,1,pi/2)
 for(let z of [-1.7,1.7]){box(5.72,1.7,z,.08,.5,.9,0xfff3c4);box(-5.72,1.7,z,.08,.5,.9,0xc6271d)}
 finish();g.visible=false;carpark.add(g)
 return g
}
// Bays are [x, z, nose]: nose 1 points at the road, nose -1 at the building. The aisle between the two rows runs along z = aisleZ.
const bays=[-1,1].flatMap(s=>[0,1,2,3].flatMap(i=>[{x:s*(10.5+7*i),z:8.5,nose:1},{x:s*(10.5+7*i),z:-18.5,nose:-1}])),aisleZ=-5,nearLane=34.6,farLane=39.4,roadEnd=125,groundY=-3.06
const cars=[]
function newCar(set){
 let c=cars.find(c=>c.mode==='spare')
 if(!c){c={g:makeCar(carPaint[cars.length%carPaint.length])};cars.push(c)}
 return Object.assign(c,{x:0,z:0,h:0,speed:0,path:[],bay:null,kind:null,wait:0},set)
}
// Through traffic: a handful of cars that pass along the road for ever, each lane in its own direction.
for(let i=0;i<5;i++)newCar({mode:'road',dir:i%2?-1:1,z:i%2?farLane:nearLane,x:-roadEnd+i*53%250,h:i%2?pi:0,speed:15+i*2.3,cruise:15+i*2.3})
// A group of visitors arrives by car when a bay is free: the car comes along the road, turns in, parks, and only then do they walk in.
function arrive(kind){
 let free=bays.filter(b=>!b.car)
 if(!free.length)return admit(kind)
 let b=free[Math.floor(Math.random()*free.length)],s=Math.sign(b.x),queue=cars.filter(c=>c.mode==='in'&&c.z>30).length
 b.car=newCar({mode:'in',kind,bay:b,x:-roadEnd-queue*17,z:nearLane,h:0,speed:16,
  path:[{x:-10,z:nearLane},{x:-2.5,z:31.5},{x:0,z:26},{x:0,z:aisleZ+5},{x:s*4.5,z:aisleZ},{x:b.x-s*5,z:aisleZ},{x:b.x,z:aisleZ+b.nose*5},{x:b.x,z:b.z}]})
}
// A parked car backs out into the aisle, drives to the road and leaves along the near lane.
function depart(c){
 let b=c.bay,s=Math.sign(b.x)
 c.mode='out';c.path=[{x:b.x,z:aisleZ+b.nose*5,back:true},{x:b.x-s*6,z:aisleZ},{x:s*4.5,z:aisleZ},{x:0,z:aisleZ+5},{x:0,z:26},{x:3,z:31.5},{x:11,z:nearLane},{x:roadEnd,z:nearLane}]
}
function stepCars(dt){
 let open=!!ledger.event?.open
 for(let c of cars){
  if(c.mode==='spare')continue
  if(c.mode==='road'){
   // Slow for anything close ahead in the same lane, so nothing drives through the car in front.
   let ahead=cars.some(o=>o!==c&&o.mode!=='spare'&&Math.abs(o.z-c.z)<2.5&&(o.x-c.x)*c.dir>0&&(o.x-c.x)*c.dir<24)
   c.speed=clamp(c.speed+(ahead?-30:12)*dt,ahead?4:0,c.cruise)
   c.x+=c.dir*c.speed*dt
   if(c.x*c.dir>roadEnd){
    // Come back on at the other end, behind anything still near that end of the same lane.
    let back=Math.min(-roadEnd,...cars.filter(o=>o!==c&&o.mode!=='spare'&&Math.abs(o.z-c.z)<2.5).map(o=>o.x*c.dir-26))
    c.x=c.dir*back;c.speed=c.cruise
   }
  }else if(c.mode==='parked'){
   // Once the show is over nobody stays long.
   if(!open)c.wait=Math.min(c.wait,6+c.bay.x%5)
   if((c.wait-=dt)<=0)depart(c)
  }else{
   let goal=c.path[0],dx=goal.x-c.x,dz=goal.z-c.z,far=Math.hypot(dx,dz)
   let want=c.z>30&&goal.z>30?18:goal.back?4:7.5
   c.speed=clamp(c.speed+(want>c.speed?10:-22)*dt,2,18)
   let step=c.speed*dt
   if(far<=step){
    c.x=goal.x;c.z=goal.z;c.path.shift()
    // Clear of the bay, it is free for the next arrival.
    if(goal.back){c.bay.car=null;c.bay=null}
    if(!c.path.length){
     if(c.mode==='in'){c.mode='parked';c.speed=0;c.wait=40+Math.random()*60;admit(c.kind)}
     else{c.mode='spare';c.g.visible=false}
    }
   }else{
    c.x+=dx/far*step;c.z+=dz/far*step
    let aim=Math.atan2(-dz,dx)+(goal.back?pi:0),turn=aim-c.h
    c.h+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*(goal.back?9:4))
   }
  }
  if(c.mode!=='spare'){c.g.visible=true;c.g.position.set(c.x,groundY,c.z);c.g.rotation.y=c.h}
 }
}
// A banner on the front of the building says what is on, or what is coming.
const banner=new T.Mesh(new T.PlaneGeometry(26,7.4),new T.MeshBasicMaterial()),bannerFace=document.createElement('canvas')
bannerFace.width=1024;bannerFace.height=292;banner.material.map=new T.CanvasTexture(bannerFace);banner.material.map.colorSpace=T.SRGBColorSpace
banner.position.set(-21,6.1,-26.55);banner.visible=false;carpark.add(banner)
let bannerShown=''
function eventSign(){
 let ev=ledger.event,key=ev?[ev.type,ev.at,!!ev.open,ev.end].join():''
 if(key===bannerShown)return
 bannerShown=key;banner.visible=!!ev
 if(!ev)return
 let c=bannerFace.getContext('2d'),open=ev.open
 c.fillStyle=open?'#b5281f':'#123262';c.fillRect(0,0,1024,292);c.strokeStyle='#ffe1a0';c.lineWidth=10;c.strokeRect(12,12,1000,268)
 c.textAlign='center';c.fillStyle='#ffe1a0';c.font='bold 44px Arial';c.fillText(open?'OPEN TODAY':'COMING SOON',512,66,960)
 c.fillStyle='#fff';c.font='900 96px Arial';c.fillText(shows[ev.type].toUpperCase(),512,160,960)
 c.fillStyle='#ffe1a0';c.font='bold 40px Arial'
 c.fillText(open?'Until '+timeOf(ev.end)+'   ·   Adults '+money(ticket.adults)+'   ·   Children '+money(ticket.kids)+'   ·   Families '+money(ticket.families):'Doors open '+dayOf(ev.at)+' at '+timeOf(ev.at)+'   ·   Model railways for all ages',512,236,960)
 banner.material.map.needsUpdate=true
}
// Wall pictures, one tile of each, drawn once and kept. A tile is 512 pixels to 16 units of wall.
const wallArt={}
function wallPicture(f){
 let key=f.kind==='board'?f.look:f.kind
 if(wallArt[key])return wallArt[key]
 let cv=document.createElement('canvas');cv.width=cv.height=512
 let c=cv.getContext('2d'),n=7,rand=()=>(n=(n*16807)%2147483647)/2147483647
 if(key==='wood'){
  // Upright boards a unit wide, each its own shade, with grain, a few knots and the odd butt joint.
  for(let i=0;i<16;i++){
   let x=i*32,v=rand()
   c.fillStyle='rgb('+Math.round(168+v*34)+','+Math.round(118+v*30)+','+Math.round(70+v*22)+')';c.fillRect(x,0,32,512)
   for(let g=0;g<5;g++){c.fillStyle=rand()<.5?'rgba(90,55,25,.16)':'rgba(255,225,170,.13)';c.fillRect(x+3+rand()*26,0,1+rand()*2,512)}
   if(rand()<.45){let y=rand()*480;c.fillStyle='rgba(70,40,18,.5)';c.fillRect(x+10+rand()*8,y,7,10)}
   if(rand()<.5){c.fillStyle='rgba(60,36,16,.55)';c.fillRect(x,Math.floor(rand()*500),32,2)}
   c.fillStyle='#4a2f1a';c.fillRect(x,0,2,512);c.fillStyle='rgba(255,235,190,.2)';c.fillRect(x+2,0,1,512)
  }
 }else if(key==='bare'){
  // Bare plasterboard: grey-buff sheets four units wide with filled joints and screw heads.
  c.fillStyle='#cfcbc0';c.fillRect(0,0,512,512)
  for(let i=0;i<4;i++){
   c.fillStyle='#e6e3da';c.fillRect(i*128-7,0,14,512);c.fillStyle='#b9b5aa';c.fillRect(i*128,0,1,512)
   for(let y=20;y<512;y+=41)for(let e of [18,64,110]){c.fillStyle='#e6e3da';c.fillRect(i*128+e-3,y-3,7,7);c.fillStyle='#8f8b82';c.fillRect(i*128+e,y,2,2)}
  }
  c.fillStyle='#e6e3da';c.fillRect(0,250,512,12)
 }else if(paints[key]){c.fillStyle=paints[key][1];c.fillRect(0,0,512,512)}
 else{
  let [,bg,fg]=papers[key];c.fillStyle=bg;c.fillRect(0,0,512,512);c.fillStyle=c.strokeStyle=fg
  if(key==='stripes')for(let x=0;x<512;x+=64){c.fillRect(x,0,26,512);c.fillRect(x+40,0,4,512)}
  if(key==='diamonds')for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){c.beginPath();c.moveTo(x+32,y+6);c.lineTo(x+54,y+32);c.lineTo(x+32,y+58);c.lineTo(x+10,y+32);c.fill()}
  if(key==='dots')for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64)for(let [a,b,r] of [[16,16,9],[48,48,9]]){c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill()}
  if(key==='trellis'){c.lineWidth=5;for(let i=-512;i<1024;i+=64){c.beginPath();c.moveTo(i,0);c.lineTo(i+512,512);c.stroke();c.beginPath();c.moveTo(i,512);c.lineTo(i+512,0);c.stroke()}}
  if(key==='signal'){c.fillRect(0,0,512,150);c.fillStyle='#2a2a2a';c.fillRect(0,150,512,10)}
 }
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
 return wallArt[key]=map
}
// All workshop finishes are available from day one on each owned hall.
function setWall(r,kind){
 let f=ledger.walls[r];if(!f||!exists(wallKinds,kind)||f.kind===kind)return false
 if(kind==='board')f.boarded=true
 f.kind=kind;notice('Hall '+r+' walls · '+wallKinds[kind][0]);save();updateHud();return true
}
function decorate(r,look){
 let f=ledger.walls[r];if(!f||f.kind!=='board'||look==='bare'||!validLook(look)||f.look===look)return false
 f.look=look;notice('Hall '+r+' decorated · '+(paints[look]||papers[look])[0]);save();updateHud();return true
}
function wallMenu(){
 let r=has(wallRoom)?wallRoom:1,f=ledger.walls[r]
 $('wallHalls').innerHTML=[1,2,3,4,5].filter(has).map(h=>'<button data-k='+h+' class="'+(h===r?'on':'')+'">Hall '+h+'</button>').join('')
 for(let b of $('wallHalls').children)b.onclick=()=>{wallRoom=+b.dataset.k;wallMenu()}
 $('wallSlot').textContent='DECORATING';$('wallCash').textContent=money(ledger.cash)+' available'
 $('wallKinds').innerHTML=Object.entries(wallKinds).map(([k,[name,note]])=>'<button data-k='+k+' class="'+(f.kind===k?'on':'')+'"><b>'+name+'</b><small>'+note+'</small><small>'+(f.kind===k?'In place':'Free')+'</small></button>').join('')
 for(let b of $('wallKinds').children)b.onclick=()=>{setWall(r,b.dataset.k);wallMenu()}
 $('wallLooksNote').textContent=f.kind==='board'?'All wall finishes are free.':'Plasterboard the walls first, then choose a paint or a wallpaper.'
 const pick=(k,[name,a,b],what)=>'<button data-k='+k+' class="'+(f.kind==='board'&&f.look===k?'on':'')+'"'+(f.kind!=='board'?' disabled':'')+'><i style="background:'+(b?'repeating-linear-gradient(90deg,'+a+' 0 6px,'+b+' 6px 12px)':a)+'"></i>'+name+'</button>'
 $('wallLooks').innerHTML=Object.entries(paints).map(([k,v])=>pick(k,v,'paint')).join('')+Object.entries(papers).map(([k,v])=>pick(k,v,'paper')).join('')
 for(let b of $('wallLooks').children)b.onclick=()=>{decorate(r,b.dataset.k);wallMenu()}
}
let wallRoom=1
function decorating(){keys={};wallMenu();$('wallsBox').showModal()}
$('wallsClose').onclick=()=>$('wallsBox').close()
function makePot(){
 begin(pot)
 box(4.75,-.78,27.1,2.3,4.56,.16,0x143d3d)
 box(4.75,-.6,26.65,1.5,1.7,.7,0xa8322a)
 box(4.75,.3,26.65,1.62,.14,.82,0xe3cf9f)
 box(4.75,.39,26.65,.8,.05,.12,0x1a1a1a)
 box(4.75,-.6,26.29,.55,.55,.03,0xeec465,0,1,pi/2)
 box(4.75,-2.25,26.65,.3,1.62,.3,charcoal)
 finish()
 let m=new T.Mesh(new T.PlaneGeometry(2.1,1.05),new T.MeshBasicMaterial({map:potMap}));m.position.set(4.75,.98,27.01);m.rotation.y=pi;pot.add(m)
}
function potSign(){
 if(potShown===ledger.donations)return
 potShown=ledger.donations
 let c=potFace.getContext('2d');c.fillStyle='#0d3434';c.fillRect(0,0,512,256);c.strokeStyle=c.fillStyle='#ffe1a0';c.lineWidth=8;c.strokeRect(10,10,492,236)
 c.textAlign='center';c.font='bold 62px Arial';c.fillText('DONATIONS',256,92,460);c.font='900 110px Arial';c.fillText(money(potShown),256,208,460);potMap.needsUpdate=true
}
// An open doorway through a wall, with a deep frame that hides the cut wall. Like every door it is built
// for the rear wall and then turned to the wall it belongs to.
// Between two halls the frame is deep, because each hall has a thick steel wall. The small rooms have thin walls, so their
// doorways get a shallower frame with a pale lining; a deep dark one looked like a slab standing in the opening.
// On the hall side it still has to stand proud of the steel columns, which are .85 inside the wall.
function doorway(r,w,label,thin=false){
 let deep=!thin?1.6:r>5?.36:1,face=-wallDist(r,w),inner=face+deep,mid=(face+inner)/2
 for(let s of [-1,1])box(s*3.82,.23,mid,1.58,7.44,deep,0x143d3d)
 box(0,3.71,mid,9.22,.48,deep,0x143d3d)
 if(thin){for(let s of [-1,1])box(s*3.05,.21,mid,.06,6.52,deep+.02,0xe3cf9f);box(0,3.49,mid,6.16,.06,deep+.02,0xe3cf9f)}
 for(let s of [-1,1])box(s*3.17,.25,inner,.28,6.7,.1,0xe3cf9f)
 box(0,3.64,inner,6.61,.33,.1,0xe3cf9f)
 sign(label,0,4.61,inner+.08,7.7,1.34,'#0d3434','#ffe1a0')
}
function door(z,label,exterior=false){
 let dir=z<0?1:-1
 if(exterior)dir=1
 for(let s of [-1,1]){
  box(1.53*s,.22,z,3,6.52,.29,0x143d3d)
  box(s*1.53,1.07,z+.17*dir,2.3,3.28,.1,0x517279)
  box(s*1.53,1.07,z+.24*dir,2.32,.092,.05,0x253e40)
  box(s*.34,-.3,z+.27*dir,.095,1.24,.12,0xe6c173)
  box(s*3.17,.25,z,.28,6.7,.45,0xe3cf9f)
 }
 box(0,3.64,z,6.61,.33,.54,0xe3cf9f)
 sign(label,0,4.61,z+.3*dir,7.7,1.34,'#0d3434','#ffe1a0',dir<0?pi:0)
}
function makeOutside(){
 begin(carpark);seed=923
 box(0,-3.27,0,222,.4,212,0x789453)
 box(0,-3.13,0,72,.14,55,0x595f62)
 box(0,4,-34,76,14,14,0x975d45)
 for(let i=-37;i<=37;i++){
  box(i,7.4,-26.84,.98,7,.35,0x5e7379)
  if(i%5===0&&Math.abs(i)>4)box(i,.95,-26.77,3.78,3,.32,0x70909d)
 }
 box(0,11.04,-34,78,.45,16,0x263d40)
 box(0,5.97,-25.36,14,.33,3.57,0x103f3c)
 clubSign(0,8.31,-26.22);door(-26.21,'ENTRANCE',true)
 for(let j=0;j<4;j++)box(0,-3.012,-24+j*1.8,4,.038,1.1,0xf1e8ca)
 for(let s of [-1,1]){
  // Two rows of four bays each side of the middle, one row nose to the building and one nose to the road.
  for(let i=0;i<5;i++)for(let z of [8.5,-18.5])box(s*(7+7*i),-3.041,z,.14,.03,13,0xe4e6d6)
  for(let z of [15,-25])box(s*21,-3.041,z,28.14,.03,.14,0xe4e6d6)
  box(s*36,-2.9,0,.45,.45,55,0xb8b8aa)
  for(let z=-25;z<28;z+=2){
   box(36.35*s,-1.51,z,.19,3,.19,0x493f34)
   for(let h of [-2,-1])box(36.35*s,h,z,.17,.19,2.02,oak)
   if(z%4===-1||z%4===3)tree(40*s,z,7+6*rnd())
  }
  for(let z of [-16,16]){
   box(s*35.3,1.44,z,.22,9,.22,charcoal,0,1)
   box(s*34.3,5.94,z,2.2,.2,.58,charcoal)
   box(s*33.71,5.8,z,1.04,.12,.48,ivory)
  }
 }
 for(let i=-18;i<=18;i++){
  // The fence and hedge stop either side of the way in from the road.
  if(Math.abs(i)>3){
   box(i*2,-1.56,27.2,.17,3,.17,charcoal)
   for(let h of [-2,-1])box(i*2,h,27.2,2,.17,.17,oak)
   box(i*2,-1.89,28.47,3,2.66,2.57,0x436038,i,3)
  }
  tree(i*2,49+rnd()*13,6+rnd()*8)
 }
 // The main road runs past the far side of the car park, with a pavement, a way in and a centre line.
 box(0,-3.13,37,222,.14,10,0x4a4f52);box(0,-3.13,29.8,12,.14,5,0x595f62)
 for(let e of [-1,1]){box(e*58.5,-3.08,31.1,105,.24,1.8,0xa3a398);box(e*6.3,-2.9,29.5,.6,.45,5,0xb8b8aa)}
 box(0,-3.08,42.9,222,.24,1.8,0xa3a398)
 for(let i=-27;i<=27;i++)box(i*4,-3.041,37,2,.03,.16,0xe4e6d6)
 for(let e of [-1,1])box(e*58.5,-3.041,32.3,105,.03,.14,0xd9b23a)
 for(let i=0;i<5;i++)box(-4.4+i*2.2,-3.041,31.9,1.3,.03,.3,0xe4e6d6)
 for(let i=0;i<70;i++){
  let a=i*TAU/70,r=83+rnd()*24
  box(Math.cos(a)*r,-5,Math.sin(a)*r,36,12+rnd()*22,33,i%2?0x6c865d:0x546d55,a,3)
 }
 finish()
}
const padColour=0x69736f,padLit=0x8d8356
// A price painted flat on the floor of a free bay, read from the entrance side.
function floorTag(label,price){
 let c=document.createElement('canvas');c.width=1024;c.height=512
 let ctx=c.getContext('2d');ctx.strokeStyle=ctx.fillStyle='#ffe0a0';ctx.lineWidth=10;ctx.strokeRect(14,14,996,484)
 ctx.textAlign='center';ctx.font='bold 76px Arial';ctx.fillText(label,512,142,900)
 ctx.font='900 250px Arial';ctx.fillText(price,512,404,900)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let m=new T.Mesh(new T.PlaneGeometry(8.4,4.2),new T.MeshBasicMaterial({map,transparent:true,opacity:.42,depthWrite:false}))
 m.rotation.x=-pi/2;m.position.y=-3.03;root.add(m)
}
// Which ways a hall's aisles can run without passing under a table bay: across it, along it from front to rear, or both.
function aisle(r){
 let bays=baysIn(r).map(n=>[positionFor(n),halfSize(n)]),ways=[]
 if(!bays.length)return ways
 if(bays.every(([p,[,hz]])=>Math.abs(p.z)-hz>=3))ways.push('across')
 if(bays.every(([p,[hx]])=>Math.abs(p.x)-hx>=3))ways.push('along')
 return ways
}
function hallParts({r,doors,pads}){
 clear(doors);clear(pads)
 if(!has(r))return
 const at=(w,make)=>{begin(doors).rotation.y=wallTurn[w];make();finish()}
 const shutDoor=(w,label)=>at(w,()=>door(1.51-wallDist(r,w),label))
 if(r===1)shutDoor('front','EXIT   /   CAR PARK')
 for(let [w,h] of exits(r))at(w,()=>doorway(r,w,roomName(h),r>5||h>5))
 for(let h of shut(r)){
  if(hallPlan[h].price){shutDoor(hallPlan[h].wall,'HALL '+h+'   /   '+money(hallPlan[h].price));continue}
  // The office door is shut with a notice on it until the office opens.
  shutDoor(hallPlan[h].wall,roomName(h))
  at(hallPlan[h].wall,()=>{let z=1.51-wallDist(r,hallPlan[h].wall);sign('CLOSED',0,1.75,z+.33,3.6,.8,'#c22a1c','#fff');sign('COME BACK LATER',0,.8,z+.33,4.4,.8,'#fff6da','#1d2a2c')})
 }
 // Dashed aisles run across the hall and from front to rear, wherever no table stands in the way, so not at all round one big table.
 let lanes=aisle(r)
 if(lanes.length){
  let wide=roomScale(r);begin(doors)
  for(let lane of lanes){
   let far=(lane==='across'?35:25)*wide
   for(let u=-far;u<far;u+=2)for(let e of [-2,2])lane==='across'?box(u+.65,-3.05,e,1.3,.02,.095,0xffc455):box(e,-3.05,u+.65,.095,.02,1.3,0xffc455)
  }
  finish()
 }
 for(let n of baysIn(r)){
  let p=positionFor(n),[hx,hz]=halfSize(n)
  // Painted corners mark every bay of this hall at its own size, whether or not a table stands in it.
  begin(doors,p.x,0,p.z)
  for(let a of [-1,1])for(let b of [-1,1]){
   box(a*(hx-1),-3.047,b*(hz+.38),2.8,.022,.083,0xf1c56c)
   box(a*(hx+.35),-3.047,b*(hz-.76),.084,.022,2.36,0xf1c56c)
  }
  finish()
  if(data.some(d=>d.bay===n))continue
  let grp=begin(pads,p.x,0,p.z)
  grp.userData.bay=n
  box(0,-3.05,0,2*hx-.16,.014,2*hz-.13,padColour)
  floorTag('TABLE '+tag(n),money(prices[n-1]))
  finish()
 }
}
function rebuildHall(){hover=null;hallSets.forEach(hallParts);warming=null}
function enter(r,back=false){
 stopStick()
 room=r;cv.style.cursor='';walk.set(0,2.32,(back?-22.4:23.8)*roomScale(r));yaw=back?pi:0;pitch=.19;keys={}
 rebuildHall();updateHud()
}
let stickX=0,stickZ=0,stickPower=0
const stopStick=thumbstick($('walkStick'),(x,z,amount)=>{stickX=x;stickZ=z;stickPower=amount})
function showStick(){
 const active=mode==='Hall'||mode==='Drive'&&view==='Explore'
 if(!active)stopStick()
 $('walkStick').hidden=!active
}
function alignStick(){
 const edge=$('bar').getBoundingClientRect?.().top
 if(edge!=null)$('walkStick').style.bottom=Math.max(12,innerHeight-edge+10)+'px'
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(alignStick).observe($('bar'))
function hallMode(){
 $('dock').innerHTML=''
 enter(hallFor(t.num))
}
function walkingSpeed(walkSpeed,runSpeed){
 if(!stickPower)return keys.shift?runSpeed:walkSpeed
 if(stickPower<=.8)return walkSpeed*stickPower/.8
 return walkSpeed+(runSpeed-walkSpeed)*(stickPower-.8)/.2
}
function move(dt){
 let x=stickPower?stickX:Number(!!keys.d)-Number(!!keys.a),z=stickPower?stickZ:Number(!!keys.s)-Number(!!keys.w)
 let offset=new V(x,0,z).normalize().applyAxisAngle(unitY,yaw).multiplyScalar(walkingSpeed(7,15)*dt),wide=roomScale(room),ways=exits(room)
 // A doorway lets the player past the wall, but only within its width.
 const through=p=>ways.some(([w])=>w==='rear'?p.z<0&&Math.abs(p.x)<2.6:w==='front'?p.z>0&&Math.abs(p.x)<2.6:w==='left'?p.x<0&&Math.abs(p.z)<2.6:p.x>0&&Math.abs(p.z)<2.6)
 for(let axis of ['x','z']){
  let next=walk.clone();next[axis]+=offset[axis]
  if((Math.abs(next.x)<(room>5?38.2*wide-.9:room?37*wide:35.5)&&Math.abs(next.z)<(room>5?28.2*wide-.9:25.52*wide)||through(next))&&(!room||!tables.some(({g,num,hx,hz})=>hallFor(num)===room&&Math.abs(g.position.x-next.x)<hx+.37&&Math.abs(g.position.z-next.z)<hz+.39))&&!(dens[room]?.solid||[]).some(([x,z,hx,hz])=>Math.abs(x-next.x)<hx+.37&&Math.abs(z-next.z)<hz+.39))walk.copy(next)
 }
 // Past the middle of a shared wall the player is in the next hall, in that hall's coordinates.
 for(let [w,h] of ways){
  let d=wallDist(room,w)
  if(w==='rear'?walk.z<-d:w==='front'?walk.z>d:w==='left'?walk.x<-d:walk.x>d){
   // A look being dragged with the mouse is measured from where it began, so its start turns with the player too.
   let turned=hallAngle[room]-hallAngle[h];walk.applyMatrix4(between(room,h));yaw+=turned;if(drag)drag[2]+=turned;room=h;highlight(null);updateHud();break
  }
 }
}
function aimed(e){
 ray.setFromCamera(e?{x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2}:{x:0,y:0},cam)
 // The cup in hand is in front of everything else.
 if(brew&&e){let [x,y,w,h]=cupSpot();if(Math.abs(e.clientX/innerWidth*2-1-x)<w&&Math.abs(1-e.clientY/innerHeight*2-y)<h)return 'sip'}
 let best=Infinity,result=null
 function test(x,z,w,h,l,key,lead=0){
  let b=new T.Box3(new V(x-w,-3.05,z-l),new V(x+w,h,z+l)),p=ray.ray.intersectBox(b,new V)
  if(p&&p.distanceTo(walk)-lead<best){best=p.distanceTo(walk)-lead;result=key}
 }
 if(room){
  for(let w of [...(room===1?['front']:[]),...shut(room).map(h=>hallPlan[h].wall)]){
   let p=doorPoint(room,w,1.58),side=sideWall(w)
   test(p.x,p.z,side?.4:4,5.28,side?4:.4,w)
  }
  // The box stands against the entrance wall, so it wins over the door behind it.
  if(room===1)test(4.75,26.7,1.2,1.5,.5,'pot',2),test(-37.2,hatchAt,.9,3.4,hatchHalf,'hatch')
  if(room===6){
   const point=ray.ray.intersectBox(new T.Box3(new V(-16.67,-2.55,-7.1),new V(-14.33,5.28,5.1)),new V)
   if(point){best=point.distanceTo(walk);result=shelfHit(point)}
  }
  for(let [x,z,w,h,l,key] of dens[room]?.clicks||[])test(x,z,w,h,l,key)
  if(room===3)for(let [key,,,x] of cabinets)test(x,arcadeZ,1.1,3.05,1,key)
  staff.forEach((p,i)=>{if(p.room===room)test(p.x,p.z,.65,floorY+6*p.s,.65,'staff'+i,.3)})
  if(ledger.dog.owned&&dogAt.room===room)test(dogAt.x,dogAt.z,.9,floorY+1.9,.9,'dog',.4)
  for(let n of baysIn(room)){
   let p=positionFor(n),owned=data.some(d=>d.bay===n),[hx,hz]=halfSize(n)
   test(p.x,p.z,hx,owned?.35:-2.97,hz,n)
   // The labelled controller is a separate target from the scenery.
   if(owned)test(p.x+ctlX(hx),p.z+hz+.42,1,.30,.48,'drive:'+n,.65)
  }
 }else test(0,-26.21,4,5.3,.42,'front')
 return result
}
function highlight(key){
 if(key===hover)return
 hover=key;cv.style.cursor=key?'pointer':''
 for(let g of padsOf(room)?.children||[]){
  let lit=g.userData.bay===key
  for(let obj of g.children){
   if(obj.isInstancedMesh){obj.setColorAt(0,new T.Color(lit?padLit:padColour));obj.instanceColor.needsUpdate=true}
   else obj.material.opacity=lit?1:.42
  }
 }
}
function act(key){
 if(typeof key==='string'&&key.startsWith('drive:')){
  let i=data.findIndex(d=>d.bay===Number(key.slice(6)))
  if(i>=0)takeControls(i,'Drive')
  return
 }
 if(typeof key==='number'){
  let i=data.findIndex(d=>d.bay===key)
  // A table with broken track is repaired where it stands before it can be opened.
  if(i>=0&&data[i].fault?.[2]==='sharp')return fixBend(i)
  if(i>=0&&data[i].fault)return repair(tables[i])
  if(i<0)return offer(key)
  // Building is done at the table itself, so the player has to be standing at it.
  if(nearTable()!==tables[i])return notice('Walk up to the table to build on it')
  return openTable(i,'Build')
 }
 if(String(key).startsWith('staff'))return talk(+key.slice(5))
 if(key==='pot'){
  let sum=ledger.donations
  if(!sum)return notice('The donations box is empty')
  ledger.cash+=sum;ledger.earned+=sum;ledger.life.donations+=sum;ledger.donations=0;save();updateHud()
  return notice('Collected '+money(sum)+' from the donations box')
 }
 if(key==='front'&&room<2)return room?enter(0,true):enter(1)
 // The workbench in the workshop opens the selected table for building. The computer in the office books events.
 if(cabinets.some(c=>c[0]===key))return globalThis.arcadeGames?globalThis.arcadeGames.open(key):notice('This machine is out of order')
 if(key==='dog')return dogMenu()
 if(key==='bed'){
  let d=ledger.dog
  if(!d.owned)return offer(201)
  return bedMenu()
 }
 if(['sack','dogfood','dogwater'].includes(key)){
  let d=ledger.dog
  if(!d.owned)return notice('Click the dog bed to get a club dog first')
  if(key==='sack'){
   if(d.sack+dogDeal.bag>dogDeal.most)return notice('There is plenty of dog food · '+d.sack+' scoops in the sack')
   if(ledger.cash<dogDeal.cost)return notice('A sack of dog food costs '+money(dogDeal.cost)+' · Club funds are '+money(ledger.cash))
   ledger.cash-=dogDeal.cost;d.sack+=dogDeal.bag;notice('Bought dog food for '+money(dogDeal.cost)+' · '+d.sack+' scoops in the sack')
  }else if(key==='dogfood'){
   if(d.food>=dogDeal.bowl)return notice('The food bowl is full')
   if(!d.sack)return notice('The sack is empty · Click it to buy dog food for '+money(dogDeal.cost))
   d.sack--;d.food++;notice('A scoop in the food bowl · '+d.food+' of '+dogDeal.bowl)
  }else{
   if(d.water>=dogDeal.bowl)return notice('The water bowl is full')
   d.water=dogDeal.bowl;notice('Filled the water bowl')
  }
  // A dog that has been waiting eats or drinks at once.
  if(d.fed<.5&&d.food){d.food--;d.fed=Math.min(1,d.fed+.5)}
  if(d.wet<.5&&d.water){d.water--;d.wet=Math.min(1,d.wet+.5)}
  save();updateHud();return
 }
 if(key==='bench')return openShelf()
 if(key==='shelfNext'||key==='shelfPrev')return shelfTurn(key==='shelfNext'?1:-1)
 if(typeof key==='string'&&key.startsWith('shelf:'))return chooseShelf(shelfItems[+key.slice(6)],idx)
 if(key==='decor')return decorating()
 if(key==='desk')return $('events').onclick()
 if(menu[key])return make(key)
 if(key==='sip')return drink()
 if(key==='cuptea')return pour('tea')
 if(key==='cupcoffee')return pour('coffee')
 if(key==='hatch'){
  let c=ledger.cafe
  if(!c.hatch)return offer(200)
  return notice('Tea '+c.tea+' · Coffee '+c.coffee+' · Snacks '+c.snacks+(room===8?'':' · Make more in the tea room, through the workshop'))
 }
 let h=shut(room).find(h=>hallPlan[h].wall===key)
 if(h&&!hallPlan[h].price)return notice('The administration office is closed · Come back on Day 3')
 if(h)offer(100+h)
}
function updateExpansion(){
 // With every table bought there is nothing to add, and the count is already shown at the top.
 $('expand').hidden=tables.length===limit;$('expand').textContent='+ Table'
 $('expand').title='Find the next free table'
}
function expansion(){
 let n=bayPlan.findIndex((b,n)=>b&&has(b[0])&&!data.some(d=>d.bay===n))
 if(n>0)return offer(n)
 setMode('Hall')
 if(opened.length<4)notice((has(2)?'Every table is taken · Open another hall from Hall 2':'Hall 1 is full · Walk to the far door to open Hall 2'))
}
$('dog').onclick=()=>{
 dismiss('dog')
 if(mode!=='Hall')setMode('Hall')
 enter(6);walk.set(-9.5,2.32,6);yaw=pi;pitch=.5
 notice('Click the sack to buy dog food, the food bowl to serve a scoop and the water bowl to fill it')
}
$('cafe').onclick=()=>{
 dismiss('cafe')
 if(mode!=='Hall')setMode('Hall')
 enter(8);notice('Click the urn, the coffee machine or the snack shelf to stock up')
}
// Things bought through the same window as a table or a hall, by number: the serving hatch and the club dog.
const extras={
 200:{price:hatchPrice,slot:'TEA ROOM',title:'Add a serving hatch',verb:'Add',pitch:'A window from the tea room into Hall 1. Visitors on their way out buy the tea, coffee and snacks you have made.',has:()=>ledger.cafe.hatch,
  buy(){ledger.cafe.hatch=true;notice('The serving hatch is open · Visitors buy what you have made in the tea room')}},
 201:{price:dogDeal.price,slot:'WORKSHOP',title:'Get a club dog',verb:'Adopt',pitch:'A dog for the club, called '+dogDeal.name+'. Keep the food and water bowls by the bed filled and '+dogDeal.name+' wanders round the halls, and visitors are a quarter more likely to leave a donation.',has:()=>ledger.dog.owned,
  buy(){Object.assign(ledger.dog,{owned:true,fed:.45,wet:.45});dogAt.room=-1;notice(dogName()+' has joined the club · Buy a sack of food and fill both bowls')}}
}
function offer(n){
 let hatch=extras[n],hall=hatch||hallPlan[n-100]
 if(hatch?hatch.has():hall?has(n-100)||!has(hall.from):!has(hallFor(n))||data.some(d=>d.bay===n))return
 choice=n;keys={}
 const cost=hall?hall.price:prices[n-1],can=ledger.cash>=cost,size=hall?'':halfSize(n).map(v=>v*2).join(' by ')
 $('slot').textContent=hatch?hatch.slot:hall?'CLUB EXPANSION':'HALL '+hallFor(n)+'   /   TABLE '+tag(n)+'   /   '+halfSize(n).map(v=>v*2).join(' × ')
 $('level').textContent=money(ledger.cash)+' available'
 $('buyTitle').textContent=hatch?hatch.title:hall?'Open a '+hall.name+' hall':'Buy table '+tag(n)
 $('buyFields').hidden=!!hall
 $('theme').replaceChildren(...layoutOptions(),new Option('Empty landscape',-1),...archived.map((a,i)=>new Option('Saved · '+a.name,100+i)))
 let own=choices.findIndex(([,,club],i)=>club&&!data.some(d=>d.preset===i))
 $('theme').value=String(own>=0?own:(n-1)%choices.length)
 $('newGauge').innerHTML=gaugeOptions
 $('boardName').value=''
 ;($('theme').onchange=()=>{
  let k=+$('theme').value,d=k>=100?archived[k-100]:defaults[k]
  $('blurb').textContent=choices[k]?.[1]||(d?'A copy of your previous layout.':'A blank landscape with an editable running line.')
  $('boardName').placeholder=d?.name||'Table '+tag(n)
  $('newGauge').value=d?.gauge||'OO'
 })()
 $('quote').textContent=(hall?hall.pitch+' ':size==='48 by 28'?'A full-size table, 48 by 28 against 24 by 14 in Hall 1. ':size==='32 by 18'?'A large table, 32 by 18 against 24 by 14 in Hall 1. ':'')+(can?'Balance after purchase · '+money(ledger.cash-cost):'Earn another '+money(cost-ledger.cash)+' from events.')
 $('accept').textContent=(hatch?hatch.verb:hall?'Unlock':'Buy')+' · '+money(cost)
 $('accept').disabled=!can
 $('addBoard').showModal()
}
$('expand').onclick=expansion
$('cancel').onclick=()=>$('addBoard').close()
$('accept').onclick=()=>{
 let n=choice,k=+$('theme').value,hatch=extras[n],hall=hatch||hallPlan[n-100],price=hall?hall.price:prices[n-1]
 if(!$('addBoard').open||ledger.cash<price||!price||(hatch?hatch.has():hall?has(n-100):data.some(d=>d.bay===n)))return
 $('addBoard').close();ledger.cash-=price
 if(hatch){hatch.buy();save();updateHud();return}
 if(hall){opened.push(n-100);opened.sort();if(mode==='Hall')rebuildHall();else setMode('Hall');save();updateHud();notice('Hall '+(n-100)+' is open · Walk through the door');return}
 let d=fitBoard(k>=100?structuredClone(archived[k-100]):growBoard(newBoard(k),n),n)
 Object.assign(d,{bay:n,name:$('boardName').value.trim()||$('boardName').placeholder,gauge:$('newGauge').value})
 data.push(d);let q=createTable(d);tables.push(q);build(q)
 // A table bought from the hall floor appears in its bay and the player stays where they stand.
 if(mode==='Hall'){
  idx=tables.length-1;t=q;currentBay=n;history=[];list();rebuildHall();hover=null;cv.style.cursor='';updateHud();save()
  notice('Table '+tag(n)+' is ready · Click it to open it')
 }else{goTable(tables.length-1);if(d.blank)setMode('Build')}
 if([2,8].includes(tables.length)||data.filter(d=>d.bay<=4).length===4&&n<=4)notice('Achievement · '+(tables.length===2?'A growing club':tables.length===8?'Grand exhibition':'Full first hall'))
}

function cameraMove(dt){
 const arrowX=Number(!!keys.arrowright)-Number(!!keys.arrowleft),arrowY=Number(!!keys.arrowdown)-Number(!!keys.arrowup)
 const dx=Number(!!keys.d)-Number(!!keys.a),dz=Number(!!keys.s)-Number(!!keys.w)
 if(mode==='Drive'&&((dx||dz)&&view!=='Orbit'&&view!=='Explore'||view==='Cab'&&(arrowX||arrowY))){
  const gaze=new V(0,0,-1).applyQuaternion(cam.quaternion)
  yaw=Math.atan2(-gaze.x,-gaze.z);pitch=Math.asin(-gaze.y)
  free.copy(cam.position);view='Explore';showStick();$('view').value='Explore'
 }
 let freeView=mode==='Hall'||view==='Explore'
 yaw-=arrowX*dt*1.72
 pitch=clamp(pitch+arrowY*dt*1.25,freeView?-1.41:.07,1.54)
 if(mode==='Hall'){move(dt);sip(dt);if(stickPower||dx||dz||arrowX||arrowY)highlight(null);return}
 if(view==='Explore'){
  let direction=new V(stickPower?stickX:dx,0,stickPower?stickZ:dz).normalize().applyAxisAngle(unitY,yaw)
  free.addScaledVector(direction,walkingSpeed(3.9,8)*dt)
  free.y=clamp(free.y+(Number(!!keys.e)-Number(!!keys.q))*dt*2,.23,11)
  // Walking away from the table leaves it: the player is back in the hall on foot, where they have got to.
  if(Math.abs(free.x-t.g.position.x)>t.hx+4||Math.abs(free.z-t.g.position.z)>t.hz+5)walkAway()
 }else if(view==='Orbit'){
  focus.addScaledVector(new V(dx,0,dz).applyAxisAngle(unitY,yaw),dt*dist*.416)
  focus.x=clamp(focus.x,-t.hx,t.hx);focus.z=clamp(focus.z,-t.hz,t.hz)
 }
}
// Back on foot in the hall at the spot the free view had reached, unless that is inside a wall or another table.
function walkAway(){
 let at=free.clone(),turn=yaw,tilt=pitch
 setMode('Hall')
 let k=roomScale(room),x=clamp(at.x,.2-37*k,37*k-.2),z=clamp(at.z,.2-25.52*k,25.52*k-.2)
 if(!tables.some(({g,num,hx,hz})=>hallFor(num)===room&&Math.abs(g.position.x-x)<hx+.37&&Math.abs(g.position.z-z)<hz+.39)){walk.set(x,2.32,z);yaw=turn;pitch=tilt}
 notice('You walked away from the table · Click it to come back')
}
function walkView(){
 const loc=mode==='Hall'?walk:free
 cam.position.copy(loc);cam.rotation.set(-pitch,yaw,0,'YXZ')
}

function changeView(v){
 view=v;showStick();dist=v==='Orbit'?28*t.hx/12:v==='Detail'?4.4:5.93
 pitch=v==='Orbit'?.79:v==='Detail'?.24:.328
 yaw=v==='Orbit'?-.32:v==='Detail'?.37:.874;focus.set(0,0,0)
 if(view==='Explore'){free.copy(t.g.position).add(new V(0,1.78,t.hz+1.42));pitch=.211;yaw=0}
}
const tools=['Track','Junction','Move','Turn','Erase']
function workshopPanel(){
 return `<small>TABLE ${tag(t.num)} &nbsp; · &nbsp; FREE BUILD</small>
 <h2>Layout workshop</h2><button id=browseModels>Browse all workshop shelves</button><p id=activeBrush></p>
 <input id=name maxlength=28 aria-label="Layout name">
 <label>Track gauge<select id=gauge>${gaugeOptions}</select></label>
 <details><summary>Change layout</summary><select id=template aria-label="Starting layout"></select><button id=applyScene>Replace scenery and track</button><p>Undo restores your previous layout.</p></details>
 <select id=brush hidden>${[...tools,...models].map(k=>'<option>'+k+'</option>').join('')}</select>
 <div id=palette>${[['Track',tools.slice(0,2)],['Edit',tools.slice(2)],...kit].map(([name,list],i)=>{let row='<div>'+list.map(k=>'<button data-tool="'+k+'">'+k+'</button>').join('')+'</div>';return i<3?'<h3>'+name+'</h3>'+row:'<details'+(list.includes(tool)?' open':'')+'><summary>'+safe(name)+' · '+list.length+'</summary>'+row+'</details>'}).join('')}</div>
 <p id=help></p>
 <div id=modelRow hidden><label>Turn <span id=turnSay></span><input id=propTurn type=range min=0 max=345 step=15 value=0></label><label>Scale <span id=scaleSay></span><input id=propScale type=range min=.5 max=2 step=.1 value=1></label></div>
 <div id=scaleRow hidden><label>Height<input id=propSize type=range min=.2 max=1.1 step=.05 value=".65"></label></div>
 <div id=trackRow><label>Track plan<select id=plan>${Object.keys(plans).map(k=>'<option>'+k+'</option>').join('')}</select></label><button id=layPlan>Lay this plan</button> <button id=ease>Ease tight corners</button></div>
 <button id=undo>Undo</button> <button id=redo>Redo</button> <button id=fit>Fit table</button>
 <h3>How good is this table</h3><div id=score></div><p id=stars></p>
 <button id=test>Test track</button> <button id=tryIt>Drive a test train</button><p id=trackReport></p>
 <details><summary>Real places</summary><p>Choose a location for the buildings, roads and railway guides. Importing a map replaces the scenery and keeps the running loop. Add landmarks afterwards.</p>
 <select id=place aria-label="Map location"><option value="51.5682, 0.4568">Basildon</option><option value="51.50073, -0.12463">London · Westminster</option><option value="48.85837, 2.29448">Paris · Champ de Mars</option><option value="">Custom coordinates</option></select>
 <input id=coords aria-label="Latitude and longitude" value="51.5682, 0.4568" placeholder="Latitude, longitude"><button id=fetch>Fetch 700 m map</button>
 <p>Or choose a small OpenStreetMap XML file</p><input type=file aria-label="Import OpenStreetMap file" id=file accept=".osm,.xml"></details><p id=status></p>
 <details><summary>Save and manage layout</summary><p>Changes save in this browser. Export a copy to keep it across devices.</p><button id=export>Export layout</button><p>Load layout</p><input type=file aria-label="Import layout" id=load accept=".json"><button id=empty>Clear scenery</button> <button id=reset>Restore preset</button></details>`
}
// Project the origin into the usable rectangle, leaving the HUD, dock and tools outside it.
function fit(){
 const w=innerWidth,h=innerHeight
 const pane=$('tools').hidden?null:$('tools').getBoundingClientRect?.()
 const edge=$('bar').getBoundingClientRect?.().top||h-60
 const top=($('clubInfo').getBoundingClientRect?.().bottom||60)+8
 const side=pane&&pane.width<w*.6
 const right=side?pane.left-10:w-8,bottom=pane&&!side?pane.top-8:edge-8
 const width=Math.max(100,right-8),height=Math.max(80,bottom-top)
 cam.fov=40;cam.far=450
 cam.setViewOffset(w,h,w/2-8-width/2,h/2-top-height/2,w,h)
 yaw=0;pitch=1.39;focus.set(0,0,0)
 const focal=h/(2*Math.tan(pi/9))
 dist=Math.max(8,focal*Math.max((t.hx+1)/width,(t.hz+1.5)/height)*2+t.hz*.2)
}
function drawer(){
 const hide=!$('tools').hidden
 $('tools').hidden=hide
 $('toggleTools').textContent=hide?'Tools':'Hide tools'
 $('toggleTools').setAttribute?.('aria-expanded',String(!hide))
 fit()
}
window.onresize=()=>{resize();if(mode==='Build')fit()}

// The two tables of Hall 3 were 32 by 18 and are now 24 by 44. A layout saved on the old shape is refitted: a stock one is
// laid again at the new size, and one the player has changed is narrowed to the new width and keeps its length.
for(let d of data)if(d.bay===9||d.bay===10){
 let [hx]=halfSize(d.bay),wide=p=>Math.abs(p[0])>hx-.55
 if(!d.points.some(wide)&&!(d.branches||[]).some(br=>br.pts.some(wide)))continue
 let stock=defaults[d.preset??d.style]?.points,r=v=>Math.round(v*100)/100
 if(stock&&!d.branches?.length&&JSON.stringify(d.points)===JSON.stringify(stock.map(([x,z])=>[r(x*16/12),r(z*9/7)]))){d.points=structuredClone(stock);delete d.lift;growBoard(d,d.bay)}
 else{
  const k=hx/16,slim=p=>[r(p[0]*k),p[1]]
  d.points=d.points.map(slim);for(let br of d.branches||[])br.pts=br.pts.map(slim)
  for(let o of d.items){o[1]=r(o[1]*k);if(o[0]==='road'||o[0]==='rail')o[3]=r(o[3]*k)}
  if(d.fault)d.fault[0]=r(d.fault[0]*k)
 }
 fitBoard(d,d.bay)
}
// A large table saved before layouts grew, and still on its stock track, grows now.
for(let d of data)if(d.bay>4&&d.lift==null&&!d.branches?.length&&JSON.stringify(d.points)===JSON.stringify(defaults[d.preset??d.style]?.points))growBoard(d,d.bay)
const tables=data.map(createTable),free=new V()
// A tree as a modeller makes one: a tapering trunk with a couple of boughs and a crown of foliage clumps, darker underneath.
// Small ones are scrub. About two in five are conifers.
const leafShades=[0x4a6a34,0x3d5c30,0x587338,0x66793a,0x35522f],barkShades=[0x5a4a3c,0x4c4036,0x6a5a48]
function tree(x,z,h=1.6){
 let was=skin,bark=barkShades[Math.floor(rnd()*3)],col=new T.Color(leafShades[Math.floor(rnd()*5)])
 const shade=k=>col.clone().multiplyScalar(k).getHex()
 if(h<.6){
  skin=LEAF;for(let i=0;i<2;i++)box(x+(rnd()-.5)*h*.5,h*(.28+i*.12),z+(rnd()-.5)*h*.5,h*(.9-i*.25),h*(.6+rnd()*.25),h*(.9-i*.25),shade(.85+rnd()*.3),rnd()*6,5)
  skin=was;return
 }
 if(rnd()<.4){
  skin=BARK;box(x,h*.3,z,h*.07,h*.6,h*.07,bark,0,1)
  skin=LEAF;for(let i=0;i<5;i++)box(x,h*(.3+i*.15),z,h*(.62-i*.11),h*(.42-i*.03),h*(.62-i*.11),shade(.62+i*.09),rnd()*6,2)
  skin=was;return
 }
 skin=BARK;box(x,h*.24,z,h*.085,h*.48,h*.085,bark,0,1)
 for(let i=0;i<3;i++){let a=i*2.1+rnd(),lean=.55+rnd()*.25;box(x+Math.sin(a)*h*.1,h*.5,z+Math.cos(a)*h*.1,h*.035,h*.3,h*.035,bark,a,0,lean)}
 skin=LEAF
 box(x,h*.74,z,h*.62,h*.5,h*.62,shade(1),rnd()*6,4)
 for(let i=0;i<5;i++){
  let a=i*1.257+rnd()*.6,r=h*(.2+rnd()*.1),y=h*(.56+rnd()*.2),size=h*(.4+rnd()*.14)
  box(x+Math.sin(a)*r,y,z+Math.cos(a)*r,size,size*(.75+rnd()*.2),size,shade(.72+(y/h-.56)*1.6+rnd()*.12),rnd()*6,4)
 }
 box(x+(rnd()-.5)*h*.12,h*.96,z+(rnd()-.5)*h*.12,h*.36,h*.3,h*.36,shade(1.16),rnd()*6,4)
 skin=was
}
function house(x,z,f=1,w=1.65,d=1.2){let h=.85*f;box(x,h/2,z,w,h,d,[0xb46748,0xe1bd86,0xf6e3c1][Math.floor(rnd()*3)])
for(let a of [-1,1]){box(x,h+.18,z+a*d*.25,w+.14,.09,d*.64,0x934733,0,0,a*.53)
for(let j=0;j<f;j++)for(let s of [-1,1]){box(x+s*w*.27,.48+j*.85,z+a*d*.505,.32,.4,.045,ivory);box(x+s*w*.27,.48+j*.85,z+a*d*.52,.26,.34,.04,glass)}}
box(x,.31,z+d*.52,.26,.62,.05,charcoal);box(x-.45,h+.45,z,.18,.62,.22,0x9a6348)}
// Dimensions in model metres, converted to table units at the vehicle root.
const S=.218,railTop=.099, sides=[-1,1]
const coal=0x161e24, iron=0x30383e, rim=0x849396, steelGrey=0x566369, brass=0xe0ac53, lining=0xffeed0
const spec={
 Electric:[15.8,5.07,'Essex Electric','86 079'], Diesel:[17.6,5.65,'Thames Diesel','47 619'],
 Freight:[18,5.8,'Thames Freight','66 197'], Steam:[12.6,3.94,'Essex Tank','1979'],
 Coach:[18.55,6.49], Wagon:[14.1,4.95]
}
const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.16,roughness:.34})
const satin=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.37})
const viewGlass=new T.MeshStandardMaterial({vertexColors:true,metalness:.36,roughness:.145})
const matt=new T.MeshStandardMaterial({vertexColors:true,roughness:.74})
const lampGlass=new T.MeshBasicMaterial({vertexColors:true})
function reflection(){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const ctx=c.getContext('2d'),gr=ctx.createLinearGradient(0,0,0,512)
 for(let [s,col] of [[0,'#859db1'],[.31,'#d5ecfa'],[.47,'#fff6d3'],[.5,'#596656'],[.54,'#2b3833'],[.58,'#6a734e'],[1,'#3e3c32']])gr.addColorStop(s,col)
 ctx.fillStyle=gr;ctx.fillRect(0,0,1024,512)
 for(let i=0;i<22;i++){ctx.fillStyle='#283637';ctx.fillRect(i*51,248-17*(i%4),25,46)}
 ctx.fillStyle='#fff';ctx.fillRect(48,116,193,79);ctx.fillRect(489,134,217,36)
 let tx=new T.CanvasTexture(c);tx.mapping=T.EquirectangularReflectionMapping;tx.colorSpace=T.SRGBColorSpace
 for(let [m,intensity] of [[enamel,.44],[satin,.8],[viewGlass,.64]]){m.envMap=tx;m.envMapIntensity=intensity}
}
reflection()
const cube=new T.BoxGeometry(), pipe=new T.CylinderGeometry(.5,.5,1,12), round=new T.CylinderGeometry(.5,.5,1,24), peg=new T.CylinderGeometry(.5,.5,1,6), sphere=new T.SphereGeometry(.5,12,8)
const panelCache=new Map()
function panelGeo(w,h,r){
 let key=[w,h,r].join()
 if(panelCache.has(key))return panelCache.get(key)
 let shape=new T.Shape(),a=w/2,b=h/2
 shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r);shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b);shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r);shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b)
 let g=new T.ExtrudeGeometry(shape,{depth:1,steps:1,bevelEnabled:false,curveSegments:4})
 g.translate(0,0,-.5);panelCache.set(key,g);return g
}
// Rounded carriage cross sections, swept around the length and across the roof.
function shell(rings){
 const pp=[],ii=[],n=24
 for(let j=0;j<rings.length;j++){
  let [y,l,w,r]=rings[j];r=Math.min(r,w,l)
  for(let k=0;k<4;k++)for(let b=0;b<6;b++){
   let a=pi/2*(k+b/5),i=j*n+k*6+b,next=j*n+(k*6+b+1)%n
   pp.push((k===0||k===3?1:-1)*(l-r)+Math.cos(a)*r,y,(k<2?1:-1)*(w-r)+Math.sin(a)*r)
   if(j>0)ii.push(i-n,i,next,next,next-n,i-n)
  }
 }
 let off=(rings.length-1)*n
 for(let i=1;i<n-1;i++)ii.push(0,i,i+1,off,off+i+1,off+i)
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setIndex(ii);g.computeVertexNormals();return g
}
const unitY=new V(0,1,0)
class Kit{
 constructor(group){this.g=group;this.parts=new Map}
 add(geo,x,y,z,w,h,d,c,m=matt,ay=0,ax=0,az=0,q){
  let item=this.parts.get(m)
  if(!item){item={pos:[],norm:[],col:[],idx:[]};this.parts.set(m,item)}
  let {pos,norm,col,idx}=item,base=pos.length/3
  let {position:P,normal:N}=geo.attributes,co=new T.Color(c),vec=new V
  let rot=q||new T.Quaternion().setFromEuler(new T.Euler(ax,ay,az,'YXZ'))
  for(let j=0;j<P.count;j++){
   vec.set(P.getX(j)*w,P.getY(j)*h,P.getZ(j)*d).applyQuaternion(rot)
   pos.push(vec.x+x,vec.y+y,vec.z+z)
   vec.set(N.getX(j)/w,N.getY(j)/h,N.getZ(j)/d).normalize().applyQuaternion(rot)
   norm.push(vec.x,vec.y,vec.z);col.push(co.r,co.g,co.b)
  }
  if(geo.index){for(let j of geo.index.array)idx.push(base+j)}else for(let j=0;j<P.count;j++)idx.push(base+j)
 }
 B(x,y,z,w,h,d,c,m,ay,ax,az){this.add(cube,x,y,z,w,h,d,c,m,ay,ax,az)}
 P(x,y,z,w,h,d,r,c,m,ang=0){this.add(panelGeo(w,h,r),x,y,z,1,1,d,c,m,ang)}
 C(x,y,z,r,length,c,axis='y',m=satin){this.add(r>.23?round:r<.08?peg:pipe,x,y,z,2*r,length,2*r,c,m,0,axis==='z'?pi/2:0,axis==='x'?pi/2:0)}
 ball(x,y,z,w,h,d,c,m=satin){this.add(sphere,x,y,z,w,h,d,c,m)}
 rod(a,b,r,c,m=satin){
  let d=new V(...b).sub(new V(...a)),len=d.length(),q=new T.Quaternion().setFromUnitVectors(unitY,d.normalize())
  this.add(r<.08?peg:pipe,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r*2,len,r*2,c,m,0,0,0,q)
 }
 skin(rings,c,m=enamel){let geom=shell(rings);this.add(geom,0,0,0,1,1,1,c,m);geom.dispose()}
 finish(){
  for(let [m,{pos,norm,col,idx}] of this.parts){
   let geo=new T.BufferGeometry
   for(let [name,a] of [['position',pos],['normal',norm],['color',col]])geo.setAttribute(name,new T.Float32BufferAttribute(a,3))
   geo.setIndex(idx);let obj=new T.Mesh(geo,m);obj.castShadow=m!==lampGlass;obj.receiveShadow=true;obj.userData.part=true;this.g.add(obj)
  }
  this.parts.clear()
 }
}
function printMark(group,text,x,y,z,w,h,ang,color='#fff5d8',bg){
 let c=document.createElement('canvas');c.width=768;c.height=Math.max(54,Math.round(768*h/w))
 let ctx=c.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)}
 ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.floor(c.height*.88)+'px Arial'
 ctx.fillText(text,384,c.height*.53,740)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 m.position.set(x,y,z);m.rotation.y=ang;group.add(m)
}
function bogie(parent,x,heavy=false){
 let g=new T.Group;parent.add(g);g.position.x=x
 let k=new Kit(g),span=heavy?1.46:1.13
 k.B(0,.77,0,span*2+.4,.37,1.84,coal)
 for(let j of heavy?[-span,0,span]:[-span,span]){
  k.C(j,.43,0,.115,2.04,iron,'z')
  for(let s of sides){
   k.C(j,.43,s*.72,.431,.17,0x4c5050,'z')
   k.C(j,.43,s*.661,.46,.037,0x272e32,'z')
   k.C(j,.43,s*.813,.35,.043,coal,'z')
   k.C(j,.43,s*.843,.195,.046,steelGrey,'z')
   k.B(j,.505,s*.99,.51,.41,.24,iron)
   k.C(j,.456,s*1.13,.164,.112,0x51585a,'z')
   k.C(j,.456,s*1.195,.077,.035,coal,'z')
   for(let n of [-1,1])k.C(j+n*.18,.63,s*1.14,.034,.025,rim,'z')
  }
 }
 for(let s of sides){
  k.B(0,.752,s*1.025,span*2+.86,.235,.232,0x313b40)
  k.B(0,.89,s*1.03,span*2+.8,.045,.255,steelGrey)
  for(let a of sides){
   for(let i=0;i<5;i++)k.C(a*.54,.465+i*.063,s*1.02,.17,.043,steelGrey)
   k.B(a*.54,.405,s*1.02,.44,.075,.31,iron)
   k.rod([a*.4,.43,s*1.18],[a*.97,.82,s*1.18],.042,0x9b8f74)
  }
 }
 // The running gear is under the body, whose shadow covers its own.
 k.finish();g.traverse(o=>{o.castShadow=false});return g
}
function underframe(k,l,body,coach){
 k.B(0,1.03,0,l*2-.15,.24,2.52,0x202b30)
 k.B(0,.65,0,l*.71,.63,1.8,iron)
 for(let a of sides){
  k.B(0,1.105,1.32*a,2*l-.12,.12,.08,iron)
  for(let n=-2;n<=2;n++){let u=n*l*.148
   k.B(u,.655,a*.957,l*.139,.594,.18,n%2?0x374247:0x293338)
   k.B(u,.86,a*1.052,.23,.024,.024,rim)
   if(n%2)for(let j=0;j<5;j++)k.B(u,.45+j*.066,a*1.06,l*.115,.032,.017,coal)
  }
  k.C(0,.88,a*1.173,.055,l*.82,0x495457,'x')
  k.B(a*l,1.035,0,.16,.29,2.55,coal)
  k.B(a*(l+.245),.86,0,.6,.16,.2,iron)
  for(let s of sides){
   k.C(a*(l+.193),1,s*.88,.105,.39,0x212424,'x')
   k.C(a*(l+.377),1,s*.88,.205,.088,0x303737,'x')
   k.rod([a*(l+.08),1,s*.37],[a*(l+.25),.58,s*.29],.044,coal)
   k.B(a*(l+.25),.62,s*.29,.094,.09,.13,s>0?0xb42f20:0xd9b43b)
  }
  if(coach){
   k.B(a*(l+.12),2.31,0,.3,2.28,1.32,coal)
   for(let j=0;j<4;j++)k.B(a*(l+.04+j*.105),2.31,0,.063,2.31,1.4,iron)
  }
 }
}
function roof(k,l,coach){
 let h=coach?3.43:3.53
 k.skin([[h-.05,l-.004,1.387,.23],[h,l+.005,1.409,.24],[h+.04,l,1.411,.24]],0x4f5858,satin)
 let rings=[]
 for(let j=0;j<=9;j++){let a=j*pi/18;rings.push([h+.036+Math.sin(a)*.426,l-.02-.14*(1-Math.cos(a)),.84+.56*Math.cos(a),.22])}
 k.skin(rings,coach?0xa5adae:0x989e9d,satin)
 for(let a of sides)k.B(0,h+.038,a*1.409,2*l-.51,.026,.017,0xc9c7bc,satin)
}
function vent(k,x,y,len,w){
 k.B(x,y,0,len,.103,w,0x424d51,satin)
 k.B(x,y+.06,0,len-.08,.02,w-.095,coal)
 for(let u=-len/2+.07;u<len/2-.04;u+=.092)k.B(x+u,y+.088,0,.04,.046,w-.13,rim,satin)
}
function pantograph(k,x,a,up){
 let y=4.18
 for(let s of sides){
  for(let i of sides){k.C(x+i*.82,4.06,s*.52,.105,.21,0x603b27);for(let j=0;j<3;j++)k.C(x+i*.82,4.01+.053*j,s*.52,.146,.027,0x8f5542)}
  k.B(x,y,s*.52,2.04,.081,.078,iron,satin)
 }
 for(let e of sides)k.B(x+e*.78,y,0,.09,.092,1.2,steelGrey,satin)
 let x0=x-.74*a,x1=x+(up?.26:.89)*a,x2=x-(up?.57:.7)*a,h=up?1.21:.16
 k.rod([x0,y+.03,0],[x1,y+h,0],.072,iron)
 k.C(x1,y+h,0,.09,.83,steelGrey,'z')
 for(let s of sides){
  k.rod([x1,y+h,s*.37],[x2,y+2*h,s*.62],.037,iron)
  k.rod([x0,y+.04,s*.42],[x1-.18*a,y+h-.08,s*.31],.029,steelGrey)
  k.C(x2+s*.115,y+h*2+.08,0,.031,1.72,iron,'z')
  for(let b of sides)k.rod([x2+s*.115,y+2*h+.08,b*.86],[x2+s*.115,y+2*h-.09,b*1.1],.026,iron)
 }
 k.C(x2,y+h*2,0,.049,1.4,steelGrey,'z')
}
function windowPane(k,x,y,z,w,h,ang=0){
 let normX=Math.sin(ang),normZ=Math.cos(ang),r=Math.min(.096,w*.19)
 k.P(x,y,z,w,h,.044,r,0x111b20,matt,ang)
 k.P(x+normX*.025,y,z+normZ*.025,w-.084,h-.09,.025,r*.8,0x173541,viewGlass,ang)
 k.P(x+normX*.039,y+h*.371,z+normZ*.039,w-.115,.032,.009,.009,0x59747b,viewGlass,ang)
}
function entry(k,x,s,color){
 k.P(x,2.28,s*1.409,.848,2.203,.026,.045,0x421e1d)
 k.P(x,2.28,s*1.427,.8,2.153,.026,.04,color,enamel)
 windowPane(k,x,2.881,s*1.45,.602,.853,s<0?pi:0)
 for(let a of sides){
  let u=x+a*.476
  k.C(u,1.964,s*1.47,.018,1.19,rim)
  for(let b of sides)k.C(u,1.964+b*.58,s*1.437,.025,.086,rim,'z')
 }
 k.B(x+.229,2.203,s*1.467,.19,.05,.043,lining,satin)
 for(let i=0;i<3;i++)k.B(x,.641+i*.205,s*1.307,.87,.058,.35,steelGrey,satin)
}
function passenger(k,l,c,i){
 k.skin([[1.12,l-.04,1.307,.16],[1.17,l,1.38,.18],[1.29,l,1.4,.18],[3.46,l,1.4,.18]],c)
 roof(k,l,true)
 for(let a of sides){
  vent(k,a*(l-2.8),3.925,1.25,1.17)
  k.B(0,1.477,a*1.408,2*l-.4,.097,.023,lining)
  k.B(0,2.67,a*1.405,2*l-3.24,1.486,.018,0x112128)
  for(let j=-4;j<=4;j++){
   let x=j*1.657
   windowPane(k,x,2.666,a*1.429,1.59,1.359,a<0?pi:0)
   k.B(x,3.083,a*1.474,1.525,.041,.022,iron,satin)
  }
  for(let s of sides){
   entry(k,s*(l-.97),a,c)
   k.B(s*(l-1.656),2.671,a*1.428,.1,1.49,.024,ivory)
  }
  let ang=a===1?0:pi
  printMark(k.g,'B A S I L D O N    •    E S S E X',0,1.733,a*1.431,3.27,.286,ang)
  printMark(k.g,'2',7.84,2.281,a*1.424,.22,.31,ang)
  printMark(k.g,'BM   10'+(40+i),-5.82,1.733,a*1.421,1.23,.189,ang)
 }
}
function powerUnit(k,l,c,kind){
 const electric=kind==='Electric',code=spec[kind][3]
 k.skin([[1.09,l-.09,1.315,.227],[1.16,l-.003,1.392,.25],[1.22,l,1.4,.25],[3.541,l,1.4,.25]],c)
 k.skin([[1.43,l+.012,1.41,.25],[1.443,l+.012,1.41,.25],[1.545,l+.012,1.41,.25],[1.55,l+.012,1.41,.25]],lining)
 roof(k,l,false)
 for(let s of sides){
  let ang=s<0?pi:0
  for(let a of sides){
   entry(k,a*(l-2.312),s,c)
   windowPane(k,a*(l-.996),2.892,s*1.417,1.292,1.015,ang)
   k.B(a*(l-1.156),2.89,s*1.462,.038,.942,.015,steelGrey,satin)
   printMark(k.g,a>0?'1':'2',a*(l-1.28),1.85,s*1.42,.23,.252,ang)
  }
  let w=l-3.043
  k.P(0,3.165,1.421*s,2*w,.51,.044,.061,coal)
  for(let j=0;j<6;j++)k.B(0,2.974+j*.078,s*1.464,w*2-.1,.039,.055,0x586269,satin)
  for(let j=-3;j<=3;j++)k.B(j*w/3,3.167,s*1.478,.036,.512,.036,iron)
  if(electric){
   for(let j of [-1,0,1])windowPane(k,j*3.52,2.552,s*1.414,1.352,.552,ang)
  }else for(let a of sides){
   k.B(a*(w-1.6),2.322,s*1.42,3.076,1.059,.068,coal)
   for(let j=0;j<12;j++)k.B(a*(w-1.6),1.849+j*.085,s*1.478,3,.028,.047,steelGrey,satin)
  }
  // Lined body, wing emblem and applied fleet numerals.
  printMark(k.g,'B M R C',.28*s,1.945,s*1.419,2.633,.535,ang)
  for(let j=-1;j<=1;j++)k.B(s*(-1.499+j*.073),1.94+j*.091,s*1.427,.7-Math.abs(j)*.157,.063,.03,lining)
  if(electric){
   printMark(k.g,code,3.996*s,1.795,s*1.426,1.24,.287,ang)
   printMark(k.g,'  BASILDON  ',-3.432*s,1.928,s*1.429,1.71,.31,ang,'#ffdc95','#1d2625')
  }else printMark(k.g,code,.09,2.53,s*1.422,1.32,.32,ang)
  for(let j=0;j<6;j++)k.B(-w+.17*j,1.28,s*1.41,.106,.042,.02,lining)
  let f=l*s
  if(!electric)k.P(f,2.347,0,2.472,2.251,.034,.16,0xf9ae1c,enamel,s*pi/2)
  for(let a of sides){
   windowPane(k,(l+.041)*s,2.882,a*.568,1.082,1.003,s*pi/2)
   k.rod([s*(l+.116),2.348,a*.815],[s*(l+.128),2.747,a*.444],.018,coal)
   k.rod([s*(l+.13),2.471,a*.266],[s*(l+.13),3.06,a*.643],.024,coal)
   k.P((l+.051)*s,1.82,a*.882,.531,.39,.068,.096,coal,matt,s*pi/2)
   k.C(s*(l+.102),1.822,a*.932,.148,.078,rim,'x')
   k.C(s*(l+.159),1.822,a*.932,.116,.046,s>0?0xfffada:0x8a1010,'x',lampGlass)
   k.C(s*(l+.139),1.823,a*.695,.061,.048,s>0?0x6f1313:0xff2511,'x',lampGlass)
   k.rod([s*(l+.083),2.229,a*.09],[s*(l+.083),2.229,a*1.078],.016,rim)
   k.C(s*(l-.493),3.994,a*.316,.073,.438,iron,'x')
  }
  k.C(s*(l-.016),3.644,0,.19,.165,coal,'x')
  k.C(s*(l+.082),3.644,0,.135,.044,s>0?0xfff4d2:0x696659,'x',lampGlass)
  printMark(k.g,code,s*(l+.083),1.758,0,.986,.259,s*pi/2,electric?'#fff7db':'#222')
  if(electric){
   pantograph(k,s*(l-2.562),-s,s<0)
   k.C(0,4.119,s*.659,.027,l*1.436,0x80452c,'x')
   for(let j=-3;j<=3;j++)k.C(j*1.426,4.066,s*.659,.057,.171,0x6e372b)
  }else{
   for(let j of [1.21,2.88]){
    k.C(j*s,4.011,0,.682,.134,steelGrey);k.C(j*s,4.082,0,.626,.044,coal)
    for(let n=0;n<9;n++)k.B(j*s,4.118,0,1.19,.026,.043,rim,satin,n*pi/9)
    k.C(j*s,4.14,0,.174,.05,rim)
   }
   vent(k,(l-2.39)*s,4.009,1.85,1.27)
  }
 }
 if(electric)vent(k,0,4.011,3.04,1.032)
 else k.B(0,4.043,0,.77,.122,1.32,coal)
}
function container(k,l,c,i){
 let tone=i%2?c:0x235366
 k.B(0,2.44,0,l*2-.12,2.59,2.47,tone,enamel)
 for(let s of sides){
  for(let j=-l+.22;j<l-.1;j+=.37)k.B(j,2.443,s*1.245,.128,2.47,.054,tone,enamel)
  for(let a of sides){
   k.B(0,2.441+a*1.243,1.275*s,l*2,.115,.07,iron)
   k.B(a*(l-.118),2.437,1.255*s,.154,2.586,.093,tone)
   k.C((l-.014)*s,2.442,a*.828,.031,2.38,rim)
  }
  printMark(k.g,'B M R C    F R E I G H T',0,2.481,s*1.292,6.31,.893,s<0?pi:0)
 }
}
function tank(k,l,c){
 k.B(0,1.27,0,l*2-.2,.4,1.38,iron);k.B(0,1.51,0,l*2,.22,2.749,coal)
 k.C(1,2.403,0,1.01,7.575,c,'x',enamel)
 k.C(4.95,2.403,0,1.024,2.473,coal,'x')
 for(let x of [-2,-.114,1.91,3.68])k.C(x,2.403,0,1.037,.092,brass,'x')
 k.C(6.208,2.403,0,.882,.126,0x30383c,'x')
 k.C(6.288,2.403,0,.802,.074,coal,'x')
 k.C(6.371,2.403,0,.166,.127,brass,'x')
 k.B(6.425,2.403,0,.08,.066,.91,rim)
 for(let n=0;n<12;n++)k.C(6.32,2.403+.755*Math.sin(n*pi/6),.755*Math.cos(n*pi/6),.044,.05,rim,'x')
 for(let [x,y,r,col] of [[5.24,3.751,.418,coal],[1.29,3.397,.48,brass],[-.767,3.393,.38,c]]){
  k.C(x,y,0,r,.913,col)
  k.C(x,y+.402,0,r+.109,.143,col)
  k.C(x,y+.492,0,r-.055,.04,coal)
 }
 k.B(-3.683,2.646,0,3.33,2.346,2.586,c,enamel)
 k.B(-5.71,2.128,0,1.107,1.748,2.603,c,enamel)
 for(let j=0;j<15;j++)k.ball(-5.47-.59*Math.abs(Math.sin(j)),3.039,Math.sin(9*j)*1.08,.41,.42,.441,coal)
 k.B(-3.662,3.87,0,3.72,.173,2.916,coal)
 for(let s of sides){
  k.B(.71,2,s*1.048,5.78,1.164,.493,c,enamel)
  k.B(.71,2.561,s*1.308,5.794,.06,.055,brass)
  k.C(1.20,2.81,s*1.053,.035,8.491,brass,'x')
  for(let i of [-4.344,-3.283])windowPane(k,i,3.211,s*1.298,.84,.951,s===1?0:pi)
  printMark(k.g,' 1979 ',-3.66,2.079,s*1.313,1.45,.495,s===1?0:pi,'#ffdf8a','#292622')
  printMark(k.g,'B M R C',.839,2.05,s*1.31,2.48,.512,s===1?0:pi,'#ffdf8a')
  k.B(l*s,1.162,0,.18,.43,2.753,0xae241d)
  k.C((l+.16)*s,1.684,.775*s,.132,.21,0xffeab8,'x',lampGlass)
  k.C(3.662,.883,s*1.115,.406,1.3,coal,'x')
 }
}
function drivers(car){
 const wheels=[],rods=[]
 for(let x of [-1.79,0,1.79]){
  let g=new T.Group;g.position.set(x,.856,0);car.add(g);let k=new Kit(g)
  for(let s of sides){
   k.C(0,0,s*.726,.856,.17,rim,'z');k.C(0,0,s*.814,.779,.059,coal,'z')
   for(let j=0;j<9;j++)k.B(0,0,s*.861,1.497,.071,.092,0xa23624,enamel,0,0,j*pi/9)
   k.C(0,0,s*.931,.23,.121,0x9f281b,'z')
   k.C(0,.492*s,s*.97,.143,.162,steelGrey,'z')
  }
  k.finish();wheels.push(g)
 }
 for(let s of sides){
  let g=new T.Group;car.add(g);let k=new Kit(g);k.B(0,0,1.093*s,3.716,.149,.133,rim,satin)
  for(let x of [-1.79,0,1.79])k.C(x,0,1.188*s,.111,.105,brass,'z')
  k.finish();rods.push(g)
 }
 car.userData.gear={wheels,rods}
}
function stock(t){
 t.cars=[];let {stock:kind,paint:c,count}=t.d
 let types=Array.from({length:count+1},(_,i)=>i?(t.d.trailer||(kind==='Freight'?'Wagon':'Coach')):kind)
 for(let [i,type] of types.entries()){
  let car=new T.Group;car.scale.set(t.size,t.size,Math.min(t.size,t.width*1.21));t.fleet.add(car);t.cars.push(car)
  const [len,half]=spec[type],l=len/2,coach=type==='Coach'
  let k=new Kit(car)
  if(type!=="Steam")underframe(k,l,c,coach)
  if(coach)passenger(k,l,c,i)
  else if(type==='Steam'){tank(k,l,c);drivers(car)}
  else if(type==='Wagon')container(k,l,c,i)
  else powerUnit(k,l,c,type)
  k.finish()
  car.userData.l=l*t.size;car.userData.axle=half*t.size;car.userData.type=type
  car.userData.trucks=sides.map(a=>{
    let b=bogie(car,a*half,type==='Diesel'||type==='Freight')
    b.scale.z=t.width/car.scale.z
    return b
   })
 }
 t.links=[]
 for(let i=1;i<t.cars.length;i++){
  let m=new T.Mesh(cube,linkMat);t.fleet.add(m);t.links.push(m)
 }
}
const linkMat=new T.MeshStandardMaterial({color:0x1c2225,roughness:.9})
function onTrack(q,d){return q.rail.getPointAt(mod(d,q.railLen)/q.railLen)}
function pose(q,d,car){
 let {axle,l}=car.userData,a=onTrack(q,d-axle),b=onTrack(q,d+axle)
 let fix=(2*axle-a.distanceTo(b))*.55
 if(fix>.0001){a=onTrack(q,d-axle-fix);b=onTrack(q,d+axle+fix)}
 let centre=a.clone().lerp(b,.5),f=b.clone().sub(a).normalize()
 return {d,centre,f,angle:-Math.atan2(f.z,f.x),nose:centre.clone().addScaledVector(f,l),tail:centre.clone().addScaledVector(f,-l),ends:[a,b],arm:axle+fix}
}
function runTrain(q){
 let prev
 for(let [i,car] of q.cars.entries()){
  const {l,trucks,gear,type}=car.userData
  let d=i?prev.d-q.cars[i-1].userData.l-l-.21:q.distance,p=pose(q,d,car)
  if(i){
   for(let j=0;j<4;j++){
    let axis=prev.f.clone().add(p.f).normalize()
    let turn=Math.sqrt(Math.max(0,(1-p.f.dot(prev.f))/2))
    let desired=.192+turn*.447
    let gap=prev.tail.clone().sub(p.nose).dot(axis)
    d+=clamp(gap-desired,-.35,.35)
    p=pose(q,d,car)
   }
   let m=q.links[i-1],ab=prev.tail.clone().sub(p.nose)
   m.position.copy(prev.tail).lerp(p.nose,.5);m.position.y=railTop+(type==='Coach'&&i>1?.48:.194)
   m.scale.set(ab.length()+.059,type==='Coach'&&i>1?.438:.06,type==='Coach'&&i>1?.212:.065)
   m.rotation.y=-Math.atan2(ab.z,ab.x)
  }
  // A derailed train lies skewed and tipped beside the line.
  let off=q.held&&['sharp','derail'].includes(q.d.fault?.[2]),side=i%2?1:-1
  car.position.copy(p.centre);car.position.y=railTop+(off?.05:0);car.rotation.set(off?.42*side:q.speed>.85*curveLimit(radiusAt(q,d))?Math.sin(performance.now()/45+i)*.05:0,p.angle+(off?.16*side:0),0,'YXZ')
  trucks.forEach((truck,j)=>{
   let v=q.rail.getTangentAt(mod(d+sides[j]*p.arm,q.railLen)/q.railLen)
   truck.rotation.y=-Math.atan2(v.z,v.x)-p.angle
   truck.position.x=sides[j]*p.ends[0].distanceTo(p.ends[1])*.5/q.size
  })
  if(gear){
   let a=-q.travel/(q.size*.856)
   for(let w of gear.wheels)w.rotation.z=a
   gear.rods.forEach((g,i)=>g.position.set(-.492*Math.sin(a)*sides[i],.856+.492*Math.cos(a)*sides[i],0))
  }
  prev=p
 }
}
function terrainTexture(kind){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=512
 let b=canvas.getContext('2d')
 b.fillStyle=kind===2?'#b9aa80':kind?'#7d766b':'#6f8246';b.fillRect(0,0,512,512)
 if(kind===2){
  // Dry ground: pale sand with darker damp patches, grit and a few tufts.
  for(let i=0;i<300;i++){b.fillStyle=['#a3946c22','#c9bb9020','#8f85621c','#7f84501a'][i%4];let w=30+rnd()*90,h=24+rnd()*70;b.fillRect(rnd()*512-w/2,rnd()*512-h/2,w,h)}
  for(let i=0;i<40000;i++){b.fillStyle=['#8d7f5e50','#d6c9a048','#6f664e40','#a89a7240','#66703c30'][i%5];b.fillRect(rnd()*512,rnd()*512,1+rnd()*1.6,1+rnd()*1.6)}
 }else if(!kind){
  // Static grass is never one green: darker and lusher patches, dry straw and a little bare earth, then the fibres.
  for(let i=0;i<340;i++){
   b.fillStyle=['#4f6a3324','#5f7a3a26','#8c8a4d20','#7a6c4a1c','#3f5a2c20','#93a05218'][i%6]
   let w=30+rnd()*90,h=24+rnd()*70;b.fillRect(rnd()*512-w/2,rnd()*512-h/2,w,h)
  }
  for(let i=0;i<52000;i++){
   b.fillStyle=['#8fa0503a','#3c5a2650','#b7b06a34','#2f4d2430','#77803c38','#5e7a3440'][i%6]
   b.fillRect(rnd()*512,rnd()*512,1.4,1+rnd()*4)
  }
 }else for(let i=0;i<65536;i++){
  b.fillStyle=['#5c5245a0','#aca394a8','#4f4642b3','#857a6e','#989389'][i%5]
  b.fillRect(rnd()*512,rnd()*512,rnd()*6,rnd()*6)
 }
 let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=8
 if(kind!==true&&kind!==1)tx.repeat.set(5,3)
 return tx
}
const turf=new T.MeshStandardMaterial({map:terrainTexture(false),roughness:1}),sand=new T.MeshStandardMaterial({map:terrainTexture(2),roughness:1}),ballast=new T.MeshStandardMaterial({map:terrainTexture(true),roughness:1})
function soil(style){
 let m=new T.Mesh(new T.PlaneGeometry(2*HX-.05,2*HZ-.05,4*HX,4*HZ),style===2?sand:turf);m.rotation.x=-pi/2;m.position.y=.002;m.userData.ground=true;m.receiveShadow=true;root.add(m)
}
// Sleepers, rails and ballast along a run of [point, tangent] pairs spaced a sleeper apart.
function lay(t,run,lift){
 let last=[],pp=[],uv=[],ii=[],n=run.length-1
 for(let j=0;j<=n;j++){
  let [p,v]=run[j],ang=-Math.atan2(v.z,v.x)
  if(j<n)box(p.x,.051,p.z,.064,.042,.567*t.width/S,[0x68513f,0x5d4839,0x58483a,0x766150][j%4],ang)
  for(let [w,y] of [[-.418,.003],[-.31,.043],[.31,.043],[.418,.003]]){
   pp.push(p.x-v.z*w,y+lift,p.z+v.x*w);uv.push(j*.08,w/1.8)
  }
  if(j&&(t.d.blank||!t.d.water||Math.abs(p.x+5.29)>1.28))for(let u=0;u<3;u++){let k=j*4+u;ii.push(k-4,k-3,k,k,k-3,k+1)}
  for(let k of [1,-1]){
   let q=p.clone().add(new V(-v.z,0,v.x).multiplyScalar(k*.7175*t.width))
   if(j){line(last[k],q,.079,.029,.025,0x604937);line(last[k],q,.094,.019,.01,0xb7b2a4)}
   if(j<n)box(q.x,.075,q.z,.047,.013,.078,0x42372d,ang)
   last[k]=q
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ii);g.computeVertexNormals()
 let m=new T.Mesh(g,ballast);m.receiveShadow=true;m.userData.ground=true;root.add(m)
}
function track(t){
 let path=t.path=curve(t.d.points),n=Math.ceil((t.len=path.getLength())/.144)
 t.travel??=0
 lay(t,Array.from({length:n+1},(_,j)=>[path.getPointAt(j/n),path.getTangentAt(j/n)]),0)
 for(let br of t.d.branches||[]){
  // A branch is laid from the point before it leaves to the point after it rejoins, which is where its curve differs from the main line.
  let pts=routePoints(t.d,[br]),c=curve(pts),N=pts.length,m=br.pts.length,from=(N-m-2)/N,span=(m+3)/N,steps=(m+3)*48,run=[],gone=1,prev
  for(let k=0;k<=steps;k++){
   let u=(from+span*k/steps)%1,p=c.getPoint(u)
   if(prev)gone+=prev.distanceTo(p)
   if(gone>=.144){run.push([p,c.getTangent(u)]);gone=0}
   prev=p
  }
  lay(t,run,.004)
 }
 setRoute(t)
}
function station(name){
 let blue=0x1d4851,brick=0x995d40
 box(1,.141,3.526,8,.282,1.858,0x817569)
 box(1,.294,3.526,8.015,.04,1.878,0xcac2ae)
 for(let i=0;i<40;i++){
  let x=-2.9+i*.2
  box(x,.318,4.389,.194,.024,.148,0xfff2d6)
  box(x,.197,4.459,.194,.028,.017,0x554d44)
 }
 box(1,.319,4.214,7.99,.012,.037,0xe1bd49)
 box(1,.969,3.004,4.611,1.302,1.4,0xce9d71)
 for(let j=0;j<8;j++){let x=-.991+j*.56
  box(x,1.038,3.715,.441,.818,.047,ivory)
  box(x,1.038,3.739,.386,.753,.042,glass)
  box(x,1.038,3.764,.021,.76,.023,ivory);box(x,1.178,3.763,.4,.025,.021,ivory)
 }
 for(let j of [-1.23,.46,1.56,3.25])box(j,.962,3.768,.129,1.282,.125,brick)
 box(1,.86,3.777,.84,1.103,.072,blue)
 for(let a of sides){
  box(1+a*.195,.9,3.821,.345,.96,.016,glass)
  box(1+a*.195,.566,3.835,.341,.292,.022,blue)
  box(1,1.834,3+a*.426,4.985,.126,1.038,0x9d4326,0,0,a*.47)
  for(let j=0;j<13;j++)box(1,2.117-j*.036,3+a*(j*.071),4.99,.037,.063,0xb75531,0,0,a*.47)
  for(let j=0;j<58;j++)box(-1.45+j*.086,1.884,3+a*.429,.009,.041,1.012,0x783827,0,0,a*.47)
  box(1+a*1.61,2.057,3.12,.233,.781,.254,brick)
  box(1+a*1.61,2.431,3.12,.294,.083,.314,0xdebd98)
 }
 box(1,1.493,3.986,4.923,.078,.748,blue)
 for(let i=0;i<=47;i++)box(-1.426+i*.103,1.541,3.981,.019,.022,.748,0x4f7577)
 for(let x of [-1.252,-.114,2.084,3.23]){
  box(x,.857,4.105,.069,1.216,.069,blue)
  box(x,.42,4.105,.124,.213,.124,blue)
  for(let a of sides)box(x+a*.122,1.335,4.105,.038,.361,.046,blue,0,0,0,-a*.775)
 }
 sign(name,1,1.597,4.37,1.742,.301)
 for(let i of [-2.3,4.35]){
  for(let a of sides)box(i+a*.407,.922,3.731,.045,1.196,.045,charcoal)
  sign(name,i,1.456,3.797,1.396,.291)
  box(i,.543,3.893,.912,.068,.27,oak)
  for(let a of sides)box(i+a*.352,.43,3.893,.061,.24,.171,iron)
 }
 for(let [i,x] of [-2.7,-2.22,-1.78,-.76,-.56,.324,1.49,2.772,3.676,3.842,4.486].entries()){
  let z=3.985+Math.cos(16*i)*.079,c=[0x5c5945,0xc33921,0xe1aa48,0x236684,0x3e4657][i%5],skin=[0xd6a572,0x9a633e,0xd59162][i%3]
  for(let a of sides){
   box(x+a*.022,.402,z,.035,.178,.044,charcoal,0,1)
   box(x+a*.022,.324,z+.013,.037,.024,.066,coal)
   box(x+a*.055,.526,z,.029,.138,.034,c,0,1,-.12*a)
   box(x+a*.055,.45,z,.032,.039,.037,skin,0,3)
  }
  box(x,.538,z,.106,.169,.08,c,0,1);box(x,.655,z,.074,.09,.079,skin,0,3)
  box(x,.684,z-.006,.081,.054,.084,i%2?0x4f3321:0x392c25,0,3)
  if(i%3===0)box(x+.063,.412,z,.042,.069,.099,oak)
 }
}
function build(t){dimensions(t);HX=t.hx;HZ=t.hz;let {g,d}=t;t.haz=t.report=null;if(t.mark)g.remove(t.mark);if(t.fleet)g.remove(t.fleet);clear(g);seed=287+d.style;begin(g);box(0,-.32,0,2*HX,.59,2*HZ,oak);box(0,-.068,0,2*HX-.04,.12,2*HZ-.04,d.style===2?0xb3a67a:0x6f8246)
for(let a of [-1,1])for(let b of [-1,1])box(a*(HX-1),-1.8,b*(HZ-1),.4,2.5,.4,oak)
// The control box on the front of the table: click it in Build to drive the train.
{let x=ctlX(HX),z=HZ+.42
 box(x,-.22,z,1.9,.5,.8,0x24393b);box(x,.045,z,1.9,.05,.8,0x3a5557)
 box(x-.5,.14,z,.34,.16,.34,0xd9412f,0,1);box(x+.1,.2,z,.07,.3,.07,0xe8e2d2,0,0,.5);box(x+.1,.36,z-.08,.16,.1,.16,0xffc455,0,3)
 box(x+.62,.1,z-.15,.14,.08,.14,0x58c96b,0,1);box(x+.62,.1,z+.15,.14,.08,.14,0xffc455,0,1)
 sign('DRIVE',x,-.22,z+.41,1.5,.3,'#102e31','#fbd88e')}
boardRim(d,t.num)
scenic=true
soil(d.style);track(t);wireRun(t)
if(!d.blank&&d.water)waterway(t)
if(!d.blank&&d.tunnel)ridge(t)
if(!d.blank){
lift=d.lift||0
station(d.name)
scenicFinish(d.water)
clock(2.552,1.554,4.397,.168)
lift=0
if(!d.style){brooke(0,-1.25,1)
box(0,.018,1,14,.035,1.64,0x62676b)
for(let i=-6;i<=6;i++)box(i,.04,1,.44,.02,.04,ivory)
skin=PLAIN;box(-3,.51,1.29,1.64,.93,.56,0xc5201c);skin=null;for(let i=0;i<5;i++)for(let y of [.36,.78])box(-3.6+i*.3,y,1.58,.23,.22,.035,glass)
for(let x of [-3.55,-2.45])box(x,.14,1.58,.29,.09,.29,charcoal,0,1,pi/2)}
if(d.style===2&&!d.water){skin=WATER;box(0,.01,-1.2,10,.04,4,0x3d6468,0,1);skin=null}
if(d.style===3){skin=PLAIN;for(let i=-3;i<=3;i++)box(i*1.65,.4,-1,1.55,.8,.85,i%2?0x934627:0x286589);skin=null}
for(let x of [-6,-4,4,6])if(d.style===0)house(x,-2,2)
for(let side of sides)for(let j=0;j<12;j++){
 let x=side*(6.83+.699*rnd()),z=2.95*rnd()-.96
 if(d.water&&Math.abs(x+5.29)<1.8)continue;tree(x,z,1.11+rnd()*1.445)
}
for(let j=0;j<Math.round(1.25*HX*HZ);j++){let x=rnd()*(2*HX-1)-(HX-.5),z=rnd()*(2*HZ-1)-(HZ-.5),edge=Math.abs(x)>HX-1.16||Math.abs(z)>HZ-.77;if(d.water&&Math.abs(x+5.29)<1.78)continue;if(edge||(Math.abs(x)>6.95&&Math.abs(x)<7.45&&Math.abs(z)<2)||d.style===1&&Math.abs(z)<1.6&&Math.abs(x)<7)tree(x,z,edge?.18+rnd()*.27:.88+rnd()*1.8)}
}
for(let o of d.items){let [kind,x,z,h,w,l]=o;if(!flat.includes(kind))prop(kind,x,z,h,d.name,w||0,clamp(l||1,.4,2.5))
if(kind==='block')box(x,h/2,z,w,h,l,0xc2aa87)
if(kind==='road'||kind==='rail')line(new V(x,0,z),new V(h,0,w),.023,kind==='road'?.18:.084,.025,kind==='road'?0x656e74:0x493631)}
finish();scenic=false
 const fingerprint=[d.gauge,d.paint,d.count,d.stock,d.trailer].join()
 if(t.fleetKey!==fingerprint){
  if(t.fleet)clear(t.fleet)
  t.fleet=new T.Group;t.fleetKey=fingerprint;stock(t);stack(t)
 }
 // A train that came off on a corner too sharp for it is put back once no such corner is left.
 if(d.fault?.[2]==='sharp'&&!trackTest(t).sharp){delete d.fault;t.held=false}
 t.g.add(t.fleet);faultMark(t)
}
// The model overhead contact wire is installed only on electrified circuits.
function wireRun(t){
 if(t.d.stock!=='Electric')return
 let spans=Math.max(8,Math.ceil(t.len/3.9)),N=spans*8,last,first
 let height=railTop+t.size*6.714,wind=Math.sign(T.ShapeUtils.area(t.path.points.map(p=>new T.Vector2(p.x,p.z))))||-1
 for(let j=0;j<=N;j++){
  let u=(j%N)/N,pt=t.path.getPointAt(u),tan=t.path.getTangentAt(u),ang=-Math.atan2(tan.z,tan.x)
  let perp=new V(tan.z,0,-tan.x).multiplyScalar(-wind),p=pt.clone().addScaledVector(perp,.044)
  if(last)line(last,p,height,.007,.007,0x423e33)
  last=p
  if(j%8)continue
  if(j===N)break
  if(pt.z>3.6&&pt.x>-6&&pt.x<6)continue
  let stand=pt.clone().addScaledVector(perp,.68)
  box(stand.x,.94,stand.z,.045,1.88,.061,0x55686c,ang)
  box(stand.x,.13,stand.z,.152,.26,.143,0x99958a,ang)
  box(stand.x,1.758,stand.z,.048,.049,.079,0x464e52,ang)
  let arm=pt.clone().addScaledVector(perp,.298)
  box(arm.x,height+.18,arm.z,.035,.032,.849,0x536163,ang)
  box(p.x,height+.093,p.z,.023,.191,.023,iron,ang)
  for(let k=0;k<4;k++)box(p.x,height+.065+.024*k,p.z,.063,.014,.064,0x683931,0,1)
 }
}
function plumeTexture(){
 let c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [q,v] of [[0,.95],[.34,.64],[.7,.22],[1,0]])grad.addColorStop(q,'rgba(255,255,255,'+v+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
const vapour=plumeTexture()
function stack(t){
 t.clouds=[]
 if(t.d.stock!=='Steam')return
 for(let i=0;i<16;i++){
  let m=new T.Sprite(new T.SpriteMaterial({map:vapour,transparent:true,depthWrite:false,color:0xe9e9df,opacity:0}))
  m.userData.mist=true;t.fleet.add(m);t.clouds.push(m)
 }
}
function puff(q,dt){
 if(!q.clouds?.length)return
 q.time=(q.time||0)+dt
 for(let i=0;i<q.clouds.length;i++){
  let m=q.clouds[i],u=(q.time*.515+i/16)%1
  if(m.userData.u===undefined||m.userData.u>u){
   let loco=q.cars[0]
   m.userData.start=new V(5.24*q.size,4.2*q.size,0).applyQuaternion(loco.quaternion).add(loco.position)
  }
  m.userData.u=u
  m.position.copy(m.userData.start)
  m.position.y+=u*(1.34+.13*Math.cos(i))
  m.position.x+=.44*u*u+Math.sin(i*7.6+u*3)*u*.15
  m.position.z+=u*Math.cos(i*4.712+u*5)*.15
  m.material.opacity=.58*(1-u)**1.6
  m.scale.setScalar(.214+u*1.137)
 }
}

// Visitors walk in during a show, circle the tables and stop to watch the trains.
// Everyone is drawn from two instanced meshes, so a busy hall costs two draw calls.
const crowd=[],crowdCap=60,floorY=-3.05
// Room is kept for the club's staff as well as a full crowd of visitors.
const bodyCap=crowdCap+4
const bodies=new T.InstancedMesh(shapes[0],mat,bodyCap*6),heads=new T.InstancedMesh(shapes[3],mat,bodyCap)
for(let m of [bodies,heads]){
 for(let i=0;i<m.count;i++)m.setColorAt(i,new T.Color(0xffffff))
 m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m)
}
let spawnKey=null,sold=null,arrivals=[],spawnWait=0
// The price of a ticket floats above the visitor who has just paid it.
const labelMaps=new Map
function labelMap(text){
 if(!labelMaps.has(text)){
  let c=document.createElement('canvas');c.width=256;c.height=128
  let ctx=c.getContext('2d');ctx.font='900 92px Arial';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=16;ctx.strokeStyle='#0d2a2b';ctx.strokeText?.(text,128,98,236);ctx.fillStyle='#ffd56b';ctx.fillText(text,128,98,236)
  let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;labelMaps.set(text,map)
 }
 return labelMaps.get(text)
}
const labels=Array.from({length:10},()=>{let m=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false}));m.visible=false;m.renderOrder=8;m.scale.set(3,1.5,1);scene.add(m);return m})
const pick=list=>list[Math.floor(Math.random()*list.length)]
const tint=list=>new T.Color(pick(list))
// Each visitor keeps to a lane around a table. Lane corners are numbered 0 to 3
// anticlockwise from the low x, low z corner, and u is a corner plus a share of the next side.
const laneOf=(p,bay)=>{let c=positionFor(bay),[hx,hz]=halfSize(bay);return [c,hx+p.lane,hz+p.lane]}
// The corner of a table's lane nearest the way in: towards the middle of the hall, or the front for a table that fills it.
const innerCorner=bay=>{let c=positionFor(bay);return !c.x?2:c.x<0?(c.z<0?2:1):(c.z<0?3:0)}
function lanePoint(c,A,B,u){
 let i=Math.floor(u)%4,f=u-Math.floor(u),at=[[-A,-B],[A,-B],[A,B],[-A,B]],a=at[i],b=at[(i+1)%4]
 return {x:c.x+a[0]+(b[0]-a[0])*f,z:c.z+a[1]+(b[1]-a[1])*f}
}
function laneRoute(c,A,B,from,to){
 let gap=((to-from)%4+4)%4,dir=gap<=2?1:-1,need=dir>0?gap:4-gap
 let k=dir>0?Math.floor(from)+1:Math.ceil(from)-1,done=Math.abs(k-from),out=[]
 while(done<need-1e-6){out.push(lanePoint(c,A,B,(k%4+4)%4));k+=dir;done++}
 out.push(lanePoint(c,A,B,to));return out
}
// The way from one hall into the next: up to the doorway, across the wall, and a few steps in.
// j keeps each visitor a little to one side so a crowd does not walk in a single line.
function passage(a,b,j){
 let w=wallTo(a,b),v=wallTo(b,a),at=(r,wl,inset)=>{let p=doorPoint(r,wl,inset);return sideWall(wl)?{x:p.x,z:p.z+j}:{x:p.x+j,z:p.z}}
 return [at(a,w,3.2),{...at(a,w,0),hop:b},{...at(b,v,3.2),pass:true}]
}
// Every step of a walk between two halls. Halls on the way are crossed through their middle, which is kept clear of tables.
function journey(a,b,j=(Math.random()-.5)*1.8){
 let halls=route(a,b),out=[]
 for(let i=0;i<halls.length-1;i++){if(i)out.push({x:j,z:j});out.push(...passage(halls[i],halls[i+1],j))}
 return out
}
function newVisitor(child,room){
 return {room,bay:0,u:null,x:(Math.random()-.5)*3,z:25.3*roomScale(room),h:pi,look:pi,path:[],wait:0,leaving:false,stride:Math.random()*TAU,
  lane:.9+Math.random(),s:child?.6+Math.random()*.16:.9+Math.random()*.16,speed:(child?4.6:3.6)+Math.random(),stay:14+Math.random()*42,
  top:tint([0xc33921,0xe1aa48,0x236684,0x3e4657,0x5c5945,0x2f6b4f,0x8a4a6b,0xd9d2c0]),legs:tint([0x2b3440,0x3d3a36,0x4a5568,0x6b5a45]),skin:tint([0xd6a572,0x9a633e,0xd59162,0xf0c8a0]),hair:tint([0x392c25,0x4f3321,0x1f1b18,0xb9b2a6,0xa9743a])}
}
// One ticket lets in one visitor, or a family of four who walk in together.
function admit(kind){
 let group=kind==='families'?[false,false,true,true]:[kind==='kids'],room=pick(data.map(d=>hallFor(d.bay))),x=(Math.random()-.5)*(4-group.length)
 // With the hatch open, some groups have a drink before they look round.
 let tea=ledger.cafe.hatch&&Math.random()<thirst
 group.forEach((child,i)=>{
  if(crowd.length>=crowdCap)return
  let p=newVisitor(child,1);p.x=x+(i-(group.length-1)/2)*.9
  // Everyone comes in at the entrance of Hall 1 and walks on to the hall they are visiting.
  if(tea){p.path=teaStop(p.x);p.stay+=14}
  if(room>1){p.path.push(...journey(1,room,p.x*.6));p.stay+=14*(route(1,room).length-1)}
  if(!i){p.fee=ticket[kind];p.feeTime=3}
  crowd.push(p)
 })
}
function visit(p,bay){
 let [c,A,B]=laneOf(p,bay),u=Math.floor(Math.random()*4)+.1+Math.random()*.8,inner=innerCorner(bay)
 if(bay===p.bay&&p.u!=null)p.path=laneRoute(c,A,B,p.u,u)
 else{
  p.path=p.u==null?[]:laneRoute(...laneOf(p,p.bay),p.u,innerCorner(p.bay))
  p.path.push(lanePoint(c,A,B,inner),...laneRoute(c,A,B,inner,u))
 }
 p.bay=bay;p.u=u;p.look=[0,-pi/2,pi,pi/2][Math.floor(u)]
}
// How freely visitors give as they leave. Better tables make a gift more likely and bring larger ones,
// and every extra table makes a gift more likely still.
function giving(){
 let stars=data.reduce((sum,d)=>sum+rating(d),0)/data.length,gifts=[1,1,2,2,5]
 if(stars>=2.5)gifts.push(5,5)
 if(stars>=3.5)gifts.push(10)
 if(stars>=4.5)gifts.push(10,20)
 if(data.length>=6)gifts.push(5,10)
 return {chance:(.12+.33*(stars-1)/4+.25*(data.length-1)/(limit-1))*(1-(ledger.event?.word||0))*(ledger.dog.owned&&!dogNeed()?1.25:1),gifts}
}
function leave(p){
 p.path=p.u==null?[]:laneRoute(...laneOf(p,p.bay),p.u,innerCorner(p.bay))
 let x=(Math.random()-.5)*3
 p.path.push(...journey(p.room,1,x*.6))
 // Some visitors walk over to the donations box on the way out and drop a few pounds in.
 // They cross the front aisle first so they do not cut the corner of a table.
 // With the hatch open, some go round by the rear aisle to buy a drink or a snack first.
 if(ledger.cafe.hatch&&!p.fed&&Math.random()<thirst)p.path.push(...teaStop(x))
 let {chance,gifts}=giving()
 if(Math.random()<chance)p.path.push({x,z:21.5},{x:4.1+Math.random()*1.3,z:25.3,give:pick(gifts)})
 p.path.push({x,z:25.4})
 p.leaving=true;p.u=null
}
let potTold=null,cafeTold=null
// The share of arriving groups who go to the hatch first, and of the rest who stop there as they leave.
const thirst=.3
// From the middle aisle of Hall 1 to the hatch and back. The rear aisle is clear of every table.
const teaStop=x=>[{x,z:-22.6},{x:-33,z:-22.6},{x:-35.4,z:hatchAt+(Math.random()-.5)*7,buy:true},{x:-33,z:-22.6},{x,z:-22.6}]
// A visitor at the hatch buys one thing that is in stock, and goes without when nothing is.
function serve(p){
 let c=ledger.cafe,left=Object.keys(menu).filter(k=>c[k]>0),key=ledger.shows-(ledger.event?0:1)
 p.h=-pi/2;p.hold=1.6;p.fed=true
 if(!left.length){
  if(cafeTold!==key+'out'&&noticeTime<=0){cafeTold=key+'out';notice('A visitor found the tea hatch sold out · Make more in the tea room')}
  return
 }
 let k=pick(left),sum=menu[k].price
 c[k]--
 ledger.cash+=sum;ledger.earned+=sum;ledger.life.cafe+=sum
 p.fee=sum;p.gift=false;p.cup=true;p.feeTime=3
 if(cafeTold!==key&&cafeTold!==key+'out'&&noticeTime<=0){cafeTold=key;notice('A visitor bought '+menu[k].one+' at the hatch for '+money(sum))}
 updateHud()
}
function donate(p,sum){
 ledger.donations=Math.min(9999,ledger.donations+sum)
 // The gift floats above the donor while they stand at the box.
 p.fee=sum;p.gift=true;p.cup=false;p.feeTime=3;p.hold=1.8;p.h=0
 // Said once for each event, and never over another message such as the receipt.
 let key=ledger.shows-(ledger.event?0:1)
 if(potTold!==key&&noticeTime<=0){potTold=key;notice('A visitor left '+money(sum)+' in the donations box · Click the box beside the entrance to collect')}
 updateHud()
}
function nextStop(p,open){
 if(p.judge){let c=ledger.contest;return c&&hallFor(c.bay)===p.room?visit(p,c.bay):leave(p)}
 let bays=data.filter(d=>hallFor(d.bay)===p.room).map(d=>d.bay)
 if(!open||p.stay<=0||!bays.length)return leave(p)
 visit(p,p.u!=null&&Math.random()<.5?p.bay:pick(bays))
}
function stepCrowd(dt){
 let ev=ledger.event,open=!!ev?.open
 if(open){
  let now=tally(ev,arrivedShare(ev))
  // Tickets sold before this page was opened are not replayed.
  if(spawnKey!==ev.at){spawnKey=ev.at;arrivals=[];sold=ledger.minute-ev.at<2?{adults:0,kids:0,families:0}:{...now}}
  for(let k in ticket)for(;sold[k]<now[k];sold[k]++)if(arrivals.length<30)arrivals.splice(Math.floor(Math.random()*(arrivals.length+1)),0,k)
  spawnWait-=dt
  if(spawnWait<=0&&arrivals.length){spawnWait=.3+Math.random()*.6;arrive(arrivals.shift())}
 }
 stepCars(dt)
 if(ledger.contest&&!crowd.some(p=>p.judge))sendJudges()
 for(let i=crowd.length-1;i>=0;i--){
  let p=crowd[i],goal=p.path[0]
  p.stay-=dt
  if(p.feeTime>0)p.feeTime-=dt
  if(p.hold>0){p.hold-=dt;continue}
  if(!goal){
   p.wait-=dt
   if(p.leaving){crowd.splice(i,1);continue}
   if(p.wait<=0||!open&&!p.judge||p.judge&&!ledger.contest)nextStop(p,open)
   // Standing visitors look along the layout.
   let gaze=p.look+Math.sin(p.stride+p.wait*.7)*.45-p.h
   p.h+=Math.atan2(Math.sin(gaze),Math.cos(gaze))*Math.min(1,dt*5)
   continue
  }
  let dx=goal.x-p.x,dz=goal.z-p.z,far=Math.hypot(dx,dz),step=p.speed*dt
  // Slow down behind anyone walking the same way, so the aisles move in single file.
  if(far&&crowd.some(q=>q!==p&&q.room===p.room&&q.path.length&&Math.hypot(q.x-p.x,q.z-p.z)<1.6&&(q.x-p.x)*dx+(q.z-p.z)*dz>0&&Math.sin(q.h)*dx+Math.cos(q.h)*dz>far*.3))step*=.3
  if(far<=step){
   p.x=goal.x;p.z=goal.z;p.path.shift()
   if(goal.hop){
    let at=new V(p.x,0,p.z).applyMatrix4(between(p.room,goal.hop)),turn=hallAngle[p.room]-hallAngle[goal.hop]
    p.x=at.x;p.z=at.z;p.h+=turn;p.look+=turn;p.room=goal.hop
   }
   else if(goal.pass)p.wait=0
   else if(goal.give)donate(p,goal.give)
   else if(goal.buy)serve(p)
   else if(!p.path.length)p.wait=3+Math.random()*7
   continue
  }
  p.x+=dx/far*step;p.z+=dz/far*step;p.stride+=step*1.25
  let turn=Math.atan2(dx,dz)-p.h
  p.h+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9)
 }
}
// Club staff are about all the time, show or no show. They walk between the halls and the small rooms, stop at a table
// or at something in a room, and move on. Each carries a role from the club's website on a badge above their head.
// Where staff stand in the small rooms: a clear point in the middle, and spots as [x, z, the way they face].
const denSpots={6:{hub:{x:0,z:2},spots:[[0,-8.6,pi],[-13.1,-1,-pi/2],[9.5,4.5,0],[10.3,-9.4,pi]]},
 7:{hub:{x:0,z:3},spots:[[0,-3.7,pi],[-12.4,-8.3,-pi/2],[-12.4,-2.9,-pi/2],[-12.4,3.4,-pi/2],[12.6,7.9,pi/2],[-6.8,-10,pi]]},
 8:{hub:{x:0,z:3},spots:[[-4.6,-5.4,pi],[0,-5.4,pi],[8.4,2.5,pi/2],[-8.6,-1.5,-pi/2],[4.6,-5.4,pi]]}}
// They start where the two aisles of Hall 1 cross, from where every door and table can be walked to in a straight line.
const staffStart=(p,i)=>Object.assign(p,{room:1,x:(i-1.5)*1.2,z:i%2?1.5:-1.5,h:0,look:0,path:[],u:null,hub:null,wait:1+i*2.5})
const staff=club.staff.map((who,i)=>staffStart(Object.assign(newVisitor(false,1),who,{speed:3+i*.2,s:.96+i%2*.06,lane:1.2+i*.3,
 top:new T.Color(0x14594a),legs:new T.Color(0x2b3440),j:(i-1.5)*.5,line:0}),i))
// What each of them says when clicked: lines from the website that go with their desk.
const staffLines={
 Secretary:[upper(club.about[0])+' · '+club.about[1],'We meet '+club.about[3]+' · '+club.about[5],upper(club.about[4])],
 Treasurer:[club.show.name+' · '+club.show.prices.join(' · '),club.stats[3].join(' · ')],
 Membership:[club.join.head+' · '+club.join.how,club.join.call+' · '+club.join.email],
 'Exhibition Booking':[club.show.name+' · '+club.show.hours+' · '+club.show.what,...club.layouts.map(l=>l[0]+' · '+l[1]+' gauge · '+l[2]),club.stats[2].join(' · ')]}
staffLines.Treasury=staffLines.Treasurer
function talk(i){
 let p=staff[i],lines=staffLines[p.desk]
 notice((p.name||p.role)+' · '+lines[p.line++%lines.length])
}
function staffNext(p){
 let rooms=[1,6,8,...opened.filter(r=>r<6)];if(officeOpen())rooms.push(7)
 let to=Math.random()<.4?p.room:pick(rooms)
 // Back to the clear part of the room before setting off.
 p.path=p.u!=null?laneRoute(...laneOf(p,p.bay),p.u,innerCorner(p.bay)):p.hub?[p.hub]:[]
 p.u=p.hub=null
 if(to!==p.room)p.path.push(...journey(p.room,to,p.j))
 if(denSpots[to]){
  let [x,z,look]=pick(denSpots[to].spots)
  p.hub=denSpots[to].hub;p.path.push(p.hub,{x,z});p.look=look;p.bay=0
 }else{
  // In a hall they go to a table if there is one, or else to an empty bay.
  let all=baysIn(to),built=all.filter(n=>data.some(d=>d.bay===n)),bay=pick(built.length?built:all)
  let [c,A,B]=laneOf(p,bay),inner=innerCorner(bay),u=Math.floor(Math.random()*4)+.1+Math.random()*.8
  p.path.push(lanePoint(c,A,B,inner),...laneRoute(c,A,B,inner,u))
  p.bay=bay;p.u=u;p.look=[0,-pi/2,pi,pi/2][Math.floor(u)]
 }
}
function stepStaff(dt){
 for(let p of staff){
  let goal=p.path[0]
  if(!goal){
   p.wait-=dt
   if(p.wait<=0){staffNext(p);continue}
   let gaze=p.look+Math.sin(p.stride+p.wait*.5)*.3-p.h
   p.h+=Math.atan2(Math.sin(gaze),Math.cos(gaze))*Math.min(1,dt*5)
   continue
  }
  let dx=goal.x-p.x,dz=goal.z-p.z,far=Math.hypot(dx,dz),step=p.speed*dt
  if(far<=step){
   p.x=goal.x;p.z=goal.z;p.path.shift()
   if(goal.hop){
    let at=new V(p.x,0,p.z).applyMatrix4(between(p.room,goal.hop)),turn=hallAngle[p.room]-hallAngle[goal.hop]
    p.x=at.x;p.z=at.z;p.h+=turn;p.room=goal.hop
   }
   if(!p.path.length)p.wait=6+Math.random()*12
   continue
  }
  p.x+=dx/far*step;p.z+=dz/far*step;p.stride+=step*1.25
  let turn=Math.atan2(dx,dz)-p.h
  p.h+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9)
 }
}
function badgeMap(p){
 let c=document.createElement('canvas');c.width=512;c.height=128
 let ctx=c.getContext('2d');ctx.fillStyle='#0d3434';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#ffe1a0';ctx.lineWidth=6;ctx.strokeRect(5,5,502,118)
 ctx.textAlign='center';ctx.fillStyle='#ffe1a0'
 if(p.name){ctx.font='bold 56px Arial';ctx.fillText(p.name,256,62,480);ctx.font='bold 34px Arial';ctx.fillText(p.role.toUpperCase(),256,106,480)}
 else{ctx.font='bold 58px Arial';ctx.fillText(p.role.toUpperCase(),256,84,480)}
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
const badges=staff.map(p=>{let m=new T.Sprite(new T.SpriteMaterial({map:badgeMap(p)}));m.visible=false;m.scale.set(2.6,.65,1);scene.add(m);return m})
function drawCrowd(r=room){
 let n=0,b=0,shown=0
 for(let m of badges)m.visible=false
 for(let p of [...crowd,...staff]){
  // Nobody is drawn right where the player stands, nor round a table that is shown on its own.
  let eye=mode==='Hall'?walk:cam.position,seen=(mode==='Hall'||hallShown)&&p.room===r&&(r!==room||Math.hypot(p.x-eye.x,p.z-eye.z)>1.5)
  if(!seen||n>=bodyCap)continue
  if(p.role&&mode==='Hall'){let m=badges[staff.indexOf(p)];m.position.set(p.x,floorY+6.75*p.s,p.z);m.visible=true}
  let s=p.s,sin=Math.sin(p.h),cos=Math.cos(p.h),swing=p.path.length?Math.sin(p.stride)*.55:0
  // A part hangs from a pivot at (x, y) by half its length and swings about the shoulder or hip.
  const part=(mesh,i,x,y,w,h,d,colour,angle=0)=>{
   let ly=y-h/2*Math.cos(angle),lz=-h/2*Math.sin(angle)
   dummy.position.set(p.x+(x*cos+lz*sin)*s,floorY+ly*s,p.z+(lz*cos-x*sin)*s)
   dummy.rotation.set(angle,p.h,0,'YXZ');dummy.scale.set(w*s,h*s,d*s);dummy.updateMatrix()
   mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,colour)
  }
  for(let a of [-1,1]){
   part(bodies,b++,a*.29,2.55,.46,2.55,.52,p.legs,a*swing)
   part(bodies,b++,a*.74,4.5,.3,1.95,.36,p.top,-a*swing*.8)
  }
  part(bodies,b++,0,4.6,1.16,2.05,.62,p.top)
  part(bodies,b++,0,5.62,.84,.3,.86,p.hair)
  part(heads,n++,0,5.5,.92,.92,.92,p.skin)
  if(p.feeTime>0&&shown<labels.length){
   let tag=labels[shown++],map=labelMap((p.gift?'♥ ':p.cup?'☕ ':'+')+money(p.fee))
   if(tag.material.map!==map){tag.material.map=map;tag.material.needsUpdate=true}
   tag.position.set(p.x,floorY+6.3*s+1+(3-p.feeTime)*.7,p.z);tag.material.opacity=Math.min(1,p.feeTime);tag.visible=true
  }
 }
 bodies.count=b;heads.count=n
 for(let i=shown;i<labels.length;i++)labels[i].visible=false
 for(let m of [bodies,heads]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
}

tables.forEach(build)
makeOutside();makePot();makeArcade();makeDog()
let idx=data.findIndex(d=>d.bay===currentBay),t=tables[idx],mode='Drive',view='Follow',yaw=-.48,pitch=.39,dist=9.5,focus=new V,walk=new V(0,1.15,0),keys={},paused=ledger.paused,tool='Tree',drag=null,history=[],future=[],picking=-1,draft=null,spin=0,grow=1,booted=false
// A gold outline of the ground a model will cover, shown under the pointer in the workshop.
const ghost=new T.Group,ghostFill=new T.Mesh(shapes[0],new T.MeshBasicMaterial({color:0xffca53,transparent:true,opacity:.2,depthTest:false,depthWrite:false}))
const ghostEdge=new T.MeshBasicMaterial({color:0xffca53,transparent:true,opacity:.95,depthTest:false,depthWrite:false}),ghostBars=[0,1,2,3].map(()=>new T.Mesh(shapes[0],ghostEdge))
ghost.add(ghostFill,...ghostBars);ghost.traverse(o=>{o.renderOrder=9;o.castShadow=false});ghost.visible=false;scene.add(ghost)
// A see-through copy of the model itself stands inside the outline, so its shape and height show before it is placed.
const ghostModel=new T.Group,ghostMat=new T.MeshStandardMaterial({roughness:.78,flatShading:true,transparent:true,opacity:.55,emissive:0xffca53,emissiveIntensity:.25})
ghostModel.visible=false;scene.add(ghostModel)
let ghostKey=''
function ghostShape(kind,size,rot=0,k=1){
 let key=[kind,size,rot,k].join()
 if(key===ghostKey)return
 ghostKey=key;clear(ghostModel)
 let keep=[root,batch,seed]
 begin(ghostModel);prop(kind,0,0,size,undefined,rot,k);finish()
 ;[root,batch,seed]=keep
 ghostModel.traverse(o=>{o.castShadow=o.receiveShadow=false;if(o.isInstancedMesh)o.material=ghostMat})
}
function preview(e){
 let moving=picking>=0&&tool==='Move',kind=moving?t.d.items[picking][0]:tool
 let p=mode==='Build'&&(moving||!drag)&&(isModel(kind)||kind==='block')?local(e):null
 ghost.visible=!!p;ghostModel.visible=!!p&&!moving
 if(!p)return
 let o=moving?t.d.items[picking]:null,size=o?o[3]:+$('propSize').value||.65,rot=o?(kind==='block'?0:o[4]||0):spin,k=o?(kind==='block'?1:o[5]||1):grow,[x0,z0,x1,z1]=footprint(kind,size,rot,k),w=x1-x0+.16,l=z1-z0+.16
 if(!moving){ghostShape(kind,size,rot,k);ghostModel.position.set(t.g.position.x+p.x,t.g.position.y,t.g.position.z+p.z)}
 ghost.position.set(t.g.position.x+p.x+(x0+x1)/2,.06,t.g.position.z+p.z+(z0+z1)/2)
 ghostFill.scale.set(w,.01,l)
 ghostBars.forEach((bar,i)=>{
  bar.scale.set(i<2?w+.08:.08,.02,i<2?.08:l+.08)
  bar.position.set(i<2?0:(i-2.5)*w,0,i<2?(i-.5)*l:0)
 })
}
// The section of branch about to be laid runs from the end of the draft to the pointer.
// The mouse wheel bows it to one side, and it is drawn before the click that lays it.
const sectionLine=new T.Group,sectionBars=Array.from({length:10},()=>new T.Mesh(shapes[0],new T.MeshBasicMaterial({color:0x7cc8f5,transparent:true,opacity:.9,depthTest:false,depthWrite:false})))
sectionLine.add(...sectionBars);sectionLine.traverse(o=>{o.renderOrder=9;o.castShadow=false});sectionLine.visible=false;scene.add(sectionLine)
let sectionAt=null
const draftEnd=()=>draft.pts.at(-1)||t.d.points[draft.a]
// The middle of a section, pushed sideways by the bend and kept on the table.
function sectionMid(a,p,bend){
 let dx=p.x-a[0],dz=p.z-a[1]
 return [clamp((a[0]+p.x)/2-dz*bend*.4,.6-t.hx,t.hx-.6),clamp((a[1]+p.z)/2+dx*bend*.4,.6-t.hz,t.hz-.6)]
}
function showSection(p=sectionAt){
 sectionAt=p
 sectionLine.visible=!!(p&&draft&&mode==='Build'&&tool==='Junction')
 if(!sectionLine.visible)return
 // Near a gold node the section snaps to it, which is where a click would close the branch.
 let a=draftEnd(),k=draft.pts.length?nearest(t.d.points,p,.9):-1,end=k>=0&&k!==draft.a?t.d.points[k]:[p.x,p.z]
 let m=sectionMid(a,{x:end[0],z:end[1]},draft.bend),c=[2*m[0]-(a[0]+end[0])/2,2*m[1]-(a[1]+end[1])/2]
 const at=u=>[(1-u)*(1-u)*a[0]+2*u*(1-u)*c[0]+u*u*end[0],(1-u)*(1-u)*a[1]+2*u*(1-u)*c[1]+u*u*end[1]]
 sectionLine.position.set(t.g.position.x,t.g.position.y+.3,t.g.position.z)
 sectionBars.forEach((bar,i)=>{
  let [x0,z0]=at(i/10),[x1,z1]=at((i+1)/10)
  bar.position.set((x0+x1)/2,0,(z0+z1)/2);bar.scale.set(Math.hypot(x1-x0,z1-z0)+.02,.06,.2);bar.rotation.y=-Math.atan2(z1-z0,x1-x0)
 })
}
// The Junction tool starts a branch on a gold node, lays it across the table in sections and ends it on another node.
function junction(p){
 let d=t.d,n=d.points.length,list=d.branches??=[],k=nearest(d.points,p,.9)
 const taken=i=>list.some(br=>covered(br,n).includes(i))
 if(!draft){
  if(list.length>=3)return notice('A table can hold three junctions')
  if(k<0)return notice('Start the branch on a gold node of the track')
  if(taken(k))return notice('That stretch of track already has a junction')
  draft={a:k,pts:[],bend:0};notice('Junction added · Click to lay track in sections · Scroll to bend · Finish on a gold node');return
 }
 // A bent section is laid as two points: the middle of the bow and the end.
 const bow=end=>{if(draft.bend&&draft.pts.length<19)draft.pts.push(sectionMid(draftEnd(),end,draft.bend))}
 if(k<0||!draft.pts.length){if(k<0&&draft.pts.length<20){bow(p);draft.pts.push([p.x,p.z])}return}
 if(k===draft.a)return notice('Rejoin the track at a different node')
 bow({x:d.points[k][0],z:d.points[k][1]})
 let {a,pts}=draft,b=k
 if(mod(b-a,n)>n/2){[a,b]=[b,a];pts=[...pts].reverse()}
 let br={a,b,pts,on:true}
 if(covered(br,n).some(taken))return notice('Junctions cannot overlap')
 list.push(br);draft=null;t.set=null
 notice('Junction built · The new track is edited with the Track tool · Set the points in Drive')
}
// The table list is a button that opens a menu drawn in the game's own style. A red dot marks every table with a fault,
// and the button carries one too while any table has a fault, so the problem shows before the menu is opened.
let listShown=''
const safe=v=>String(v).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
function takeControls(i,m){
 $('tableMenu').hidden=true
 if(data[i].fault?.[2]==='sharp')return fixBend(i)
 openTable(i,m)
 if(m==='Drive'&&t.d.fault)notice('Click the red marker to repair this table')
 else if(m==='Drive'&&t.target===0)notice('Stopped · Raise the throttle to move')
}
function tableList(){
 let key=idx+'|'+data.map(d=>d.bay+d.name+(d.fault?d.fault[2]:'')).join('|')
 if(key===listShown)return
 listShown=key
 let d=data[idx]
 $('layout').innerHTML=(data.some(d=>d.fault)?'<i class=dot></i>':'')+'<span>'+safe(tag(d.bay)+'   '+d.name)+'</span><b>▾</b>'
 $('tableMenu').innerHTML=data.map((d,i)=>'<div class=tableRow><button data-i='+i+' class="'+(i===idx?'on':'')+'">'+(d.fault?'<i class=dot></i>':'<i></i>')+'<span>'+safe(tag(d.bay)+'   '+d.name)+'</span><small>'+(d.fault?(['sharp','derail'].includes(d.fault[2])?'Derailed':'Track broken')+' · ':'')+'Hall '+hallFor(d.bay)+'</small></button><button data-i='+i+' data-mode=Drive aria-label="Drive table '+tag(d.bay)+'">Drive</button><button data-i='+i+' data-mode=Build aria-label="Build table '+tag(d.bay)+'">Build</button></div>').join('')
 $('tableMenu').onclick=e=>{
  const b=e.target.closest('button[data-i]')
  if(!b)return
  $('tableMenu').hidden=true
  if(b.dataset.mode)takeControls(+b.dataset.i,b.dataset.mode)
  else goTable(+b.dataset.i)
 }
}
// Picking a table from the list takes the player to stand at it in its hall.
function goTable(i){
 if(mode==='Build'){build(t);mode='Drive'}
 idx=i;t=tables[idx];currentBay=t.num;history=[];future=[];list();setMode('Hall');standBy(t);updateHud();save()
 let f=t.d.fault
 notice('Table '+tag(t.num)+' · '+t.d.name+(f?' · '+(f[2]==='sharp'?'Derailed at a sharp corner · Ease it in Build':f[2]==='derail'?'Derailed · Click the table, then the red marker':'Track broken · Click the table to repair it'):''))
}
function list(){updateExpansion();tableList();$('credit').innerHTML=data.some(d=>d.osm)?'<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a>':''}
function select(i){if(mode==="Build"){build(t);mode="Drive"}idx=+i;t=tables[idx];currentBay=t.num;history=[];future=[];list();setMode('Drive');save()}
$('layout').onclick=()=>{$('tableMenu').hidden=!$('tableMenu').hidden}
// A click anywhere else, or Esc, closes the menu.
globalThis.addEventListener?.('pointerdown',e=>{if(!e.target.closest?.('#layout,#tableMenu'))$('tableMenu').hidden=true})
globalThis.addEventListener?.('keydown',e=>{if(e.key==='Escape')$('tableMenu').hidden=true})
$('pause').onclick=()=>{paused=ledger.paused=!paused;updateHud();save()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
// The table nearest to where the player stands, among those in the room they are in.
// The table the player is standing at: the nearest one in this hall whose edge is within a few steps.
const reach=4.5
function nearTable(){
 let best=reach,found=null
 for(let q of tables)if(hallFor(q.num)===room){
  let p=positionFor(q.num),e=Math.hypot(Math.max(0,Math.abs(p.x-walk.x)-q.hx),Math.max(0,Math.abs(p.z-walk.z)-q.hz))
  if(e<best){best=e;found=q}
 }
 return found
}
// Where to stand to look at a table: always at its front, facing it, however the player reached it.
function standBy(q){
 let p=positionFor(q.num),[,hz]=halfSize(q.num),far=27.3*roomScale(hallFor(q.num))-.9
 walk.set(p.x,2.32,Math.min(p.z+hz+3.2,far));yaw=0;pitch=.42
}
// Open a table from the hall. Scenery opens Build and the controller opens Drive.
function fixBend(i){
 tool='Track'
 openTable(i,'Build')
 $('tools').hidden=false
 $('ease').scrollIntoView?.({block:'center'})
 notice('Sharp bend · Choose Ease tight corners or drag the gold nodes')
}
function openTable(i,m){
 if(tables[i]!==t){idx=i;t=tables[i];currentBay=t.num;history=[];future=[];list();save()}
 setMode(m)
}
function setMode(m){stopStick();cam.clearViewOffset();cam.far=210;cam.updateProjectionMatrix();let from=mode;room=hallFor(t.num);cv.style.cursor='';ghost.visible=ghostModel.visible=false;draft=null;$('tools').scrollTop=0;drag=null;picking=-1;keys={};document.body.classList.remove('cinema');document.body.classList.toggle('driving',m==='Drive');document.body.classList.toggle('building',m==='Build');if(mode==="Build")build(t);mode=m;updateHud();focus.set(0,0,0);yaw=.874;pitch=.328;dist=5.93;view='Follow';showStick();$('tools').hidden=true
 // There are no mode buttons. A table is clicked to build on it, its control box or its train is clicked to drive, and Esc leaves.
 // The one button is for a phone, which has no Esc key.
 $('modes').hidden=m==='Hall';$('modes').innerHTML='<button title="Back to the hall · Esc">Leave table</button>'
 for(let b of $('modes').children)b.onclick=()=>setMode('Hall')
 let dock=$('dock');dock.innerHTML=''
 // Coming back from a table, the player stands at that table.
 if(m==='Hall'){hallMode();if(booted&&from!=='Hall'){standBy(t);updateHud()}booted=true;return}
 if(m==='Build'){
  view='Orbit'
  dock.innerHTML='<div class="panel" id="buildActions"><button id=toggleTools aria-controls=tools aria-expanded=true>Hide tools</button><button id=outZoom aria-label="Zoom out">−</button><button id=inZoom aria-label="Zoom in">+</button><button id=centre>Fit</button><button id=quickDrive class=on>Drive</button></div>'
  $('toggleTools').onclick=drawer;$('centre').onclick=fit
  $('inZoom').onclick=()=>dist=clamp(dist*.78,2.35,350)
  $('outZoom').onclick=()=>dist=clamp(dist/.78,2.35,350)
  $('quickDrive').onclick=()=>takeControls(idx,'Drive')
  editor();fit();return
 }
 dock.innerHTML='<div class=panel><select id=view aria-label="Camera view"><option>Follow</option><option>Detail</option><option>Orbit</option><option>Explore</option><option>Cab</option></select><button id=stock><small>ENGINES</small><span id=model></span></button></div><div class=panel><span id=speed></span><small>KM/H</small><small id=limit></small><label>Throttle <input id=power type=range min=0 max=5 step=.01 value="'+t.target+'"></label><button id=reverse>'+(t.dir>0?'Forward':'Reverse')+'</button><button id=brake>Stop</button></div>'+(t.d.branches?.length?'<div class=panel id=points>'+t.d.branches.map(()=>'<button></button>').join('')+'</div>':'')
 for(let [i,b] of Array.from($('points')?.children||[]).entries()){
  let br=t.d.branches[i]
  ;(b.onclick=e=>{if(e){br.on=!br.on;save()}b.textContent='Points '+(i+1)+' · '+(br.on?'Branch':'Main');b.title='Changes once the train is clear of the junction'})()
 }
 $('model').textContent=spec[t.d.stock][2]
 $('view').onchange=e=>changeView(e.target.value)
 $('power').oninput=e=>t.target=+e.target.value;$('brake').onclick=()=>{t.target=t.speed=0;$('power').value=0}
 $('reverse').onclick=()=>{t.dir*=-1;$('reverse').textContent=t.dir>0?'Forward':'Reverse'}
 $('stock').onclick=()=>{let el=$('tools');if(!el.hidden){el.hidden=true;return}el.hidden=false;el.innerHTML='<h2>Engine shed</h2><button id=allTrains>Workshop shelves</button><select id=kind aria-label="Engine type"><option>Electric</option><option>Diesel</option><option>Steam</option><option>Freight</option></select><p>Body colour</p><input id=paint aria-label="Engine colour" type=color><p>Trailing vehicles</p><input type=range aria-label="Trailing vehicles" id=count min=0 max=6>'
 $('allTrains').onclick=()=>openShelf('Trains')
 for(let [key,id] of [['stock','kind'],['paint','paint'],['count','count']]){$(id).value=t.d[key];$(id).oninput=e=>{if(key==='stock')delete t.d.trailer;t.d[key]=key==='count'?+e.target.value:e.target.value;build(t);$('model').textContent=spec[t.d.stock][2];save();updateHud()}}}}
function snapshot(){history.push(structuredClone(t.d));if(history.length>30)history.shift();future=[]}
function replace(d){fitBoard(d,t.num);t.set=draft=null;d.bay=t.num;d.gauge=exists(gauges,d.gauge)?d.gauge:'OO';data[idx]=t.d=d;build(t);list();save();updateHud()}
function editor(){let el=$('tools');el.hidden=false;el.innerHTML=workshopPanel();updateHud()
 $('browseModels').onclick=()=>openShelf()
 $('fit').onclick=fit
 $('gauge').value=t.d.gauge||'OO'
 $('gauge').onchange=()=>{snapshot();t.d.gauge=$('gauge').value;build(t);markers();save();updateHud()}
 $('template').replaceChildren(...layoutOptions())
 $('template').value=t.d.preset??t.d.style
 $('applyScene').onclick=()=>{snapshot();replace(growBoard(newBoard(+$('template').value),t.num));editor()}
 $('place').onchange=e=>$('coords').value=e.target.value
 $('name').value=t.d.name;$('name').onchange=e=>{t.d.name=e.target.value.trim()||'Untitled';build(t);list();save()}
 const buttons=Array.from(document.querySelectorAll?.('#palette button')||[])
 for(let b of buttons)b.onclick=()=>{$('brush').value=b.dataset.tool;$('brush').onchange()}
 const dials=()=>{$('propTurn').value=Math.round(spin*180/pi);$('propScale').value=grow;$('turnSay').textContent=Math.round(spin*180/pi)+'°';$('scaleSay').textContent='× '+grow.toFixed(1)}
 $('propTurn').oninput=e=>{spin=+e.target.value*pi/180;dials()}
 $('propScale').oninput=e=>{grow=clamp(+e.target.value||1,.5,2);dials()}
 dials()
 $('brush').value=tool;($('brush').onchange=()=>{tool=$('brush').value;draft=null;ghost.visible=ghostModel.visible=false;$('scaleRow').hidden=!landmarks.includes(tool);$('modelRow').hidden=!isModel(tool);$('trackRow').hidden=tool!=='Track'&&tool!=='Junction'
 $('activeBrush').textContent=isModel(tool)?'Placing · '+tool:'Tool · '+tool
 for(let b of buttons)b.className=b.dataset.tool===tool?'on':''
 $('help').textContent=tool==='Track'?'All track is edited the same way, the main loop and track laid from a junction alike. Drag a gold node to reshape the line, or click the line to add a node. Erase removes a node. A red square marks a tight corner, which has a speed limit and can wear out. A dark red square marks a corner too sharp for any train.':tool==='Junction'?'Click a gold node to add a junction, then click the table to lay track in sections. Scroll the mouse wheel to bend the next section. Click another gold node to rejoin, or press Esc to cancel. A junction is only where two tracks meet, ringed in blue. The new track is ordinary track: reshape it with the Track tool.':tool==='Move'?'Drag a model you placed to move it.':tool==='Turn'?'Click a model to turn it an eighth of a turn. Hold Shift to turn it back.':tool==='Erase'?'Click a model, a map feature, or a gold track node to remove it. Erasing a blue-ringed junction point removes the junction and its track.':spans.includes(tool)?'This model is built for a line running left to right through its middle. Press R or use Turn to line it up with the track, then click to place it over the line.':'Click the table to place this model. Press R to turn it. WASD moves the view.';build(t);markers()})()
 $('layPlan').onclick=()=>{snapshot();t.d.points=planPoints($('plan').value,t);t.d.branches=[];t.set=null;build(t);markers();save();updateHud();notice($('plan').value+' laid · Junctions were removed')}
 $('ease').onclick=()=>{
  if(!trackTest(t).spots.some(h=>h.kind==='tight'))return notice('No tight corners to ease')
  snapshot();ease(t);t.set=null;build(t);markers();save();updateHud()
  let left=trackTest(t).spots.filter(h=>h.kind==='tight').length
  notice(left?left+' tight '+(left>1?'corners remain':'corner remains')+' · Drag the gold nodes apart to open '+(left>1?'them':'it')+' out':'Every corner eased · The track runs clean')
 }
 $('test').onclick=()=>{let r=trackTest(t);$('trackReport').textContent=r.say+' · Tightest curve '+(r.minR>50?'straight':'radius '+r.minR.toFixed(2))+' · Lap '+Math.round(r.lap)+' long'+(t.d.branches?.length?' · '+t.d.branches.length+' junction route'+(t.d.branches.length>1?'s':'')+' checked':'');notice('Track test · '+r.say)}
 $('tryIt').onclick=()=>{
  if(t.d.fault?.[2]==='sharp')return fixBend(idx)
  if(!t.d.fault)t.target=Math.max(.3,Math.min(t.target||1.19,1.19,limitAhead(t)*.8))
  setMode('Drive')
  notice(t.d.fault?'Repair the track before testing':paused?'Paused · Press Play to run the test':trackTest(t).sharp?'Sharp corner ahead · Ease it in Build':'Test train running · Watch the limit beside the speed')
 }
 $('redo').onclick=()=>{if(future.length){let keep=future;history.push(structuredClone(t.d));replace(keep.pop());future=keep;editor()}}
 $('undo').onclick=()=>{if(history.length){future.push(structuredClone(t.d));replace(history.pop());editor()}}
 $('empty').onclick=()=>{snapshot();replace({...t.d,items:[],blank:true,osm:false});editor()}
 $('reset').onclick=()=>{snapshot();replace(growBoard(structuredClone(defaults[t.d.preset??t.d.style]||defaults[0]),t.num));editor()}
 $('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(t.d)]));a.download=t.d.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 $('load').onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());if(!validBoard(d))throw Error();
snapshot();replace(d);editor()}catch{$('status').textContent='Choose an exported layout JSON file.'}}
 $('file').onchange=async e=>{let f=e.target.files[0];if(f.size>12e6)return $('status').textContent='Use a smaller area.';importMap(await f.text())}
 $('fetch').onclick=async()=>{let [a,b]=$('coords').value.split(',').map(Number),s=$('status');if(!(Math.abs(a)<85&&Math.abs(b)<=180))return s.textContent='Check the coordinates.';let r=.00315,k=r/Math.cos(a*pi/180),bounds=[a-r,b-k,a+r,b+k].join(',');s.textContent='Reading map…'
 try{let res=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent('[out:xml][timeout:20];way[~"^(building|railway|highway)$"~"."]('+bounds+');(._;>;);out body;'),{signal:AbortSignal.timeout(26000)});if(!res.ok)throw Error();let xml=await res.text();if(s.isConnected)importMap(xml,[a,b])}catch{s.textContent='Map server unavailable. Import a local OpenStreetMap XML export instead.'}}}
function importMap(xml,centre){let doc=new DOMParser().parseFromString(xml,'application/xml'),nodes=new Map,items=[],X=[],Z=[]
for(let n of doc.querySelectorAll('node')){let x=+n.getAttribute('lon'),z=+n.getAttribute('lat');nodes.set(n.id,[x,z]);X.push(x);Z.push(z)}
if(!X.length||X.length>80000)return $('status').textContent='Use a small .osm XML export.'
let [lat,lon]=centre||[(Math.min(...Z)+Math.max(...Z))/2,(Math.min(...X)+Math.max(...X))/2],c=Math.cos(lat*pi/180),s=centre?1880:Math.min(20/((Math.max(...X)-Math.min(...X))*c),12/(Math.max(...Z)-Math.min(...Z)),20000)
for(let way of doc.querySelectorAll('way')){let pts=Array.from(way.querySelectorAll('nd'),n=>nodes.get(n.getAttribute('ref'))).filter(Boolean).map(([x,z])=>[(x-lon)*s*c,(lat-z)*s]);if(pts.length<2||pts.length>4000)continue
let tag=k=>way.querySelector('tag[k="'+k+'"]')?.getAttribute('v')
if(tag('building')){let x=pts.map(p=>p[0]),z=pts.map(p=>p[1]),a=Math.min(...x),b=Math.max(...x),l=Math.min(...z),r=Math.max(...z);if(a>=-11&&b<=11&&l>=-6.8&&r<=6.8)items.push(['block',(a+b)/2,(l+r)/2,clamp((parseFloat(tag('height'))||+tag('building:levels')*3||6)*s/111000,.12,4),b-a,r-l])}
else if(tag('railway')||tag('highway'))for(let i=1;i<pts.length;i++){let p=pts[i-1],q=pts[i];if([p,q].every(([x,z])=>Math.abs(x)<11.6&&Math.abs(z)<6.8))items.push([tag('railway')?'rail':'road',...p,...q])}}
if(!items.length)return $('status').textContent='No usable buildings or roads found.'
snapshot();replace({...t.d,blank:true,osm:true,items:items.slice(0,4000)});markers();$('status').textContent=t.d.items.length+' map features and segments imported.'}
function markers(){
 if(mode!=='Build')return
 const blue=0x4aa3d8,nodes=['Track','Junction','Erase'].includes(tool)
 begin(t.g)
 // Every track node is gold, on the main loop and on track laid from a junction alike. A blue ring marks each junction point.
 if(nodes){
  for(let [x,z] of [...t.d.points,...(t.d.branches||[]).flatMap(br=>br.pts)])box(x,.23,z,.63,.32,.63,0xffb527,0,1)
  for(let br of t.d.branches||[])for(let k of [br.a,br.b])box(t.d.points[k][0],.12,t.d.points[k][1],1.05,.1,1.05,blue,0,1)
 }
 // Weak spots show whatever tool is in hand. A corner no train can take is larger and darker.
 for(let h of trackTest(t).spots)box(h.x,h.sharp?.16:.13,h.z,h.sharp?1.5:1.1,h.sharp?.12:.06,h.sharp?1.5:1.1,h.sharp?0x8f1410:0xe2301f,0,1)
 if(tool==='Junction'){
  if(draft){
   let prev=new V(t.d.points[draft.a][0],0,t.d.points[draft.a][1])
   box(prev.x,.3,prev.z,.8,.42,.8,blue,0,1)
   for(let [x,z] of draft.pts){let q=new V(x,0,z);line(prev,q,.2,.12,.05,blue);box(x,.23,z,.5,.32,.5,blue,0,1);prev=q}
  }
 }
 finish()
}
const cv=render.domElement,ray=new T.Raycaster,ground=new T.Plane(new V(0,1,0),0)
function hit(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);return ray.ray.intersectPlane(ground,new V)}
function onTrain(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 return ray.intersectObjects(t.cars,true).length>0
}
function onControl(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 let p=t.g.position,x=p.x+ctlX(t.hx),z=p.z+t.hz+.42
 return !!ray.ray.intersectBox(new T.Box3(new V(x-.95,-.5,z-.4),new V(x+.95,.5,z+.4)),new V)
}
function local(e){let p=hit(e);if(p){p.sub(t.g.position);if(Math.abs(p.x)<t.hx-.5&&Math.abs(p.z)<t.hz-.4)return p}}
function nearest(items,p,max,offset=0){let i=-1;items.forEach((o,j)=>{let d=Math.hypot(o[offset]-p.x,o[offset+1]-p.z);if(d<max){i=j;max=d}});return i}
cv.onpointerdown=e=>{if(mode==='Drive'&&view==='Cab'){changeView('Explore');$('view').value='Explore'}drag=[e.clientX,e.clientY,yaw,pitch];cv.setPointerCapture(e.pointerId);if(mode==='Build'&&(tool==='Track'||tool==='Move'||tool==='Junction'&&!draft)){let p=local(e);if(p){
 picking=tool==='Track'?nearest(t.d.points,p,.74):tool==='Move'?nearest(t.d.items,p,.964,1):-1
 // Track laid from a junction is track like any other: its nodes drag the same way. They are numbered from 1000.
 if(tool!=='Move'&&picking<0)for(let [i,br] of (t.d.branches||[]).entries()){let j=nearest(br.pts,p,.74);if(j>=0){picking=1000+i*100+j;break}}
 if(picking>=0&&tool==='Move'&&['road','rail'].includes(t.d.items[picking][0]))picking=-1
 if(picking>=0)snapshot()
 }}}
cv.onpointermove=e=>{if(!drag){if(mode==='Hall')highlight(aimed(e));else{preview(e);showSection(mode==='Build'?local(e):null)}return};if(picking>=0){let p=local(e);if(p){if(tool==='Move')t.d.items[picking].splice(1,2,p.x,p.z);else if(picking>=1000)t.d.branches[Math.floor((picking-1000)/100)].pts[picking%100]=[p.x,p.z];else t.d.points[picking]=[p.x,p.z];build(t);markers()}preview(e);return}
ghost.visible=ghostModel.visible=false
yaw=drag[2]-(e.clientX-drag[0])*.006;pitch=clamp(drag[3]+(e.clientY-drag[1])*.006,mode==='Hall'||view==='Explore'?-1.41:.09,1.54)}
cv.onpointerup=e=>{let click=drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5;drag=null;if(picking>=0){picking=-1;ghost.visible=ghostModel.visible=false;save();return}if(!click){if(mode==='Hall')highlight(null);return}
if(mode==='Hall'){act(aimed(e));return}
if(t.d.fault){let p=hit(e);if(p&&Math.hypot(p.x-t.g.position.x-t.d.fault[0],p.z-t.g.position.z-t.d.fault[1])<1.1){repair(t);return}}
if(mode!=='Build')return
// In Build a click on the train, or on the control box at the front of the table, drives the train. Nothing else does.
// A track node under the pointer comes first while a track tool is in hand, so a node the train stands on can still be worked on.
{let p=local(e),node=p&&['Track','Junction','Erase'].includes(tool)&&nearest([...t.d.points,...(t.d.branches||[]).flatMap(br=>br.pts)],p,.74)>=0
 if(!node&&(onTrain(e)||onControl(e))){setMode('Drive');return}}
let p=local(e);if(!p)return;let a=t.d.items;if(a.length>=5000&&!['Erase','Track','Junction'].includes(tool))return notice('Scenery limit reached');snapshot()
if(tool==='Erase'){let i=nearest(a,p,1,1),j=(t.d.branches||[]).findIndex(br=>nearest(br.pts,p,.8)>=0),k=nearest(t.d.points,p,.74)
 // A gold node wins over a model only when the click is nearer to it.
 if(k>=0&&i>=0&&Math.hypot(a[i][1]-p.x,a[i][2]-p.z)<Math.hypot(t.d.points[k][0]-p.x,t.d.points[k][1]-p.z))k=-1
 // A node of track laid from a junction goes like any other. Taking the last one takes the junction with it.
 if(j>=0){let br=t.d.branches[j];if(br.pts.length>1)br.pts.splice(nearest(br.pts,p,.8),1);else{t.d.branches.splice(j,1);notice('Junction removed with the last of its track')}t.set=null}
 else if(k>=0){
  let brs=t.d.branches||[],joined=brs.findIndex(br=>br.a===k||br.b===k)
  if(joined>=0){brs.splice(joined,1);t.set=null;notice('Junction removed with its track · The loop keeps this node')}
  else if(t.d.points.length<=4)notice('A loop needs at least four nodes')
  else{t.d.points.splice(k,1);for(let br of brs){if(br.a>k)br.a--;if(br.b>k)br.b--}t.set=null;if(!validBranches(t.d)){replace(history.pop());notice('That node is needed by a junction')}}
 }
 else if(i>=0)a.splice(i,1)}
else if(tool==='Turn'){let i=nearest(a,p,1.2,1),o=a[i];if(o&&!flat.includes(o[0])){while(o.length<4)o.push(.65);o[3]??=.65;o[4]=mod((o[4]||0)+(e.shiftKey?-1:1)*pi/4,TAU);o[5]||=1}}
else if(tool==='Move'){}
else if(tool==='Junction')junction(p)
else if(tool==='Track'){let best=1.2,ix=-1,on=null;for(let i=0;i<500;i++){let d=t.path.getPoint(i/500).distanceTo(p);if(d<best){best=d;ix=Math.floor(i*t.d.points.length/500)}}
 // A click on track laid from a junction adds the node there, when that track is nearer than the main loop.
 for(let br of t.d.branches||[]){
  let run=[t.d.points[br.a],...br.pts,t.d.points[br.b]]
  for(let i=0;i<run.length-1;i++){
   let [ax,az]=run[i],[bx,bz]=run[i+1],ux=bx-ax,uz=bz-az,f=clamp(((p.x-ax)*ux+(p.z-az)*uz)/(ux*ux+uz*uz||1),0,1),d=Math.hypot(p.x-ax-ux*f,p.z-az-uz*f)
   if(d<best-.25){best=d+.25;on=[br,i]}
  }
 }
 if(on){if(on[0].pts.length<20){on[0].pts.splice(on[1],0,[p.x,p.z]);t.set=null}else notice('That stretch of track has all the nodes it can take')}
 else if(ix>=0&&t.d.points.length<100){t.d.points.splice(ix+1,0,[p.x,p.z]);for(let br of t.d.branches||[]){if(br.a>ix)br.a++;if(br.b>ix)br.b++}}}
else if(isModel(tool))a.push([tool,Math.round(p.x*100)/100,Math.round(p.z*100)/100,+$('propSize').value||.65,spin,grow]);build(t);markers();save();updateHud();preview(e);showSection(p)}
cv.onwheel=e=>{
 // While a branch is being laid the wheel bends the next section instead of zooming.
 if(mode==='Build'&&tool==='Junction'&&draft){draft.bend=clamp(Math.round(draft.bend*10+Math.sign(e.deltaY))/10,-1,1);showSection();e.preventDefault?.();return}
 if(view==='Explore')free.y=clamp(free.y+e.deltaY*.006,.23,11);else dist=clamp(dist*Math.exp(e.deltaY*.001),2.35,350)}
window.onkeydown=e=>{if(modal())return
 if(e.key!=='Escape'&&(e.target.isContentEditable||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)))return
 if(mode==='Hall'&&e.key.toLowerCase()==='e'&&!e.repeat){act(aimed());return}
 if(e.key.startsWith('Arrow'))e.preventDefault()
 if(e.key.toLowerCase()==='r'&&mode==='Build'&&isModel(tool)){spin=mod(spin+(e.shiftKey?-1:1)*pi/4,TAU);$('propTurn')?.oninput?.({target:{value:Math.round(spin*180/pi)}});ghostKey=''}
 if(e.key.toLowerCase()==='h'&&!e.repeat&&mode==='Drive')document.body.classList.toggle('cinema')
 if(e.key==='Escape'){let hid=document.body.classList.contains('cinema');document.body.classList.remove('cinema')
  // Esc first cancels a junction being laid, or brings back hidden controls. Otherwise it leaves the table for the hall, to stand at its front.
  if(draft&&mode==='Build'){draft=null;build(t);markers();notice('Junction cancelled')}else if(mode!=='Hall'&&!hid)setMode('Hall')}
 keys[e.key.toLowerCase()]=true};window.onkeyup=e=>keys[e.key.toLowerCase()]=false;window.onblur=()=>keys={}
cv.style??={}
cv.onpointercancel=()=>{drag=null;picking=-1;keys={}}
cv.onpointerleave=()=>{ghost.visible=ghostModel.visible=false;showSection(null);if(mode==='Hall'&&!drag)highlight(null)}
const shade=document.createElement('div');shade.className='lens';document.body.append(shade)
let last=performance.now(),hallShown=true,accumulator=0
const timeStep=1/60
document.addEventListener?.('visibilitychange',()=>{last=performance.now();accumulator=0;if(document.hidden)save()})
function loop(now){let real=Math.min(1,Math.max(0,(now-last)/1000)),dt=Math.min(.065,real);last=now
// The hall is not redrawn behind an arcade game, so the game has the whole frame to itself.
if($('arcadeBox').open||$('shelfBox').open){stopStick();requestAnimationFrame(loop);return}
if(pace(real,mode==='Hall'&&room>5))resize()
const frozen=modal()||paused||document.hidden
if(!modal())cameraMove(dt);else stopStick()
if(!modal()&&noticeTime>0&&(noticeTime-=real)<=0)$('notice').hidden=true
if(!frozen){
 // Bound catch-up after a stall, but preserve elapsed time down to four frames per second.
 accumulator+=Math.min(real,.25)
 while(accumulator+1e-10>=timeStep){
  accumulator-=timeStep;tick(timeStep)
  for(let q of tables){advance(q,timeStep);setPoints(q)}
  stepCrowd(timeStep);stepStaff(timeStep);stepDog(timeStep,now)
  stepRepairs(timeStep,now);brewStep(timeStep)
 }
}
if(sectionLine.visible&&!(draft&&mode==='Build'&&tool==='Junction'))sectionLine.visible=false
let outside=mode==='Hall'&&room===0
carpark.visible=outside;potSign();eventSign();cafeArt();dogArt()
scene.fog.density=outside?.013:mode==='Hall'?.016:view==='Orbit'?.004:.024
let angleOfView=mode==='Hall'?69:40;if(cam.fov!==angleOfView){cam.fov=angleOfView;cam.updateProjectionMatrix()}
hallShown=mode==='Hall'&&!outside||mode==='Drive'&&view!=='Orbit'&&dist<12;warehouse.visible=hallShown
cashWatch(now)
// Pose only the visible trains. stage() handles adjoining rooms and the first frame after a transition.
for(let q of tables)if(q===t||q.g.visible){
 runTrain(q);q.posedAt=now;puff(q,frozen?0:Math.min(real,.25))
}

sun.target.position.copy(mode==="Hall"?walk:t.g.position)
sun.position.copy(sun.target.position).add(new V(7,16,8))
let pos=t.g.position.clone(),car=t.cars[0]
if(mode==='Drive'){
 $('speed').textContent=Math.round((paused?0:t.speed)*3.6/t.size)
 let lim=limitAhead(t),off=['sharp','derail'].includes(t.d.fault?.[2]),say=off?'DERAILED':lim<5?'LIMIT '+Math.round(lim*3.6/t.size):''
 if($('limit').textContent!==say)$('limit').textContent=say
 $('limit').className=off||t.speed>.85*lim?'over':''
}
if(mode==='Hall'||view==='Explore'){walkView()}
else if(view==='Cab'){let f=new V(t.dir,0,0).applyQuaternion(car.quaternion);let front=t.dir>0?car:t.cars.at(-1);f=new V(t.dir,0,0).applyQuaternion(front.quaternion);cam.position.copy(pos.add(front.position)).addScaledVector(f,front.userData.l+.105);cam.position.y=railTop+3.07*t.size;cam.lookAt(cam.position.clone().add(f).add(new V(0,-.13,0)))}
else{
 let tracking=view==='Follow'||view==='Detail',angle=yaw,rad=dist
 if(tracking){
  let h=car.rotation.y
  angle+=h
  pos.add(car.position);pos.y=.615
  pos.addScaledVector(new V(1,0,0).applyQuaternion(car.quaternion),view==='Detail'?0:-.62)
  rad*=Math.max(1,1.34/cam.aspect)
 }else pos.add(focus)
 cam.position.setFromSphericalCoords(rad,pi/2-pitch,angle).add(pos);cam.lookAt(pos)
}
shade.hidden=mode!=='Drive'||view==='Orbit'||view==='Cab'
if(mode==='Hall')warm()
render.clear();drawn.tables=drawn.halls=0
// Halls seen through open doorways are drawn first, each in its own coordinates, and they all share one depth buffer.
// A hall is drawn only in the part of the screen its doorways cover, and skipped when that is nothing.
if((mode==='Hall'||hallShown)&&room){
 cam.updateMatrixWorld();sightMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 let moved=[cam,sun,sun.target],home=moved.map(o=>o.position.clone()),facing=cam.rotation.y
 // One room beyond, drawn only where it shows. It has shadows only when the player is close to the way into it.
 const beyond=(r,rect,shift,back,turned=0,close=false,sealed=false)=>{
  stage(r,rect,back,sealed);for(let o of moved)o.position.applyMatrix4(shift)
  cam.rotation.y=facing+turned;shadows(close);clip(rect)
  render.render(scene,cam)
  moved.forEach((o,i)=>o.position.copy(home[i]));cam.rotation.y=facing
 }
 for(let r of [1,...opened,6,7,8]){
  let rect=r!==room&&viewInto(r)
  if(!rect)continue
  let door=doorPoint(room,wallTo(room,r)),next=route(room,r).length===2
  beyond(r,rect,between(room,r),between(r,room),hallAngle[room]-hallAngle[r],next&&Math.hypot(cam.position.x-door.x,cam.position.z-door.z)<14)
 }
 // The open serving hatch is a window between Hall 1 and the tea room. The room beyond is drawn last, over anything
 // else behind the wall, and only inside the part of the screen the opening covers.
 let far=room===1?8:room===8?1:0,rect=far&&ledger.cafe.hatch&&hatchRect()
 if(rect){clip(rect);render.clearDepth?.();beyond(far,rect,far===8?hatchInto8:hatchInto1,far===8?hatchInto1:hatchInto8,0,false,true)}
 clip(null);shadows(true)
}
stage(room);render.render(scene,cam)
if(brew&&mode==='Hall'){
 // Held at the right-hand edge of the view, whatever shape the window is.
 // For a drink it comes up to the middle of the view, close to, and tips towards the player.
 let up=Math.sin(pi*gulp),near=up*up*(3-2*up)
 render.clearDepth?.();cup.position.set((.473*cam.aspect-.2)*(1-near),-.24+Math.sin(sway)*.01*(1-near)+.07*near,-1.3+.8*near);cup.rotation.set(.6+.8*near,-.5*(1-near),0);cup.scale.setScalar(.6)
 handCam.aspect=cam.aspect;handCam.updateProjectionMatrix();render.render(hand,handCam)
}
requestAnimationFrame(loop)}
// Shows one hall's walls, tables, doors and visitors. For a hall beyond the player's own, rect is the part of the screen
// it shows in and back takes a point in it to the coordinates of the player's hall.
// drawn counts what the last frame took: the halls drawn and the tables in them.
const tableBox=new T.Box3,fineReach=45,drawn={tables:0,halls:0}
// A hall drawn without shadows keeps the shadow picture it had and takes no notice of it.
function shadows(on){sun.shadow.autoUpdate=on;sun.shadow.intensity=on?1:0}
function stage(r,rect,back,sealed=false){
 if(r===6&&room===6&&!cabinet.children.length)loadShelf()
 // Driving at a table the hall round it is the same hall as on foot: its doorways are open and its other tables are there.
 let hall=mode==='Hall'||hallShown,wide=roomScale(r);drawn.halls++
 // The two small rooms have their own walls in place of the exhibition hall's.
 warehouse.visible=hallShown&&r<6;for(let k in dens)dens[k].g.visible=hall&&+k===r
 warehouse.scale.set(wide,1,wide);for(let m of signFaces)m.scale.x=1/wide
 let finish=ledger.walls[r]||{kind:'steel'},lined=finish.kind!=='steel'
 wallLining.visible=lined;for(let g of ribs)g.visible=!lined
 if(lined){lineMat.map=wallPicture(finish);lineMat.map.repeat.set(wide,1)}
 let open=exits(r).map(e=>e[0])
 // Through the serving hatch the room beyond is drawn alone, so its doorways are closed off instead of showing sky.
 for(let w in plugs)plugs[w].visible=!hall||sealed||!open.includes(w)
 teaDoorBlind.visible=sealed
 // The hole is open only while the player is in one of the two rooms it joins and the hatch has been bought.
 let windowed=hall&&ledger.cafe.hatch&&(room===1||room===8)
 hatchPlug.visible=!windowed||r!==1;hatchLining.visible=lined;teaBlind.visible=!windowed
 pot.visible=cafeOut.visible=hall&&r===1;arcade.visible=hall&&r===3;dog.visible=hall&&ledger.dog.owned&&r===dogAt.room
 for(let h of hallSets){h.doors.visible=hall&&h.r===r;h.pads.visible=mode==='Hall'&&h.r===r}
 for(let q of tables){
  let here=hall?hallFor(q.num)===r:q===t,near=true
  if(here&&hall){
   // A table in a hall beyond is drawn only if some of it shows through the doorway. Its smallest parts are left out from far off.
   let p=q.g.position;tableBox.min.set(p.x-q.hx,-3.2,p.z-q.hz);tableBox.max.set(p.x+q.hx,16,p.z+q.hz);if(back)tableBox.applyMatrix4(back)
   if(rect&&rect!==wholeScreen&&!overlap(rect,boxOnScreen(tableBox)))here=false
   near=tableBox.distanceToPoint(cam.position)<fineReach
  }
  q.g.visible=here;if(here){drawn.tables++;if(q.posedAt!==last){runTrain(q);q.posedAt=last}}
  if(here&&q.fineShown!==near){q.fineShown=near;q.g.traverse(o=>{if(o.userData.fine)o.visible=near})}
 }
 drawCrowd(r)
}
// The first time anything is drawn its shapes and pictures are sent to the graphics card, which holds the frame up.
// So that walking through a doorway never waits on that, every room is drawn once ahead of time, one room a frame,
// from above and into a single pixel. It is done again whenever the halls or the tables in them may have changed.
const warmCam=new T.OrthographicCamera(-130,130,130,-130,1,140);warmCam.position.set(0,90,0);warmCam.lookAt(0,0,0);warmCam.updateMatrixWorld()
let warming=null
function warm(){
 warming??=[...new Set([room,1,...opened,6,7,8,0])]
 if(!warming.length)return
 let r=warming.shift(),outside=carpark.visible
 carpark.visible=!r;shadows(false);stage(r,wholeScreen)
 for(let q of tables)if(hallFor(q.num)===r&&!q.fineShown){q.fineShown=true;q.g.traverse(o=>{if(o.userData.fine)o.visible=true})}
 render.setScissorTest?.(true);render.setScissor?.(0,0,1,1);render.render(scene,warmCam)
 carpark.visible=outside;clip(null);shadows(true)
}
// The catalogue and the left-hand cabinet share the same twelve miniatures.
// Only one shelf page is built at a time, even on a fully populated save.
const workshopStock=[
 ['Electric','Essex Electric','#bd3027'],['Diesel','Thames Diesel','#214987'],
 ['Steam','Essex Tank','#185039'],['Freight','Thames Freight','#dc8825'],
 ['Coach','Passenger coach','#953432'],['Wagon','Container wagon','#355575']
]
const destinations={'Eiffel Tower':'Paris · France','Elizabeth Tower':'London · England','Brooke House':'Basildon · England'}
const shelfItems=[]
function shelfAdd(section,type,key,name,note,colour){
 shelfItems.push({section,type,key,name,note,colour,id:shelfItems.length})
}
for(let [key,name,colour] of workshopStock)shelfAdd('Trains',spec[key][2]?'engine':'trailer',key,name,spec[key][2]?key+' · '+spec[key][3]:'Rolling stock',colour)
const worldModels=[...landmarks]
for(let n of worldModels)shelfAdd('World','model',n,n,destinations[n]||miniatures.all.get(n).place)
for(let [section,names] of kit)for(let n of names)if(!landmarks.includes(n))shelfAdd(section,'model',n,n,section)
for(let [key,[scale,mm]] of Object.entries(gauges))shelfAdd('Upgrades','gauge',key,key+' gauge','1∶'+scale+' · '+mm+' mm')
for(let n=0;n<=6;n++)shelfAdd('Upgrades','count',n,n?n+' trailing vehicle'+(n===1?'':'s'):'Engine only','Train length')
for(let [name,colour] of [['Crimson','#bc3028'],['Racing green','#1f5039'],['Royal blue','#1e4693'],['Ochre','#dda629'],['Maroon','#762733'],['Graphite','#353f46'],['Turquoise','#148d99'],['Ivory','#efdfbb']])shelfAdd('Upgrades','paint',colour,name,'Train livery',colour)
for(let [key,[name]] of Object.entries(wallKinds))shelfAdd('Hall finishes','wall',key,name,'Wall material')
for(let [key,[name,colour]] of Object.entries({...paints,...papers}))shelfAdd('Hall finishes','finish',key,name,paints[key]?'Wall paint':'Wallpaper',colour)
choices.forEach(([name,note],i)=>shelfAdd('Layouts','layout',i,name,note))
for(let key of Object.keys(plans))shelfAdd('Layouts','plan',key,key,'Track plan')
const sectionsList=[...new Set(shelfItems.map(o=>o.section))]
const cabinet=new T.Group
cabinet.position.set(-15.44,0,-1);cabinet.rotation.y=pi/2;dens[6].g.add(cabinet)
let shelfSection='All',shelfPage=0,shelfSearch='',shelfRow=[],shelfTotal=0,shelfPending=null
const shelfWidth=12,shelfViews=new Map()
function withParts(group,make){
 const keep=[root,batch,batch2,seed,turn,skin,scenic,lift]
 try{
  turn=skin=null;scenic=false;seed=817;lift=0
  begin(group);make();finish()
 }finally{[root,batch,batch2,seed,turn,skin,scenic,lift]=keep}
}
function sampleModel(o){
 const g=new T.Group
 if(o.type==='engine'||o.type==='trailer'){
  const temp={d:{stock:o.key,paint:o.colour,count:0},fleet:g,size:S,width:S}
  stock(temp)
 }else withParts(g,()=>{
  if(o.type==='model')return prop(o.key,0,0,.65,'BMRC')
  if(o.type==='layout'||o.type==='plan'){
   const d=o.type==='layout'?defaults[o.key]:null
   const pts=d?d.points:planPoints(o.key,{hx:12,hz:7})
   box(0,0,0,24,.55,14,0x74955a)
   const line=new T.CatmullRomCurve3(pts.map(([x,z])=>new V(x,.44,z)),true)
   let a=line.getPoint(0)
   for(let j=1;j<=80;j++){
    const p=line.getPoint(j/80)
    box((p.x+a.x)/2,.44,(p.z+a.z)/2,a.distanceTo(p)+.14,.22,.46,ironRail,-Math.atan2(p.z-a.z,p.x-a.x));a=p
   }
   if(d){
    if(d.water)box(0,.31,0,1.65,.04,13.95,0x357597,.12)
    for(let j=0;j<6;j++){let x=j*2-5,z=1.1*Math.sin(j*2+o.key);if((j+o.key)%3)tree(x,z,1.85);else house(x,z)}
   }
  }else if(o.type==='gauge'){
   const z=.12+gauges[o.key][1]/43
   for(let j=-4;j<=4;j++)box(.29*j,.08,0,.15,.16,z*2+.45,oak)
   for(let s of sides)box(0,.24,z*s,2.7,.16,.08,steel)
  }else if(o.type==='count'){
   for(let i=0;i<=o.key;i++){
    const x=(i-o.key/2)*1.24
    box(x,.43,0,1.13,.51,.53,i?0xab4433:greenRail)
    box(x,.52,0,1.04,.15,.55,glass)
    for(let s of sides)box(x+s*.35,.14,0,.27,.61,.27,charcoal,0,1,pi/2)
   }
  }else if(o.type==='finish'||o.type==='wall'){
   const c=o.colour||({steel:steel,wood:oak,board:ivory})[o.key]
   box(0,.7,0,2,1.4,.19,c)
   for(let j=-3;j<=3;j++)if(papers[o.key]||o.type==='wall')box(j*.27,.7,.11,.09,1.4,.05,papers[o.key]?.[2]||new T.Color(c).multiplyScalar(.7))
  }else{
   box(0,.51,0,1.18,1.02,1.18,o.colour,0,1)
   for(let y of [.04,1.03])box(0,y,0,1.23,.08,1.23,steel,0,1)
   box(0,1.08,0,1.04,.04,1.04,o.colour,0,1)
   box(0,.53,.59,.66,.34,.04,ivory)
  }
 })
 const bounds=new T.Box3().setFromObject(g),centre=bounds.getCenter(new V),extent=bounds.getSize(new V)
 g.position.copy(centre).multiplyScalar(-1)
 const mount=new T.Group;mount.add(g)
 const s=Math.min(2.61/extent.x,1.41/extent.y,1.63/extent.z)
 mount.scale.setScalar(s);mount.userData.base=extent.y*s/2
 return mount
}
const ironRail=0x313a40,greenRail=0x17584a
// Photograph the real model using the existing renderer. Restore all state
// before the next game frame. Portraits are only kept for the current page.
const photoScene=new T.Scene,photoCam=new T.OrthographicCamera(-2,2,1,-1,.05,50)
const photoKey=new T.DirectionalLight(0xffedd2,2.35)
photoKey.position.set(3,6,5)
photoScene.add(photoKey,new T.HemisphereLight(0xffffff,0xc2b49c,2.1))
let photoTarget
function portrait(m,o){
 if(!render.setRenderTarget)return
 const w=360,h=202
 photoTarget??=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace,samples:2})
 const previous=render.getRenderTarget(),colour=render.getClearColor(new T.Color),alpha=render.getClearAlpha()
 const pixels=new Uint8Array(w*h*4)
 photoScene.add(m)
 try{
  const high=['layout','plan','gauge'].includes(o.type)
  photoCam.position.set(high?1.5:3.8,high?12:3.25,10);photoCam.lookAt(0,0,0);photoCam.updateMatrixWorld()
  const extent=new T.Box3().setFromObject(m).applyMatrix4(photoCam.matrixWorldInverse).getSize(new V)
  const r=Math.max(extent.x*h/w,extent.y)*.54
  Object.assign(photoCam,{left:-r*w/h,right:r*w/h,top:r,bottom:-r});photoCam.updateProjectionMatrix()
  render.setRenderTarget(photoTarget);render.setClearColor(0,0);render.clear();render.render(photoScene,photoCam)
  render.readRenderTargetPixels(photoTarget,0,0,w,h,pixels)
 }finally{
  render.setRenderTarget(previous);render.setClearColor(colour,alpha);photoScene.remove(m)
 }
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h)
 for(let y=0;y<h;y++)image.data.set(pixels.subarray(y*w*4,(y+1)*w*4),(h-1-y)*w*4)
 ctx.putImageData(image,0,0);canvas.setAttribute('aria-hidden','true')
 shelfViews.set(o.id,canvas)
}
function shelfMatches(){
 const terms=shelfSearch.toLowerCase().trim().split(/\s+/)
 return shelfItems.filter(o=>(shelfSection==='All'||o.section===shelfSection)&&terms.every(word=>(o.name+' '+o.note+' '+o.section+' '+o.type+' '+o.key).toLowerCase().includes(word)))
}
function loadShelf(){
 const found=shelfMatches()
 shelfTotal=found.length
 shelfPage=clamp(shelfPage,0,Math.max(0,Math.ceil(shelfTotal/shelfWidth)-1))
 const page=found.slice(shelfPage*shelfWidth,(shelfPage+1)*shelfWidth)
 if(cabinet.children.length&&page.length===shelfRow.length&&page.every((v,i)=>v===shelfRow[i]))return
 shelfViews.clear();clear(cabinet);shelfRow=page
 withParts(cabinet,()=>{
  sign('‹  PREV',-4.93,4.9,1.07,1.8,.69,'#eeb650','#192f30')
  sign('NEXT  ›',4.93,4.9,1.07,1.8,.69,'#eeb650','#192f30')
  sign('WORKSHOP   /   '+(shelfSection==='All'?'ALL MODELS':shelfSection.toUpperCase())+'   ·   '+(shelfPage+1)+' / '+Math.max(1,Math.ceil(shelfTotal/12)),0,4.9,1.07,7.98,.69,'#153532','#ffe4a1')
  page.forEach((o,i)=>sign(o.name,(i%4-1.5)*3,2.06-Math.floor(i/4)*2.19,1.07,2.77,.42,'#12332e','#fff0c4'))
 })
 page.forEach((o,i)=>{
  const m=sampleModel(o)
  portrait(m,o)
  m.position.set((i%4-1.5)*3,2.32-Math.floor(i/4)*2.19+m.userData.base,.06)
  cabinet.add(m)
 })
}
function shelfHit(point){
 const col=Math.floor((5-point.z)/3),row=Math.floor((4.04-point.y)/2.19)
 if(point.y>4.45)return point.z>3?'shelfPrev':point.z< -5?'shelfNext':'bench'
 if(row<0||row>2||col<0||col>3)return 'bench'
 const o=shelfRow[row*4+col]
 return o?'shelf:'+o.id:'bench'
}
function showShelf(){
 loadShelf()
 const start=shelfPage*12,box=$('shelfGrid')
 $('shelfCount').textContent=shelfTotal?(start+1)+'–'+(start+shelfRow.length)+' of '+shelfTotal:'No matches'
 $('shelfBack').disabled=!shelfPage;$('shelfForward').disabled=start+12>=shelfTotal
 $('shelfFilter').value=shelfSection
 for(let b of $('shelfTabs').children)b.setAttribute('aria-pressed',String(b.dataset.section===shelfSection))
 box.innerHTML=shelfRow.length?shelfRow.map(o=>'<button data-pick="'+o.id+'"><span class=displaySlot></span><strong>'+safe(o.name)+'</strong><small>'+safe(o.note)+'</small></button>').join(''):'<p>No matching items. Try a shorter name or a country.</p>'
 for(let b of box.children){
  const canvas=shelfViews.get(+b.dataset.pick)
  if(canvas)b.firstElementChild.append(canvas)
 }
 box.scrollTop=0
 $('shelfAsk').hidden=true;shelfPending=null
}
function shelfBrowse(section){
 shelfPage=0;shelfSection=section;shelfSearch=$('shelfSearch').value=''
 showShelf()
}
function shelfTurn(dir){
 if(!shelfTotal)return
 shelfPage=mod(shelfPage+dir,Math.ceil(shelfTotal/12));showShelf()
}
function openShelf(section){
 stopStick();keys={};$('tableMenu').hidden=true
 $('shelfTable').replaceChildren(...tables.map((q,i)=>new Option(tag(q.num)+' · '+q.d.name,i)))
 $('shelfTable').value=String(idx)
 if(section)shelfBrowse(section)
 else showShelf()
 $('shelfBox').showModal()
}
function visitCabinet(){
 $('shelfBox').close()
 if(!shelfTotal)shelfBrowse('All')
 const target=+$('shelfTable').value
 if(tables[target]&&target!==idx)goTable(target)
 if(mode!=='Hall')setMode('Hall')
 enter(6);walk.set(Math.min(9,-14.37+Math.max(10,10/cam.aspect)),2.32,-1);yaw=pi/2;pitch=.09
 notice('Choose a model on the shelves · Use the gold arrows to browse')
}
function chooseShelf(o,i,confirmed=false){
 if(!o||!tables[i])return
 if(!confirmed&&(o.type==='plan'||o.type==='layout')){
  if(!$('shelfBox').open)openShelf()
  shelfPending=o;$('shelfAsk').hidden=false
  $('shelfPrompt').textContent='Replace '+(o.type==='layout'?'the layout':'the track and junctions')+' on '+tables[i].d.name+' with '+o.name+'? You can undo in Build.'
  $('shelfCancel').focus?.();return
 }
 $('shelfBox').close()
 if(o.type==='wall'||o.type==='finish'){
  const hall=hallFor(tables[i].num)
  if(o.type==='finish'){setWall(hall,'board');decorate(hall,o.key)}
  else setWall(hall,o.key)
  goTable(i);notice('Hall '+hall+' · '+o.name);return
 }
 if(o.type==='model'){
  tool=o.key;spin=0;grow=1;openTable(i,'Build')
  $('propSize').value=.65
  notice(o.name+' · Tap the table to place · Undo removes the last one')
  return
 }
 const drive=['engine','trailer','count','paint'].includes(o.type)
 openTable(i,drive?'Drive':'Build')
 snapshot()
 if(o.type==='layout'){
  const d=growBoard(newBoard(o.key,t.d.name),t.num)
  replace(d);editor();fit()
 }else if(o.type==='plan'){
  t.d.points=planPoints(o.key,t);t.d.branches=[];t.set=null;build(t);markers()
 }else{
  if(o.type==='engine'){t.d.stock=o.key;t.d.paint=o.colour;delete t.d.trailer}
  if(o.type==='trailer'){t.d.trailer=o.key;t.d.count=Math.max(1,t.d.count)}
  if(['gauge','count','paint'].includes(o.type))t.d[o.type]=o.key
  build(t)
  if(drive)$('model').textContent=spec[t.d.stock][2]
  else{$('gauge').value=t.d.gauge;markers()}
 }
 save();updateHud()
 notice(o.name+' · Table '+tag(t.num)+(drive&&t.target===0?' · Raise the throttle to start':''))
}
$('shelfFilter').innerHTML=['All',...sectionsList].map(n=>'<option value="'+safe(n)+'">'+safe(n==='All'?'All sections':n)+'</option>').join('')
$('shelfFilter').onchange=e=>shelfBrowse(e.target.value)
$('shelfTabs').onclick=e=>{if(e.target.dataset.section)shelfBrowse(e.target.dataset.section)}
$('shelfSearch').oninput=e=>{shelfSearch=e.target.value;shelfSection='All';shelfPage=0;showShelf()}
$('shelfTable').onchange=()=>{shelfPending=null;$('shelfAsk').hidden=true}
$('shelfGrid').onclick=e=>{
 const b=e.target.closest('button[data-pick]')
 if(b)chooseShelf(shelfItems[+b.dataset.pick],+$('shelfTable').value)
}
$('shelfBack').onclick=()=>shelfTurn(-1)
$('shelfForward').onclick=()=>shelfTurn(1)
$('shelfCancel').onclick=()=>{shelfPending=null;$('shelfAsk').hidden=true}
$('shelfApply').onclick=()=>chooseShelf(shelfPending,+$('shelfTable').value,true)
$('shelfClose').onclick=()=>$('shelfBox').close()
$('shelfVisit').onclick=visitCabinet
$('workshop').onclick=()=>openShelf()

list();setMode('Hall');saveStatus();claimWriter()
// The game always opens at the main door of Hall 1, whichever table was last used.
enter(1)
if(saveError)notice('Previous save unavailable. Open Settings to restore a backup.')
else if(!ledger.shows&&!ledger.event)notice('Workshop · Pick a train or model for free · Events earn ticket income')
loop(last)
