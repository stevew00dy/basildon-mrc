import {readFileSync} from "node:fs"
const read = filename=>readFileSync(new URL(filename,import.meta.url),"utf8")
const source=read('../../public/game/game.js').replace('./three.js',new URL('../../public/game/three.js',import.meta.url).href).replace("new T.WebGLRenderer({antialias:true})","{setPixelRatio(){},setSize(){},shadowMap:{},domElement:{style:{}},render(){},clear(){},setClearColor(){}}")
const suite=read('dom.txt')+"\n"+source+"\n"+read('scenarios.txt')
await import("data:text/javascript;base64,"+Buffer.from(suite).toString("base64"))
