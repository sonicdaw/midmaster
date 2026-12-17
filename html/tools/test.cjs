const path=require('node:path')
const fs=require('fs'),assert=require('node:assert/strict')
const ui={classList:{add(){},remove(){}},querySelector:()=>({focus(){}})}
let labels=[],tiles=[]
const canvas={getContext:()=>({
 fillText(text,x,y){if(y>=0&&y<405)labels.push([text,y])},
 fillRect(x,y,w,h){if(w===18)tiles.push(y)}
})}
global.requestAnimationFrame=()=>{}
const events={}
global.document={querySelector:s=>s==="canvas"?canvas:s==="section"?ui:{classList:{toggle(){},add(){},remove(){}}},addEventListener(name,fn){events[name]=fn}}
global.window={}
global.localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]}}
eval(['data.js','game.js','cinema.js','scene.js'].map(s=>fs.readFileSync(path.join(__dirname,'..',s),'utf8')).join('\n')+`
closeMenu()
Math.random=()=>.99
function walk(dest,adjacent=false){
 let queue=new Map([[p.i,[]]])
 for(let [i,path] of queue){
 if(adjacent?[1,-1,30,-30].includes(dest-i):i===dest){
 for(let d of path)move(d)
 assert.equal(p.i,i)
 if(adjacent)move(dest-i)
 return
 }
 for(let d of [1,-1,30,-30]){
 let j=neighbor(i,d)
 if(!queue.has(j)&&([1,2].includes(tile(j))||tile(j)===0&&p.ice)&&!(j===773&&dest!==773&&p.q<10))queue.set(j,[...path,d])
 }
 }
 throw Error('no path '+p.i+' -> '+dest)
}
walk(354,true);actions[2]();assert.ok(localStorage[saveKey]);closeMenu()
for(let q=0;q<targets.length;q++){
 let dest=targets[q]
 if(q===5){walk(366);dig();updateDig(digging.start+digDuration);assert.equal(p.i,274)}
 if(q===6){walk(274);dig();updateDig(digging.start+digDuration);assert.equal(p.i,366)}
 if(q===7){walk(1);move(1);move(1);assert.ok(p.ice)}
 if([4,5,10].includes(q))walk(dest,true)
 else if(q===9){p.l=14;p.hp=p.max=88;walk(dest);while(enemy){turn(false);while(impact)advanceHit(impact.start+311)}}
 else {walk(dest);dig();updateDig(digging.start+digDuration);assert.ok(holes.get(dest).item)}
 if(q<10)assert.equal(p.q,q+1)
 else {assert.match(ui.innerHTML,/エピローグ/);actions[0]();assert.notEqual(endingStart,null)}
}
assert.equal(p.route[0],295)
assert.equal(p.route.at(-1),p.i)
assert.ok(p.route.includes(773))
assert.equal(replayCamera(0).x,X(295))
const freezeTime=1250+p.freezeStep*(endingDuration-3000)/(p.route.length-1)
assert.equal(replayCamera(freezeTime-1).ice,false)
assert.equal(replayCamera(freezeTime+1).ice,true)
assert.equal(p.freezeOrigin,3)
assert.equal(freezeRadius(0),0)
assert.ok(freezeRadius(500)<freezeRadius(1500))
assert.equal(freezeRadius(6000),55)
let previousView=replayCamera(0)
let previousVelocity={x:0,y:0}
for(let ms=0;ms<endingDuration;ms+=1000/30){
 const view=replayCamera(ms)
 const velocity={x:view.focusX-previousView.focusX,y:view.focusY-previousView.focusY}
 const change=Math.hypot(velocity.x-previousVelocity.x,velocity.y-previousVelocity.y)
 assert.ok(change<.06,'Camera changed direction abruptly at '+ms)
 previousView=view
 previousVelocity=velocity
}
const lastView=replayCamera(endingDuration)
assert.equal(lastView.focusX,12.5)
assert.equal(lastView.focusY,12.5)
assert.ok(lastView.zoom*34*28<405)
if(process.env.REPLAY_OUTPUT)fs.writeFileSync(process.env.REPLAY_OUTPUT,JSON.stringify(p))
endingStart=performance.now()-endingDuration-finaleDuration
input('enter')
assert.match(ui.innerHTML,/はじめから/)
closeMenu()
p.i=27
move(1)
assert.equal(p.i,27)
p.ice=true
cx=X(p.i)
cy=Y(p.i)
move(1)
assert.equal(p.i,seaBase)
assert.equal(X(p.i)-cx,1)
assert.equal(Y(p.i)-cy,0)
for(let x=1;x<seaWidth;x++){
 move(1)
 assert.equal(tile(p.i),0)
}
move(1)
assert.equal(p.i,28)
for(let x=0;x<=seaWidth;x++)move(-1)
assert.equal(p.i,27)
assert.equal(cx,X(27))
p.i=0
move(-1)
assert.equal(p.i,29)
move(1)
assert.equal(p.i,30)

p=fresh()
p.i=111
cx=X(p.i)
cy=Y(p.i)
const left={key:'ArrowLeft',preventDefault(){}}
events.keydown(left)
events.keyup(left)
const tap=step
updateMovement(tap+100)
assert.equal(cx,20.5)
updateMovement(tap+300)
assert.equal(p.i,110)
assert.equal(walkingStep,null)
events.keydown(left)
const hold=step
for(let n=1;n<12;n++){
 events.keydown({...left,repeat:true})
 updateMovement(hold+n*50)
 assert.equal(cx,20-n/4)
}
events.keyup(left)
updateMovement(hold+600)
assert.equal(p.i,107)
assert.equal(walkingStep,null)
for(const [hp,color] of [[30,'#49df88'],[16,'#49df88'],[15,'#ffcf3d'],[7,'#ffcf3d'],[6,'#ff514d'],[0,'#ff514d']]){
 p.hp=hp
 assert.ok(healthGauge().includes(color))
}

const header=el('header')
const query=document.querySelector
document.querySelector=selector=>selector==='header'?header:query(selector)
for(const [before,after,color] of [[24,15,'#ffcf3d'],[15,6,'#ff514d']]){
 let animated=false
 header.querySelector=()=>({
  parentElement:{clientWidth:300},
  getBoundingClientRect:()=>({width:before*10}),
  animate(frames){
   assert.ok(header.innerHTML.includes(color))
   assert.equal(frames[0].width,frames[1].width)
   assert.equal(frames[0].width,before/30*100+'%')
   assert.equal(frames[2].width,after/30*100+'%')
   animated=true
  }
 })
 p.hp=after
 hud()
 assert.ok(animated)
}
document.querySelector=query
holes.clear()
p=fresh()
p.i=110
dig()
updateDig(digging.start+digImpact-1)
assert.equal(holes.size,0)
updateDig(digging.start+digImpact)
assert.equal(holes.get(110).item,null)
updateDig(digging.start+digDuration)
move(1)
move(1)
move(1)
const found=holes.get(110).found
updateDig(found+2999)
assert.ok(holes.has(110))
updateDig(found+3000)
assert.equal(holes.size,0)
dig()
updateDig(digging.start+4000)
assert.equal(holes.size,0)
`)

