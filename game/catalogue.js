// Reusable miniature parts, measured in table units. Every design uses the same
// geometry for the physical shelf, catalogue portrait, placement ghost and save.
export function catalogue(box){
 const sections=new Map(), all=new Map(), pi=Math.PI
 const cream=0xffedcc,roof=0x354452,wood=0x935537,brick=0xb65637,iron=0x364041,glass=0x356279,
 gold=0xe8b94f,red=0xb32a27,green=0x296953,blue=0x326395,white=0xf7f6e9,black=0x24252a,silver=0x9ba9ad
 let ox,oz,size
 function add(section,name,make,place=''){
  if(all.has(name))throw Error('Duplicate miniature '+name)
  if(!sections.has(section))sections.set(section,[])
  sections.get(section).push(name)
  all.set(name,{place,draw(x,z,h){ox=x;oz=z;size=section==='World sights'?(h||.65)/.65:1;make()}})
 }
 const b=(x,y,z,w,h,d,c,ry=0,type=0,rx=0,rz=0)=>box(ox+x*size,y*size,oz+z*size,w*size,h*size,d*size,c,ry,type,rx,rz)
 const cylinder=(x,y,z,w,h,c)=>b(x,y,z,w,h,w,c,0,1)
 const ball=(x,y,z,w,h,d,c)=>b(x,y,z,w,h,d,c,0,3)
 const cone=(x,y,z,w,h,c)=>b(x,y,z,w,h,w,c,0,2)
 const pair=f=>{f(-1);f(1)}
 function circle(n,r,fn){for(let i=0;i<n;i++){let a=2*pi*i/n;fn(r*Math.sin(a),r*Math.cos(a),a,i)}}
 function clock(x,y,z,r){
  b(x,y,z,r,r,.045,cream,0,1,pi/2)
  b(x,y+r*.14,z+.03,.02,r*.32,.02,iron)
  b(x+r*.1,y,z+.03,r*.25,.02,.02,iron)
 }
 function gable(x,y,z,w,d,c){pair(s=>b(x,y+w*.115,z+s*d*.26,w+.12,.09,d*.61,c,0,0,s*Math.atan(w*.46/d)))}
 function blade(x,y,z,r,c,n=4){
  for(let i=0;i<n;i++){let a=.38+i*pi*2/n;b(x+Math.sin(a)*r*.55,y+Math.cos(a)*r*.55,z,r*.14,r*.85,.06,c,0,0,0,-a)}
  ball(x,y,z,.18,.18,.18,iron)
 }
 function front(w,f,c,pitch,cols,z=0){
  const h=f*.64,d=1.15
  b(0,h/2,z,w,h,d,c);b(0,.06,z,w+.08,.12,d+.06,roof)
  for(let i=0;i<cols;i++)for(let j=0;j<f;j++){
   let x=w*((i+.5)/cols-.5),y=.36+j*.64,door=i===0&&!j
   b(x,door?.28:y,z+.59,.27,door?.54:.31,.04,door?green:glass)
   b(x,y+.18,z+.61,.34,.043,.075,cream)
   if(!door)b(x,y,z+.615,.022,.31,.025,white)
  }
  if(pitch){gable(0,h,z,w,d,pitch);b(w*.3,h+.26,z-.16,.17,.59,.17,brick)}
  else b(0,h+.05,z,w+.1,.1,d+.12,roof)
  return h
 }
 // Name, width, storeys, finish, roof, bays, distinctive architectural feature.
 const homes=[
 ['Thatched cottage',1.6,1,cream,0xac7738,3,'porch'],['Flint cottage',1.25,2,0x999384,roof,2,'bay'],
 ['Tudor house',1.8,2,cream,iron,4,'beams'],['Victorian terrace',3.4,2,brick,roof,7,'doors'],
 ['Georgian villa',2.3,3,cream,roof,5,'portico'],['Garden bungalow',2,1,0xe5bb86,brick,4,'bay'],
 ['Fisherman’s cottage',1.16,2,0x9cbbce,red,2,'porch'],['Alpine chalet',2.2,2,wood,roof,4,'balcony'],
 ['Canal townhouse',.96,3,brick,iron,2,'steps'],['Modern flats',2.4,5,0xd6d6c8,0,5,'balcony'],
 ['Corner maisonette',1.6,3,0xe5ac7d,0,3,'bay'],['Manor house',3.2,3,0xc9ac85,roof,7,'wings'],
 ['Lakeside cabin',1.4,1,wood,green,3,'deck'],['Farmhouse',2.1,2,white,brick,4,'wing'],
 ['Beach hut',.7,1,0x409fa5,white,1,'deck'],['Lodge on stilts',1.9,2,wood,red,3,'deck'],
 ['Granite croft',1.5,1,0x92908a,iron,2,'wing'],['Art Deco apartments',2.8,4,cream,0,6,'steps'],
 ['Waterfront villa',2.4,2,white,0,5,'balcony'],['Gatehouse',1.3,2,0xba9478,iron,3,'tower'],
 ['Country inn',2.8,2,cream,roof,6,'beams'],['Redbrick semi',2.4,2,brick,brick,5,'doors'],
 ['Vineyard house',1.85,2,0xf5ce83,brick,4,'portico'],['Mews house',1.25,2,0xa6baa1,roof,3,'porch']]
 for(let [n,w,f,c,p,k,a] of homes)add('Homes',n,()=>{
  let h=front(w,f,c,p,k)
  if(a==='porch'||a==='portico'){let width=a==='porch'?.55:w*.72;b(0,.62,.84,width,.08,.6,cream);pair(s=>cylinder(s*width*.41,.31,1.05,.07,.62,white))}
  if(a==='bay'){b(w*.21,.32,.74,.56,.58,.4,cream);b(w*.21,.36,.93,.46,.32,.06,glass);b(w*.21,.65,.75,.66,.09,.53,roof)}
  if(a==='balcony')for(let i=1;i<f;i++){b(0,.64*i,.8,w,.05,.55,white);b(0,.64*i+.16,1.05,w,.14,.035,glass)}
  if(a==='steps')for(let i=0;i<4;i++)b(0,h+.1*i,.51,w*(1-i*.22),.14,.17,c)
  if(a==='beams'){for(let i=0;i<=k;i++)b(w*(i/k-.5),h/2,.61,.05,h,.05,iron);b(0,.64,.61,w,.06,.05,iron)}
  if(a==='doors')for(let i=2;i<k;i+=2)b(w*((i+.5)/k-.5),.28,.64,.27,.56,.04,i===2?blue:red)
  if(a==='deck'){b(0,.06,.91,w,.12,.76,wood);pair(s=>b(s*w*.45,.25,.98,.06,.5,.61,wood))}
  if(a.startsWith('wing'))pair(s=>{if(s<0||a==='wings'){b(s*(w/2+.34),h*.35,0,.71,h*.7,1.35,c);gable(s*(w/2+.34),h*.7,0,.78,1.35,p)}})
  if(a==='tower'){cylinder(-.7,1,0,.75,2,c);cone(-.7,2.37,0,.9,.8,roof)}
 })
 // Shop signs are modelled objects, from a giant ring doughnut to a striped barber pole.
 const shops=['Bakery','Bookshop','Fish and chips','Florist','Butcher','Post office','Coffee house','Ice cream parlour','Newsagent','Barber shop','Greengrocer','Pharmacy','Village pub','Bike shop','Music shop','Toy shop','Hotel','Fire station','Police station','Cinema','Library','Supermarket','Diner','Petrol garage']
 const palette=[red,blue,green,0xd37f86,0x912a34,0xdf3f28,wood,0x56c1b9,gold,0x435269]
 function ring(x,y,z,r,c){circle(12,r,(u,v,a)=>b(x+u,y+v,z,r*.56,r*.25,.07,c,0,0,0,-a))}
 shops.forEach((n,i)=>add('High street',n,()=>{
  const c=palette[i%10],w=i===21?3.8:1.35+i%4*.29,f=i===16?4:1+(i%3),h=front(w,f,i%2?cream:brick,i%3?roof:0,2+i%4)
  b(.17,.31,.625,w-.55,.48,.055,glass);b(0,.69,.67,w+.08,.19,.14,c)
  if(i<16)for(let j=0;j<9;j++)b(w*((j+.5)/9-.5),.61,.86,w/9,.055,.4,j%2?cream:c,0,0,.35)
  if(i===0)for(let j=-1;j<=1;j++)ball(j*.2,.91,.69,.22,.16,.18,gold)
  if(i===1||i===8||i===15)for(let j=0;j<5;j++)b(j*.12-.23,.85,.66,.1,.17+.06*((j+i)%3),.16,palette[(i+j)%10])
  if(i===2){ball(0,.88,.67,.61,.22,.14,white);cone(-.29,.91,.68,.23,.25,blue)}
  if([3,10].includes(i))for(let j=-2;j<=2;j++){cylinder(j*.25,.1,1,.21,.2,wood);ball(j*.25,.25,1,.26,.3,.26,i===3?palette[j+3]:green)}
  if(i===4||i===6){cylinder(0,.9,.71,.27,.35,cream);ring(.15,.93,.74,.1,c)}
  if(i===5){cylinder(-.82,.28,.98,.27,.56,red);b(-.82,.4,1.11,.15,.04,.02,black)}
  if(i===7){b(0,.98,.7,.28,.46,.28,gold,0,2,pi);ball(0,1.2,.7,.39,.39,.39,0xf6a0ad)}
  if(i===9)for(let j=0;j<9;j++)cylinder(-w*.5,.42+j*.07,.84,.14,.07,[white,red,blue][j%3])
  if(i===11){b(0,.93,.79,.45,.14,.05,green);b(0,.93,.79,.14,.45,.06,green)}
  if(i===12){b(-w*.54,1,.55,.1,.1,1,iron);b(-w*.54,.72,1,.08,.42,.42,green)}
  if(i===13){pair(s=>ring(s*.22,.96,.7,.17,black));b(0,.96,.7,.5,.055,.07,gold)}
  if(i===14){ball(-.12,.88,.8,.22,.15,.1,black);b(-.02,1.04,.8,.055,.36,.06,black)}
  if(i===16||i===19){b(-w/2,h*.55,.74,.29,h,.22,c);for(let j=0;j<6;j++)ball(-w/2,(j+1)*h/6,.86,.09,.09,.09,gold)}
  if(i===17||i===23){pair(s=>b(s*.47,.34,.68,.84,.66,.07,i===17?red:iron));b(0,.77,1.13,w+.2,.1,1.1,c)}
  if(i===18)ball(0,h+.3,0,.24,.27,.24,blue)
  if(i===20)for(let j=0;j<5;j++)cylinder((j-2)*.3,.58,.88,.12,1.16,cream)
  if(i===21||i===22){b(0,h+.25,0,w*.74,.44,.14,c);pair(s=>cylinder(s*w*.28,h+.15,0,.07,.6,silver))}
 }))
 // Canopy diameter, height, branch tiers, leaf colour and growth habit.
 const trees=[
 ['English oak',1.6,1.8,7,0x467032],['Silver birch',.84,2.1,6,0x8fa648],['Horse chestnut',1.8,2,9,0x627e28],
 ['Weeping willow',1.7,1.5,10,0x829938],['Apple tree',1,1.2,6,0x629b42],['Cherry blossom',1.45,1.45,8,0xf2afbf],
 ['Copper beech',1.35,2.3,7,0x903e32],['Red maple',1.5,1.9,8,0xc74225],['Sweetgum',1,1.75,5,0xe68a2d],
 ['Lemon tree',1.14,1.25,7,0x618431],['Jacaranda',1.5,1.8,8,0x9b77bb],['Elm',1.4,2.3,6,0x668433],
 ['Eucalyptus',1.4,2.7,5,0x79988a],['Baobab',2.1,2.4,9,0x718535],['Acacia',2.3,1.5,8,0x8d9038],
 ['Poplar',.62,2.65,5,0x799239],['Cypress',.48,2.18,5,0x354c2c],['Cedar',1.5,2.25,4,0x376445],
 ['Scots pine',1.13,2.3,3,0x395e34],['Douglas fir',1.11,2.72,7,0x255344],['Blue spruce',1.21,1.84,5,0x4c7977],
 ['Snowy fir',1.25,2.4,6,white],['Coastal redwood',1.24,3.6,8,0x2f5f49],['Golden larch',1.02,2.1,4,gold],
 ['Coconut palm',1.8,2.2,8,0x579238],['Date palm',1.3,1.79,11,0x62852e],['Tree fern',1.22,.86,7,0x498042],
 ['Bamboo grove',.85,1.64,8,0x789036],['Saguaro cactus',.7,1.21,2,0x4c824e],['Lavender patch',1,.39,18,0x9467bb],
 ['Bulrushes',.66,.61,10,0x888746],['Wild daisies',.89,.32,17,white]]
 trees.forEach(([n,w,h,k,c],i)=>add('Trees & plants',n,()=>{
  if(i<27)cylinder(0,h*.38,0,i===13?.59:.09*h,h*.76,i===1?white:wood)
  if(i<16)circle(k,w*.25,(x,z,a,j)=>{
   const y=h*(.63+(j%3)*.085),height=i===14?.3:i===3?1.55:h*.55
   b(x*.5,y*.72,z*.5,.07,h*.56,.07,wood,a,0,.5)
   ball(x,y,z,w*.59,height,w*.6,c)
   if(i===4||i===9)ball(x*1.86,y,z*1.86,.1,.1,.1,i===4?red:gold)
  })
  else if(i<24)for(let j=0;j<k;j++){let r=w*(1-j/(k+1)),y=h*(.34+.62*j/k);cone(0,y,0,r,h*1.75/k,i===21?green:c);if(i===21)cone(0,y+.07,0,r*.91,h*1.68/k,c)}
  else if(i<27)circle(k,w*.21,(x,z,a,j)=>b(x,h*.76,z,w*.16,.06,w*.61,c,a,0,j%2?-.35:.24))
  else if(i===28){cylinder(0,h/2,0,.21,h,c);pair(s=>{b(s*.14,.54,0,.38,.14,.14,c);cylinder(s*.29,.69+s*.06,0,.14,.45+s*.12,c)})}
  else for(let j=0;j<k;j++){
   let x=Math.sin(2.4*j)*w*.45*Math.sqrt(j/k),z=Math.cos(2.4*j)*w*.45*Math.sqrt(j/k),v=h*(.74+.07*(j%5))
   cylinder(x,v/2,z,i===27?.064:.024,v,0x648038);ball(x,v,z,i===30?.07:.16,i===31?.07:.21,.12,i===30?wood:c)
  }
 }))
 // The chassis, axles, load and upper body are built separately.
 const vehicles=[
 ['Mini hatchback',1,.5,.32,'car'],['Estate car',1.4,.53,.39,'estate'],['Sports coupé',1.24,.56,.28,'car'],['London taxi',1.25,.59,.48,'taxi'],
 ['Open tourer',1.17,.51,.31,'open'],['Vintage saloon',1.35,.54,.45,'taxi'],['Patrol car',1.34,.56,.37,'police'],['Farm pickup',1.5,.64,.45,'pickup'],
 ['Delivery van',1.53,.66,.59,'van'],['Ambulance',1.72,.68,.64,'rescue'],['Ice cream van',1.52,.71,.71,'ice'],['Camper van',1.64,.68,.68,'camper'],
 ['Minibus',1.87,.67,.63,'bus'],['Double-decker',2.48,.74,1.24,'double'],['Town bus',2.61,.72,.69,'bus'],['Touring coach',2.85,.76,.79,'bus'],
 ['School bus',2.42,.71,.67,'school'],['Open-top bus',2.52,.76,1.06,'openbus'],['Fire engine',2.09,.73,.77,'fire'],['Breakdown truck',1.79,.67,.68,'tow'],
 ['Tipper truck',2.22,.74,.77,'tip'],['Flatbed lorry',2.46,.76,.76,'flat'],['Log carrier',2.65,.75,.78,'log'],['Cattle truck',2.4,.78,.75,'livestock'],
 ['Fuel tanker',2.66,.78,.81,'tank'],['Cement mixer',2.08,.74,.76,'mix'],['Refuse lorry',2.27,.77,.72,'refuse'],['Container lorry',3.1,.8,.81,'box'],
 ['Recovery crane',2.28,.73,.77,'crane'],['Steam roller',1.64,.81,.86,'roller'],['Farm tractor',1.38,.79,.88,'tractor'],['Snowplough',1.89,.75,.76,'plough'],
 ['Cherry picker',1.83,.69,.71,'lift'],['Airport tug',1.15,.7,.5,'tug'],['Parcel truck',2.01,.69,.7,'box'],['Mobile library',2.37,.75,.82,'library']]
 vehicles.forEach(([n,l,w,h,a],i)=>add('Road vehicles',n,()=>{
  const c=({taxi:i===3?black:green,double:red,fire:red,school:gold,rescue:cream,police:white,tractor:green,roller:gold,ice:0xf5a7ac})[a]||palette[i%10]
  let r=i<8?.113:.151
  b(0,r+.075,0,l,.16,w,c)
  for(let x of l>2?[l*.35,-l*.21,-l*.36]:[l*.32,-l*.32])pair(s=>{
   let d=a==='tractor'&&x<0?.235:r
   b(x,d,w*.46*s,2*d,2*d,.107,black,0,1,pi/2);b(x,d,(w*.46+.06)*s,d,d,.04,silver,0,1,pi/2)
  })
  pair(s=>b(l*.5,r+.12,w*.31*s,.03,.08,.108,cream))
  let cab=i<8?l*.57:i<18||a==='library'?l*.97:l*.29,x=i<8?-.06:(l-cab)*.5,y=h+r
  b(x,(y+r)/2,0,cab,h,w*.94,c)
  b(x,y-h*.32,0,cab+.014,h*.44,w*.96,glass)
  if(a!=='open')b(x,y,0,cab+.02,.042,w,c)
  pair(s=>b(x+cab*.44*s,y-h*.3,0,.04,h*.55,w*.98,c))
  if(i>=12&&i<18||a==='library'){
   if(a==='double')b(0,y-.85,0,cab,.31,w*.97,glass)
   for(let j=0;j<8;j++)b(cab*(j/8-.44),(y+r)/2,0,.035,h,w*.99,c)
   if(a==='openbus')for(let j=0;j<6;j++)b((j-2.5)*.35,y+.05,0,.15,.14,w*.8,blue)
  }
  if(i>=8&&i<12||['box','refuse','livestock','fire'].includes(a)){
   b(-l*.15,y*.67,0,l*.69,h*1.1,w,a==='fire'?red:cream)
   for(let j=0;j<6;j++)b(l*(-.43+j*.111),y*.74,0,.075,a==='livestock'?.4:.12,w+.018,a==='camper'?glass:c)
  }
  if(['tank','mix','log'].includes(a))for(let j=0;j<(a==='log'?3:1);j++)b(-l*.15,.59+(j===2?.21:0),j===2?0:(j-.5)*.29*(a==='log'),a==='log'?.28:w*.9,l*.62,a==='log'?.28:w*.9,a==='log'?wood:silver,0,1,0,pi/2+(a==='mix'?.22:0))
  if(a==='tip'||a==='pickup')pair(s=>b(-l*.15,.44,s*w*.46,l*.66,.26,.06,c))
  if(['crane','tow','lift','fire'].includes(a)){b(0,y+.28,0,l,.11,.13,silver,0,0,0,a==='fire'?0:.43);b(-.45,y*.7,0,.23,y,.28,c);if(a==='lift')b(l*.44,y+.7,0,.41,.3,.49,gold)}
  if(a==='roller')b(-.46,.28,0,.56,.56,.91,iron,0,1,pi/2)
  if(a==='plough')b(l*.53,.22,0,.15,.39,w*1.5,gold,.3)
  if(['police','rescue','fire','taxi','ice'].includes(a))b(x,y+.07,0,.14,.1,w*.61,a==='taxi'?gold:blue)
 }))
 const industrial=['Brickworks','Pottery kilns','Cotton mill','Textile factory','Steelworks','Power station','Brewery','Maltings','Oil refinery','Grain elevator','Dairy','Gas works','Sawmill','Print works','Bus depot','Tram depot','Parcel depot','Aircraft hangar','Carriage works','Foundry','Recycling plant','Cold store','Cement plant','Glassworks']
 industrial.forEach((name,i)=>add('Industry',name,()=>{
  let w=1.5+(i%4)*.38,h=.81+(i%3)*.25,c=[brick,0xc7a47c,0x828a93,0x677e70][i%4]
  if(i===2||i===3||i===6||i===13)front(w,2+i%3,c,roof,5)
  else{
   b(0,h*.5,0,w,h,1.7,c)
   for(let j=0;j<=i%3;j++){let a=w/(1+i%3),x=-w/2+(j+.5)*a;b(x,.39,.86,a*.76,.78,.05,iron);b(x,.66,.89,a*.71,.15,.03,glass)}
   if(i===17)b(0,h,0,w,1.1,1.7,silver,0,1,pi/2)
   else for(let j=0;j<3;j++)b(0,h+.09,(j-1)*.56,w+.07,.09,.66,roof,0,0,.31)
  }
  if(i<8||i===19||i===23)for(let j=0;j<=i%3;j++){
   let x=-w/2+.12+j*.41,v=1.89+i%4*.44
   cylinder(x,v*.5,-.53,.29,v,brick);cylinder(x,v-.19,-.53,.31,.12,cream);cylinder(x,v,-.53,.34,.08,iron)
   if(i===1||i===7)cone(x,1.58,-.53,.7,1.27,brick)
  }
  if([5,8,9,10,11,20,22].includes(i))for(let j=0;j<=i%3;j++){
   let x=w*.5+.43+j*.69,v=1.2+(i%5)*.39
   cylinder(x,v/2,0,.69,v,silver);cone(x,v+.12,0,.71,.27,cream)
   for(let k=1;k<4;k++)cylinder(x,v*k/4,0,.71,.049,iron)
  }
  if(i===12||i===16||i===21)for(let j=0;j<4;j++)b(-w*.4+j*.27,.16,1.11,.25,.32,.39,wood)
 }))
 const rail=['Platform bench','Picnic bench','Waiting shelter','Glass canopy','Ticket office','Ticket machine','Station clock','Platform scales','Luggage trolley','Porter’s cart','Parcel locker','Timetable board','Buffer stop','Signal gantry','Semaphore','Colour light signal','Shunting disc','Speed board','Whistle post','Milepost','Water crane','Coal stage','Track hut','Points lever','Catenary mast','Relay cabinet','Goods crane','Platform trolley']
 rail.forEach((name,i)=>add('Railway',name,()=>{
  const c=[green,blue,red,iron][i%4],h=.75+(i%4)*.21
  if(i<=1){
   pair(s=>b(.39*s,.16,0,.085,.32,.44,iron))
   b(0,.32,0,1.04,.08,.36,wood)
   if(!i)b(0,.52,-.16,1.04,.31,.07,green)
   else pair(s=>b(0,.19,.38*s,1.11,.07,.19,wood))
  }else if(i===2||i===3){
   let w=i===3?3:1.61
   pair(s=>pair(d=>cylinder(s*w*.41,.61,d*.36,.061,1.22,iron)))
   b(0,1.23,0,w,.091,1,0x95bdca);if(i===2)b(0,.61,-.36,w,.91,.03,glass)
  }else if(i===4||i===22)front(i===4?1.32:.87,1,i===4?cream:wood,roof,2)
  else if([5,7,10,25].includes(i)){
   let w=i===10?1.06:.37
   b(0,h/2,0,w,h,.35,c);b(0,h*.7,.19,w*.7,.21,.03,glass)
   for(let j=0;j<=i%5;j++)b(0,.11+j*.11,.19,w*.9,.024,.04,silver)
   if(i===25)b(0,h+.05,0,.51,.1,.49,iron)
   if(i===7)b(0,.06,.33,.48,.09,.61,iron)
  }else if([8,9,27].includes(i)){
   let w=i===27?1.42:.84
   b(0,.21,0,w,.09,.44,c);pair(s=>pair(d=>b(w*.35*s,.11,.22*d,.21,.21,.07,black,0,1,pi/2)))
   b(w*.48,.46,0,.04,.51,.43,silver)
   for(let j=0;j<i%4;j++)b(-.13,.33+j*.15,0,.46,.15,.37,[wood,cream,red][j])
  }else if(i===11||i===13){
   let w=i===11?1.4:3.4
   pair(s=>b(w*.45*s,h*.6,0,.09,h*1.2,.12,iron))
   b(0,h,0,w,i===11?.76:.16,.11,green)
   if(i===11)pair(s=>b(.29*s,h,.07,.46,.55,.03,cream))
   else for(let j=-1;j<=1;j++){b(j,h+.25,0,.23,.53,.14,black);ball(j,h+.33,.08,.14,.14,.09,j?red:green)}
  }else if(i===12||i===21){
   pair(s=>b(s*.37,.24,0,.12,.5,.12,wood));b(0,.49,0,1.15,.15,.16,red)
   if(i===21){b(0,.39,0,1.15,.74,.84,wood);ball(0,.78,0,1.1,.4,.78,black)}
  }else{
   cylinder(0,h/2,0,.082,h,i===14?white:iron);cylinder(0,.08,0,.21,.16,iron)
   if(i===6)clock(0,h,0,.59)
   if(i===14){b(.29,h,0,.76,.16,.09,red);b(.48,h,.05,.12,.16,.02,white)}
   if(i===15){b(0,h,0,.27,.72,.18,black);for(let j=0;j<3;j++)ball(0,h-.2+j*.2,.1,.15,.15,.07,[green,gold,red][j])}
   if(i>=16&&i<20){b(0,h,0,.48,.4,.085,cream,0,i===16||i===17?1:0,pi/2);b(0,h,.06,.32,.07,.05,i===16?red:iron,0,0,0,i===18?.82:0)}
   if(i===23){b(.13,.35,0,.05,.64,.06,red,0,0,0,-.36);ball(.24,.66,0,.12,.12,.12,black)}
   if([20,24,26].includes(i)){let d=i===20?.74:i===24?1.68:1.14;b(d/2,h,0,d,.095,.09,c);cylinder(d,h-.21,0,.07,.49,iron);if(i!==20)b(d*.36,h-.2,0,.05,.95,.05,silver,0,0,0,-1.11)}
  }
 }))
 const loads=['Single pallet','Stacked pallets','Timber planks','Sleeper stack','Log pile','Cable drum','Paired cable reels','Steel pipes','Concrete pipes','Drain sections','Oil drum','Fuel barrels','Milk churns','Baggage stack','Packing cases','Fruit crates','Mail sacks','Coal heap','Ballast heap','Sand bunker','Shipping container','Refrigerated container','Twin containers','Open skip']
 loads.forEach((n,i)=>add('Goods yard',n,()=>{
  if(i<4)for(let j=0;j<1+i;j++){
   pair(s=>b(s*.34,j*.13+.04,0,.1,.08,.76,wood))
   for(let k=-2;k<=2;k++)b(0,j*.13+.099,k*.15,1.04+i*.23,.055,.13,i===3?iron:0xc4935d)
  }
  else if(i===5||i===6)for(let j=0;j<=i-5;j++){
   let x=j*.79;b(x,.35,0,.52,.45,.52,iron,0,1,pi/2);pair(s=>b(x,.35,s*.23,.7,.06,.7,wood,0,1,pi/2))
  }
  else if(i<=9){
   const k=i===4?4:10-i,r=i===4?.12:.09+(i-7)*.07
   for(let a=0;a<k;a++)for(let j=0;j<k-a;j++){
    let x=(j-(k-a-1)/2)*r*2,y=r+a*r*1.75
    b(x,y,0,r*2,1.46,r*2,i===4?wood:silver,0,1,pi/2);b(x,y,.738,r*1.47,.022,r*1.47,i===4?0xe1bc86:black,0,1,pi/2)
   }
  }else if(i<=12)for(let j=0;j<[1,6,3][i-10];j++){
   let x=(j%3)*.35,z=Math.floor(j/3)*.36
   cylinder(x,.24,z,.32,.48,i===12?silver:red);cylinder(x,.42,z,.34,.046,iron);cylinder(x,.11,z,.34,.046,iron)
   if(i===12)cylinder(x,.53,z,.16,.12,silver)
  }
  else if(i<=16)for(let j=0;j<i-10;j++)b(j%3*.43,Math.floor(j/3)*.31+.16,0,.42,.31,.38,[wood,cream,green][j%3],.1*j,i===16?3:0)
  else if(i<=19){let w=i-16;ball(0,.21,0,w,.42+w*.18,1.13,[black,silver,0xddbb73][i-17]);if(i===19)pair(s=>b(s*1.39,.3,0,.14,.6,1.24,wood))}
  else for(let j=0;j<(i===22?2:1);j++){
   let c=i===23?gold:i===21?white:j?blue:red
   b(0,.38+j*.76,0,1.92,.76,.78,c);for(let k=-8;k<=8;k++)b(.11*k,.38+j*.76,0,.035,.74,.82,c)
   if(i===21)b(.98,.42,0,.14,.52,.52,iron)
   if(i===23)b(0,.76,0,1.74,.02,.67,black)
  }
 }))
 const boats=['Rowing boat','Fishing dinghy','Yacht','Ketch','Narrowboat','Canal barge','Harbour tug','Paddle steamer','Car ferry','Fishing trawler','Container ship','River cruiser']
 boats.forEach((n,i)=>add('Harbour',n,()=>{
  let l=[1,1.3,1.7,2,2.9,2.55,1.76,2.87,3.2,2.1,3.62,2.71][i],w=l*.29,c=palette[i%10]
  b(0,.15,0,l,.29,w,c);b(0,.3,0,l,.04,w+.05,cream)
  if(i<2){for(let j=-1;j<=1;j++)b(j*.3,.34,0,.09,.03,w,wood);b(0,.39,0,.04,.04,1.15,wood,.72)}
  if(i===2||i===3)for(let j=0;j<i-1;j++){
   let x=j*.71-.23;cylinder(x,.96,0,.04,1.38,iron)
   for(let k=0;k<9;k++)b(x-.3+k*.033,.46+k*.12,0,.61-k*.066,.124,.034,j?red:white)
  }
  if(i>=4){
   let x=i===10?-1.22:0,d=i===4?l*.81:l*.32
   b(x,.56,0,d,.48,w*.8,white);b(x,.67,0,d+.02,.13,w*.83,glass);b(x,.84,0,d+.05,.08,w*.87,c)
   if(i===6||i===7||i===9)cylinder(-.34,1,0,.19,.51,iron)
   if(i===7)pair(s=>b(0,.38,s*w*.53,.76,.15,.76,red,0,1,pi/2))
   if(i===8||i===11)pair(s=>b(0,.53,s*w*.45,l*.94,.07,.05,silver))
   if(i===10)for(let j=0;j<8;j++)b(-.43+j%4*.59,.5+Math.floor(j/4)*.36,0,.56,.36,.9,palette[j])
  }
 }))
 const people=['Station master','Porter','Train driver','Guard with flag','Track worker','Photographer','Hiker','Commuter','Child with balloon','Street musician','Fisherman','Cyclist','Dog walker','Painter','Gardener','Market trader']
 people.forEach((n,i)=>add('People',n,()=>{
  let c=i<4?blue:palette[i%10],h=i===8?.39:.56
  pair(s=>{b(.052*s,h*.23,.03*s,.071,h*.46,.098,iron);b(s*.131,h*.61,.03,.052,h*.32,.071,c,0,0,0,s*.22)})
  b(0,h*.62,0,.21,h*.38,.128,c)
  ball(0,h*.93,0,.157,.176,.151,0xd8a17c);cylinder(0,h*1.06,0,i<4?.22:.14,.074,i<4?iron:wood)
  if(i===3||i===8){cylinder(.18,.59,0,.017,.68,white);if(i===3)b(.31,.85,0,.27,.18,.04,green);else ball(.18,1,0,.24,.32,.24,red)}
  if(i===0)clock(.15,.32,.14,.11)
  if(i===2||i===4)b(0,.36,.065,.21,.09,.02,gold)
  if(i===5||i===9)b(0,.41,.13,i===5?.2:.49,.14,.09,black)
  if(i===6||i===7||i===1)b(i===6?0:-.18,i===6?.36:.17,i===6?-.1:.05,.19,.23,.16,wood)
  if(i===10||i===14)b(.31,.45,0,.024,1.11,.024,wood,0,0,0,-.51)
  if(i===14)b(.19,.07,0,.31,.07,.22,silver)
  if(i===11){pair(s=>ring(.26*s,.18,.15,.18,black));b(0,.24,.16,.57,.04,.04,red)}
  if(i===12){ball(.42,.13,.05,.34,.19,.17,wood);ball(.55,.24,.05,.16,.16,.16,wood);pair(s=>b(.42+s*.09,.07,.05,.05,.14,.12,wood))}
  if(i===13)cylinder(.18,.09,.02,.17,.18,silver)
  if(i===15){b(0,.24,.28,.77,.08,.27,wood);for(let j=0;j<5;j++)ball(.14*j-.28,.32,.28,.14,.14,.14,palette[j])}
 }))
 const sight=(name,place,draw)=>add('World sights',name,draw,place)
 sight('Great Pyramid','Giza · Egypt',()=>{
  for(let j=0;j<20;j++){let w=3.2-j*.153;b(0,.06+j*.12,0,w,.122,w,j===19?gold:j%2?0xc5985f:0xe1b876)}
  b(0,.18,1.53,.2,.36,.18,black)
 })
 sight('Leaning Tower','Pisa · Italy',()=>{
  for(let i=0;i<8;i++){
   let x=i*.064,y=i*.42,r=i===7?.39:.51;cylinder(x,y+.18,0,r*1.72,.42,0x9e876c)
   circle(14,r,(a,d)=>cylinder(x+a,y+.21,d,.088,.43,cream));cylinder(x,y+.41,0,r*2.32,.079,white)
  }
 })
 sight('Colosseum','Rome · Italy',()=>{
  for(let j=0;j<3;j++)circle(28,1.55,(x,z,a,i)=>{
   if(j===2&&i<9)return
   b(x,j*.51+.25,z*.76,.14,.5,.33,0xd8b28b,a);b(x,j*.51+.48,z*.76,.42,.12,.37,0xe2c49c,a)
  })
 })
 sight('Stonehenge','Wiltshire · England',()=>{
  circle(14,1.04,(x,z,a,i)=>{b(x,.5,z,.31,.95+i%3*.09,.26,0x878880,a);if(i%3)b(x,1.12,z,.58,.19,.34,0xa1a093,a)})
  pair(s=>b(.32*s,.62,-.2,.29,1.24,.25,0x737672));b(0,1.32,-.2,.99,.22,.3,silver)
 })
 sight('Taj Mahal','Agra · India',()=>{
  b(0,.12,0,3.2,.24,3.2,cream);b(0,.86,0,1.81,1.36,1.81,white)
  pair(s=>pair(d=>{cylinder(s*1.39,1,d*1.39,.18,1.82,white);cone(s*1.39,2,d*1.39,.27,.39,cream);ball(s*.71,1.64,d*.71,.47,.53,.47,cream)}))
  ball(0,1.94,0,1.37,1.38,1.37,cream);cone(0,2.62,0,.59,.56,white);cylinder(0,2.99,0,.05,.42,gold)
  b(0,.65,.92,.56,.85,.05,wood);ball(0,1.06,.92,.56,.53,.05,wood)
 })
 sight('Five-storey pagoda','Kyoto · Japan',()=>{
  for(let j=0;j<5;j++){let w=1.93-j*.19,y=j*.58;b(0,y+.28,0,w*.61,.56,w*.61,red);b(0,y+.31,0,w*.63,.22,w*.62,cream)
   for(let m=0;m<4;m++)b(0,y+.5+m*.055,0,w-m*.19,.075,w-m*.19,roof)}
  cylinder(0,3.27,0,.05,.91,gold);for(let i=0;i<5;i++)cylinder(0,3.06+i*.1,0,.25-i*.03,.044,gold)
 })
 sight('Sydney Opera House','Sydney · Australia',()=>{
  b(0,.14,0,3.52,.28,2,0xb9895a)
  pair(s=>{for(let j=0;j<3;j++)b(j*.91-.85,.75+j*.16,.45*s,1.12,1.62+j*.33,.97,white,0,2,0,-.48)})
 })
 sight('Statue of Liberty','New York · USA',()=>{
  const patina=0x70b3a1
  b(0,.12,0,1.52,.24,1.52,0x857364);b(0,.56,0,.96,.78,.96,0xb29370);b(0,.99,0,1.15,.14,1.15,cream)
  cone(0,1.96,0,1.02,2.23,patina);ball(0,2.41,0,.57,.84,.42,patina);ball(0,2.98,0,.39,.52,.41,patina)
  circle(7,.21,(x,z,a)=>b(x,3.19,z,.07,.41,.07,patina,a,2,.86))
  b(-.41,2.99,0,.17,1.25,.18,patina,0,1,0,.27);cylinder(-.59,3.59,0,.24,.27,green);cone(-.59,3.91,0,.27,.49,gold)
  b(.31,2.41,.16,.33,.49,.11,green,0,0,0,-.39)
 })
 sight('Christ the Redeemer','Rio de Janeiro · Brazil',()=>{
  ball(0,.12,0,2.61,.93,1.82,0x497248);b(0,.59,0,1,.46,.84,iron)
  cone(0,1.86,0,.97,2.22,cream);b(0,2.19,0,.59,1.15,.41,white)
  b(0,2.57,0,3,.34,.35,cream);pair(s=>b(1.6*s,2.67,0,.36,.15,.2,white));ball(0,2.99,0,.42,.58,.47,cream)
 })
 sight('Golden Gate Bridge','San Francisco · USA',()=>{
  const c=0xc24c25
  b(0,.67,0,5,.18,.83,roof)
  pair(s=>{pair(d=>b(1.28*s,1.2,.39*d,.13,2.4,.14,c));for(let y=1;y<2.4;y+=.42)b(s*1.28,y,0,.11,.095,.81,c)})
  for(let j=-16;j<=16;j++){let x=j*.15,y=Math.abs(x)<1.28?1.18+.69*x*x:2.31-(Math.abs(x)-1.28)*1.31
   pair(s=>{b(x,(y+.7)/2,s*.39,.024,y-.7,.024,c);ball(x,y,s*.39,.22,.1,.1,c)})}
 })
 sight('Burj Khalifa','Dubai · UAE',()=>{
  for(let j=0;j<7;j++){let a=j*2.4,h=1.3+j*.49,x=.39*Math.cos(a),z=.39*Math.sin(a);cylinder(x,h/2,z,.51,h,glass);for(let k=0;k<h;k+=.19)cylinder(x,k,z,.53,.032,silver)}
  cylinder(0,2.45,0,.47,4.9,silver);cone(0,5.29,0,.27,1.39,white)
 })
 sight('CN Tower','Toronto · Canada',()=>{
  cone(0,2,0,1.21,4,0xaaa9a1);cylinder(0,1.97,0,.31,3.94,silver)
  for(let [y,r,c] of [[3,.99,cream],[3.14,1.28,iron],[3.28,1.31,glass],[3.42,1.12,white],[4,.49,iron]])cylinder(0,y,0,r,.15,c)
  cylinder(0,4.5,0,.11,1.21,red)
 })
 sight('Kinderdijk windmill','Kinderdijk · Netherlands',()=>{
  cylinder(0,.91,0,1.17,1.82,brick);cone(0,2.1,0,1.53,.83,iron);b(0,.32,.58,.41,.64,.07,green);blade(0,1.86,.74,1.51,cream)
 })
 sight('Brandenburg Gate','Berlin · Germany',()=>{
  for(let j=-3;j<=3;j++)pair(s=>cylinder(j*.51,.79,.44*s,.2,1.58,0xd6bf93))
  b(0,1.76,0,3.61,.42,1.32,cream);b(0,2.03,0,1.31,.21,.98,0xd6bf93);pair(s=>ball(s*.29,2.29,0,.32,.54,.53,green))
 })
 sight('Torii gate','Miyajima · Japan',()=>{
  pair(s=>{cylinder(s*.89,1.02,0,.24,2.04,red);pair(d=>cylinder(s*.89,.48,d*.44,.13,.96,red));b(s*.89,.8,0,.13,.16,1.3,red)})
  b(0,1.56,0,2.74,.21,.21,red);b(0,2,0,3.2,.19,.34,red);b(0,2.15,0,3.42,.14,.49,iron);b(0,1.82,0,.31,.44,.22,gold)
 })
 sight('Moai','Rapa Nui · Chile',()=>{
  for(let i=-1;i<=1;i++){let h=1.66-i*.27,c=0x82786b;b(i,.42,0,.92,.86,.62,c);b(i,h*.75,0,.69,h,.64,c);b(i,h*.92,.35,.74,.18,.21,iron);b(i,h*.8,.44,.16,.37,.19,c);b(i,h*.65,.36,.37,.058,.09,iron)}
 })
 return {sections:[...sections],all}
}
