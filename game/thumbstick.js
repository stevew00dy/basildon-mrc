// Use pointer capture so a player can turn the camera with a second finger.
// The centre is a dead zone and the outer ring is reserved for running.
export function thumbstick(pad,change){
 let id=null,cx=0,cy=0,radius=1
 function reset(){
  if(id===null)return
  id=null
  pad.removeAttribute?.('data-active')
  pad.style?.removeProperty('--sx');pad.style?.removeProperty('--sy')
  change(0,0,0)
 }
 function drag(e){
  if(id===null||e.pointerId!==id)return
  const x=e.clientX-cx,y=e.clientY-cy,r=Math.hypot(x,y),reach=Math.min(1,r/radius)
  const dx=x/(r||1),dy=y/(r||1),amount=Math.max(0,(reach-.12)/.88)
  pad.style?.setProperty('--sx',dx*reach*radius+'px')
  pad.style?.setProperty('--sy',dy*reach*radius+'px')
  change(dx*amount,dy*amount,amount)
 }
 pad.onpointerdown=e=>{
  if(id!==null||e.button>0)return
  e.preventDefault()
  const box=pad.getBoundingClientRect()
  cx=box.left+box.width/2;cy=box.top+box.height/2;radius=Math.min(box.width,box.height)*.355
  id=e.pointerId;pad.setPointerCapture(id);pad.setAttribute?.('data-active','')
  drag(e)
 }
 pad.onpointermove=drag
 pad.onpointerup=pad.onlostpointercapture=pad.onpointercancel=e=>{if(e.pointerId===id)reset()}
 pad.oncontextmenu=e=>e.preventDefault()
 window.addEventListener?.('blur',reset)
 window.addEventListener?.('resize',reset)
 document.addEventListener?.('visibilitychange',reset)
 return reset
}
