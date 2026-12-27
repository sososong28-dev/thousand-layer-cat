// Coordinates are in CSS pixels. The landscape is baked once per viewport.
const $ = id => document.getElementById(id);
const canvas = $('stage'), main = canvas.getContext('2d',{alpha:false});
const bg = document.createElement('canvas');
const ink='#382236', cream='#fff9df', gold='#ffda37', pi=Math.PI, TAU=pi*2;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const ease=t=>1-(1-clamp(t,0,1))**3;
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let c=main,W,H,dpr,u,floor,middle,left,right,topInset,wide,usable;
function paint(p,fill,line,w=3){
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
}
const pathCache=new Map();
function path(d,f,s,w){
 let p=pathCache.get(d);
 if(!p){p=new Path2D(d);pathCache.set(d,p)}
 paint(p,f,s,w)
}
function oval(x,y,rx,ry,f,s,w,r=0){const p=new Path2D();p.ellipse(x,y,rx,ry,r,0,TAU);paint(p,f,s,w)}
function rect(x,y,a,b,f){c.fillStyle=f;c.fillRect(x,y,a,b)}
function box(x,y,a,b,r,f,s,w){let p=new Path2D();p.roundRect(x,y,a,b,r);paint(p,f,s,w)}
function poly(pts,f,s,w,close=true){
 let p=new Path2D();p.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);if(close)p.closePath();paint(p,f,s,w)
}
function at(x,y,s=1,a=0){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(s,s)}
function end(){c.restore()}
function gradient(y1,y2,...colors){const g=c.createLinearGradient(0,y1,0,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function label(txt,x,y,size,color=cream,stroke=ink,sw=.16,shadow=.06){
 c.textAlign='center';c.textBaseline='middle';
 c.font='1000 '+size+'px "Arial Rounded MT Bold","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif';
 if(stroke){c.strokeStyle=stroke;c.lineWidth=size*sw;if(shadow)c.strokeText(txt,x,y+size*shadow);c.strokeText(txt,x,y)}
 c.fillStyle=color;c.fillText(txt,x,y);c.strokeStyle=color;c.lineWidth=size*.021;c.strokeText(txt,x,y)
}
function sparkle(x,y,s,col='#fffbe4',rot=0){at(x,y,s,rot);path('M0 -1 Q.1 -.12 .85 0 Q.12 .12 0 1 Q-.1 .12 -.85 0 Q-.1 -.12 0 -1',col);end()}
function star(x,y,s,col,line,a=0){at(x,y,s,a);path('M0 -1 L.3 -.36 .98 -.26 .48 .2 .61 .92 0 .58 -.61 .92 -.48 .2 -.98 -.26 -.3 -.36Z',col,line,.10);end()}
function paw(x,y,s,col,a=0){
 at(x,y,s,a);path('M-13 7C-13 2 -7 -1 -5 -5Q0 -10 5 -5C7 -1 13 2 13 7Q13 14 4 12Q0 11 -4 12Q-13 14 -13 7Z',col);
 for(let k of [-1,1]){oval(k*5,-11,3.6,4.8,col,null,0,k*.17);oval(k*13,-5,3.2,4.4,col,null,0,k*.55)}end()
}
function cloud(x,y,s){
 at(x,y,s);
 path('M-135 1Q-139 -12 -109 -14Q-99 -39 -77 -30C-71 -92 -9 -88 4 -49Q38 -62 53 -27Q76 -37 90 -15Q123 -16 132 0Z','#d3f4fa');
 path('M-135 -5Q-122 -21 -103 -18Q-97 -44 -70 -36C-69 -96 -2 -95 5 -55Q44 -67 54 -33Q83 -43 91 -18Q118 -21 132 -5Q50 0 -135 -5Z','#fffbe6');
 path('M-95 -10Q-78 -23 -53 -15Q-25 -36 -4 -17Q23 -24 32 -12L95 -4L-110 -4Z','#edfaf1');
 box(-104,6,70,5,3,'#effbf2');box(-16,3,131,4,2,'#edfcf0');end()
}
function tree(x,y,scale,flip,random){
 at(x,y,scale);c.scale(flip,1);
 path('M-31 4Q-5 -44 -1 -91L-43 -161L5 -119L16 -185L24 -128L83 -185L71 -155L127 -165L65 -138L18 -91Q5 -51 33 4Z','#763951','#59304a',3);
 path('M-17 -2Q6 -46 6 -91L-4 -92Q-7 -37 -27 2','#a95956');
 for(let j=0;j<9;j++){
  let px=random()*157-58,py=-155-random()*54+Math.abs(px-15)*.35,sz=32+random()*38;
  for(let i=0;i<7;i++){
   let a=i*TAU/7,xx=px+Math.cos(a)*sz*.59, yy=py+Math.sin(a)*sz*.41;
   oval(xx,yy,sz*.49,sz*.44,'#d64e77');oval(xx,yy-7,sz*.49,sz*.42,'#ff87a2');oval(xx-3,yy-14,sz*.43,sz*.34,'#ffadc1')
  }
  for(let i=0;i<16;i++)oval(px+(random()-.5)*sz*1.6,py-12+(random()-.5)*sz,2+4*random(),2.6,i%3?'#ffdbcf':'#f57496',null,0,random()*pi)
 }
 end()
}
function tower(x,y,s){
 at(x,y,s);
 rect(-5,-216,10,135,'#47728c');oval(0,-217,4,7,'#47728c');
 for(let j=0;j<3;j++){
  at(0,-j*48,1-j*.155);
  rect(-46,-54,92,57,'#cf7363');rect(-37,-38,74,39,'#ffe4aa');
  for(let k=-32;k<=32;k+=16)rect(k-2,-36,5,38,'#ba665c');
  path('M-79 -43Q-52 -44 0 -83Q52 -44 79 -43Q54 -27 -54 -27Z','#366080');path('M-77 -44Q0 -28 77 -44Q0 -15 -77 -44','#5790a0');end()
 }
 end()
}
function scenery(){
 c=bg.getContext('2d',{alpha:false});c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin=c.lineCap='round';
 let seed=71;const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
 const y=floor-42*u,unit=Math.max(W/810,H/790);
 rect(0,0,W,H,gradient(0,y,'#4bbcf0','#7be1f7','#fff3c7'));
 const sunX=middle+.16*W,sunY=y*.53;
 at(sunX,sunY);for(let j=0;j<24;j++){c.rotate(TAU/24);poly([0,0,2*W,0,2*W,.23*W],'#fffddb1a')}end();
 oval(sunX,sunY,72*u,72*u,'#fffedc42');oval(sunX,sunY,59*u,59*u,'#fff7c5');
 cloud(W*.1,y*.48,unit*1.05);cloud(W*.92,y*.34,unit*.93);cloud(middle,y*.79,unit*1.63);
 for(let j=0;j<8;j++)cloud(W*j/7,y*(.9+rand()*.1),(.5+rand()*.66)*unit);
 at(middle,y,unit);c.scale(Math.max(1,W/unit/530),1);
 path('M-270 2C-104 -49 -88 -117 -28 -158L29 -158C88 -116 136 -51 270 2Z',gradient(-159,4,'#64adc9','#a8ddd1'));
 path('M-157 -52L-39 -143L-16 -150L-109 -43L-64 -70L-25 -86L-70 -29L116 1L-235 0Z','#82c9d8');
 path('M-104 -87Q-56 -137 -30 -159Q-10 -164 25 -159Q58 -138 103 -87L56 -111L63 -94L22 -125L25 -100L2 -120L-20 -93L-17 -121L-59 -84L-47 -113Z','#f7fff0');end();
 for(let j=0;j<25;j++){
  let rad=(18+rand()*48)*unit;
  oval(W*j/24,y+10*u,rad*1.3,rad,'#76c3ba');oval(W*j/24,y+20*u,rad*1.2,rad*.83,'#53ac9e')
 }
 tower(.84*W,y,unit*.71);tower(.095*W,y,unit*.51);
 for(const dir of [1,-1]){
  const x=dir===1?0:W;
  tree(x+dir*14*u,y+17*u,unit*.97,dir,rand);
  at(x+dir*22*u,y+8*u,u*(wide?1:.84));c.scale(dir,1);
  rect(-5,-152,10,180,'#673849');rect(-2,-152,3,180,'#ee9c55');
  oval(0,-155,7,7,gold,ink,2);box(-12,-143,67,7,3,'#985352','#59354b',2);
  path('M7 -137H49V-42L28 -58L7 -42Z','#ef4554','#943646',2);path('M12 -134V-54L28 -66L44 -54V-134',null,'#ffbf6d',2);paw(28,-99,.83,cream);end();
 }
 // Lacquer railing and a planked arena with perspective seams.
 for(let j=0;j<2;j++){
  const yy=y+(j?22:-4)*u;
  rect(0,yy,W,10*u,'#733749');rect(0,yy,W,6*u,'#d7493b');rect(0,yy,W,2*u,'#ffb075')
 }
 for(let j=-8;j<=8;j++){
  const xx=middle+j*W/8;
  rect(xx-6*u,y-10*u,12*u,55*u,'#a83838');rect(xx-5*u,y-9*u,4*u,53*u,'#f26b47');
  box(xx-8*u,y-12*u,16*u,8*u,2*u,'#573449');rect(xx-6*u,y-12*u,12*u,2*u,'#ffce5a')
 }
 const horizon=y+35*u;
 rect(0,horizon,W,H-horizon,gradient(horizon,H,'#ffcf75','#eca05a','#bf603c'));
 rect(0,horizon,W,5*u,'#8b4937');rect(0,horizon+4*u,W,3*u,'#ffed9b');
 for(let yy=horizon+10*u,step=16*u;yy<H+10;yy+=step,step*=1.44){
  rect(0,yy,W,1.5*u,'#ae593a');rect(0,yy+1.5*u,W,2*u,'#ffd17d');
  for(let k=0;k<15;k++)box(rand()*W,yy+4*u+rand()*(step-5*u),rand()*76*u+9*u,1.8*u,u,rand()>.5?'#9440282b':'#ffefaa66')
 }
 for(let j=-12;j<12;j++){
  const offset=(j+.5)*95*u;
  poly([middle+offset,horizon+5*u,middle+offset*2.3,H],null,'#a747313f',2*u,false)
 }
 for(let j=0;j<30;j++)oval(rand()*W,horizon+rand()*(H-horizon),5*u,2.4*u,'#ffb1ab',null,0,rand()*2);
 c=main;c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin=c.lineCap='round'
}
function resize(){
 const r=$('safe').getBoundingClientRect();
 W=innerWidth;H=innerHeight;topInset=r.top;usable=r.height;middle=W*.5;
 dpr=Math.min(2.5,window.devicePixelRatio||1,Math.sqrt(3600000/W/H));
 for(let el of [canvas,bg]){el.width=Math.round(W*dpr);el.height=Math.round(H*dpr)}
 wide=W/H>=1.18;
 u=Math.min((r.width-6)/456,usable/(wide?555:590));
 floor=topInset+usable*(wide?.704:.689);
 left=middle-111*u;right=middle+104*u;scenery()
}
function glove(x,y,s,a){
 at(x,y,s,a);
 box(-39,-16,32,37,8,'#af2638',ink,4);rect(-33,-13,9,31,'#ffe2aa');
 path('M-20 -16C-17 -36 28 -39 32 -9Q37 15 22 23Q-3 36 -18 20Q-33 17 -20 -16Z','#f44335',ink,4);
 path('M-18 13Q14 24 30 1Q26 26 3 25Q-18 25 -18 13','#c52039');
 path('M-13 -16Q0 -29 14 -21',null,'#ff9e65',6);paw(5,1,.83,'#fff0c6',.15);end()
}
function cat(t,reach,level){
 const breath=motion?Math.sin(t*4):0;
 at(left,floor,u);
 oval(-2,0,89,11,'#66304448');oval(6,-1,67,7,'#502c3955');
 if(level>=2){
  for(let k=0;k<14;k++){
   const a=pi*1.12+pi*1.76*k/13,h=(k*37+t*75)%120;
   sparkle(Math.cos(a)*(88+h*.12),-h-4,3+5*(1-h/120),level>=4?'#fff6b2':gold,.25)
  }
 }
 at(-43,-25,1,breath*.13);
 path('M2 -13C-26 -6 -29 -51 -49 -49Q-72 -43 -56 -20Q-34 18 9 7Z','#f6a038',ink,4);
 path('M-48 -13L-35 -25L-30 -16L-40 -6Z','#d86a32');path('M-56 -26L-37 -37Q-49 -54 -57 -41Q-61 -34 -56 -26',cream);end();
 for(let side of [-1,1]){
  at(5+side*43,-10,1,-side*.12);box(-22,-20,44,31,15,cream,ink,4);
  path('M6 8V2M13 6V1',null,'#c79567',2.4);end()
 }
 at(reach*13,-3+breath*2,1,reach*.065);c.scale(1,1+breath*.017);
 path('M-42 -81Q-72 -48 -53 -16Q-17 3 42 -12Q65 -39 36 -83Z','#ed872e',ink,4.5);
 oval(3,-41,38,29,cream);
 path('M-40 -59L-84 -69L-74 -78L-102 -92Q-68 -90 -34 -83Z','#e02c3c',ink,4);
 path('M-33 -68L-77 -51L-68 -68L-93 -65L-58 -86Z','#ff5042',ink,4);
 glove(57+8*reach,-57,1,-.64);
 // Tabby face, ear tufts and knotted headband.
 at(0,-104,1,.025*breath+reach*.085);
 path('M-66 -12L-63 -72Q-60 -87 -47 -78L-17 -55Q4 -60 32 -52L59 -74Q70 -83 72 -66L73 -7Q93 16 65 37Q38 57 -7 53Q-62 52 -77 29Q-88 11 -66 -12Z','#ffab39',ink,5);
 path('M-55 -32L-53 -68L-22 -43Z M40 -40L62 -63L64 -28Z','#ff8175','#a64c34',3);
 path('M-69 25Q-40 40 -15 36Q14 39 35 36Q59 32 73 16Q69 44 12 50Q-43 53 -69 25','#df6e28');
 path('M-78 19Q-44 24 -28 9Q-12 -6 7 11Q23 -4 37 12Q52 26 74 17C67 58 -60 65 -78 19',cream);
 path('M-77 3L-56 5L-72 -9M-71 18L-53 16L-77 10M78 3L62 8L73 -10M-25 -42L-15 -19L-9 -40M-3 -43L6 -19L12 -41M20 -42L26 -23L33 -38','#d8682a');
 path('M-69 -35Q-3 -62 73 -33L75 -15Q-2 -35 -70 -14Z','#f84239',ink,4);
 path('M-65 -30Q-2 -55 68 -29',null,'#ff9c5d',3.5);
 oval(6,-34,13,12,cream,ink,2.6);paw(6,-33,.54,'#dd3034');
 for(let i of [-1,1]){
  const x=8+i*32;
  oval(x,3,7,10.3,ink);oval(x+2,-.6,2.2,2.7,'white');
  oval(x+i*10,17,9,4.7,'#ff8974',null,0,.1*i);
  poly([x+11*i,-11,x-10*i,-4],null,ink,5,false)
 }
 path('M4 11Q8 8 13 11L9 15Z',ink,ink,2);
 path('M8 15Q4 25 -4 19M8 15Q12 25 21 19',null,ink,3.2);
 path('M-63 14L-84 10M-61 23L-81 27M64 14L84 10M61 23L80 28',null,ink,3);
 end();
 // Lead glove moves across the ring, trailing a short arc.
 const dx=reach*(188+level*6);
 if(reach>.1){
  at(0,0,1);c.globalAlpha=clamp(2.5*reach,0,1);
  path('M-35 -35Q10 -71 118 -85L83 -69L143 -63L77 -36L91 -45L12 -16Z','#fff4a1');
  poly([-28,-49,dx-24,-84,dx-12,-38,-22,-16],'#ffb039',ink,4);end()
 }
 glove(-33+dx,-40-23*reach+breath*2.6,1.19+reach*(.47+level*.18),-.43+reach*.38);
 end();end()
}
const flavors=[
 ['#71f2ac','#30c9a3','#15987d'],['#81e7ff','#48b7ee','#377cc2'],
 ['#ffadda','#f06eaa','#c04b96'],['#cab0ff','#9670e9','#704bb7'],
 ['#ffdb66','#ff9b42','#eb632d']
];
function jelly(x,y,k,flavor,t,boss=false,hurt=0){
 const [light,base,dark]=flavors[flavor],bounce=motion?Math.sin(t*4.9+flavor):0;
 at(x,y,k);oval(0,0,74,10,'#51233c44');
 c.scale(1-bounce*.035+hurt*.26,1+bounce*.05-hurt*.34);
 path('M-75 -30C-66 -55 -67 -115 -6 -119C54 -123 60 -66 73 -36Q94 5 36 -3Q12 8 -15 0Q-85 11 -75 -30Z',gradient(-117,0,light,base),ink,4.8);
 path('M-71 -34Q-45 6 9 -17Q63 -5 65 -47Q97 3 35 -7Q7 3 -14 -4Q-80 10 -71 -34Z',dark);
 path('M-49 -77Q-40 -101 -15 -103',null,'#f6ffdc',10);oval(-55,-62,4,5,'#f5ffde');
 if(boss){
  path('M-41 -116L-55 -155L-20 -141L0 -173L20 -142L54 -153L40 -114Z',gold,ink,4);
  box(-42,-122,84,15,6,'#ffb732',ink,4);star(0,-132,13,'#fff6d7',ink);
  for(let i of [-1,1])poly([i*42-8,-78,i*18-8,-64],null,ink,6,false)
 }else{
  at(0,-118,1,bounce*.09);
  path('M0 1Q-32 2 -37 -25Q-5 -29 0 1Z','#9adb4b',ink,4);
  path('M0 2Q3 -34 37 -31Q36 -4 0 2Z','#b0ef56',ink,4);end()
 }
 for(let i of [-1,1]){
  let ex=i*27-9;
  if(hurt>.05)poly([ex+i*7,-60,ex-i*3,-53,ex+i*7,-47],null,ink,4,false);
  else{oval(ex,-54,5.6,9.6,ink);oval(ex-1,-57,1.9,2.3,'white')}
  oval(ex+i*9,-40,9,4.8,'#ff8b89')
 }
 path('M-15 -46Q-8 -50 -2 -46Q-3 -35 -9 -35Q-15 -36 -15 -46',ink,ink,2);
 oval(-9,-40,4,2.7,'#ff8c92');end()
}
function group(t,count,index,scale,hurt){
 if(scale<=.001)return;
 const boss=count===10;
 at(right,floor,u*scale);
 // All jelly units in a wave share the large health bar.
 if(count>1){
  const dots=[ [54,-34,.68],[-55,-27,.57],[72,4,.46],[-68,7,.5],
    [25,12,.42],[-19,15,.38],[1,-60,.5],[72,-62,.38],[-75,-61,.37] ];
  for(let j=count-2;j>=0;j--){
   let [x,y,s]=dots[j];if(y>0)continue;
   jelly(x,y,s,(index+j+1)%5,t+j,false,hurt)
  }
  jelly(0,-3,count===2?.86:(boss?.81:.75),boss?3:index%5,t,boss,hurt);
  for(let j=2;j<count-1;j++){
   let [x,y,s]=dots[j];if(y>0)jelly(x,y,s,(index+j+1)%5,t+j,false,hurt)
  }
 }else jelly(0,0,1,index%5,t,false,hurt);
 end()
}
