function smooth(value){
 const x=Math.min(1,Math.max(0,value))
 return x*x*(3-2*x)
}

// Latitudes of a fictional world. Cache the landscape and project each row
// onto the visible hemisphere as the planet turns.
let atlas
// The equatorial open ocean at 67.5° east is 48 atlas texels from land.
const islandLongitude=192
const islandRadius=24000
function makeAtlas(){
 const texture=document.createElement('canvas')
 texture.width=1024
 texture.height=512
 const g=texture.getContext('2d')
 for(let y=0;y<512;y++){
  const lat=(y-256)*Math.PI/512
  for(let x=0;x<1024;x++){
   const lon=x*Math.PI/512
   const h=sin(4*lon+sin(6*lat))+sin(7*lat+2*sin(3*lon))+
    .54*sin(11*lon-8*lat)+.27*sin(23*lon+sin(lat*39)*3)+.14*sin(61*lon+47*lat)
   const clouds=sin(9*lat+2*sin(lon*4))+sin(18*lon+6*sin(lat*8))+.5*sin(43*lon-17*lat)
   g.fillStyle=Math.abs(lat)>1.27+.07*h?'#e3eff7':h>1.7?'#bfaa73':h>.86?'#4b8562':h>.68?'#80bcc0':h>0?'#146487':'#103e72'
   g.fillRect(x,y,1,1)
   if(clouds>1.35){
    g.fillStyle='rgba(238,251,255,'+Math.min(.85,clouds-1.35)+')'
    g.fillRect(x,y,1,1)
   }
  }
 }
 const sea=g.createRadialGradient(islandLongitude,256,0,islandLongitude,256,28)
 sea.addColorStop(0,'#167c94')
 sea.addColorStop(.36,'#125786')
 sea.addColorStop(1,'#103e7200')
 g.fillStyle=sea
 g.fillRect(islandLongitude-28,228,56,56)
 const pixels=g.getImageData(0,0,1024,512)
 const surface=document.createElement('canvas')
 surface.width=720
 surface.height=406
 const frame=new ImageData(720,406)
 return {surface,frame,colors:new Uint32Array(pixels.data.buffer),output:new Uint32Array(frame.data.buffer)}
}
function mapFralemy(){
 atlas??=makeAtlas()
 // Render the actual final terrain on a clean surface, including opened chests.
 const map=document.createElement('canvas')
 map.width=720
 map.height=405
 const previous=c
 try{
  c=map.getContext('2d')
  drawField(endingStart+endingDuration+1000,replayCamera(endingDuration))
  atlas.field=new Uint32Array(c.getImageData(0,0,720,405).data.buffer)
  c.clearRect(0,0,720,405)
  drawField(endingStart+endingDuration+1000,{...replayCamera(endingDuration),landOnly:true})
  atlas.island=new Uint32Array(c.getImageData(0,0,720,405).data.buffer)
  atlas.start=endingStart
 }finally{c=previous}
}
function globe(radius,spin){
 c.save()
 c.beginPath()
 c.arc(0,0,radius,0,Math.PI*2)
 c.clip()
 const {surface,frame,colors,output}=atlas
 const coast=smooth((1-radius/islandRadius)/.22)
 const angleToMap=islandRadius*Math.PI/512
 const limit=Math.min(203,Math.ceil(radius))
 for(let y=-limit;y<limit;y++){
  const latitude=(y+.5)/radius
  if(Math.abs(latitude)>=1)continue
  const half=radius*Math.sqrt(1-latitude*latitude)
  const lat=Math.asin(latitude)
  const row=Math.floor(256+lat*511/Math.PI)
  const sy=Math.floor(202+lat*islandRadius)
  const width=Math.min(360,Math.floor(half))
  const base=(y+203)*720+360
  for(let x=-width;x<width;x++){
   const longitude=spin+Math.asin((x+.5)/half)*512/Math.PI
   const ocean=colors[row*1024+((islandLongitude+Math.floor(longitude))&1023)]
   // The high-resolution island uses the same inverse spherical projection
   // as the rest of the atlas, so rotation and foreshortening stay in sync.
   const sx=Math.floor(360+longitude*angleToMap)
   if(sx<0||sx>=720||sy<0||sy>=405){
    output[base+x]=ocean
    continue
   }
   const index=sy*720+sx
   const local=atlas.island[index]
   const field=atlas.field[index]
   const land=(local>>>24)/255
   const edge=Math.min(sx,719-sx,sy,404-sy)
   const fade=Math.max(coast,1-smooth(edge/28))
   let pixel=0xff000000
   for(let shift=0;shift<=16;shift+=8){
    const a=(field>>>shift)&255
    const b=((local>>>shift)&255)*land+((ocean>>>shift)&255)*(1-land)
    pixel|=Math.round(a+(b-a)*fade)<<shift
   }
   output[base+x]=pixel
  }
 }
 surface.getContext('2d').putImageData(frame,0,0)
 c.drawImage(surface,-360,-203)
 c.globalAlpha=coast
 const shade=c.createRadialGradient(0,-radius*.74,0,0,0,radius)
 shade.addColorStop(0,'#ffffed80')
 shade.addColorStop(.65,'#05162c44')
 shade.addColorStop(.93,'#02091cce')
 shade.addColorStop(1,'#65cbffbc')
 box(-radius,-radius,radius*2+2,radius*2+2,shade)
 c.restore()
}
function drawCosmos(ms){
 const time=Math.min(13.5,ms/1000)
 if(!atlas||atlas.start!==endingStart)mapFralemy()
 const pull=smooth(time/7)
 const radius=islandRadius*Math.pow(115/islandRadius,pull)
 const align=smooth((time-5)/6)
 const spin=145*smooth((time-3.8)/4.2)-145*smooth((time-8)/3.5)
 box(0,0,720,405,'#030819')
 seed=803
 for(let j=0;j<340;j++){
  const x=rand(720),y=rand(405)
  box(x,y,j%15?1:2,1,j%4?'#8998bb':'#fff1cf')
 }
 c.save()
 c.translate(360,202.5)
 const sunX=235*(1-align)
 const sunY=-103
 light(sunX,sunY,176,'#ffa24afa')
 light(sunX,sunY,85,'#ffdf84ff')
 blob(sunX,sunY,40,40,'#fffbe2')
 light(0,0,radius*1.4,'#3477e6bb')
 globe(radius,spin)
 c.globalAlpha=smooth((time-5)/2.5)
 c.strokeStyle='#ffe5a5'
 c.lineWidth=1
 for(let i=0;i<60;i++){
  c.rotate(Math.PI/30)
  box(0,-148,i%5?1:2,i%5?4:10,'#efcf86')
 }
 c.save()
 c.rotate((spin-200)*Math.PI/100)
 box(-1,-137,2,137,'#ffe6a7')
 box(-4,-139,8,8,'#fff7dd')
 c.restore()
 light(sunX,sunY,90,'#ffd874da')
 c.globalAlpha=smooth((time-9.8)/2)
 if(time>9.8){
  c.shadowBlur=12
  c.shadowColor='#030917'
  c.font='bold 45px Georgia'
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle='#fff3cc'
  c.fillText('MID MASTER',0,0)
 }
 c.restore()
 if(time<.65)drawEndCard(1-smooth(time/.65))
}

