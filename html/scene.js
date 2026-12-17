const ctx=el('canvas').getContext('2d')
let c=ctx
const sin=Math.sin
let seed=1
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function blob(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function light(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g)}
function shadow(w){blob(5,0,w,6,'#11233477');blob(2,0,w*.68,4,'#14293288')}
function tree(){
 shadow(22);box(-5,-34,11,34,'#392432');box(-3,-32,4,30,'#a66036')
 for(let j=0;j<3;j++){
 let x=[-12,11,0][j],y=[-33,-35,-51][j]
 for(let k=0;k<90;k++){
 let a=rand(32)-16,b=rand(28)-14
 if(a*a+b*b>213)continue
 box(x+a-4,y+b-4,10,9,['#122f37','#145044','#23704b','#548737','#93b438','#d7d95a'][Math.min(5,Math.max(0,Math.floor((24-a*.55-b+rand(6))/8)-1))])
 }}
}
const houses={
 291:{style:'gable',roof:['#612032','#942739','#c84831','#e86930','#ffb357']},
 354:{style:'porch',roof:['#112b45','#15556a','#248599','#3cb6b9','#89f3db']},
 375:{style:'dormer',roof:['#59302c','#904420','#c47125','#e99c38','#ffdc87']},
 409:{style:'gable',roof:['#322044','#4f3069','#76409a','#9e69ba','#dfafff']},
 622:{style:'porch',roof:['#153734','#245241','#3e7952','#6b9f58','#c4d978']}
}
// Project the back edge toward the camera's vanishing point.
function depthView(screenX,scale,center,tilt){
 const perspective=tilt/.055
 const slope=(center-screenX)*tilt/(scale*(34-28*tilt))
 const rowDepth=(34-28*tilt)*scale/(1+tilt*scale)
 return {slope,depth:Math.max(.63,Math.min(1.45,scale+.25*(1-perspective))),rowDepth,tilt}
}
function house(index,view){
 const {style,roof:tile}=houses[index]
 const ink='#342337',wood='#663034',gold='#ffcb80'
 function b(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 const offset=view.slope*25*view.depth
 const lift=view.depth*10
 function roofSides(x,y,w,r,h,d){
  // Paint the two slopes from the ridge down to the eaves.
  for(let j=d;j>0;j--){
   const dx=offset*j/15,dy=lift*j/15
   for(let i=0;i<h;i++){
    const edge=r+Math.round((w-r)*i/h)
    const band=i%5===0||j%7===0
    b(x-edge+dx-1,y-h+i-dy,3,3,band?tile[4]:tile[3])
    b(x+edge+dx-1,y-h+i-dy,3,3,band?tile[2]:tile[1])
   }
   b(x-w+dx-1,y-dy,3,4,wood)
   b(x+w+dx-1,y-dy,3,4,ink)
   b(x-r+dx-1,y-h-2-dy,2*r+3,3,j%5===0?tile[1]:tile[2])
   if(j%5===1)b(x-r+dx-1,y-h-2-dy,2*r+3,1,tile[4])
  }
 }
 function pane(x,y){
  b(x-2,y-2,11,14,ink);b(x,y,7,10,'#ffa138');b(x,y,7,7,'#fff9a2')
  b(x+3,y,1,10,wood);b(x,y+4,7,1,wood);b(x-2,y+10,11,2,'#a04e36')
 }
 function roof(x,y,w,r,h,d){
  roofSides(x,y,w,r,h,d)
  for(let i=0;i<h;i++){
   const k=Math.round(r+(w-r)*i/h)
   b(x-k-1,y-h+i,2*k+3,1,tile[0])
   b(x-k,y-h+i,2*k+1,1,tile[[2,3,3,2,1][i%5]])
   for(let j=-k+2+Math.floor(i/5)%2*4;j<k-1;j+=8){
    b(x+j,y-h+i,1,1,tile[1])
    if(i%5===1)b(x+j-3,y-h+i,4,1,tile[4])
   }
   b(x-k,y-h+i,2,1,tile[4])
  }

  b(x-r,y-h-2,2*r+1,3,tile[1]);b(x-r,y-h-2,2*r+1,1,tile[4])
  b(x-w,y,2*w+1,4,ink);b(x-w,y,2*w,1,tile[3])
 }
 function gable(x,y,w,h,d){
  roofSides(x,y,w,0,h,d)
  for(let i=0;i<h;i++){
   const k=Math.round(w*i/h)
   b(x-k,y-h+i,2*k+1,1,'#ffe4a5')
   b(x-1,y-h+i,3,1,wood)
   b(x-k-2,y-h+i,4,4,wood);b(x-k-2,y-h+i,3,2,tile[4])
   b(x+k-1,y-h+i,4,4,tile[0]);b(x+k,y-h+i,3,2,tile[2])
  }
  b(x-w+2,y,2*w-4,3,wood)
  b(x-4,y-10,9,9,wood);b(x-2,y-8,5,5,'#ffde72');b(x,y-8,1,5,wood)
 }
 c.fillStyle='#12223477';c.beginPath();c.ellipse(5,0,33,8,0,0,7);c.fill()
 c.translate(7-offset/2,0)
 const side=offset<0?-1:1
 const span=Math.round(Math.abs(offset))
 for(let j=0;j<span;j++){
  const u=j/span
  const y=-lift*u
  const x=side===1?15+j:-30-j
  b(x,y-34,1,38,ink)
  b(x,y-28,1,28,Math.floor(u*15)%6<2?wood:side===1?'#a25938':'#d18a51')
  b(x,y-4,1,6,'#5b4a56')
  if(u>.23&&u<.7)b(x,y-19,1,8,Math.abs(u-.46)<.06?wood:'#ffbf58')
 }
 b(-29,-35,44,40,ink);b(-28,-32,42,32,'#ffd392');b(-28,-31,42,9,'#d58a52');b(-28,-31,42,5,'#985033')
 if(style==='porch')for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const x=-28+j*10,y=-23+4*i
  b(x,y,10,4,'#796775');b(x,y,9,3,['#c6ad89','#ead2ab','#b39a86'][(i+j)%3])
 }
 for(let x of [-29,-17,0,12])b(x,-32,3,33,wood)
 for(let j=0;j<6;j++)b(-28+j*7,0,6,3,'#88707a')
 b(-29,-4,44,3,wood)
 pane(-25,-20);pane(4,-20)
 c.save();c.translate((style==='gable'?3:-7)+offset*.45,-lift*.75);b(6,-63,10,26,ink);b(7,-62,6,24,'#b26445')
 b(5,-65,13,5,wood);b(5,-65,13,2,gold);c.restore()
 if(style==='gable')gable(-7,-29,26,26,15)
 else{
  roof(-7,-30,26,style==='dormer'?12:17,style==='dormer'?24:21,15)
  if(style==='dormer')gable(-7,-39,10,13,7)
  else{
   b(-19,-25,24,31,ink);b(-17,-24,20,28,'#d79550')
   gable(-7,-22,15,17,10)
  }
 }
 const y=style==='porch'?6:2
 b(-13,y-20,13,20,ink);b(-11,y-18,9,17,'#9f4832')
 b(-11,y-17,2,16,'#d37a41');b(-6,y-18,1,17,wood);b(-5,y-9,2,2,'#ffdf69')
 for(let i=0;i<2;i++){b(-15-i*2,y+i*3,17+4*i,4,'#473847');b(-15-i*2,y+i*3,17+4*i,2,i?'#9d8c81':'#dbc096')}
 if(index===409){
  // A crescent on the fortune teller's gable.
  b(-12,-41,11,11,ink)
  b(-8,-40,4,1,gold)
  b(-10,-39,4,2,gold)
  b(-11,-37,4,3,gold)
  b(-10,-34,5,1,gold)
  b(-9,-33,5,1,gold)
  b(-5,-35,2,2,gold)
  b(-3,-39,1,2,'#fbf3db')
 }
 if(index===622){
  // Shutters and a mossy stone step at the southern cottage.
  for(const x of [-28,11])b(x,-21,3,12,'#386552')
  b(-16,10,5,2,'#758749')
  b(1,9,3,2,'#90a55d')
 }
 if(index===354){
  const top=style==='porch'?-33:-35
  b(-25,top,37,14,ink);b(-24,top+1,35,12,'#c98948');b(-23,top+2,33,10,'#402339')
  const chars=['111100111001111','101101111101101','111101101101111','111101111100100']
  chars.forEach((glyph,i)=>[...glyph].forEach((v,j)=>{if(v==='1')b(-22+i*8+j%3*2,top+2+Math.floor(j/3)*2,2,2,'#ffe19c')}))
 }
}
// Draw the silhouette first. Scaling the finished image keeps adjacent
// pixels joined even when the sprite stretches between animation frames.
const monsterFrames=new Map()
function monsterFrame(id,color,size){
 const key=[id,color,size].join('/')
 if(monsterFrames.has(key))return monsterFrames.get(key)
 const frame=document.createElement('canvas')
 frame.width=frame.height=16*size+2
 const g=frame.getContext('2d')
 const bits=sprites[id]
 for(const border of [1,0]){
  g.fillStyle=border?'#172037':color
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   const j=(y+(x>>3)*16)*2
   if(parseInt(bits.slice(j,j+2),16)&(128>>(x%8))){
    g.fillRect(1+x*size-border,1+y*size-border,size+2*border,size+2*border)
   }
  }
 }
 monsterFrames.set(key,frame)
 return frame
}
function sprite(id,color,size,t,age=Infinity){
 const beat=sin(t/260+id)
 const floating=id===4
 const lift=floating?Math.round(size*.7*beat):0
 const sway=id===5?Math.round(size*.45*beat):0
 const pulse=id===2?.075:id===6?.04:.028
 const squash=age<95?sin(age*Math.PI/190):
  age<205?1-1.45*smooth((age-95)/110):-.45*(1-smooth((age-205)/105))
 const frame=monsterFrame(id,age<80?'#fff6d3':color,size)
 const width=Math.round(frame.width*(1-beat*pulse*.5+squash*.32))
 const height=Math.round(frame.height*(1+beat*pulse-squash*.38))
 // Slime graphics end four rows above the bottom of the MSX pattern.
 const baseline=id===2?12:id===3?14:16
 const top=Math.round((height-frame.height)*(16-baseline)/16)-height+1
 c.save()
 c.imageSmoothingEnabled=false
 c.drawImage(frame,sway-Math.round(width/2),top+lift,width,height)
 c.restore()
}
function hitFeedback(t,x,y){
 const phase=(t-impact.start)/310
 c.save()
 c.globalAlpha=1-smooth((phase-.62)/.38)
 c.font='bold 17px Georgia'
 c.textAlign='center'
 c.lineWidth=3
 c.strokeStyle='#21182a'
 c.fillStyle=impact.target==='enemy'?'#fff1a3':'#ff846d'
 const text='−'+impact.damage
 const top=y-15*smooth(phase)
 c.strokeText(text,x,top)
 c.fillText(text,x,top)
 c.restore()
}
function hero(t,striking=false,stance=0){
 shadow(14)
 const elapsed=Math.max(0,t-step)
 const walking=elapsed<stepDuration
 const idleTime=Number.isFinite(elapsed)?elapsed-stepDuration:t
 const swing=striking?0:walking?stride*sin(Math.PI*elapsed/stepDuration):sin(2*Math.PI*idleTime/1200)
 const lift=Math.round(3*swing)
 c.translate(0,-Math.round(Math.abs(swing)))
 // LIST1 patterns 0 and 1 share the same origin (LIST2 line 190).
 for(let layer=0;layer<2;layer++){
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   if(y>=3&&x<(striking?5:3))continue
   let j=(y+(x>>3)*16)*2
   if(parseInt(sprites[layer].slice(j,j+2),16)&128>>(x%8)){
    let dx=0,dy=0
    const side=x<8?-1:1
    if(y>=13&&x>=3&&x<=12){
     dx=walking?Math.round((y-12)*side*swing):0
     dy=-Math.max(0,side*lift)
    }else if(y>=3&&(x<=3||x>=12||(y>=7&&y<=10&&(x<=4||x>=11)))){
     dy=Math.round(side*swing*(walking?2:3))
     dx=walking?-Math.round(side*swing*1.5):0
    }
    if(striking&&y>=13)dx+=Math.round(side*stance*(y-12))
    box((x-8)*3+dx,(y-16)*3+dy,3,3,layer?'#ffffff':'#5455ed')
   }
  }
 }
 c.save()
 if(!striking){
  c.translate(-17-(walking?Math.round(swing*1.5):0),-19-Math.round(swing*(walking?2:3)))
  heldWeapon(1)
 }
 c.restore()
}
const reach=[0,12,12,15,18,21]
const bladeColors=['#bceaff','#ef9854','#ccd1de','#ffffff']
function heldWeapon(projection){
 const w=p.w,len=reach[w]
 c.save()
 c.scale(1,projection)
 if(w===1){
  box(-1,-len,3,len+8,'#874422')
 }else if(w>=2){
  // One sprite pixel wide, as in the original MSX sword.
  box(-1,-len,3,len+12,bladeColors[w-2])
  box(-4,1,9,3,'#5455ed')
 }
 c.restore()
 if(w>=2)return
 box(-5,-4,10,8,'#5455ed')
 box(-4,-3,7,5,'white')
}
const stonePalette=['#334149','#52606a','#75838a','#9aa7a5','#bdc5bb','#dce0cf','#fff1d0']
const roundRock=[
 '.........6666655.......',
 '.....66566666655654....',
 '....6665666666454543...',
 '...655666666665655422..',
 '...6666666466645554301.',
 '..55555466666555543331.',
 '.5555656666555535433311',
 '.5353566656556344331200',
 '44555555555555443332320',
 '44434436555344442011100',
 '44444435533333322111000',
 '3344333433433121110000.',
 '232222233333121100000..',
 '202222212212221000000..',
 '.1111112232212010000...',
 '..111002110120000000...',
 '...0000111111000000....',
 '....00000000000000.....',
 '......0000000000.......'
]
const angularRock=[
 '.............665.......',
 '.....5555566645555.....',
 '....555555666565555....',
 '...65655564665455552...',
 '...556653665565555322..',
 '...5535556565455553322.',
 '..33335564655555553232.',
 '..333334444655555323322',
 '..334433443332555311332',
 '..433334422343333133311',
 '..433334333334331111101',
 '.333334333333343112110.',
 '.333334333333331120100.',
 '.33333333333333021010..',
 '.33333322321313210000..',
 '.33133233333120000000..',
 '...22343220110000000...',
 '....212221111000000....',
 '.....10211111000000....',
 '.......0111000000......',
 '........00000..........'
]
function drawRock(index){
 // Northern outcrops and the four-stone clearing use B. The western
 // valley and the southern ridge use C, including their wrapped copies.
 const pixels=Y(index)<10?roundRock:angularRock
 shadow(21)
 for(let row=0;row<pixels.length;row++){
  const line=pixels[row]
  for(let col=0;col<line.length;){
   const color=line[col]
   let end=col+1
   while(line[end]===color)end++
   if(color!=='.')box((col-11)*2,(row-pixels.length)*2+6,(end-col)*2,2,stonePalette[color])
   col=end
  }
 }
}
function drawChest(view){
 shadow(21)
 const gold='#edbd57',red='#dc6152'
 const depth=Math.round(16*view.depth)
 for(let j=depth;j>0;j--){
  const x=Math.round(j*view.slope),y=-Math.round(j*.5)
  const rim=j>=depth-1
  box(x-17,y-20,34,20,rim?'#bd853d':'#983a34')
  box(x-17,y-14,34,2,'#bc8139')
  box(x-17,y-2,34,2,'#bc8139')
  box(x-15,y-22,30,3,rim?gold:'#ba4940')
  box(x-13,y-24,26,3,rim?gold:'#ed7961')
 }
 box(-17,-20,34,20,gold)
 box(-15,-22,30,4,gold)
 box(-13,-24,26,2,'#ffe59a')
 box(-13,-22,26,4,red)
 box(-15,-20,30,18,red)
 box(-15,-12,30,2,'#bb4840')
 box(-17,-14,34,2,gold)
 box(-1,-12,2,7,gold)
 box(-3,-9,6,2,gold)
}
function drawWall(index,view){
 const east=tile(neighbor(index,1))===3
 const west=tile(neighbor(index,-1))===3
 const north=tile(neighbor(index,-30))===3
 const south=tile(neighbor(index,30))===3
 const left=-27
 const right=27
 const width=right-left
 shadow(27)
 // Recessed mortar, with alternate courses offset by half a brick.
 box(left,-29,width,36,'#30293e')
 for(let row=0;row<4;row++){
  const y=-29+row*9
  for(let x=left-(row%2)*13;x<right;x+=26){
   const edge=Math.max(left,x)
   const span=Math.min(x+26,right)-edge-1
   box(edge,y,span,8,['#736b80','#686279','#5e596e','#514d64'][row])
   box(edge,y,span,1,'#9990a0')
   box(edge,y+7,span,1,'#454057')
   box(edge+rand(span-4),y+2+rand(4),3,1,'#423c513d')
  }
 }
 if(!west)box(left,-28,2,33,'#beac9a')
 // Adjacent caps share projected edges at every depth.
 const depth=north?Math.ceil(view.rowDepth)+1:Math.round(21*view.depth)
 for(let j=depth;j>=0;j--){
  const shift=view.slope*j
  const inset=j*26*view.tilt/(34-28*view.tilt)
  const l=Math.round(left+shift+inset)
  const r=Math.round(right+shift-inset)
  const y=-35-j
  if(!east&&r>right){
   box(r-1,y,3,42,'#292538')
   for(let row=0;row<4;row++)box(r-1,y+6+row*9,3,8,row<2?'#49445c':'#3b374e')
   box(r-1,y,3,6,'#817379')
  }
  if(!west&&l<left){
   box(l-1,y,3,42,'#40374d')
   for(let row=0;row<4;row++)box(l-1,y+6+row*9,3,8,row<2?'#938997':'#746f85')
   box(l-1,y,3,6,'#bcaa97')
  }
  box(l,y,r-l,2,j>=depth-1?(north?'#95877a':'#ffedbd'):'#c6b9a0')
  box(Math.round(shift)-1,y,1,2,'#94877e')
  box(l,y,1,2,west?'#94877e':'#ffde9f')
 }
 if(south)return
 box(left,-35,width,6,'#988888')
 box(left,-35,width,2,'#f8d69e')
 box(left+25,-34,1,5,'#695e69')
 box(left,-29,width,3,'#3a314a')
}
function freezeRadius(age){
 // Rapid local crystallization, then a continuous wave across the island.
 return age<0?0:Math.min(55,age*.004+age*age*.0000016)
}
function waterSurface(t,top,bottom,ice){
 box(-28,top,56,bottom-top,ice?'#94dfef':'#167f9c')
 for(let j=0;j<33;j++){
 let x=rand(50)-25,y=rand(34)-17
 box(x+(ice?0:sin(t/740+y)*3),y,rand(14)+3,rand(3)+1,ice?'#e0ffff88':j%3?'#3edac847':'#074d8044')
 if(sin(t/520+x+y*7)>.984)box(x,y,5,1,'#fffbd2')
 }
}
function ground(i,k,t,top,bottom,radius){
 if(k===0){
  if(radius<=0||radius>=55)return waterSurface(t,top,bottom,radius>0)
  const origin=p.freezeOrigin??p.route[p.freezeStep]??p.i
  const turns=Math.round((X(i)-X(origin))/worldWidth)
  const dx=X(origin)+worldWidth*turns-X(i)
  const dy=Y(origin)-turns-Y(i)
  const distance=Math.hypot(dx,dy)
  if(distance>radius+1)return waterSurface(t,top,bottom,false)
  if(distance<radius-1)return waterSurface(t,top,bottom,true)
  waterSurface(t,top,bottom,false)
  c.save()
  c.beginPath()
  c.ellipse(dx*52,dy*34,radius*52,radius*34,0,0,Math.PI*2)
  c.clip()
  waterSurface(t,top,bottom,true)
  c.restore()
  return
 }
 const dirt=k===2
 box(-28,top,56,bottom-top,dirt?'#b9754b':['#7eab45','#83ae43','#91b744','#87b241'][rand(4)])
 for(let j=0;j<95;j++){
 let x=rand(54)-27,y=rand(36)-18
 box(x,y,rand(6)+1,rand(3)+1,dirt?['#edbd7744','#57263440'][rand(2)]:['#d5e65377','#426d343f','#f6f45c55'][rand(3)])
 if(!dirt&&j%6===0){box(x,y-3,1,4,'#467844');box(x+1,y-2,2,2,'#c7df4c');if(rand(7)===0)box(x,y-4,3,2,rand(2)?'#fff8cc':'#ff9479')}
 }
 for(let dir of [-1,1])if(tile(neighbor(i,dir))===0){let edge=dir>0?24:-27;box(edge,-19,3,36,"#d8cc77");box(edge+dir*3,-19,3,36,"#96f2db")}
 if(tile(neighbor(i,30))===0){box(-27,13,54,10,'#543644');box(-27,12,54,6,'#976343');box(-27,10,54,4,'#abc746');box(-27,23,54,2,'#a9f6eb')}
}
let cx=X(p.i),cy=Y(p.i),prev=0
function draw(t){
 requestAnimationFrame(draw)
 if(endingStart!==null){drawEnding(t);return}
 if(!walkingStep&&t-prev<32)return
 prev=t
 updateMovement(t)
 updateDig(t)
 if(!walkingStep){cx=X(p.i);cy=Y(p.i)}
 advanceHit(t)
 drawField(t)
 if(visit)drawVisit(t)
}
let heroLayer,objectLayer,holeMask
function drawFieldHero(t,overlap){
 const casting=digging&&digging.index===p.i&&t>=digging.start
 const target=c
 if(overlap>0){
  if(!heroLayer){
   const layer=document.createElement('canvas')
   layer.width=layer.height=192
   heroLayer=layer.getContext('2d')
  }
  c=heroLayer
  c.clearRect(0,0,192,192)
  c.save()
  c.translate(96,112)
 }
 if(casting)drawDigger(t,t-digging.start)
 else hero(t)
 if(overlap>0){
  c.restore()
  c=target
  const age=casting?t-digging.start:0
  const crouch=smooth((age-565)/155)-smooth((age-940)/(digDuration-940))
  const neck=112-Math.round(27*(1-.17*crouch))
  // Composite once so the shield, hand and torso fade together.
  c.drawImage(heroLayer.canvas,0,0,192,neck,-96,-112,192,neck)
  c.save()
  c.globalAlpha=1-.62*overlap
  c.drawImage(heroLayer.canvas,0,neck,192,192-neck,-96,neck-112,192,192-neck)
  c.restore()
 }
}
function drawField(t,replay){
 const focusX=replay?.focusX??cx,focusY=replay?.focusY??cy
 const frozen=replay?.ice??p.ice
 const age=replay?.freezeAge??(freezeStarted===null?Infinity:t-freezeStarted)
 const radius=frozen?freezeRadius(age):0
 const zoom=replay?.zoom??1
 const tilt=.055*(1-(replay?.progress??0))**3
 const projectScale=d=>zoom/(1-d*tilt)
 const projectY=d=>216+34*d*projectScale(d)
 if(!replay?.landOnly)box(0,0,720,405,'#177992')
 let objects=[]
 const center=360

 for(let y=Math.floor(focusY)-Math.ceil(10/zoom);y<=focusY+7/zoom;y++){
 let d=y-focusY,z=projectScale(d),v=projectY(d)
 const top=Math.floor((projectY(d-.5)-v)/z)
 const bottom=Math.ceil((projectY(d+.5)-v)/z)+1
 for(let x=Math.floor(focusX)-Math.ceil(13/zoom);x<=focusX+13/zoom;x++){
 let u=center+(x-focusX)*52*z
 if(u<-80||u>800)continue
 const i=worldIndex(x,y)
 const repeat=x< -2||x>27
 const opacity=repeat&&replay?1-smooth((replay.progress-.6)/.38):1
 const k=opacity===0||i<0||i>=780&&i<seaBase?0:tile(i)
 if(replay?.landOnly&&!k)continue
 seed=(i+999)*3991
 c.save()
 c.translate(u,v)
 c.scale(z,z)
 c.transform(1,0,(x-focusX)*tilt*52/34,1,0,0)
 if(k&&opacity<1){
  ground(i,0,t,top,bottom,radius)
  c.globalAlpha=opacity
 }
 ground(i,k,t,top,bottom,radius)
 if(!replay&&holes.has(i))drawHole(holes.get(i),t)
 c.restore()
 objects.push({u,v,z,k,i,x,y,opacity})
 }}
 const field=c
 if(!replay&&holes.size){
  if(!objectLayer){
   const layer=document.createElement('canvas')
   layer.width=720
   layer.height=405
   objectLayer=layer.getContext('2d')
   holeMask=document.createElement('canvas')
   holeMask.width=720
   holeMask.height=405
  }
  c=objectLayer
  c.clearRect(0,0,720,405)
 }
 let bodyOverlap=0
 for(let {u,v,z,k,i,x,y,opacity} of objects){
 if(!k)continue
 c.save();c.translate(u,v+7*z);c.scale(z,z);seed=777*i
 c.globalAlpha=opacity
 if(!replay&&k>=3&&k<=6&&y>focusY){
  // The canopy reaches farther up the screen than a rock or wall.
  const rows=k===4?2.05:k===5?1.22:k===3?1.65:1.85
  const overlap=smooth((46-Math.abs(u-center))/24)*smooth((rows-(y-focusY))/Math.min(.65,rows-1))
  bodyOverlap=Math.max(bodyOverlap,overlap)
 }else if(!replay&&y>Y(p.i)&&x===X(p.i)&&y-Y(p.i)<=2)c.globalAlpha=.48
 if(k===4)tree()
 if(k===3)drawWall(i,depthView(u,z,center,tilt))
 if(k===5)drawRock(i)
 if(k===6)house(i,depthView(u,z,center,tilt))
 if(k===7)drawChest(depthView(u,z,center,tilt))
 if(i===773&&p.q<10)sprite(6,'#e85747',3,replay?0:t)

 c.restore()
 }
 if(c!==field){
  // Reveal the ground only where an object covers a hole.
  c=holeMask.getContext('2d')
  c.clearRect(0,0,720,405)
  for(const {i,u,v,z,x} of objects){
   if(!holes.has(i))continue
   c.save()
   c.translate(u,v)
   c.scale(z,z)
   c.transform(1,0,(x-focusX)*tilt*52/34,1,0,0)
   drawHole(holes.get(i),t,true)
   c.restore()
  }
  c=objectLayer
  c.save()
  c.globalCompositeOperation='destination-out'
  c.drawImage(holeMask,0,0)
  c.restore()
  c=field
  c.drawImage(objectLayer.canvas,0,0)
 }
 if(replay?.landOnly)return
 let haze=c.createLinearGradient(0,0,0,405)
 haze.addColorStop(0,'#ffe7adbb');haze.addColorStop(.35,'#fff9b000');haze.addColorStop(.72,'#11314400');haze.addColorStop(1,'#0a1e3999');box(0,0,720,405,haze)
 light(148,40,315,'#fff39866')
 for(let j=0;j<57;j++){let x=(j*137+t*.009)%720,y=(j*1237-t*.012%405+405)%405;box(x,y,2,2,'#fff9b9');light(x,y,6,'#fff98277')}

 // Draw after atmospheric effects to keep the two MSX colors intact.
 if(replay)return
 let player=objects.find(o=>o.i===p.i&&o.x===X(p.i))
 if(player){
  c.save();c.translate(center,223)
  if(impact?.target==='player'){
   const phase=(t-impact.start)/310
   c.translate(Math.round(5*sin(phase*16)*(1-phase)),Math.round(4*sin(phase*Math.PI)))
  }
  drawFieldHero(t,bodyOverlap)
  const hole=holes.get(p.i)
  if(hole?.item&&t-hole.found<1800&&!walkingStep&&!enemy)drawDiscovery(hole.item,t-hole.found)
  c.restore()
 }
 if(enemy)drawBattle(t)
}
function replayCamera(elapsed){
 const travel=endingDuration-3000
 const progress=Math.max(0,Math.min(1,(elapsed-1250)/travel))
 const last=p.route.length-1
 const cursor=progress*last
 // Average positions before and after each turn over a fixed time window.
 let x=0,y=0,total=0
 for(let offset=-30;offset<=30;offset++){
  const sample=Math.max(0,Math.min(last,cursor+offset*50*last/travel))
  const index=Math.floor(sample)
  const fraction=sample-index
  const from=replayPath[index],to=replayPath[index+1]??from
  const weight=Math.exp(-.5*(offset/10)**2)
  x+=(from.x+(to.x-from.x)*fraction)*weight
  y+=(from.y+(to.y-from.y)*fraction)*weight
  total+=weight
 }
 const start=Math.min(1,progress*travel/1200)
 const follow=start*start*(3-2*start)
 x=X(p.route[0])+(x/total-X(p.route[0]))*follow
 y=Y(p.route[0])+(y/total-Y(p.route[0]))*follow
 const ease=progress*progress*(3-2*progress)
 const zoom=1-.64*ease
 const blend=ease**3
 const freezeAge=elapsed-1250-travel*p.freezeStep/Math.max(1,last)
 const ice=p.ice&&freezeAge>=0
 return {x,y,zoom,progress:ease,ice,freezeAge,focusX:x+(12.5-x)*blend,focusY:y+(12.5-y)*blend}
}
function drawEnding(t){
 const elapsed=t-endingStart
 const afterEnd=elapsed-endingDuration-1000
 if(afterEnd>0){drawCosmos(afterEnd);return}
 const camera=replayCamera(elapsed)
 drawField(t,camera)
 if(elapsed<endingDuration-1000)return
 drawEndCard(Math.min(1,(elapsed-endingDuration+1000)/1000))
}
function drawEndCard(opacity){
 c.save()
 c.globalAlpha=opacity
 box(0,0,720,405,'#07132660')
 c.textAlign='center'
 c.textBaseline='middle'
 c.font='bold 48px Georgia'
 c.shadowColor='#08121e'
 c.shadowBlur=10
 c.fillStyle='#fff2ce'
 c.fillText('END',360,202.5)
 c.restore()
}
requestAnimationFrame(draw)

// LIST2 890–910: 5 x 5 metatiles, centered double-size MSX sprite.
function drawBattle(t){
 const field=tile(p.i)===2?'2222222222111111111111111':'7766666666000030000040000'
 const colors=[['#77aa42','#39702c'],['#a56241','#5d3535'],['#536174','#bfb69d'],
 ['#77aa42','#174732','#723728'],['#77aa42','#455266','#c6c7ad'],null,
 ['#4987c8','#fff'],['#4987c8','#fff']]
 box(0,0,720,405,'#07182280')
 c.save();c.translate(210,9);c.scale(1.25,1.25)
 box(-3,-3,246,246,'#0a1822');box(-1,-1,242,242,'#ecc780')
 for(let i=0;i<25;i++){
  let k=Number(field[i]),palette=colors[k]
  for(let q=0;q<4;q++){
   let x=i%5*48+q%2*24,y=Math.floor(i/5)*48+(q>>1)*24
   box(x,y,24,24,palette[0])
   let ink=palette[k===3&&q>1||k===4&&q<2?2:1]
   for(let r=0;r<8;r++)for(let b=0;b<8;b++)
    if(battleTiles[k][q][r]&(128>>b))box(x+b*3,y+r*3,3,3,ink)
  }
 }
 let g=c.createLinearGradient(0,0,0,240)
 g.addColorStop(0,'#20305e55');g.addColorStop(.39,'#ffdb8b66');g.addColorStop(1,'#0c192d77')
 box(0,0,240,240,g)
 c.translate(120,168);shadow(44)
 let id=enemy.id
 const age=impact?.target==='enemy'?Math.max(0,t-impact.start):Infinity
 sprite([2,2,3,3,4,4,5,6][id],['#92ff92','#ff7434','#fffddd','#98caff','#69ffc4','#cca2ff','#ffd642','#ff6548'][id],6,t,age)
 c.restore()
 if(impact?.target==='enemy')hitFeedback(t,360,112)
 if(impact?.target==='player'){
  const intensity=1-smooth((t-impact.start)/220)
  c.save()
  c.globalAlpha=intensity
  light(360,278,122,'#ff4734cc')
  c.restore()
 }
}

// The doorway and the resident share the palette of their field house.
function drawVisit(t){
 const {index,canvas,start}=visit
 const elapsed=t-start
 const previous=c
 try{
  c=canvas.getContext('2d')
  doorway(index,smooth(elapsed/350))
  if(elapsed>110)resident(index,smooth((elapsed-110)/370),t,elapsed)
 }finally{c=previous}
 if(elapsed>=480)panel.classList.add('speaking')
}
function doorway(index,open){
 const roof=houses[index].roof
 box(0,0,96,88,'#be784a')
 for(let j=0;j<10;j++){
  box(0,j*8,96,7,j%2?'#eeb976':'#e6ad6a')
  box(0,j*8,96,1,'#ffcf8c')
 }
 for(let x of [3,20,71,88]){
  box(x,0,6,80,'#4b2832')
  box(x+1,0,2,80,'#91503b')
 }
 box(21,8,54,71,'#331f2c')
 box(26,12,44,66,'#1b1b2b')
 box(28,15,40,61,'#382032')
 light(48,48,36,'#ffab4a77')
 const width=Math.round(42*(1-open))
 box(27,14,width,62,'#77352d')
 for(let x=0;x<width-4;x+=6)box(28+x,14,4,62,'#a85132')
 if(width>5)box(22+width,45,3,4,'#ffd35b')
 for(let x of [9,78]){
  box(x,28,10,16,'#4c2733')
  box(x+2,30,6,11,'#ffaf3b')
  box(x+3,32,4,8,'#fff9ac')
  light(x+5,36,17,'#ffce5288')
 }
 box(0,0,96,11,'#48303a')
 for(let x=0;x<96;x+=12){
  box(x,0,11,8,roof[1])
  box(x,0,10,6,roof[2])
  box(x,0,10,2,roof[4])
 }
 box(0,76,96,12,'#524254')
 box(16,76,64,4,'#dac095')
 box(12,82,72,4,'#a88e80')
}
function resident(index,progress,t,elapsed){
 const child=index===291,elder=index===622,seer=index===409,trader=index===354
 const ink='#251c2d',skin='#ffc18a',shade='#d07b55'
 const hair=elder?'#e0dcd1':seer?'#35294b':child?'#93411f':'#593128'
 const coat=houses[index].roof
 c.save()
 c.globalAlpha=progress
 c.translate(48,Math.round(73+10*progress))
 const scale=(.73+.27*progress)*(child ? .82 : 1)
 c.scale(scale,scale)
 blob(0,-2,21,4,'#1b162a88')
 for(let side of [-1,1]){
  box(side*7-5,-11,10,10,ink)
  box(side*7-4,-10,8,5,'#734134')
  const hand=side*15-3
  box(hand-1,-29,9,18,ink)
  box(hand,-28,7,12,coat[2])
  box(hand,-17,7,6,skin)
 }
 box(-14,-33,28,25,ink)
 box(-12,-32,24,22,coat[1])
 box(-9,-31,16,19,coat[3])
 box(-12,-17,24,4,'#583039')
 box(-2,-17,5,4,'#ffc75d')
 if(trader){
  box(-8,-26,16,16,'#ffdda7')
  box(-6,-19,12,6,'#ca9062')
 }
 box(-17,-55,34,24,ink)
 box(-13,-58,26,30,hair)
 box(-15,-54,30,20,hair)
 box(-12,-48,24,18,shade)
 box(-10,-48,21,16,skin)
 box(-16,-41,4,6,shade)
 box(12,-41,4,6,shade)
 box(-13,-52,25,6,hair)
 box(-12,-48,5,5,hair)
 box(-7,-48,5,3,hair)
 box(8,-48,5,6,hair)
 if(child){
  box(-4,-61,6,6,hair)
  box(-1,-63,7,3,hair)
  box(-13,-31,26,5,'#ffe69b')
  box(6,-28,5,7,'#ffe69b')
 }
 if(trader||index===375){
  box(-16,-56,32,7,coat[2])
  box(-12,-60,24,5,coat[3])
  box(-19,-51,38,4,trader?'#fff1bc':'#7c3621')
  if(trader)box(-3,-55,6,6,'#ffcd52')
  else{box(-8,-36,7,3,hair);box(2,-36,7,3,hair)}
 }
 if(seer){
  for(let row=0;row<13;row++)box(-row-4,row-65,8+row*2,2,coat[row<8?1:2])
  box(-19,-53,38,4,coat[3])
  box(-3,-54,6,7,'#ffda72')
  box(-1,-53,2,4,'#9dfff3')
  for(const x of [-17,13])box(x,-36,4,6,'#ffda72')
 }
 if(elder){
  box(-12,-35,24,7,hair)
  box(-9,-28,18,5,hair)
  box(-5,-23,10,4,hair)
  box(-9,-45,7,2,'white');box(3,-45,7,2,'white')
 }
 for(const x of [-6,5]){
  const blink=t%3100<105
  box(x,-41,3,blink?1:4,ink)
  if(!blink)box(x,-41,1,1,'white')
 }
 const talking=elapsed>480&&elapsed<2050&&sin(elapsed/56)>0
 box(-2,-34,5,talking?3:1,'#913b3b')
 c.restore()
}

function drawHole(hole,t,mask=false){
 c.save()
 // Keep the rim above the shoreline, which begins at local y=10.
 c.translate(0,2)
 const closing=smooth((t-hole.found-holeLifetime+650)/650)
 c.globalAlpha=1-closing
 c.scale(1-.55*closing,.75*(1-.85*closing))
 if(mask){
  blob(0,0,21,10,'rgba(0,0,0,.68)')
  c.restore()
  return
 }
 blob(0,1,21,9,'#77462a')
 blob(0,-1,20,8,'#e9b35d')
 blob(0,0,17,7,'#3f2520')
 blob(0,2,14,5,'#241824')
 for(let side of [-1,1]){
  box(17*side-3,-4,6,5,'#925027')
  box(17*side-2,-6,4,3,'#ffcd75')
  box(12*side,5,4,3,'#ad6a32')
 }
 const flight=(t-hole.found)/400
 if(flight>=0&&flight<1){
  for(let i=0;i<10;i++){
   const side=i%2?1:-1
   const dx=side*(6+flight*(12+i*1.6))
   const dy=-4*flight*(1-flight)*(14+i*2)+i%3
   box(dx,dy,4,4,'#764126')
   box(dx,dy,3,2,'#ffcb72')
  }
 }
 c.restore()
}
function drawDigger(t,age){
 const power=p.w/5
 const release=.05+.95*power*power
 const len=reach[p.w]
 const windup=smooth(age/300)
 const charge=smooth((age-300)/250)*(1-smooth((age-685)/140))
 const strike=smooth((age-565)/155)
 const recovery=smooth((age-940)/(digDuration-940))
 const stance=windup-recovery
 const crouch=strike-recovery
 const pitch=2*crouch
 const depth=sin(pitch)
 const gripX=-15-2*stance+6*crouch
 const gripY=-19-18*stance+21*crouch
 const burst=(age-digImpact)/340
 c.save()
 c.translate(Math.round(6*stance),0)
 c.save()
 c.scale(1,1-.17*crouch)
 hero(t,true,stance)
 c.restore()
 // Keep the hand connected to the shoulder throughout the cast.
 for(let i=0;i<=10;i++){
  const x=Math.round(-10+(gripX+10)*i/10)
  const y=Math.round(-23+4*crouch+(gripY+23-4*crouch)*i/10)
  box(x-4,y-4,8,8,'#5455ed')
  box(x-3,y-3,4,4,'#ffffff')
 }
 // Project a forward swing onto the screen, including the edge-on pose.
 const tipY=gripY-len*Math.cos(pitch)
 c.save()
 if(age>565&&age<825){
  const tail=smooth((age-670)/155)
  for(let i=0;i<48;i++){
   const u=tail+(1-tail)*i/48
   const x=-17+(gripX+17)*u,y=-37-len+(tipY+37+len)*u
   const w=2+7*u*depth
   c.globalAlpha=release*(1-tail)*i/60
   box(x-w,y,w*2,3,'#56eaff')
   box(x-1,y,3,3,'#efffff')
  }
 }
 c.globalAlpha=1
 c.translate(gripX,gripY)
 c.scale(1+.48*depth,1)
 heldWeapon(Math.cos(pitch))
 c.restore()
 c.restore()
 if(charge>0){
  c.save()
  c.translate(6*stance+gripX,tipY)
  c.globalAlpha=charge*(.5+.5*power)*(1-strike*(1-release))
  light(0,0,10+17*power,'#40ecff')
  const r=charge*(.42+.58*power)*(12+3*sin(age/32))
  box(-r,-1,2*r,2,'white')
  box(-1,-r,2,2*r,'white')
  box(-3,-3,6,6,'white')
  c.restore()
 }
 if(age>720&&burst<.5){
  const travel=smooth((age-720)/(digImpact-720))
  c.save()
  c.globalAlpha=release*(1-smooth(burst*2))
  for(let i=0;i<=24;i++){
   const u=travel*i/24
   const x=-5,y=tipY+(4-tipY)*u
   box(x-2,y-2,5,5,'#54dbff')
   box(x,y,2,2,'white')
   if(i===24)light(x,y,18,'#bcffff')
  }
  c.restore()
 }
 if(burst>=0&&burst<1){
  c.save()
  c.translate(-5,4)
  c.globalAlpha=release*(1-smooth(burst))
  const radius=.35+.65*power
  c.scale(radius,radius)
  light(0,0,44,'#66faff')
  c.beginPath()
  c.ellipse(0,0,9+43*burst,3+13*burst,0,0,2*Math.PI)
  c.lineWidth=2
  c.strokeStyle='#bdffff'
  c.stroke()
  for(let j=0;j<12;j++){
   const a=j*2.4
   const distance=8+burst*(32+j*2)
   const x=Math.cos(a)*distance,y=-Math.abs(sin(a))*distance*.85+burst*burst*18
   box(x,y,3,3,'#e6ffff')
   box(x*.9,y*.9,2,2,'#32c9ff')
  }
  if(burst<.27){
   box(-31,-1,62,2,'#ffffff')
   box(-1,-28,2,35,'#ffffff')
  }
  c.restore()
 }
}
function drawDiscovery(item,age){
 c.save()
 c.globalAlpha=smooth(age/160)*(1-smooth((age-1450)/350))
 c.translate(0,-22-49*smooth(age/420)+2*sin(age/160))
 light(0,0,40,'#ffdd58e0')
 for(let j=0;j<6;j++){
  const angle=j*Math.PI/3+age*.001
  const x=22*Math.cos(angle),y=19*sin(angle)
  box(x-3,y,7,1,'#fffbd2')
  box(x,y-3,1,7,'#fffbd2')
 }
 const dark='#633323',gold='#ffd147',shine='#fffee4'
 if(item==='key'){
  c.rotate(.65)
  box(-8,-14,16,14,dark);box(-6,-12,12,10,gold);box(-3,-10,6,5,dark)
  box(-3,-2,6,16,dark);box(-1,-3,3,16,gold)
  box(1,5,6,3,gold);box(1,10,6,3,gold);box(-5,-12,8,2,shine)
 }else if(item==='tablet'){
  box(-12,-14,24,28,'#493834');box(-10,-12,20,23,'#c59c73')
  box(-10,-12,20,3,shine)
  for(let y=-6;y<=6;y+=4)box(-6,y,y===6?7:13,2,dark)
 }else if(item==='gear'){
  box(-11,-7,17,17,'#16386e');box(-9,-5,13,12,gold)
  c.rotate(.65)
  box(-3,-17,6,23,'#6db4dc');box(-2,-16,3,22,shine)
  box(-8,4,16,4,gold);box(-2,8,4,8,dark)
 }else{
  if(item==='necklace'){
   for(let i=0;i<15;i++)box(12*sin(i*.42)-1,-5-10*Math.cos(i*.42),3,3,gold)
   c.translate(0,7)
  }
  c.rotate(Math.PI/4)
  const r=item==='ice'?10:6
  box(-r,-r,2*r,2*r,'#124870');box(1-r,1-r,2*r-3,2*r-3,'#35ecff')
  box(2-r,2-r,r-1,r-1,shine)
 }
 c.restore()
}
