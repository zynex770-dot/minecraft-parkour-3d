'use strict';
const $=id=>document.getElementById(id),R=Math.random,isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
if(isTouch)document.body.classList.add('touch');
/* ---------- audio (WebAudio, no files) ---------- */
let AC;
function snd(f,d=.15,t='square',v=.08,s=0){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(s)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+s),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+d)}catch(e){}}
const seq=(a,t,d,v)=>a.forEach((f,i)=>setTimeout(()=>snd(f,d,t,v),i*100));
const SFX={jump:()=>snd(300,.15,'square',.05,300),coin:()=>seq([880,1320],'triangle',.18,.1),die:()=>snd(300,.6,'sawtooth',.1,-250),cp:()=>seq([523,659,784],'triangle',.2,.1),win:()=>seq([523,659,784,1047,1319],'square',.25,.07),step:()=>snd(90+R()*30,.05,'triangle',.05),land:()=>snd(70,.1,'sine',.1)};
/* ---------- procedural 16x16 pixel textures ---------- */
const nz=(b,v)=>{const k=(R()-.5)*v;return`rgb(${b[0]+k|0},${b[1]+k|0},${b[2]+k|0})`};
function tex(fn){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=fn(i,j);x.fillRect(i,j,1,1)}const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;return t}
const edge=(i,j)=>i<1||j<1||i>14||j>14,GR=[95,160,60],DI=[134,96,67];
const T={grassTop:tex(()=>nz(GR,40)),dirt:tex(()=>nz(DI,36)),grassSide:tex((i,j)=>j<4||(j<6&&R()<.4)?nz(GR,40):nz(DI,36)),stone:tex((i,j)=>R()<.12?nz([95,95,95],20):nz([128,128,128],34)),
plank:tex((i,j)=>j%4==3?nz([120,85,45],20):nz([180,144,90],22)),sand:tex(()=>nz([222,208,150],18)),gold:tex((i,j)=>edge(i,j)?nz([200,150,20],20):nz([255,220,60],30)),
emerald:tex((i,j)=>edge(i,j)?nz([20,140,70],20):nz([60,230,120],30)),lava:tex(()=>R()<.3?nz([255,200,40],30):nz([235,90,15],40)),
log:tex(i=>i%4==0?nz([70,50,30],14):nz([105,80,48],16)),leaf:tex(()=>nz([45,120,40],50)),snow:tex(()=>nz([240,245,250],12))};
const L=t=>new THREE.MeshLambertMaterial({map:t});
const M={grass:[L(T.grassSide),L(T.grassSide),L(T.grassTop),L(T.dirt),L(T.grassSide),L(T.grassSide)],dirt:L(T.dirt),stone:L(T.stone),plank:L(T.plank),sand:L(T.sand),
gold:new THREE.MeshLambertMaterial({map:T.gold,emissive:0x443300}),emerald:new THREE.MeshLambertMaterial({map:T.emerald,emissive:0x004422}),lava:new THREE.MeshBasicMaterial({map:T.lava}),log:L(T.log),leaf:L(T.leaf),snow:L(T.snow)};
/* ---------- renderer / scene ---------- */
const cv=$('c'),ren=new THREE.WebGLRenderer({canvas:cv,antialias:!isTouch}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.1,500);
cam.rotation.order='YXZ';ren.setPixelRatio(Math.min(window.devicePixelRatio||1,isTouch?1.5:2));
scene.fog=new THREE.Fog(0xbfe3ff,70,230);
scene.add(new THREE.HemisphereLight(0xffffff,0x887766,.8));
const sunL=new THREE.DirectionalLight(0xfff2cc,.75);sunL.position.set(.5,1,.3);scene.add(sunL);
const BG=new THREE.BoxGeometry(1,1,1),D=new THREE.Object3D();
const dg=new THREE.SphereGeometry(400,16,12),dp=dg.attributes.position,dc=[];
for(let i=0;i<dp.count;i++){const c=new THREE.Color(0xbfe3ff).lerp(new THREE.Color(0x2f7fe0),Math.pow(Math.max(0,dp.getY(i)/400),.6));dc.push(c.r,c.g,c.b)}
dg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(dc),3));
const dome=new THREE.Mesh(dg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));scene.add(dome);
const sunM=new THREE.Mesh(BG,new THREE.MeshBasicMaterial({color:0xfff3a0,fog:false}));sunM.scale.set(40,40,4);scene.add(sunM);
const clouds=[],cm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,fog:false});
for(let i=0;i<22;i++){const g=new THREE.Group();for(let j=0;j<5;j++){const b=new THREE.Mesh(BG,cm);b.scale.set(8+R()*10,3,6+R()*6);b.position.set(j*6-12,R()*2,R()*6);g.add(b)}g.position.set(R()*600-300,75+R()*25,R()*600-300);scene.add(g);clouds.push(g)}
const LT=T.lava.clone();LT.needsUpdate=true;LT.wrapS=LT.wrapT=THREE.RepeatWrapping;LT.repeat.set(450,450);
const lavaPlane=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshBasicMaterial({map:LT}));lavaPlane.rotation.x=-Math.PI/2;lavaPlane.position.y=2;scene.add(lavaPlane);
/* ---------- world ---------- */
const key=(x,y,z)=>((x+512)*1024+(y+512))*1024+(z+512);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let blocks=new Map(),objs=[],coins=[],plats=[],lvl=1,cpI=0,tot=0;
function inst(t,pos,sc=1){if(!pos.length)return;const m=new THREE.InstancedMesh(BG,M[t],pos.length);pos.forEach((p,i)=>{D.position.set(p[0],p[1],p[2]);D.scale.setScalar(sc);D.updateMatrix();m.setMatrixAt(i,D.matrix)});m.frustumCulled=false;scene.add(m);objs.push(m)}
const cg=new THREE.BoxGeometry(.4,.4,.1),cmt=new THREE.MeshLambertMaterial({color:0xffd21f,emissive:0x886600});
function build(n){
 objs.forEach(o=>{scene.remove(o);o.dispose&&o.dispose()});objs=[];coins.forEach(c=>scene.remove(c.m));coins=[];blocks=new Map();plats=[];
 const r=rng(n*7919+13),th=[['grass','dirt'],['plank','log'],['stone','stone'],['sand','sand'],['snow','stone']][Math.min(4,(n-1)/6|0)],cells=[];
 const put=(x,y,z,t)=>{const k=key(x,y,z);if(!blocks.has(k))cells.push([x,y,z]);blocks.set(k,t)};
 const mk=(x0,z0,y,s,a,b,kind=0)=>{for(let i=0;i<s;i++)for(let j=0;j<s;j++){put(x0+i,y,z0+j,a);put(x0+i,y-1,z0+j,b)}const p={x0,z0,y,s,cx:x0+s/2,cz:z0+s/2,top:y+1,kind};plats.push(p);return p};
 const N=8+(n*.85|0),gmin=1+(n/12|0),gmax=Math.min(4,2+(n/8|0)),S=Math.max(1,4-(n/8|0));
 let dir=[0,-1],pd,cur=mk(-2,-2,20,5,th[0],th[1],1);
 for(let i=1;i<=N;i++){
  const q=r();pd=dir;dir=q<.6?[0,-1]:q<.8?[-1,0]:[1,0];
  if((cur.cx<-25&&dir[0]<0)||(cur.cx>25&&dir[0]>0)||(dir[0]&&dir[0]==-pd[0]))dir=[0,-1];
  const last=i==N,cp=!last&&i%5==0,s=last?3:(r()<.25?Math.max(1,S-1):S),g=Math.min(gmin+(r()*(gmax-gmin+1)|0),s==1&&n<27?3:4);
  const dy=g<=3?(r()<.3?1:r()<.2?-1:0):0,y=Math.max(14,Math.min(32,cur.y+dy)),w=s<=2?0:(r()*3|0)-1,al=(cur.s-s)>>1;let x0,z0;
  if(dir[1]){z0=cur.z0-g-s;x0=cur.x0+w+al}else if(dir[0]>0){x0=cur.x0+cur.s+g;z0=cur.z0+w+al}else{x0=cur.x0-g-s;z0=cur.z0+w+al}
  cur=mk(x0,z0,y,s,last?'emerald':cp?'gold':th[0],last?'emerald':cp?'stone':th[1],last?2:cp?1:0);
  if(n>=4&&s>=3&&!last&&!cp&&r()<.4)put(x0+(r()<.5?0:s-1),y,z0+(r()<.5?0:s-1),'lava');
 }
 const per={};cells.forEach(c=>{const t=blocks.get(key(c[0],c[1],c[2]));(per[t]=per[t]||[]).push([c[0]+.5,c[1]+.5,c[2]+.5])});for(const t in per)inst(t,per[t]);
 const addCoin=(x,y,z)=>{const m=new THREE.Mesh(cg,cmt);m.position.set(x,y,z);scene.add(m);coins.push({m,y})};
 plats.forEach((p,i)=>{if(!i)return;if(r()<.55)addCoin(p.cx,p.top+1.3,p.cz);const q=plats[i-1];if(r()<.5)addCoin((p.cx+q.cx)/2,(p.top+q.top)/2+1.8,(p.cz+q.cz)/2)});
 tot=coins.length;
 const f=cur,bm=new THREE.Mesh(new THREE.BoxGeometry(.6,80,.6),new THREE.MeshBasicMaterial({color:0x55ff99,transparent:true,opacity:.35}));bm.position.set(f.cx,f.top+40,f.cz);scene.add(bm);objs.push(bm);
 /* decor: mountains + trees (scaled blocks, not collidable) */
 let x1=1e9,x2=-1e9,z1=1e9,z2=-1e9;plats.forEach(p=>{x1=Math.min(x1,p.cx);x2=Math.max(x2,p.cx);z1=Math.min(z1,p.cz);z2=Math.max(z2,p.cz)});
 const C=3,tz={},tr={},add=(o,t,p)=>(o[t]=o[t]||[]).push(p);
 for(let X=x1-45;X<x2+45;X+=C)for(let Z=z1-45;Z<z2+45;Z+=C){
  let d=1e9;for(const p of plats)d=Math.min(d,Math.hypot(p.cx-X,p.cz-Z));if(d<13)continue;
  const v=(Math.sin(X*.07)*Math.cos(Z*.09)+.6*Math.sin(X*.19+Z*.13+n)+.3*Math.sin(Z*.31-X*.23)+1.9)/3.8,H=Math.max(1,Math.round(v*v*10+1));
  for(let k=0;k<H;k++)add(tz,k==H-1?(H>=8?'snow':H>=5?'stone':'grass'):(k>=H-2&&H<5?'dirt':'stone'),[X+1.5,k*C+1.5,Z+1.5]);
  if(H<5&&r()<.3){const b=H*C;for(let k=0;k<4;k++)add(tr,'log',[X+1.5,b+k+.5,Z+1.5]);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){add(tr,'leaf',[X+1.5+a,b+4.5,Z+1.5+c]);if(!a||!c)add(tr,'leaf',[X+1.5+a,b+5.5,Z+1.5+c])}}
 }
 for(const t in tz)inst(t,tz[t],C);for(const t in tr)inst(t,tr[t],1);
}
function hit(x,y,z){for(let i=Math.floor(x-W+.001);i<=Math.floor(x+W-.001);i++)for(let j=Math.floor(y);j<=Math.floor(y+H-.01);j++)for(let k=Math.floor(z-W+.001);k<=Math.floor(z+W-.001);k++){const t=blocks.get(key(i,j,k));if(t&&t!=='lava')return true}return false}
function lavaT(x,y,z){for(let i=Math.floor(x-W+.05);i<=Math.floor(x+W-.05);i++)for(let j=Math.floor(y+.05);j<=Math.floor(y+H-.2);j++)for(let k=Math.floor(z-W+.05);k<=Math.floor(z+W-.05);k++)if(blocks.get(key(i,j,k))==='lava')return true;return false}
/* ---------- player / game state ---------- */
const W=.3,H=1.8,keys={},P={x:0,y:30,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,g:false,coy:0,st:0,bob:0};
let jx=0,jy=0,jh=false,sprintT=false,state='menu',running=false,deaths=0,score=0,got=0,tmr=0,S={max:1,score:0},fov=75;
try{Object.assign(S,JSON.parse(localStorage.getItem('bp_save')||'{}'))}catch(e){}score=S.score||0;
const save=()=>{try{localStorage.setItem('bp_save',JSON.stringify(S))}catch(e){}};
const anim=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
const msg=t=>{$('msg').textContent=t;anim($('msg'),'show')};
function spawn(){const p=plats[cpI],nx=plats[cpI+1]||{cx:p.cx,cz:p.cz-1};P.x=p.cx;P.z=p.cz;P.y=p.top+.01;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(nx.cx-p.cx),-(nx.cz-p.cz));P.pitch=-.2}
function die(){deaths++;SFX.die();anim($('flash'),'f');spawn()}
function win(){state='won';const b=100+Math.max(0,Math.round(300-tmr*3));score+=b;SFX.win();msg(`LEVEL ${lvl} COMPLETE! +${b}`);S.max=Math.min(30,Math.max(S.max,lvl+1));S.score=Math.max(S.score,score);save();
 setTimeout(()=>{if(lvl>=30){msg('YOU BEAT ALL 30 LEVELS!');running=false;build(1);showMenu()}else start(lvl+1)},2600)}
function showMenu(){document.exitPointerLock&&document.exitPointerLock();state='menu';const l=$('levels');l.innerHTML='';
 for(let i=1;i<=30;i++){const b=document.createElement('button');b.textContent=i;b.disabled=i>S.max;b.onclick=()=>start(i);l.appendChild(b)}
 $('sub').textContent=`Unlocked ${S.max}/30 · Best score ${S.score}`;$('play').textContent=running?'RESUME':'PLAY';$('menu').style.display='flex'}
function resume(){state='play';$('menu').style.display='none';snd(440,.05);if(!isTouch&&cv.requestPointerLock)cv.requestPointerLock()}
function start(n){lvl=n;build(n);cpI=0;got=0;tmr=0;spawn();running=true;resume()}
const pts=[],pg=new THREE.BoxGeometry(.12,.12,.12),pm=new THREE.MeshBasicMaterial({color:0xffdd33});
function burst(x,y,z){for(let i=0;i<10;i++){const m=new THREE.Mesh(pg,pm);m.position.set(x,y,z);scene.add(m);pts.push({m,v:[(R()-.5)*4,R()*4,(R()-.5)*4],l:.7})}}
function step(dt){
 tmr+=dt;
 const fw=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-jy,sd=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jx;
 const ln=Math.hypot(fw,sd),k=ln>1?1/ln:1,spr=keys.ShiftLeft||keys.ShiftRight||sprintT||(isTouch&&ln>.9),sp=spr?8.4:6;
 const sn=Math.sin(P.yaw),cs=Math.cos(P.yaw),a=Math.min(1,(P.g?16:6)*dt);
 P.vx+=((-sn*fw+cs*sd)*k*sp-P.vx)*a;P.vz+=((-cs*fw-sn*sd)*k*sp-P.vz)*a;P.vy=Math.max(-40,P.vy-26*dt);
 P.coy-=dt;if((keys.Space||jh)&&(P.g||P.coy>0)){P.vy=9;P.g=false;P.coy=0;SFX.jump()}
 const pvy=P.vy,n=Math.ceil(Math.max(Math.abs(P.vx),Math.abs(P.vy),Math.abs(P.vz))*dt/.1)||1,h=dt/n,wasG=P.g;P.g=false;
 for(let i=0;i<n;i++){
  const nx=P.x+P.vx*h;if(hit(nx,P.y,P.z))P.vx=0;else P.x=nx;
  const nz=P.z+P.vz*h;if(hit(P.x,P.y,nz))P.vz=0;else P.z=nz;
  const ny=P.y+P.vy*h;if(hit(P.x,ny,P.z)){if(P.vy<0){P.y=Math.floor(ny)+1;P.g=true}else P.y=Math.floor(ny+H)-H-.001;P.vy=0}else P.y=ny;
 }
 const mv=Math.hypot(P.vx,P.vz);
 if(P.g){P.coy=.1;if(!wasG&&pvy<-8)SFX.land();P.st-=dt;if(mv>2&&P.st<0){SFX.step();P.st=spr?.25:.34}P.bob+=mv*dt*1.6}
 if(lavaT(P.x,P.y,P.z)||P.y<2.3){die();return}
 for(let i=coins.length-1;i>=0;i--){const c=coins[i].m;if(Math.hypot(c.position.x-P.x,c.position.y-P.y-.9,c.position.z-P.z)<1.1){burst(c.position.x,c.position.y,c.position.z);scene.remove(c);coins.splice(i,1);got++;score+=10;SFX.coin()}}
 if(P.g)plats.forEach((p,i)=>{if(i>cpI&&p.kind&&Math.abs(P.y-p.top)<.05&&P.x>p.x0-.1&&P.x<p.x0+p.s+.1&&P.z>p.z0-.1&&P.z<p.z0+p.s+.1){if(p.kind==2)win();else{cpI=i;SFX.cp();msg('CHECKPOINT!')}}});
 fov+=((mv>7?82:75)-fov)*Math.min(1,6*dt);
}
/* ---------- input ---------- */
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.code=='KeyR'&&state=='play')die()});
addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement){P.yaw-=e.movementX*.0022;P.pitch=Math.max(-1.55,Math.min(1.55,P.pitch-e.movementY*.0022))}});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&state=='play')showMenu()});
cv.addEventListener('click',()=>{if(state=='play'&&!isTouch&&!document.pointerLockElement)cv.requestPointerLock()});
$('pb').onclick=()=>{if(state=='play')showMenu()};
$('play').onclick=()=>running?resume():start(Math.min(S.max,30));
const joy=$('joy'),knob=$('knob');let jid=null,lid=null,lx=0,ly=0;
function jm(t){const r=joy.getBoundingClientRect();let dx=(t.clientX-r.left-r.width/2)/(r.width/2),dy=(t.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}jx=dx;jy=dy;knob.style.transform=`translate(${dx*40}px,${dy*40}px)`}
joy.addEventListener('touchstart',e=>{e.preventDefault();jid=e.changedTouches[0].identifier;jm(e.changedTouches[0])},{passive:false});
document.addEventListener('touchstart',e=>{for(const t of e.changedTouches){if(lid===null&&!t.target.closest('#joy,button,#menu')){lid=t.identifier;lx=t.clientX;ly=t.clientY}}},{passive:false});
document.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===jid)jm(t);else if(t.identifier===lid&&state=='play'){P.yaw-=(t.clientX-lx)*.005;P.pitch=Math.max(-1.55,Math.min(1.55,P.pitch-(t.clientY-ly)*.005));lx=t.clientX;ly=t.clientY}}},{passive:false});
const tend=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;jx=jy=0;knob.style.transform=''}if(t.identifier===lid)lid=null}};
document.addEventListener('touchend',tend);document.addEventListener('touchcancel',tend);
const bj=$('bj');bj.onpointerdown=()=>jh=true;['onpointerup','onpointerleave','onpointercancel'].forEach(k=>bj[k]=()=>jh=false);
$('bs').onpointerdown=e=>{sprintT=!sprintT;e.target.style.background=sprintT?'#6fd04a99':''};
function resize(){ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
/* ---------- main loop ---------- */
let last=performance.now(),tm=0;
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);last=now;tm+=dt;
 if(state=='play')step(dt);
 if(state=='play'||state=='won'){cam.position.set(P.x,P.y+1.62+Math.sin(P.bob)*.03,P.z);cam.rotation.set(P.pitch,P.yaw,0)}
 else{const p=plats[0],a=tm*.15;cam.position.set(p.cx+Math.cos(a)*32,p.top+14,p.cz+Math.sin(a)*32);cam.lookAt(p.cx,p.top+2,p.cz-20)}
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 LT.offset.y=tm*.02;LT.offset.x=tm*.01;M.lava.color.setScalar(.85+.15*Math.sin(tm*3));
 dome.position.copy(cam.position);sunM.position.set(cam.position.x+150,cam.position.y+230,cam.position.z-250);sunM.lookAt(cam.position);
 clouds.forEach(g=>{g.position.x+=dt*3;if(g.position.x>cam.position.x+300)g.position.x-=600});
 coins.forEach((c,i)=>{c.m.rotation.y+=dt*3;c.m.position.y=c.y+Math.sin(tm*2+i)*.12});
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];p.m.position.x+=p.v[0]*dt;p.m.position.y+=p.v[1]*dt;p.m.position.z+=p.v[2]*dt;p.v[1]-=12*dt;p.l-=dt;p.m.scale.setScalar(Math.max(.01,p.l/.7));if(p.l<0){scene.remove(p.m);pts.splice(i,1)}}
 $('hl').textContent=`LV ${lvl}/30`;$('hc').textContent=`COINS ${got}/${tot}`;$('hs').textContent=`SCORE ${score}`;$('ht').textContent=`${tmr.toFixed(0)}s  ☠${deaths}`;
 ren.render(scene,cam);
}
build(1);showMenu();requestAnimationFrame(loop);
