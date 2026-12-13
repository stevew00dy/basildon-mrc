import {readFileSync} from "node:fs"
const read = filename=>readFileSync(new URL(filename,import.meta.url),"utf8")
const source=read('../../public/game/game.js').replace('./thumbstick.js',new URL('../../public/game/thumbstick.js',import.meta.url).href).replace('./catalogue.js',new URL('../../public/game/catalogue.js',import.meta.url).href).replace('./three.js',new URL('../../public/game/three.js',import.meta.url).href).replace("new T.WebGLRenderer({antialias:true})","{setPixelRatio(){},setSize(){},shadowMap:{},domElement:{style:{}},render(){},clear(){},setClearColor(){}}")
for(const filename of ['scenarios.txt','regressions.txt','workshop.txt']){
 const suite=read('dom.txt')+"\n"+source+"\n"+read(filename)+"\nwindow.onpagehide()"
 try{
  await import("data:text/javascript;base64,"+Buffer.from(suite).toString("base64"))
 }catch(err){
  // Avoid dumping the entire encoded module in CI logs.
  console.error(String(err.stack||err).replace(/data:text\/javascript;base64,[A-Za-z0-9+/=]+/g,filename))
  process.exitCode=1
  break
 }
}
