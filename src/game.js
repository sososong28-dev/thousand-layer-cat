// Each tier sums to an exact checkpoint. A last hit consumes the entire wave.
const tiers=[
 {from:0,n:1},{from:50,n:2},{from:150,n:3},{from:300,n:5},
 {from:500,n:8},{from:900,n:10}
];
const tierFor=stacks=>tiers.reduce((best,v,i)=>v.from<=stacks?i:best,0);
const SAVE='kin.catpunch.1';
let record={high:0,fast:0,sound:true};
try{
 const saved=JSON.parse(localStorage.getItem(SAVE));
 if(saved){record.high=clamp(Number(saved.high)||0,0,1000);record.fast=clamp(Number(saved.fast)||0,0,60);record.sound=saved.sound!==false}
}catch{}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(record))}catch{}}
let audio;
function unlock(){
 if(!record.sound)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(Audio&&!audio)audio=new Audio();
  if(audio?.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function note(a,b,len,volume=.085,delay=0,wave='sine'){
 if(!record.sound||!audio||audio.state!=='running')return;
 const start=audio.currentTime+delay,g=audio.createGain(),o=audio.createOscillator();
 o.type=wave;o.frequency.setValueAtTime(a,start);o.frequency.exponentialRampToValueAtTime(b,start+len);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+.008);
 g.gain.exponentialRampToValueAtTime(.0001,start+len);
 o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+len+.01)
}
function ding(combo,tierUp){
 note(235,47,.17,.24,0,'triangle');
 let f=440*2**([0,4,7,9,12,16,19][Math.min(6,combo-1)]/12);
 note(f*.85,f,.15,.08,.045);
 if(tierUp){note(880,880,.18,.08,.12);note(1320,1320,.29,.08,.21)}
}
function initial(){
 return {mode:'ready',stacks:0,combo:0,longest:0,time:60,wave:0,hp:24,delay:0,spawn:1,
   lock:0,hit:0,hurt:0,shake:0,flash:0,banner:'',bannerTime:0,miss:0,victory:false,
   previousTier:0,previousWave:0,elapsed:0,early:0}
}
let g=initial(),fx=[],clock=0,last=performance.now(),lastTip='',lastText='';
const tier=()=>tierFor(g.stacks);
const target=()=>tiers[tier()].n;
const damage=()=>Math.min(100,34+.176*g.stacks);
const ready=()=>g.hp<=damage();
const setText=(el,v)=>{if(el.textContent!==v)el.textContent=v};
function updateUI(){
 const start=g.mode==='ready',playing=g.mode==='play',dialog=!start&&!playing;
 $('overlay').hidden=!dialog;$('action').hidden=dialog;$('record').hidden=!start;$('pauseBtn').hidden=!playing;
 $('game').dataset.scene=g.mode;
 $('sound').setAttribute('aria-label',record.sound?'关闭音效':'开启音效');
 $('sound').querySelector('use').setAttribute('href',record.sound?'#volume':'#mute');
 $('best').textContent=record.fast?'最快 '+record.fast.toFixed(1)+' 秒':'最高 '+record.high+' 层';
 if(dialog){
  const pause=g.mode==='pause',win=g.mode==='win';
  $('headline').textContent=pause?'暂停一下':win?'千层达成！':'时间到！';
  let detail=pause?'剩余 '+g.time.toFixed(1)+' 秒 · '+g.combo+' 连击':win?
    '用时 '+g.elapsed.toFixed(1)+' 秒 · 最高 '+g.longest+' 连击':'还差 '+(1000-g.stacks)+' 层 · 最高 '+g.longest+' 连击';
  let desc=pause?'等血条变黄，点一下出拳':win?
    (g.newBest?'新纪录！':'最快 '+record.fast.toFixed(1)+' 秒'):(g.early>g.miss?'出拳早了，等血条变黄再点':'血条变黄就出拳，别等它耗尽');
  $('stats').innerHTML='<b>'+g.stacks+' 层</b>'+detail+'<br><em>'+desc+'</em>';
  $('again').textContent=pause?'继续挑战':'再来一局'
 }
 updateAction()
}
function updateAction(){
 const start=g.mode==='ready',busy=g.delay>0||g.lock>0;
 const text=start?'点击出拳':g.delay>0?'命中！':g.lock>0?'收拳中':ready()?(target()>=5?'一拳清场':'出拳！'):'等变黄';
 const look=start?'':busy||!ready()?'wait':'gold';
 if(lastText!==text||$('punch').className!==look){
  lastText=text;$('punch').className=look;setText($('punchText'),text)
 }
 const msg=start?(matchMedia('(pointer: coarse)').matches?'轻触屏幕任意位置开始':'点击任意位置，或按空格开始'):
 g.victory?'千层猫拳！':g.delay>0?'一拳收下 '+(tiers[g.previousTier].n*10)+' 层':
 g.lock>0?'出早了，等血条变黄':g.stacks>=900?'最后一拳，击败果冻王！':
 g.stacks>=380?'满血也能一拳清场！':ready()?'现在点！一拳 +'+target()*10+' 层':'血条变黄时，点一下出拳';
 if(lastTip!==msg){lastTip=msg;setText($('tip'),msg)}
}
function banner(text,len=1.05){g.banner=text;g.bannerTime=len}
function burst(n){
 const amount=motion?16+n*4:7;
 for(let i=0;i<amount;i++){
  const angle=Math.random()*TAU,v=90+Math.random()*210;
  fx.push({x:0,y:-55,vx:Math.cos(angle)*v+55,vy:Math.sin(angle)*v-105,r:3+Math.random()*10,
   life:.45+Math.random()*.42,a:angle,color:[gold,cream,'#ff6044','#81ffe1','#fff685'][i%5],type:i%3})
 }
}
function strike(){
 if(g.mode==='ready'){g.mode='play';last=performance.now();updateUI()}
 if(g.mode!=='play'||g.victory||g.delay>0||g.lock>0)return;
 unlock();g.hit=.30;
 if(!ready()){
  g.early++;g.combo=0;g.lock=.61;g.hurt=.22;
  g.hp=Math.max(1,g.hp-4);
  banner('早了一点',.54);note(173,85,.12,.12,0,'triangle');updateAction();return
 }
 const prev=tier(),n=target();
 g.previousTier=prev;g.previousWave=g.wave;
 g.stacks+=n*10;g.combo++;g.longest=Math.max(g.longest,g.combo);
 g.delay=.47;g.shake=.2;g.flash=.34;g.hp=0;g.hurt=.2;
 burst(n);ding(g.combo,prev!==tier());
 if(g.stacks>=1000){g.victory=true;g.elapsed=60-g.time;g.delay=.95;banner('一拳清场！',1.1);g.shake=.34}
 else if(prev!==tier())banner(['','双倍收割！','三连击破！','一拳打五只！','八只一起上！','果冻王登场！'][tier()],1.35);
 else if(g.combo>=2)banner(g.combo+' 连击！',.85);
 else banner('漂亮！',.72);
 updateAction()
}
function finish(win){
 g.mode=win?'win':'lose';g.newBest=win&&(!record.fast||g.elapsed<record.fast);
 if(g.newBest)record.fast=g.elapsed;
 record.high=Math.max(record.high,g.stacks);save();updateUI();
 if(win)[523,659,784,1047,1319].forEach((f,i)=>note(f,f,.35,.105,i*.095,'triangle'));
 else [392,330,262].forEach((f,i)=>note(f,f*.95,.25,.07,i*.12))
}
function advance(dt){
 if(g.mode!=='play'&&g.mode!=='ready')return;
 clock+=dt;
 if(g.mode!=='play')return;
 for(let key of ['lock','hit','shake','flash','bannerTime','hurt'])g[key]=Math.max(0,g[key]-dt);
 if(!g.victory){g.time=Math.max(0,g.time-dt);if(g.time<=0){finish(false);return}}
 for(const f of fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=600*dt;f.a+=dt*6}
 if(fx.length)fx=fx.filter(f=>f.life>0);
 if(g.delay>0){
  g.delay=Math.max(0,g.delay-dt);
  if(!g.delay){
   if(g.victory){finish(true);return}
   g.wave++;g.spawn=0;g.hp=100
  }
 }else{
  g.spawn=Math.min(1,g.spawn+dt*6);
  const before=ready();
  // An early tap costs recovery time. Waiting for yellow beats button mashing.
  if(g.lock<=0)g.hp-=(36+Math.min(12,g.stacks*.036))*dt;
  if(!before&&ready()&&!g.lock)note(620,880,.12,.048);
  if(g.hp<=0){
   g.combo=0;g.wave++;g.spawn=0;g.hp=100;g.lock=0;g.miss++;
   banner('错过了！',.84);note(223,108,.23,.055)
  }
 }
 updateAction()
}
function pause(){
 if(g.mode!=='play'||g.victory)return;
 g.mode='pause';updateUI()
}
function reset(){g=initial();fx=[];last=performance.now();updateUI()}
function resume(){
 if(g.mode==='pause'){last=performance.now();g.mode='play';updateUI();unlock()}
 else if(g.mode==='lose'||g.mode==='win'){reset();strike()}
}
$('sound').onclick=()=>{record.sound=!record.sound;save();unlock();note(520,800,.16);updateUI()};
$('pauseBtn').onclick=pause;$('home').onclick=reset;$('again').onclick=resume;
$('game').addEventListener('pointerdown',ev=>{
 if(!ev.isPrimary||ev.button!==0||ev.target.closest('header,#overlay'))return;
 ev.preventDefault();strike()
});
$('punch').addEventListener('click',ev=>{if(ev.detail===0)strike()});
window.addEventListener('keydown',ev=>{
 if(ev.altKey||ev.metaKey||ev.ctrlKey)return;
 if(ev.code==='Escape'||ev.code==='KeyP'){if(!ev.repeat){if(g.mode==='pause')resume();else pause()}return}
 if(ev.code==='Space'||ev.code==='Enter'){
  if(ev.code==='Enter'&&document.activeElement?.tagName==='BUTTON')return;
  ev.preventDefault();if(ev.repeat)return;
  if(g.mode==='ready'||g.mode==='play')strike();else resume()
 }
});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();last=performance.now()});
window.addEventListener('resize',resize);
window.addEventListener('contextmenu',ev=>ev.preventDefault());
function title(t){
 const s=Math.min(W/5.7,usable/(wide?7.9:8.5)),cy=topInset+usable*(wide?.158:.205);
 at(middle,cy,s,-.055);
 for(let d of [-1,1]){
  at(d*1.67,.05,1);c.scale(d,1);
  path('M0 -.14L.92 -.42L.77 -.09L1.06 -.09L.58 .15L.72 .27L.05 .27Z','#ff573a',ink,.062);
  path('M0 -.09L.75 -.3L.22 .06L.71 .03L.29 .22L0 .2Z',gold);end()
 }
 c.transform(1,0,-.1,1,0,0);c.scale(1,1.08);
 for(let pass=0;pass<3;pass++){
  for(let i=0;i<4;i++){
   at((i-1.5)*.999,(i%2)*.027,1,[.013,-.04,.035,.03][i]);
   c.scale(.01,.01);c.textAlign='center';c.textBaseline='middle';
   c.font='800 100px "PingFang SC","Microsoft YaHei",system-ui,sans-serif';
   const ch='千层猫拳'[i];
   if(pass===0){c.strokeStyle=ink;c.lineWidth=23;c.strokeText(ch,0,11);c.strokeText(ch,0,0)}
   if(pass===1){c.strokeStyle=i<2?'#ef9947':'#ef4b23';c.lineWidth=3.8;c.strokeText(ch,0,3)}
   if(pass===2){let fill=i<2?gradient(-50,48,'#fffef0','#fff8cc'):gradient(-50,43,'#ffed6f','#ffb613');c.lineWidth=1.15;c.strokeStyle=fill;c.strokeText(ch,0,0);c.fillStyle=fill;c.fillText(ch,0,0)}
   end()
  }
 }
 paw(2.08,-.57,.0145,ink,.34);paw(2.08,-.57,.0118,'#ffda42',.34);
 star(-2.09,-.67,.19,gold,ink,t*.45);end();
 const y=cy+s*1.04,sz=Math.min(W*.044,usable*.036);
 label('血条变黄就出拳，叠满 1000 层！',middle,y,sz,cream,ink,.21)
}
function hud(){
 const narrow=W/H<1.12;
 const y=topInset+usable*(narrow?.174:.112),s=Math.min(W/8.5,usable*.087);
 const progress=g.stacks/1000;
 const w=Math.min(W*.68,usable*.83);
 at(middle,y);c.transform(1,0,-.08,1,0,0);
 label(g.stacks+' 层',-s*.96,0,g.stacks===1000?s*.85:s,gold,ink,.14);
 label('/ 1000',s*1.56,s*.13,s*.52,cream,ink,.2);end();
 const by=y+s*.76;
 box(middle-w*.5,by,w,13*u,7*u,'#633c4b',ink,3*u);
 if(progress>0)box(middle-w*.5+1.8*u,by+1.7*u,Math.max(7*u,(w-3.6*u)*progress),9.5*u,5*u,'#ffc538');
 for(const v of tiers.slice(1))oval(middle-w*.5+w*v.from/1000,by+6.5*u,2.4*u,3.8*u,v.from<=g.stacks?cream:'#b87d75');
 let r=clamp(18*u,14,33);
 const timerY=narrow?topInset+Math.max(28,usable*.062):y;
 const x=narrow?middle:middle+Math.min(W*.305,usable*.61);
 box(x-r*2.12,timerY-r,4.24*r,r*2,r,cream,ink,r*.16);
 label(Math.ceil(g.time)+' s',x,timerY+1,r*1.25,g.time<=10?'#e73729':ink,null);
 if(g.bannerTime>0){
  const size=Math.min(31*u,usable*.048);
  c.globalAlpha=clamp(g.bannerTime*4,0,1);
  label(g.banner,middle,Math.min(by+size*1.56,floor-221*u),size,g.combo>=2||g.delay?gold:cream,ink,.19);
  c.globalAlpha=1
 }
}
function health(t){
 const can=ready(),n=target();
 const y=-186;
 at(right,floor,u);c.translate(0,y);
 if(can){c.shadowColor='#fff491';c.shadowBlur=12*u}
 box(-84,-12,168,24,11,cream,ink,4);c.shadowBlur=0;
 box(-80,-8,160,16,7,'#5d3a4e');
 let size=158*g.hp/100;
 box(-79,-7,Math.max(3,size),14,Math.min(6,size/2),can?gold:'#ff5046');
 if(size>6)box(-77,-5,size-4,4,2,can?'#fff9a7':'#ffac83');
 if(!can){
  const pos=-79+158*damage()/100;
  poly([pos,-11,pos,10],null,ink,5,false);
  poly([pos,-10,pos,10],null,gold,3,false);
  poly([pos-7,-20,pos+7,-20,pos,-10],gold,ink,2);
 }
 if(can){
  const arrow=23+(motion?Math.sin(t*8)*2.8:0);
  poly([-12,arrow-4,12,arrow-4,0,arrow+8],gold,ink,3);
  sparkle(-95,1,11,gold);sparkle(97,-5,8,'#fffbd3');
 }
 if(n>1)label('×'+n,73,-16,25,gold,ink,.19);
 end()
}
function impacts(){
 at(right,floor,u);
 if(g.flash>0){
  const k=g.flash/.34;
  at(0,-64,1.24-.46*k);
  c.globalAlpha=clamp(3*k,0,1);
  const polyline=[];
  for(let i=0;i<32;i++){let r=i%2?52:94+(i*11%35);polyline.push(Math.cos(i*pi/16)*r,Math.sin(i*pi/16)*r)}
  poly(polyline,'#ffce24','#ff7127',4);oval(0,0,58,58,'#fff8c9');
  end()
 }
 for(let f of fx){
  c.globalAlpha=clamp(f.life*3,0,1);
  if(f.type===0)star(f.x,f.y,f.r,f.color,ink,f.a);
  else if(f.type===1)sparkle(f.x,f.y,f.r,f.color,f.a);
  else oval(f.x,f.y,f.r*.8,f.r*.34,f.color,null,0,f.a)
 }
 c.globalAlpha=1;
 if(g.delay>0){
  const p=1-g.delay/(g.victory?.95:.47);
  at(0,-65-73*p,1+Math.sin(p*pi)*.28,-.13);label('+'+tiers[g.previousTier].n*10,0,0,44,gold,ink,.18);end()
 }
 end()
}
function render(){
 const shake=motion?g.shake*u*(tier()+3):0;
 c.drawImage(bg,0,0,W,H);
 at(shake*Math.sin(clock*79),shake*Math.cos(clock*87));
 if(motion)for(let i=0;i<16;i++){
  let v=clock*.6+i*6.87;
  oval(((i*257+clock*32)% (W+40))-20,(i*83+clock*37+Math.cos(v)*19)%(floor+5),5*u,2.4*u,'#ffb4c9',null,0,v)
 }
 const n=g.delay?tiers[g.previousTier].n:target();
 if(!g.delay||(g.delay>.36&&!g.victory)){
  group(clock,n,g.wave,g.delay?Math.max(0,(g.delay-.36)/.11):.52+.48*ease(g.spawn),g.hurt/.22)
 }
 if(!g.delay)health(clock);
 const h=1-g.hit/.3;
 const punch=h<.16?ease(h/.16):1-ease((h-.24)/.76);
 cat(clock,punch,tier());impacts();end();
 if(g.mode==='ready')title(clock);else hud()
}
function frame(now){
 let delta=Math.max(0,(now-last)/1000);last=now;
 if(delta>2&&g.mode==='play'&&!g.victory){pause();delta=0}
 if(g.mode==='ready'||g.mode==='play'){
  while(delta>.0167){advance(.0167);delta-=.0167}
  advance(delta);render()
 }
 requestAnimationFrame(frame)
}
resize();updateUI();render();requestAnimationFrame(frame);
window.addEventListener('resize',render);
