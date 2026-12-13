import {thumbstick} from './thumbstick.js?v=e6f2c49a99c2'
// The three games on the arcade machines in Hall 3. Each game is an object with a score, a step and a draw,
// and all three share one canvas in the arcade window. The exhibition is paused while the window is open.
const W=448,H=496,S=16,TAU=Math.PI*2
const $=id=>document.getElementById(id),win=$('arcadeBox'),screen=$('arcadeScreen'),c=screen.getContext('2d')
const titles={snake:'Snake',invaders:'Space Invaders',pacman:'Pac-Man'}
const hints={snake:'Arrow keys or WASD to steer. Eat the apples and do not hit the wall or yourself.',invaders:'Left and right to move, Space to fire. Shoot the saucer for a bonus.',pacman:'Arrow keys or WASD to steer. Eat every dot. A large dot lets you eat the ghosts for a few seconds.'}
const storeKey='bmrc.arcade.v1',rand=n=>Math.floor(Math.random()*n)
let game=null,name='',held={},last=0,running=false,best=readBest()
function readBest(){try{let v=JSON.parse(localStorage.getItem(storeKey));return v&&typeof v==='object'?v:{}}catch{return {}}}
function keep(score){
 if(score>(best[name]||0)){best[name]=score;try{localStorage.setItem(storeKey,JSON.stringify(best))}catch{}}
}
const text=(s,x,y,size=16,colour='#fff',align='center')=>{c.fillStyle=colour;c.font='bold '+size+'px monospace';c.textAlign=align;c.fillText(s,x,y)}
// A sprite is rows of text, drawn with a square for every X.
function sprite(rows,x,y,k,colour){c.fillStyle=colour;rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='X')c.fillRect(x+i*k,y+j*k,k,k)})}

function snake(){
 const N=W/S,M=H/S,turns={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}
 let body=[[8,15],[7,15],[6,15]],dir=[1,0],queue=[],food,t=0,g={score:0,over:false}
 const place=()=>{do food=[rand(N),rand(M)];while(body.some(b=>b[0]===food[0]&&b[1]===food[1]))}
 place()
 g.press=k=>{
  let d=turns[k],was=queue.at(-1)||dir
  // A turn straight back into the body is ignored. Up to three turns wait their go.
  if(d&&queue.length<3&&!(d[0]===-was[0]&&d[1]===-was[1])&&!(d[0]===was[0]&&d[1]===was[1]))queue.push(d)
 }
 g.step=dt=>{
  t+=dt
  let every=Math.max(.055,.13-g.score*.0006)
  while(t>=every&&!g.over){
   t-=every;dir=queue.shift()||dir
   let head=[body[0][0]+dir[0],body[0][1]+dir[1]],grow=head[0]===food[0]&&head[1]===food[1]
   // The tail moves on this step, so its square is free unless the snake is growing.
   if(head[0]<0||head[1]<0||head[0]>=N||head[1]>=M||body.slice(0,grow?body.length:-1).some(b=>b[0]===head[0]&&b[1]===head[1])){g.over=true;return}
   body.unshift(head)
   if(grow){g.score+=10;if(body.length<N*M)place()}else body.pop()
  }
 }
 g.draw=()=>{
  c.fillStyle='#0b1a12';c.fillRect(0,0,W,H)
  c.fillStyle='#10261a';for(let i=0;i<N;i++)for(let j=0;j<M;j++)if((i+j)%2)c.fillRect(i*S,j*S,S,S)
  c.fillStyle='#e8483a';c.fillRect(food[0]*S+3,food[1]*S+3,S-6,S-6);c.fillStyle='#6fbf4a';c.fillRect(food[0]*S+7,food[1]*S,3,4)
  body.forEach((b,i)=>{c.fillStyle=i?(i%2?'#4fc26a':'#43ad5c'):'#b6f08a';c.fillRect(b[0]*S+1,b[1]*S+1,S-2,S-2)})
 }
 return g
}

const shapes=[
 ['...XX...','..XXXX..','.XXXXXX.','XX.XX.XX','XXXXXXXX','..X..X..','.X.XX.X.','X.X..X.X'],
 ['..X.....X..','...X...X...','..XXXXXXX..','.XX.XXX.XX.','XXXXXXXXXXX','X.XXXXXXX.X','X.X.....X.X','...XX.XX...'],
 ['....XXXX....','.XXXXXXXXXX.','XXXXXXXXXXXX','XXX..XX..XXX','XXXXXXXXXXXX','...XX..XX...','..XX.XX.XX..','XX........XX']
],cannon=['.....X.....','....XXX....','....XXX....','.XXXXXXXXX.','XXXXXXXXXXX','XXXXXXXXXXX'],saucer=['....XXXXXX....','..XXXXXXXXXX..','.XXXXXXXXXXXX.','XX.XX.XX.XX.XX','XXXXXXXXXXXXXX','..XXX....XXX..']
function invaders(){
 const cols=9,rows=5,cw=38,ch=30,py=H-44,kinds=[0,1,1,2,2],worth=[30,20,20,10,10],tint=['#f0f0f0','#7fe0ff','#7fe0ff','#9cf07a','#9cf07a']
 let g={score:0,lives:3,over:false},px=W/2,shot=null,bombs=[],fleet,ox,oy,way,beat,bombT,wave=0,safe=0,ufo=null,ufoT=14,shields,pace=0
 function muster(){
  fleet=Array.from({length:rows},()=>Array(cols).fill(true));ox=30;oy=56+Math.min(wave*14,70);way=1;beat=0;bombT=1;bombs=[];shot=null
  // Each shield is a block of small bricks that shots and bombs chip away.
  shields=[];for(let s=0;s<4;s++)for(let i=0;i<8;i++)for(let j=0;j<5;j++)if(!(j>2&&i>1&&i<6)&&!(j===0&&(i===0||i===7)))shields.push([58+s*98+i*6,py-66+j*6])
 }
 muster()
 const alive=()=>fleet.flat().filter(Boolean).length
 const chip=(x,y)=>{let i=shields.findIndex(b=>x>=b[0]-1&&x<=b[0]+7&&y>=b[1]-2&&y<=b[1]+8);if(i>=0)shields.splice(i,1);return i>=0}
 g.press=k=>{if(k==='fire'&&!shot)shot=[px,py-6]}
 g.step=dt=>{
  safe=Math.max(0,safe-dt);pace+=dt
  px=Math.max(16,Math.min(W-16,px+((held.right?1:0)-(held.left?1:0))*230*dt))
  if(held.fire&&!shot)shot=[px,py-6]
  // The fleet steps sideways, quicker as it thins, and drops a row at each edge.
  let n=alive();beat+=dt
  let every=.04+.5*n/(rows*cols)*Math.max(.45,1-wave*.08)
  while(beat>=every){
   beat-=every
   let live=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(fleet[j][i])live.push(i)
   let left=ox+Math.min(...live)*cw,right=ox+Math.max(...live)*cw+26
   if(way>0&&right+8>W-6||way<0&&left-8<6){oy+=14;way=-way}else ox+=way*8
  }
  if(shot){
   shot[1]-=520*dt
   let i=Math.floor((shot[0]-ox)/cw),j=Math.floor((shot[1]-oy)/ch)
   if(shot[1]<0)shot=null
   else if(chip(shot[0],shot[1]))shot=null
   else if(ufo&&Math.abs(shot[0]-ufo[0]-14)<16&&Math.abs(shot[1]-34)<8){g.score+=100;ufo=null;shot=null}
   else if(fleet[j]?.[i]&&shot[0]-ox-i*cw<26&&shot[1]-oy-j*ch<18){fleet[j][i]=false;g.score+=worth[j];shot=null}
  }
  bombT-=dt
  if(bombT<=0&&n){
   bombT=Math.max(.3,.95-wave*.07)*(0.6+Math.random()*.8)
   let i,j;do i=rand(cols);while(!fleet.some(r=>r[i]))
   for(j=rows-1;!fleet[j][i];j--);
   bombs.push([ox+i*cw+12,oy+j*ch+18])
  }
  for(let b of bombs){
   b[1]+=(190+wave*14)*dt
   if(chip(b[0],b[1]))b.gone=true
   else if(!safe&&Math.abs(b[0]-px)<13&&Math.abs(b[1]-py-6)<8){b.gone=true;g.lives--;safe=1.4;if(g.lives<=0)g.over=true}
   else if(b[1]>H)b.gone=true
  }
  bombs=bombs.filter(b=>!b.gone)
  ufoT-=dt
  if(ufoT<=0&&!ufo){ufo=[-30,1];ufoT=14+Math.random()*10}
  if(ufo){ufo[0]+=110*dt;if(ufo[0]>W+10)ufo=null}
  // The game is lost when the fleet reaches the cannon.
  for(let j=rows-1;j>=0;j--)if(fleet[j].some(Boolean)){if(oy+j*ch+18>=py-4)g.over=true;break}
  if(!n){wave++;muster()}
 }
 g.draw=()=>{
  c.fillStyle='#07091a';c.fillRect(0,0,W,H)
  c.fillStyle='#ffffff55';for(let i=0;i<40;i++)c.fillRect((i*97)%W,(i*61+Math.floor(pace*6)*((i%3)+1))%H,1,1)
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(fleet[j][i]){let k=kinds[j];sprite(shapes[k],ox+i*cw+(26-shapes[k][0].length*2)/2,oy+j*ch,2,tint[j])}
  if(ufo)sprite(saucer,ufo[0],28,2,'#ff5a7a')
  c.fillStyle='#58d07a';for(let b of shields)c.fillRect(b[0],b[1],6,6)
  if(!safe||Math.floor(pace*12)%2)sprite(cannon,px-11,py,2,'#58d07a')
  c.fillStyle='#fff';if(shot)c.fillRect(shot[0]-1,shot[1],2,10)
  c.fillStyle='#ffd24a';for(let b of bombs)c.fillRect(b[0]-1,b[1],3,9)
  c.fillStyle='#58d07a';c.fillRect(0,H-14,W,2)
  text('WAVE '+(wave+1),W-8,H-1,11,'#9fb0c8','right')
 }
 return g
}

// The maze is 28 squares by 31. # is wall, - the ghost house door, . a dot and o a large dot.
const maze=[
'############################',
'#............##............#',
'#.####.#####.##.#####.####.#',
'#o####.#####.##.#####.####o#',
'#.####.#####.##.#####.####.#',
'#..........................#',
'#.####.##.########.##.####.#',
'#.####.##.########.##.####.#',
'#......##....##....##......#',
'######.##### ## #####.######',
'     #.##### ## #####.#     ',
'     #.##          ##.#     ',
'     #.## ###--### ##.#     ',
'######.## #      # ##.######',
'      .   #      #   .      ',
'######.## #      # ##.######',
'     #.## ######## ##.#     ',
'     #.##          ##.#     ',
'     #.## ######## ##.#     ',
'######.## ######## ##.######',
'#............##............#',
'#.####.#####.##.#####.####.#',
'#.####.#####.##.#####.####.#',
'#o..##.......  .......##..o#',
'###.##.##.########.##.##.###',
'###.##.##.########.##.##.###',
'#......##....##....##......#',
'#.##########.##.##########.#',
'#.##########.##.##########.#',
'#..........................#',
'############################']
function pacman(){
 const wrap=x=>(x%28+28)%28,open=(x,y)=>y>=0&&y<31&&!'#-'.includes(maze[y][wrap(x)]),still=d=>!d[0]&&!d[1]
 const ways=[[0,-1],[-1,0],[0,1],[1,0]],turns={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}
 const at=e=>[e.x+e.dir[0]*e.p,e.y+e.dir[1]*e.p]
 let g={score:0,lives:3,over:false},level=0,dots,left,pac,ghosts,want,clock,scared,chain,pause,mouth=0
 function fill(){dots=maze.map(r=>[...r]);left=dots.flat().filter(ch=>ch==='.'||ch==='o').length}
 function line(){
  pac={x:13,y:23,dir:[-1,0],p:0};want=[-1,0];clock=0;scared=0;chain=0;pause=1.2
  ghosts=[['#ff3b30',[25,-2],0],['#ff9ed1',[2,-2],2.5],['#35d6e8',[27,31],5],['#ffab3d',[0,31],7.5]].map(([colour,corner,wait],i)=>({colour,corner,wait,i,x:13,y:11,dir:[0,0],p:0,out:false,blue:false}))
 }
 fill();line()
 // Move along the passages, choosing a new heading at the middle of each square.
 function travel(e,dist,choose){
  if(still(e.dir)){choose(e);if(still(e.dir))return}
  e.p+=dist
  while(e.p>=1){
   e.p-=1;e.x=wrap(e.x+e.dir[0]);e.y+=e.dir[1];choose(e)
   if(still(e.dir)){e.p=0;break}
  }
 }
 const flip=e=>{if(still(e.dir))return;e.x=wrap(e.x+e.dir[0]);e.y+=e.dir[1];e.dir=[-e.dir[0],-e.dir[1]];e.p=1-e.p}
 function eat(e){
  let ch=dots[e.y][e.x]
  if(ch==='.'||ch==='o'){
   dots[e.y][e.x]=' ';left--;g.score+=ch==='o'?50:10
   if(ch==='o'){scared=Math.max(2,6-level*.5);chain=0;for(let q of ghosts)if(q.out){q.blue=true;flip(q)}}
  }
  if(open(e.x+want[0],e.y+want[1]))e.dir=want
  else if(!open(e.x+e.dir[0],e.y+e.dir[1]))e.dir=[0,0]
 }
 function aim(q){
  let [px,py]=[pac.x,pac.y],d=still(pac.dir)?want:pac.dir,chase=clock%27>=7
  if(!chase)return q.corner
  if(q.i===0)return [px,py]
  if(q.i===1)return [px+d[0]*4,py+d[1]*4]
  if(q.i===2)return [2*(px+d[0]*2)-ghosts[0].x,2*(py+d[1]*2)-ghosts[0].y]
  return Math.hypot(px-q.x,py-q.y)>8?[px,py]:q.corner
 }
 function steer(q){
  let choices=ways.filter(d=>open(q.x+d[0],q.y+d[1])&&!(d[0]===-q.dir[0]&&d[1]===-q.dir[1]&&!still(q.dir)))
  if(!choices.length)choices=ways.filter(d=>open(q.x+d[0],q.y+d[1]))
  if(q.blue){q.dir=choices[rand(choices.length)];return}
  let [tx,ty]=aim(q),bestD=1e9
  for(let d of choices){let e=(q.x+d[0]-tx)**2+(q.y+d[1]-ty)**2;if(e<bestD){bestD=e;q.dir=d}}
 }
 g.press=k=>{
  let d=turns[k];if(!d)return
  want=d
  // Turning straight back does not wait for the next square.
  if(!still(pac.dir)&&d[0]===-pac.dir[0]&&d[1]===-pac.dir[1])flip(pac)
 }
 g.step=dt=>{
  mouth+=dt
  if(pause>0){pause-=dt;return}
  clock+=dt
  if(scared>0){scared-=dt;if(scared<=0)for(let q of ghosts)q.blue=false}
  travel(pac,7.6*dt,eat)
  for(let q of ghosts){
   if(!q.out){
    q.wait-=dt
    if(q.wait<=0){q.out=true;q.x=q.i%2?14:13;q.y=11;q.p=0;q.dir=[0,0];q.blue=false}
    continue
   }
   let tunnel=q.y===14&&(q.x<6||q.x>21)
   travel(q,(q.blue?4:tunnel?4.2:Math.min(7.4,6.4+level*.3))*dt,steer)
   let [ax,ay]=at(pac),[bx,by]=at(q)
   if(Math.hypot(ax-bx,ay-by)<.75){
    if(q.blue){chain++;g.score+=100*2**chain;q.out=false;q.blue=false;q.wait=3}
    else{g.lives--;if(g.lives<=0)g.over=true;else line();return}
   }
  }
  if(!left){level++;fill();line()}
 }
 function ghost(x,y,colour,blue){
  let flash=blue&&scared<2&&Math.floor(scared*5)%2
  c.fillStyle=blue?(flash?'#f2f2ff':'#2a3fd6'):colour
  c.beginPath();c.arc(x,y-1,6.5,Math.PI,0);c.lineTo(x+6.5,y+7);for(let i=0;i<3;i++){c.lineTo(x+6.5-i*4.33-2.17,y+4.5);c.lineTo(x+6.5-(i+1)*4.33,y+7)}c.closePath();c.fill()
  c.fillStyle=blue?(flash?'#d2392b':'#ffd0c8'):'#fff';c.fillRect(x-4,y-3,3,4);c.fillRect(x+1,y-3,3,4)
  if(!blue){c.fillStyle='#1b2bbd';c.fillRect(x-3,y-2,2,2);c.fillRect(x+2,y-2,2,2)}
 }
 g.draw=()=>{
  c.fillStyle='#000';c.fillRect(0,0,W,H)
  for(let y=0;y<31;y++)for(let x=0;x<28;x++){
   let ch=maze[y][x],X=x*S,Y=y*S
   if(ch==='#'){
    c.fillStyle='#0a1250';c.fillRect(X,Y,S,S);c.fillStyle='#3d5bff'
    const wall=(i,j)=>j>=0&&j<31&&i>=0&&i<28&&maze[j][i]==='#'
    if(!wall(x,y-1))c.fillRect(X,Y,S,2)
    if(!wall(x,y+1))c.fillRect(X,Y+S-2,S,2)
    if(!wall(x-1,y))c.fillRect(X,Y,2,S)
    if(!wall(x+1,y))c.fillRect(X+S-2,Y,2,S)
   }
   else if(ch==='-'){c.fillStyle='#ffb8de';c.fillRect(X,Y+6,S,3)}
   let dot=dots[y][x]
   if(dot==='.'){c.fillStyle='#ffd9b0';c.fillRect(X+7,Y+7,2,2)}
   else if(dot==='o'&&Math.floor(mouth*4)%2){c.fillStyle='#ffd9b0';c.beginPath();c.arc(X+8,Y+8,5,0,TAU);c.fill()}
  }
  let [px,py]=at(pac),d=still(pac.dir)?want:pac.dir,face=Math.atan2(d[1],d[0]),gape=still(pac.dir)?.25:.05+.3*Math.abs(Math.sin(mouth*14))
  c.fillStyle='#ffe21a';c.beginPath();c.moveTo(px*S+8,py*S+8);c.arc(px*S+8,py*S+8,6.5,face+gape,face+TAU-gape);c.closePath();c.fill()
  for(let q of ghosts){
   if(q.out){let [x,y]=at(q);ghost(x*S+8,y*S+8,q.colour,q.blue)}
   else ghost((11.5+q.i*1.7)*S+8,14*S+8,q.colour,false)
  }
  if(pause>0&&!g.over)text('READY!',W/2,17*S+13,14,'#ffe21a')
  text('LEVEL '+(level+1),W-6,H-3,10,'#9fb0c8','right')
 }
 return g
}

const makers={snake,invaders,pacman}
function start(){game=makers[name]();held={};last=0}
function frame(now){
 if(!running)return
 let dt=last?Math.min(.05,(now-last)/1000):0;last=now
 if(!game.over){game.step(dt);if(game.over)keep(game.score)}
 game.draw()
 if(game.over){
  c.fillStyle='#000b';c.fillRect(0,H/2-58,W,104)
  text('GAME OVER',W/2,H/2-18,30,'#ff5a4a');text('Score '+game.score+(game.score&&game.score>=(best[name]||0)?' · Best yet':''),W/2,H/2+8,15)
  text('Press Enter or tap to play again',W/2,H/2+32,13,'#ffd68a')
 }
 $('arcadeScore').textContent='Score '+game.score+(game.lives!=null?' · Lives '+Math.max(0,game.lives):'')
 $('arcadeBest').textContent='Best '+(best[name]||0)
 requestAnimationFrame(frame)
}
function open(key){
 if(!makers[key]||win.open)return
 name=key;$('arcadeTitle').textContent=titles[key];$('arcadeHint').textContent=hints[key]
 // Fire is only for the cannon. The keyboard goes to the game, not to a button.
 $('arcadeFire').hidden=key!=='invaders'
 start();win.showModal();screen.focus?.();running=true;requestAnimationFrame(frame)
}
const keyNames={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down',' ':'fire'}
window.addEventListener('keydown',e=>{
 if(!win.open)return
 let k=keyNames[e.key.toLowerCase()]
 if(game.over&&(e.key==='Enter'||e.key===' ')){start();e.preventDefault();return}
 if(k){e.preventDefault();if(!held[k]||k!=='fire')game.press(k);held[k]=true}
},true)
window.addEventListener('keyup',e=>{let k=keyNames[e.key.toLowerCase()];if(k)held[k]=false},true)
for(let b of document.querySelectorAll('#arcadePad button')){
 let k=b.dataset.key
 b.onpointerdown=e=>{e.preventDefault();if(game?.over)return start();held[k]=true;game?.press(k)}
 b.onpointerup=b.onpointerleave=b.onpointercancel=()=>held[k]=false
}
let directionKey=''
const stopArcadeStick=thumbstick($('arcadeStick'),(x,y,power)=>{
 const next=power<.14?'':Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')
 if(directionKey===next)return
 if(directionKey)held[directionKey]=false
 directionKey=next
 if(next&&win.open){if(game.over)start();held[next]=true;game.press(next)}
})
screen.onpointerdown=()=>{if(game?.over)start()}
$('arcadeClose').onclick=()=>win.close()
win.addEventListener('close',()=>{stopArcadeStick();running=false;if(game&&!game.over)keep(game.score);held={}})
// A click outside the window closes it, like the other windows in the game.
win.onclick=e=>{let r=win.getBoundingClientRect();if(e.target===win&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))win.close()}
globalThis.arcadeGames={open,makers,maze,get game(){return game},get held(){return held}}
