const el=s=>document.querySelector(s), panel=el('section'), saveKey='midmaster-v1'
const weapons=['素手','こんぼう','短剣','銅剣','鉄の剣','無敵の剣'], shields=['なし','竹の盾','石の盾','銅の盾','鉄の盾','聖なる盾']
const monsters=['スライム','ファイヤースライム','カルマス','ビッグカルマス','パルダー','コ・パルダー','プトラケル','ドラゴン']
const targets=[111,625,465,0,366,270,111,708,285,773,715]
const hints=['北にある四つの岩の真ん中を掘ってみよう。','南東の海岸に、色の違う土がある。鍵を探そう。','横に二本並ぶ左の木から北へ四歩、西へ二歩。','島のいちばん北の、いちばん西を掘ろう。','西の宝箱にネックレスをかざそう。','開いた宝箱の跡を掘り、地下道の先の宝箱へ。','最初の宝を見つけた場所を、もう一度深く掘ろう。','水を凍らせ、南の迷宮にある草地を掘ろう。','湖に浮かぶ一マスの小島を掘ろう。','南の迷宮でドラゴンを倒そう。','迷宮の奥で最後の宝箱を開こう。']
const fresh=()=>({i:295,route:[295],hp:30,max:30,l:1,xp:0,next:10,g:0,w:0,s:0,q:0,ice:false})
let p=fresh(),enemy=null,msg='',audio,actions=[],step=-Infinity,stride=1
const rnd=n=>Math.floor(Math.random()*n)
// Keep the original 30-column addresses for events and existing saves.
// The extra sea columns occupy a separate range after the MSX map.
const seaWidth=12, worldWidth=30+seaWidth, seaBase=900
const X=i=>i>=seaBase?28+(i-seaBase)%seaWidth:(i+2)%30-2
const Y=i=>i>=seaBase?Math.floor((i-seaBase)/seaWidth):Math.floor((i+2)/30)
function worldIndex(x,y){
 const turns=Math.floor((x+2)/worldWidth)
 const column=x-turns*worldWidth
 const row=y+turns
 if(column>=28)return row<0||row>=26?-2:seaBase+row*seaWidth+column-28
 const address=row*30+column
 return address===-1?29:address
}
function neighbor(i,d){
 if(i===0&&d===-1)return 29
 return worldIndex(X(i)+(Math.abs(d)===1?d:0),Y(i)+(Math.abs(d)===30?d/30:0))
}
function tile(i){
 if(i>=seaBase)return 0
 if(i<0||i>=780)return 3
 if(i===366&&p.q>=5||i===270&&p.q>=6)return 2
 return terrain[i]&7
}
function tone(f){if(!window.AudioContext)return
 audio??=new AudioContext()
 let o=audio.createOscillator(),g=audio.createGain()
 o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.24);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}
function healthGauge(){
 const ratio=Math.max(0,Math.min(1,p.hp/p.max))
 const color=ratio<=.2?'#ff514d':ratio<=.5?'#ffcf3d':'#49df88'
 return '<div class="health" role="meter" aria-label="HP" aria-valuemin="0" aria-valuemax="'+p.max+'" aria-valuenow="'+p.hp+'"><div style="width:'+ratio*100+'%;background:'+color+'"></div></div>'
}
function hud(){
 const header=el('header')
 const oldBar=header.querySelector?.('.health>div')
 const previous=oldBar?.parentElement?.clientWidth ? oldBar.getBoundingClientRect().width/oldBar.parentElement.clientWidth : 0
 el('main').classList.toggle('battle',!!enemy)
 el('header').innerHTML=`<span class="status-line"><b>Lv. ${p.l}</b> <span>HP ${p.hp} / ${p.max}</span></span>${healthGauge()}<small class="status-line"><span>EXP ${p.xp} / ${p.next}</span> <span>✦ ${p.g} G</span></small>`
 el('aside').innerHTML='<small>◆　F R A L E M Y</small><br>'+(Y(p.i)>=21?'南の迷宮':p.ice&&tile(p.i)===0?'氷の湖':tile(p.i)===2?'赤土の谷':'風渡る草原')
 const target=p.hp/p.max
 if(previous>target+.001){
  // Set the new color immediately and hold the old width for one beat.
  header.querySelector('.health>div').animate([
   {width:previous*100+'%',offset:0},
   {width:previous*100+'%',offset:.14},
   {width:target*100+'%',offset:1}
  ],{duration:300,easing:'ease-out'})
 }
 el('footer').innerHTML=msg||'矢印 / WASD で移動　　家や宝箱に向かって歩くと調べられます。'
}
let visit=null
function resetPanel(){
 visit=null
 panel.classList.remove('title-screen','visiting','speaking')
}
function closeMenu(){
 panel.hidden=true
 resetPanel()
 actions=[]
 hud()
}
function menu(title,body,opts,received){
 releaseMovement()
 resetPanel()
 panel.hidden=false;actions=opts.map(a=>a[1])
 const buttons=opts.map(([label],i)=>'<button data-n="'+i+'">'+(i+1)+'　'+label+'</button>').join('')
 panel.innerHTML=enemy
  ? '<div class="battle-note"><strong>'+title+'</strong>'+body+'</div>'+
    (received==null?'':'<div class="received">−'+received+'</div>')+
    '<div class="choices">'+buttons+'</div>'
  : '<small>✦　 MID MASTER　 ✦</small><h1>'+title+'</h1>'+body+'<br><br>'+buttons
 panel.querySelector('button').focus({preventScroll:true});hud()
}
const finaleDuration=14500
let freezeStarted=null
let replayPath=[]
let endingStart=null
let endingDuration=0
function relocate(index){
 p.i=index
 p.route.push(index)
}
function startEnding(){
 closeMenu()
 endingDuration=3000+Math.min(55000,Math.max(16000,p.route.length*95))
 if(p.ice&&p.freezeStep==null){
  // Older saves only tell us when the first crossing happened.
  const crossing=p.route.findIndex(i=>tile(i)===0)
  p.freezeStep=crossing>0?crossing-1:p.route.length-1
 }
 // Unroll the linear MSX map for smooth tracking across the seam.
 let turns=0
 replayPath=p.route.map((i,n)=>{
  if(n)turns+=Math.round((X(p.route[n-1])-X(i))/worldWidth)
  return {x:X(i)+worldWidth*turns,y:Y(i)-turns}
 })
 endingStart=performance.now()
 el('main').classList.add('ending')
}
function finishEnding(){
 endingStart=null
 el('main').classList.remove('ending')
 title()
}
function startGame(){
 cx=X(p.i)
 cy=Y(p.i)
 msg=hints[0]
 closeMenu()
}
function title(){
 let saved
 try{saved=JSON.parse(localStorage.getItem(saveKey))}catch{}
 freezeStarted=null
 holes.clear()
 digging=null
 p=fresh();enemy=null;msg=''
 menu('MID MASTER',`<div class="intro"><b>30分間の箱庭冒険RPG</b></div><div class="msx-credit">1989 MSX Version <a href="https://webmsx.org/?MACHINE=MSX2J&amp;DISK=https://entaflip.com/msx/midmaster.dsk" target="_blank" rel="noopener">[Play]</a>
「マイコンBASIC Magazine」掲載 , 電波新聞社 (1989年1月号)
<a href="https://retropcnews.com/archives/5704" target="_blank" rel="noopener">[Retropcnews]</a></div>`,[['はじめから',startGame],...(saved?[['続きから',()=>{p=saved;p.route??=[295,p.i];msg=hints[p.q];closeMenu()}]]:[])])
 panel.classList.add('title-screen')
}
function journal(){
 let dx=X(targets[p.q])-X(p.i),dy=Y(targets[p.q])-Y(p.i)
 const turns=Math.round(dx/worldWidth)
 dx-=turns*worldWidth
 dy+=turns
 menu('旅の記録',weapons[p.w]+'　／　'+shields[p.s]+'\n'+[(p.key||[2,8].includes(p.q)?'鍵':''),p.q>=4?'ネックレス':'',p.q>=5?'水晶':'',p.q>=7&&!p.ice?'凍結のもと':''].filter(Boolean).join('・')+'\n<b>'+hints[p.q]+'</b>\nセーブと装備の購入は東の店で。',[['戻る',closeMenu],['方角を見る',()=>{msg='目的地まで　'+(dx?(dx>0?'東':'西')+Math.abs(dx)+'歩　':'')+(dy?(dy>0?'南':'北')+Math.abs(dy)+'歩':'')+(!dx&&!dy?'足元を掘ろう':'');closeMenu()}],['タイトル',()=>menu('帰還','未保存の進行は失われます。',[['戻る',journal],['帰還する',title]])]])
}
function rest(){p.hp=p.max;msg='一晩休んだ。体力が全回復した。';closeMenu()}
const residents={291:'子ども',354:'道具屋の店主',375:'男',409:'占い師',622:'老人'}
function conversation(index,line,options,enter=true){
 const name=residents[index]
 const body='<div class="conversation"><canvas width="96" height="88" aria-label="'+name+'"></canvas><div class="speech"><strong>'+name+'</strong>'+line+'</div></div>'
 menu(name,body,options)
 panel.classList.add('visiting')
 visit={index,canvas:panel.querySelector('canvas'),start:enter?performance.now():-Infinity}
 if(!enter)panel.classList.add('speaking')
}
function visitHouse(index){
 if(index===354)return shop('いらっしゃいませ。今日は何をお探しですか？',true)
 const clue=index===409&&p.q===5?'その水晶は偽物じゃ。本物は近くにある。':hints[p.q]
 const greeting={291:'ねえ、知ってる？',375:'旅の人か。ひとつ教えておこう。',409:'水晶に道が見えるよ。',622:'遠くから来たんじゃな。'}
 conversation(index,greeting[index]+'<br>'+clue,[['泊まる',rest],['立ち去る',closeMenu]])
}
function shop(note='いらっしゃいませ。',enter=false){
 conversation(354,note,[['武器',()=>buy(false)],['盾',()=>buy(true)],['セーブ',()=>{try{localStorage.setItem(saveKey,JSON.stringify(p));shop('旅の記録を保存しました。')}catch{shop('保存できません。ブラウザの保存設定をご確認ください。')}}],['宿泊・無料',rest],['出る',closeMenu]],enter)
}
function buy(shield){
 let k=shield?'s':'w'
 menu(shield?'盾':'武器','所持金　'+p.g+' G',[...(shield?[8,20,45,80]:[10,25,50,90]).map((cost,i)=>[(shield?shields:weapons)[i+1]+' '+cost+'G',()=>{
 if(p[k]>=i+1)return shop('すでに同等以上の装備です。')
 if(p.g<cost)return shop('お金が足りません。')
 p.g-=cost;p[k]=i+1;shop('装備しました。')}]),['戻る',()=>shop()]])
}
function advance(s){p.q++;if(p.key&&[1,7].includes(p.q))p.q++;if([3,9].includes(p.q))p.key=false;tone(880);msg=s+'<br><b>'+hints[p.q]+'</b>';closeMenu()}
const holes=new Map()
const holeLifetime=3000
const digImpact=820
const digDuration=1220
let digging=null
function dig(){
 if(digging)return
 releaseMovement()
 const start=walkingStep?step+stepDuration:performance.now()
 digging={start,index:p.i,resolved:false}
 msg='地面を掘っている…'
}
function updateDig(t){
 for(const [index,hole] of holes){
  if(t-hole.found>=holeLifetime)holes.delete(index)
 }
 if(!digging)return
 const age=t-digging.start
 if(age>=digImpact&&!digging.resolved){
  digging.resolved=true
  tone(78)
  const index=p.i
  const stage=p.q
  const key=p.key
  resolveDig()
  const item=p.key&&!key?'key':p.q!==stage?['tablet','key','tablet','necklace',null,null,'ice','key','gear'][stage]:null
  if(age<digImpact+holeLifetime)holes.set(index,{item,found:digging.start+digImpact})
  hud()
 }
 if(age>=digDuration)digging=null
}
function resolveDig(){
 if(!p.key&&(p.i===625&&p.q===0||p.i===708&&p.q>=3&&p.q<7)){p.key=true;msg="鍵を見つけた！";tone(880);return}
 if([274,366].includes(p.i)){relocate(640-p.i);msg='地下道を抜け、反対側に出た。'}
 else if(p.i===targets[p.q]&&[0,1,2,3,6,7,8].includes(p.q)){
 if(p.q===8)p.w=p.s=5
 advance(['石板を見つけた！ 次の宝には鍵が必要だ。','鍵を見つけた！','鍵で宝を開け、石板を読んだ。','ネックレスを手に入れた！','','','凍結のもとを手に入れた！','二つ目の鍵を見つけた！','無敵の剣と聖なる盾を装備した！'][p.q])
 }else msg='穴を掘った。しかし、何も出てこなかった。'
}
function move(d){
 const i=neighbor(p.i,d)
 const t=tile(i)
 if(t===6)return visitHouse(i)
 if(t===7){
 if(i===366&&p.q===4)return advance('ネックレスが光り、水晶を手に入れた。')
 if(i===270&&p.q===5)return advance('本物の水晶だ！ 偽物が砕け散った。')
 if(i===715&&p.q===10)return menu('エピローグ','石を手にした瞬間、世界が光に包まれた。\n目覚めると、三年前の家に父と母がいた。\n時を戻す石、それが MID MASTER だった。\n旅立つ父を必死に説得し、冒険を思いとどまらせた。\nそれ以来、家族みんなで幸せに暮らした。',[['島を見送る',startEnding]])
 msg=i===715?'ドラゴンが宝を守っている。':'魔法がかかっていて開かない。';return
 }
 if(t===0&&!p.ice&&p.q>=7){
  p.ice=true
  p.freezeStep=p.route.length-1
  p.freezeOrigin=i
  freezeStarted=performance.now()
  msg='凍結のもとを投げた。氷が広がっていく！'
  tone(1100)
  return
 }
 if(t===0&&d===-30&&(p.i<=290||p.i>=seaBase&&Y(p.i)<9))return
 if(t!==1&&t!==2&&!(t===0&&p.ice))return
 if(Math.abs(d)===1){
  cx+=X(i)-X(p.i)-d
  cy+=Y(i)-Y(p.i)
 }

 relocate(i);stride*=-1;step=performance.now();msg=''
 if(i===768){msg='倒れていたのは父だった。「必ず MID MASTER を手に入れるよ」';return}
 if(i===773&&p.q<10)return fight(7)
 let id=terrain[i]>>4
 if(t&&rnd(21)<(power[id]/4+3>p.l?3:1))fight(id)
}
const power=[2,7,16,20,12,19,9,45]
function fight(id){enemy={id,hp:[5,12,25,50,18,50,12,100][id]};tone(108);battle('敵が現れた！')}
function battle(note,received){
 menu(monsters[enemy.id],note,[['戦う',()=>turn(false)],['逃げる',()=>turn(true)]],received)
}
let impact=null
function animateHit(target,damage,after){
 impact={target,damage,start:performance.now(),after}
 tone(target==='enemy'?95:62)
}
function advanceHit(t){
 if(!impact||t-impact.start<310)return
 const {after}=impact
 impact=null
 after()
}
function turn(run){
 if(impact)return
 let {id}=enemy,atk=power[id],damage=p.l+[1,2,6,9,12,20][p.w]+rnd(3)
 if(run&&Math.random()*4>=(atk/3+2>p.l?2:1)){if(id===7)relocate(772);enemy=null;msg='逃げ切った。';return closeMenu()}
 if(id===7&&p.w!==5)damage=0
 if(!run&&damage>0){
  enemy.hp-=damage
  battle(damage+' 与えた！')
  return animateHit('enemy',damage,()=>counterattack(false,damage))
 }
 counterattack(run,0)
}
function counterattack(run,damage){
 const id=enemy.id,atk=power[id]
 if(enemy.hp<=0){
 let base=[1,4,15,20,10,20,8,30][id],g=base+rnd(4),xp=base+rnd(4)
 p.g+=g;p.xp+=xp;enemy=null;msg=monsters[id]+'を倒した！　+'+g+' G　+'+xp+' EXP'
 if(p.xp>=p.next){p.xp-=p.next;p.next+=5*p.l++;p.max+=4+rnd(2);msg+='　LEVEL UP！';tone(660)}
 if(id===7)return advance(msg)
 return closeMenu()
 }
 let hit=Math.max(0,atk-p.l-[0,2,5,9,11,20][p.s]+rnd(3))
 p.hp=Math.max(0,p.hp-hit)
 battle(run?'回り込まれた':damage?damage+' ダメージを与えた！':'無敵の剣が必要だ',hit)
 if(hit)animateHit('player',hit,finishCounterattack)
}
function finishCounterattack(){
 if(p.hp<=0){p.hp=p.max;p.g=Math.floor(p.g/2);relocate(295);enemy=null;msg='力尽きた。所持金が半分になり、草原で目覚めた。';return closeMenu()}
}
function input(k){
 if(digging)return
 if(visit&&performance.now()-visit.start<480)return
 if(endingStart!==null){
  if(performance.now()-endingStart>=endingDuration+finaleDuration&&[' ','enter','escape'].includes(k))finishEnding()
  return
 }
 if(actions.length){
 if(enemy&&(k==='arrowleft'||k==='arrowright'))return
 if(k==='escape'&&!enemy&&actions.includes(closeMenu))return closeMenu()
 let n=Number(document.activeElement.dataset.n)||0
 if(['arrowdown','arrowright','arrowup','arrowleft'].includes(k))return panel.querySelectorAll('button')[(n+actions.length+(['arrowdown','arrowright'].includes(k)?1:-1))%actions.length].focus()
 if(k===' '||k==='enter')actions[n]?.()
 else actions[Number(k)-1]?.()
 return
 }
 if(directions[k])return pressDirection(k,false)
 if(k===' ')dig()
 else if(k==='m')journal()
 hud()
}
const directions={arrowup:-30,w:-30,arrowdown:30,s:30,arrowleft:-1,a:-1,arrowright:1,d:1}
const stepDuration=200
let walkingStep=null
let heldKey=null
let queuedKey=null
function releaseMovement(){
 heldKey=null
 queuedKey=null
}
function pressDirection(key,hold){
 if(digging||actions.length||endingStart!==null)return
 heldKey=hold?key:null
 if(walkingStep)queuedKey=key
 else beginStep(key,performance.now())
}
function beginStep(key,start){
 const from=p.i
 const d=directions[key]
 move(d)
 if(p.i===from){
  releaseMovement()
 }else{
  step=start
  walkingStep={start,to:p.i,dx:Math.abs(d)===1?d:0,dy:Math.abs(d)===30?d/30:0}
 }
 hud()
}
function updateMovement(t){
 if(walkingStep&&walkingStep.to!==p.i)walkingStep=null
 if(walkingStep&&t>=walkingStep.start+stepDuration){
  const nextStart=walkingStep.start+stepDuration
  walkingStep=null
  const key=queuedKey||heldKey
  queuedKey=null
  if(key&&!actions.length)beginStep(key,Math.max(nextStart,t-40))
 }
 if(!walkingStep)return
 const remaining=1-Math.max(0,(t-walkingStep.start)/stepDuration)
 cx=X(p.i)-walkingStep.dx*remaining
 cy=Y(p.i)-walkingStep.dy*remaining
}
// Keep physical key state across menu() clearing the movement queue.
const downDirections=new Set()
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab'||(e.key==='Enter'&&e.target.tagName==='A'))return
 e.preventDefault()
 if(e.repeat)return
 const key=e.key.toLowerCase()
 if(directions[key]){
  if(downDirections.has(key))return
  downDirections.add(key)
 }
 if(directions[key]&&!actions.length)pressDirection(key,true)
 else input(key)
})
document.addEventListener('keyup',e=>{
 downDirections.delete(e.key.toLowerCase())
 if(heldKey===e.key.toLowerCase())heldKey=null
})
function resetInput(){
 downDirections.clear()
 releaseMovement()
}
document.addEventListener('visibilitychange',resetInput)
window.addEventListener?.('blur',resetInput)
document.addEventListener('pointerdown',e=>{
 const key=e.target.dataset.k
 if(!directions[key]||e.button!==0)return
 e.target.setPointerCapture(e.pointerId)
 pressDirection(key,true)
})
document.addEventListener('lostpointercapture',e=>{
 if(heldKey===e.target.dataset.k)heldKey=null
})
document.addEventListener('click',e=>{
 if(endingStart!==null)return input('enter')
 const {n,k}=e.target.dataset
 if(n!=null)actions[n]?.()
 else if(k&&(!directions[k]||!e.detail))input(k)
})
title()

