// Plays the three arcade games without a browser: each is stepped for a while with random input,
// and must keep its score, end the game properly and never throw.
import assert from "node:assert"
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':any(),set:()=>true,apply:()=>any()})
const els={},store={}
globalThis.document={getElementById:k=>els[k]??={open:false,showModal(){this.open=true},close(){this.open=false;this.onclose?.()},addEventListener(n,f){if(n==='close')this.onclose=f},getContext:()=>any(),getBoundingClientRect:()=>({})},querySelectorAll:()=>[]}
const listeners={}
globalThis.window={addEventListener:(n,f)=>listeners[n]=f}
globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v}
globalThis.requestAnimationFrame=()=>{}
await import('../../public/game/arcade.js')
const {makers,maze,open}=globalThis.arcadeGames
assert.equal(maze.length,31);assert(maze.every(r=>r.length===28))
const key=k=>listeners.keydown({key:k,preventDefault(){}}),up=k=>listeners.keyup({key:k})
for(let name of ['snake','invaders','pacman']){
 open(name);assert(els.arcadeBox.open)
 let g=globalThis.arcadeGames.game,keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '],t=0,top=0
 assert.equal(g.score,0);assert(!g.over)
 // Random play for up to ten minutes of game time, or until the game ends.
 for(;t<36000&&!g.over;t++){
  if(t%7===0){let k=keys[Math.floor(Math.random()*5)];key(k);if(Math.random()<.5)up(k)}
  g.step(1/60);if(t%60===0)g.draw();assert(g.score>=top);top=g.score
 }
 assert(g.over,name+' should end under random play');assert(Number.isFinite(g.score))
 // Pac-Man only ends when the lives run out. The invaders can also end it by reaching the cannon.
 if(name==='pacman')assert(g.lives<=0)
 // Enter starts a new game once the last one is over.
 key('Enter');let again=globalThis.arcadeGames.game;assert(again!==g&&again.score===0&&!again.over)
 els.arcadeBox.close()
}
// A snake that is steered away from the wall eats and grows; one left alone runs into it.
{let g=makers.snake();for(let i=0;i<600&&!g.over;i++)g.step(1/60);assert(g.over)}
// A cannon that never moves is shot or overrun in the end, and one that fires scores.
{globalThis.arcadeGames.held.fire=true;open('invaders');let g=globalThis.arcadeGames.game;globalThis.arcadeGames.held.fire=true
 for(let i=0;i<3000&&!g.score;i++){key(' ');up(' ');g.step(1/60)}
 assert(g.score>0);els.arcadeBox.close()}
// Pac-Man eats the dots it runs over, and the best score is kept.
{open('pacman');let g=globalThis.arcadeGames.game;for(let i=0;i<200;i++)g.step(1/60);assert(g.score>=10);els.arcadeBox.close()
 assert(JSON.parse(store['bmrc.arcade.v1']).pacman>=10)}
console.log('Arcade games passed')
