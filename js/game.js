"use strict";
{
const $=id=>document.getElementById(id), show=(id,v=true)=>{ $(id).hidden=!v; };
const wait=s=>new Promise(r=>{ let t=0; ticks.add(function f(dt){ t+=dt*speed; if(t>=s){ ticks.delete(f); r(); } }); });
const tween=(s,f,skip)=>new Promise(r=>{ let t=0; ticks.add(function g(dt){ t+=dt*(skip?speed:1); const k=Math.min(1,t/s); f(k); if(k>=1){ ticks.delete(g); r(); } }); });
const ease=k=>k*k*(3-2*k), ticks=new Set(); let speed=1;
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;

// ---------- Save ----------
const KEY="crazy-good-cuts-1", FRESH={coins:20,own:{w0:1,f0:1,c0:1},off:{},wall:"w0",floor:"f0",chair:"c0",name:"The Daily Trim",served:0,best:0,seen:[],last:[],mute:false};
let S=structuredClone(FRESH);
const load=d=>{ if(d&&typeof d==="object"&&typeof d.coins==="number") S={...structuredClone(FRESH),...d}; };
try{ load(JSON.parse(localStorage.getItem(KEY))); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} };
window.claude?.hot?.snapshot?.(()=>S);

// ---------- Scene ----------
const ren=new THREE.WebGLRenderer({canvas:$("c"),antialias:true}); ren.setPixelRatio(Math.min(devicePixelRatio,2)); ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap; ren.autoClear=false;
const scene=new THREE.Scene(); scene.background=new THREE.Color("#1b2a52");
const cam=new THREE.PerspectiveCamera(42,1,.1,60);
scene.add(new THREE.HemisphereLight("#ffffff","#b9a9a0",1.9));
const sun=new THREE.DirectionalLight("#fff1dc",2.3); sun.position.set(4.5,8,7); sun.target.position.set(0,1.8,-.5); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-6,near:1,far:24}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.03; scene.add(sun,sun.target);
buildRoom(scene); applyShop(S); setSign(S.name); document.fonts?.load("40px 'Lilita One'").then(()=>setSign(S.name)).catch(()=>{});

// photo studio for the reference picture
const pScene=new THREE.Scene(); pScene.background=new THREE.Color("#8fc7f2"); pScene.add(new THREE.HemisphereLight("#ffffff","#c9b6ae",2.1)); { const l=new THREE.DirectionalLight("#fff1dc",2.2); l.position.set(2.5,4,5); pScene.add(l); }
const pCam=new THREE.PerspectiveCamera(26,1,.1,40); let photo=null;

// clippings on the floor
const CLIP=320, clipM=new THREE.InstancedMesh(new THREE.BoxGeometry(.03,.11,.03),mat("#ffffff"),CLIP); clipM.frustumCulled=false; scene.add(clipM); const clips=[]; let clipN=0;
{ const z=new THREE.Matrix4().makeScale(0,0,0), c=new THREE.Color(1,1,1); for(let i=0;i<CLIP;i++){ clipM.setMatrixAt(i,z); clipM.setColorAt(i,c); clips.push(null); } }
const dropHair=(p,c)=>{ clips[clipN]={p:p.clone(),v:V3((Math.random()-.5)*1.2,Math.random()*.7,(Math.random()-.5)*1.2+.4),r:Math.random()*6,s:.6+Math.random()*.8,live:1}; clipM.setColorAt(clipN,c); clipM.instanceColor.needsUpdate=true; clipN=(clipN+1)%CLIP; };
const sweep=()=>{ const z=new THREE.Matrix4().makeScale(0,0,0); clips.fill(null); for(let i=0;i<CLIP;i++) clipM.setMatrixAt(i,z); clipM.instanceMatrix.needsUpdate=true; };
const _o=new THREE.Object3D();
function clipTick(dt){ let any=0; clips.forEach((c,i)=>{ if(!c||!c.live) return; any=1; c.v.y-=6*dt; c.p.addScaledVector(c.v,dt); c.r+=dt*5; if(c.p.y<.03){ c.p.y=.03; c.live=0; } _o.position.copy(c.p); _o.rotation.set(c.live?c.r:Math.PI/2,c.r,c.live?.5:0); _o.scale.setScalar(c.s); _o.updateMatrix(); clipM.setMatrixAt(i,_o.matrix); }); if(any) clipM.instanceMatrix.needsUpdate=true; }

// tool in hand
const hand=new THREE.Group(); scene.add(hand); const HT={};
{ const g=k=>{ const x=HT[k]=new THREE.Group(); hand.add(x); return x; }, steel=mat("#e4e9f1",{metalness:.7,roughness:.25});
  let h=g("clip"); { const b=mesh(new THREE.CapsuleGeometry(.09,.42,6,14),"#d7263d",0,0,.38,h); b.rotation.x=Math.PI/2; box(.19,.05,.12,steel,0,-.01,.08,h); for(let i=0;i<7;i++) box(.014,.03,.08,steel,-.08+i*.027,-.01,.0,h); box(.06,.03,.12,"#fff",0,.09,.4,h); }
  h=g("sc"); for(const s of [-1,1]){ const a=new THREE.Group(); a.position.z=.22; h.add(a); const b=box(.035,.02,.36,steel,0,s*.012,-.14,a); const r=mesh(new THREE.TorusGeometry(.075,.018,8,20),"#d7263d",s*.07,s*.012,.24,a); r.rotation.x=Math.PI/2; box(.022,.02,.16,"#d7263d",s*.035,s*.012,.1,a); a.userData.s=s; }
  h=g("style"); box(.5,.05,.06,"#1b2a52",0,0,.2,h); for(let i=0;i<14;i++) box(.016,.03,.16,"#1b2a52",-.24+i*.037,0,.1,h);
  h=g("tonic"); cyl(.1,.1,.32,mat("#35b24a",{roughness:.2}),0,-.05,.42,h); cyl(.04,.06,.12,"#fff",0,.16,.42,h); box(.05,.05,.12,"#fff",0,.22,.37,h);
  h=g("dye"); cyl(.09,.09,.34,"#fff",0,-.05,.42,h); cyl(.09,.09,.12,HT.dyeM=mat("#e02a2a"),0,-.05,.42,h).scale.setScalar(1.05); cyl(.04,.05,.1,"#1b2a52",0,.17,.42,h);
  h.parent.traverse(o=>{ o.castShadow=false; o.receiveShadow=false; }); hand.visible=false; hand.scale.setScalar(.85); }
const ring=new THREE.Mesh(new THREE.RingGeometry(.93,1,48),new THREE.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.9,depthTest:false,side:2})); ring.renderOrder=9; ring.visible=false; scene.add(ring);

// ---------- Camera ----------
const HEADW=V3(0,3.11,0), view={p:V3(0,4,13),l:V3(0,2.9,-1),ox:0,oy:0}, goal={p:V3(0,4,11.5),l:V3(0,2.9,-1),ox:0,oy:0};
let W=1,H=1,U=1,tall=false,narrow=false,short=false,yaw=0,yawT=0,pitch=.12,pitchT=.12,mode="title",snap=2.4;
const aim=(p,l,ox=0,oy=0,k=2.4)=>{ goal.p.set(...p); goal.l.set(...l); goal.ox=ox; goal.oy=oy; snap=k; };
const pull=()=>Math.max(1,Math.min(1.5,1.35/(W/H)));
function frame(){ // where the camera wants to be for the current mode
  if(mode==="title") aim([0,3.7,7*pull()],[0,2.75,-1],0,H*.17,9);
  else if(mode==="wide"){ const x=tall&&who&&who.P.parent===scene?clamp(who.P.position.x*.95,-4.6,4.6):0; aim([x,4,tall?12.5:11.3*Math.min(1.2,pull())],[x,3,-1],0,0,tall?3.2:2.2); }
  else if(mode==="ask"){ const b=$("ask").getBoundingClientRect(); const free=b.height?b.top:H*.6; aim([0,3.5,clamp(Math.max(2.2*H/Math.max(120,free-60*U)/.77,wide()),3.4,11)],[0,3.0,0],0,(H-free)/2-10); }
  else if(mode==="final"){ const free=H-Math.max(210*U,$("chat").offsetHeight+30*U); aim([0,3.35,clamp(Math.max(1.9*H/Math.max(120,free-40*U)/.77,wide()),3.2,10)],[0,3.12,0],0,(H-free)/2-10); }
  else if(mode==="cut"){
    const d=$("dock").getBoundingClientRect(), c=$("chat"), l=narrow?0:364*U, r=narrow?W:W-$("ref").offsetWidth-24*U, t=64*U, b=tall?Math.min(d.top-10*U,H-(!c.hidden&&c.classList.contains("asking")?c.offsetHeight:250*U)-24*U):d.top-(narrow?(c.hidden?232:Math.max(232,c.offsetHeight+22)):12);
    const fw=r-l, fh=Math.max(150,b-t), dist=1.72*H/(2*Math.tan(cam.fov/2*Math.PI/180))/Math.min(fh,fw*(narrow?.86:.95)), cx=(l+r)/2-(narrow?W*(tall?.05:.07):0), cy=t+fh/2;
    aim([0,HEADW.y+Math.sin(pitch)*dist,Math.cos(pitch)*dist],[HEADW.x,HEADW.y,0],cx-W/2,H/2-cy,7);
    const rf=$("ref").getBoundingClientRect(), rx=narrow&&rf.bottom>b-56*U?rf.left-34*U:r-36*U; for(const [id,x] of tall?[["sl",l+34*U],["topv",l+92*U],["specs",rx-58*U],["sr",rx]]:[["sl",l+36*U],["sr",rx]]){ $(id).style.left=x+"px"; $(id).style.top=(narrow?b-26*U:cy)+"px"; }
    $("hint").style.bottom=(H-b+(tall?62*U:narrow?4:16))+"px"; $("hint").style.left=cx+"px"; if(tall){ const s=$("hint").style; s.bottom="auto"; s.top=64*U+"px"; s.left=(W-124*U)/2+"px"; s.maxWidth=W-150*U+"px"; } else $("hint").style.top=$("hint").style.maxWidth="";
  }
  else if(mode==="shop"){ const side=!tall; const w=side?$("shop").offsetWidth+12:0; aim([0,4,(side?11.5*Math.max(1,1.45/((W-w)/H)):11.5)],[0,2.9,-1],-w/2,side?0:H*.28,2.4); goal.p.z=Math.min(goal.p.z,17); if(tall&&!calm) goal.p.x=goal.l.x=Math.sin(shopT*.38)*4.4; }
}
let focus=null;
function camTick(dt){
  if(focus){ focus.t-=dt; if(focus.t<0) focus=null; } frame();
  if(focus) { goal.l.copy(focus.p); goal.p.set(focus.p.x*.45,focus.p.y+1.2,focus.p.z+7); snap=3.5; }
  const k=1-Math.exp(-dt*snap); view.p.lerp(goal.p,k); view.l.lerp(goal.l,k); view.ox=lerp(view.ox,goal.ox,k); view.oy=lerp(view.oy,goal.oy,k);
  cam.position.copy(view.p); cam.lookAt(view.l); cam.setViewOffset(W,H,-view.ox,view.oy,W,H);
}
const wide=()=>tall?1.75*H/W/.77:0; let shopT=0;
function size(){ W=document.documentElement.clientWidth; H=document.documentElement.clientHeight; tall=W/H<.8||W<600&&H>W*.9; short=!tall&&H<560; narrow=tall||W<900&&!short; U=tall?clamp(Math.min(W/400,H/740),.92,4):short?clamp(H/520,.72,1):1;
  const R=document.documentElement; R.style.fontSize=16*U+"px"; R.classList.toggle("tall",tall); R.classList.toggle("narrow",narrow); R.classList.toggle("short",short);
  // vertical: view buttons float beside the chair buttons, brush sizes sit next to Finish
  for(const id of ["topv","specs"]){ const b=$(id); b.classList.toggle("spin",tall); if(tall){ if(b.parentNode!==$("sr").parentNode) $("sr").after(b); } else { b.style.left=b.style.top=""; $("row3").insertBefore(b,$("done")); } }
  tall?$("row3").prepend($("sizes")):$("row2").append($("sizes")); floats();
  ren.setSize(W,H,false); cam.aspect=W/H; cam.updateProjectionMatrix(); document.documentElement.style.setProperty("--dock",($("dock").offsetHeight||150)+"px"); }
addEventListener("resize",size); new ResizeObserver(()=>{ if(W!==document.documentElement.clientWidth||H!==document.documentElement.clientHeight) size(); }).observe(document.documentElement);
function floats(){ const on=mode==="cut"; if(tall){ show("topv",on); show("specs",on&&!!S.own.specs); } else { show("topv"); show("specs",!!S.own.specs); } }

// ---------- Coins and toasts ----------
const coinUI=()=>{ $("cn").textContent=$("cn2").textContent=S.coins; };
const toast=(t,neg)=>{ const d=document.createElement("div"); d.textContent=t; if(neg) d.className="neg"; $("toast").append(d); setTimeout(()=>d.remove(),1900); };
const styleBonus=()=>{ let n=0; for(const L of [DECOR]) for(const d of L) if(S.own[d.id]&&!S.off[d.id]) n+=d.style; for(const [L,k] of [[WALLS,"wall"],[FLOORS,"floor"],[CHAIRS,"chair"]]) n+=L.find(a=>a.id===S[k])?.style||0; return n; };

// ---------- The job ----------
let who=null, job=null, cutting=false;
function newJob(){
  const pool=GUYS.filter(g=>!S.last.includes(g.id)&&(g.tier===0||S.served>=2)), wild=pool.filter(g=>g.tier===1);
  const g={...pick(wild.length&&Math.random()<.5?wild:pool)};
  g.skin??=pick(SKINS); g.hair??=pick(HAIRS);
  const cutId=pick(g.cuts), cut=CUTS[cutId], beardId=g.beard?pick(g.beards):null, beard=beardId&&BEARDS[beardId];
  const dye=S.own.dye&&cutId!=="cue"&&Math.random()<.45?Math.floor(Math.random()*DYES.length):-1;
  S.last=[g.id,...S.last].slice(0,7);
  let note=cut.note; if(beard) note+=". Face: "+beard.note; if(dye>=0) note+=". Dye it "+DYES[dye].n.toLowerCase();
  let ask="I want "+cut.ask+"."; if(beard&&beardId!=="keep") ask+=" And "+({clean:"shave my face clean",stubble:"take the beard down to stubble",trim:"trim the beard",goatee:"leave me a goatee",stache:"leave just the moustache",chops:"give me mutton chops"})[beardId]+"."; if(dye>=0) ask+=" In "+DYES[dye].n.toLowerCase()+"!";
  return {g,cut,beard,dye,note,ask,pay:cut.pay+(beard&&beardId!=="keep"?8:0)+(dye>=0?16:0),crazy:0,dull:0,quiet:0,late:false};
}
function setTarget(){
  const h=who.F.hair, n=h.n, T=job.T={l:new Float32Array(n),m:new Int8Array(n),dye:new Int8Array(n).fill(-1),w:new Float32Array(n)};
  h.start.set(h.len); job.m0=h.mode.slice();
  for(let i=0;i<n;i++){ const r=ROOTS[i], a=r.face?{l:job.beard?job.beard.cut(r.d):0}:job.cut.cut(r.d); const keep=a.l===KEEP; T.l[i]=Math.min(a.l,h.start[i]); T.m[i]=keep?h.mode[i]:a.m||0; if(!r.face&&T.l[i]>0) T.dye[i]=job.dye; }
  for(let i=0;i<n;i++){ if(h.start[i]<=0){ T.w[i]=0; continue; } const edge=ROOTS[i].nb.some(j=>Math.abs(T.l[j]-T.l[i])>.03&&h.start[j]>0); T.w[i]=(edge?.3:1)*(ROOTS[i].face?1.4:1); }
  job.e0=Math.max(.2,errAll()); job.done=job.todo=0; for(let i=0;i<n;i++) if(h.start[i]>T.l[i]+.02) job.todo++;
}
const why=i=>{ // what is wrong with this hair: 0 fine, 1 too long, 2 too short, 3 style or colour
  const h=who.F.hair,T=job.T,l=h.len[i],t=T.l[i],e=clamp((Math.abs(l-t)-.02)/(.06+.4*t));
  if(e>.2) return [l>t?1:2,e];
  if(t>.3&&h.mode[i]!==T.m[i]&&!(T.m[i]===0&&h.mode[i]===job.m0[i])) return [3,.5];
  if(h.dye[i]!==T.dye[i]&&t>.04) return [3,.55];
  return [0,e];
};
const errAll=()=>{ let e=0,w=0; for(let i=0;i<who.F.hair.n;i++){ const k=job.T.w[i]; if(k){ e+=why(i)[1]*k; w+=k; } } return e/w; };
const quality=()=>clamp(1-errAll()/job.e0);

function makePhoto(){
  dropPhoto(); const g={...job.g}, f=makeHead(g), G=new THREE.Group(); G.add(f.G); const s=mesh(new THREE.CapsuleGeometry(1.0,.9,8,24),g.coat||g.shirt,0,-2.7,-.05,G); s.rotation.z=Math.PI/2; s.scale.set(1.25,1,.72); cyl(.36,.44,.8,mat(g.skin),0,-1.15,-.05,G);
  const T=job.T; f.hair.fill((r,i)=>({l:T.l[i],m:T.m[i],dye:T.dye[i]})); f.mood="happy"; f.update(1); f.open.scale.y=.45; pScene.add(G); photo={G,f};
}
const dropPhoto=()=>{ if(photo){ photo.f.hair.dispose(); photo.G.removeFromParent(); photo=null; } };
function drawPhotos(){
  if(!photo) return; photo.f.hair.update(.1);
  const spots=[...document.querySelectorAll("#ref .shot, #photos .shot")];
  for(const el of spots){
    const b=el.getBoundingClientRect(); if(!b.width) continue; const s=getComputedStyle(el), bl=parseFloat(s.borderLeftWidth), bt=parseFloat(s.borderTopWidth), w=b.width-bl*2+2, h=b.height-bt+2;
    const live=el.id==="refS", ph=live?pitch:.1; photo.G.rotation.y=live?yaw:+el.dataset.y;
    pCam.aspect=w/h; pCam.position.set(0,.2+Math.sin(ph)*8.3,Math.cos(ph)*8.3); pCam.lookAt(0,.2,0); pCam.updateProjectionMatrix();
    const x=b.left+bl-1, y=H-(b.top+bt)-h+1; ren.setViewport(x,y,w,h); ren.setScissor(x,y,w,h); ren.setScissorTest(true); ren.clear(); ren.render(pScene,pCam);
  }
  ren.setScissorTest(false); ren.setViewport(0,0,W,H);
}

// ---------- Tools ----------
const TL={
  clip:{n:"Clippers",o:[["Skin",0],["#1",.05],["#2",.12],["#4",.25]]},
  sc:{n:"Scissors",o:[["Short",.45],["Medium",.7],["Long",1]]},
  style:{n:"Comb & gel",o:[["Natural",0],["Gel up",1],["Slick back",2]]},
  dye:{n:"Dye",need:"dye",o:DYES.map((d,i)=>[d.n,i]).concat([["Wash out",-1]])},
  tonic:{n:"Tonic",need:"tonic",o:[]}
};
const SIZES=[["Tiny",.095,"pencil",6],["Small",.17,0,10],["Medium",.27,0,16],["Large",.43,"wide",23]];
let tool="clip", opt={clip:2,sc:1,style:1,dye:0,tonic:0}, brush=2, seeing=false;
function btn(t,on,f,label){ const b=document.createElement("button"); b.textContent=t; if(on) b.className="on"; if(label) b.setAttribute("aria-label",label); b.setAttribute("aria-pressed",!!on); b.onclick=f; return b; }
function dockUI(){
  $("tools").replaceChildren(...Object.entries(TL).filter(([k,t])=>!t.need||S.own[t.need]).map(([k,t])=>btn(t.n,k===tool,()=>{ tool=k; dockUI(); })));
  const o=TL[tool].o; $("opts").replaceChildren(...o.map(([n,v],i)=>{ const b=btn(n,i===opt[tool],()=>{ opt[tool]=i; dockUI(); },tool==="clip"?(v?"Guard "+n:"Skin, no guard"):n); if(tool==="dye"){ b.classList.add("sw"); b.title=n; b.style.background=v<0?"repeating-linear-gradient(45deg,#fff 0 6px,#c9d4ea 6px 12px)":DYES[v].c; } return b; }));
  if(tool==="tonic"){ const p=document.createElement("p"); p.textContent="Hold on a spot to regrow it."; $("opts").append(p); }
  $("sizes").replaceChildren(...SIZES.map(([n,r,need,px],i)=>{ if(need&&!S.own[need]) return null; const b=btn("",i===brush,()=>{ brush=i; dockUI(); },n+" brush"); const d=document.createElement("i"); d.style.width=d.style.height=px/16+"rem"; b.append(d); return b; }).filter(Boolean));
  floats(); $("specs").classList.toggle("on",seeing); $("specs").setAttribute("aria-pressed",seeing); for(const k of ["clip","sc","style","dye","tonic"]) HT[k].visible=k===tool; if(tool==="dye") HT.dyeM.color.set(DYES[TL.dye.o[opt.dye][1]]?.c||"#ffffff");
  document.documentElement.style.setProperty("--dock",$("dock").offsetHeight+"px");
}
$("specs").onclick=()=>{ seeing=!seeing; dockUI(); refresh(); };
function refresh(){ if(!job?.T||!who) return; who.F.hair.mark(seeing&&mode==="cut"?i=>job.T.w[i]?why(i)[0]:0:null); if(S.own.mirror&&mode==="cut"){ show("match"); $("match").textContent=Math.round(quality()*100)+"% match"; } }

const ray=new THREE.Raycaster(), inv=new THREE.Matrix4(), ro=V3(), rd=V3();
function aimHead(x,y){ // screen point to a direction on the head
  ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},cam); inv.copy(who.F.G.matrixWorld).invert(); ro.copy(ray.ray.origin).applyMatrix4(inv); rd.copy(ray.ray.direction).transformDirection(inv);
  const o=ro.clone().divide(HS), d=rd.clone().divide(HS).normalize(), b=o.dot(d), c=o.lengthSq()-1, D=b*b-c;
  if(D>=0) return o.addScaledVector(d,-b-Math.sqrt(D)).normalize();
  const p=o.addScaledVector(d,-b), r=p.length(); p.divideScalar(r); let L=0; const h=who.F.hair; for(let i=0;i<h.n;i+=2) if(h.len[i]>L&&ROOTS[i].d.distanceToSquared(p)<.06) L=h.len[i];
  return r<1.1+L*.62?p:null;
}
let hits=0, sndT=0, scT=0, dirtyT=0;
function work(d,dt,moved){
  const h=who.F.hair, R2=SIZES[brush][1]**2, v=TL[tool].o[opt[tool]]?.[1]; let n=0, drops=0;
  if(tool==="sc"){ scT-=dt; if(scT>0&&!moved) return 0; }
  for(let i=0;i<h.n;i++){ if(ROOTS[i].d.distanceToSquared(d)>R2) continue;
    if(tool==="clip"||tool==="sc"){ if(h.len[i]>v+.001){ if(tool==="sc"&&Math.random()<.35) continue; const c=h.len[i]-v; h.len[i]=v; n++; if(c>.1&&drops<3&&Math.random()<.25){ drops++; dropHair(ROOTS[i].p.clone().addScaledVector(ROOTS[i].n,.2+v).applyMatrix4(who.F.G.matrixWorld),h.dye[i]<0?h.base:h.dyes[h.dye[i]]); } } }
    else if(tool==="style"){ if(h.mode[i]!==v&&h.len[i]>.02){ h.setMode(i,v); n++; } }
    else if(tool==="dye"){ if(!ROOTS[i].face&&h.dye[i]!==v){ h.dye[i]=v; n++; } }
    else if(h.len[i]<h.start[i]){ h.len[i]=Math.min(h.start[i],h.len[i]+dt*.55); if(h.len[i]>=h.start[i]) h.setMode(i,job.m0[i]); n++; }
  }
  if(n){ h.dirty=true; if(tool==="clip"||tool==="sc") job.done+=n; } return n;
}
const ptr={x:0,y:0,down:0,over:false}, touches=new Map(); let lastD=null, dragX=0, dragY=0;
const C=$("c");
C.addEventListener("pointerdown",e=>{ SND.init(); if(mode!=="cut"){ speed=3.2; return; } touches.set(e.pointerId,1); C.setPointerCapture(e.pointerId); ptr.x=e.clientX;ptr.y=e.clientY; const d=touches.size<2&&e.button===0?aimHead(ptr.x,ptr.y):null; ptr.down=d?1:2; lastD=d; dragX=ptr.x; dragY=ptr.y; });
C.addEventListener("pointermove",e=>{ if(mode!=="cut") return; ptr.over=true; if(ptr.down===2&&touches.has(e.pointerId)){ yawT+=(e.clientX-dragX)*.009; pitchT=clamp(pitchT+(e.clientY-dragY)*.006,-.3,1.35); dragX=e.clientX; dragY=e.clientY; } ptr.x=e.clientX; ptr.y=e.clientY; });
const lift=e=>{ speed=1; touches.delete(e.pointerId); if(!touches.size){ ptr.down=0; lastD=null; } if(e.pointerType!=="mouse") ptr.over=false; };
C.addEventListener("pointerup",lift); C.addEventListener("pointercancel",lift); C.addEventListener("pointerleave",()=>{ if(!ptr.down) ptr.over=false; }); C.addEventListener("contextmenu",e=>e.preventDefault());
const keys={}; let turning=0;
addEventListener("keydown",e=>{ if(e.target.tagName==="INPUT") return; keys[e.key]=1; if(/^[123]$/.test(e.key)) $("chat").classList.contains("asking")&&$("choices").children[e.key-1]?.click(); if(mode==="cut"&&e.key.startsWith("Arrow")) e.preventDefault(); });
addEventListener("keyup",e=>{ delete keys[e.key]; }); addEventListener("blur",()=>{ for(const k in keys) delete keys[k]; turning=0; });
for(const [id,s] of [["sl",-1],["sr",1]]){ const b=$(id); b.onpointerdown=e=>{ turning=s; b.setPointerCapture(e.pointerId); }; b.onpointerup=b.onpointercancel=()=>turning=0; b.onclick=e=>{ if(e.detail===0) yawT+=s*.6; }; }
$("topv").onclick=()=>{ const up=pitchT<.7; pitchT=up?1.25:.12; };
let peek=false; $("refS").onclick=()=>{ if(mode==="cut") setPeek(!peek); };
function setPeek(v){ peek=v; show("ask",v); document.body.classList.toggle("peek",v); if(v) $("go").textContent="Back to cutting"; }

function cutTick(dt){
  yawT+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)+turning)*dt*2.4; pitchT=clamp(pitchT+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*1.4,-.3,1.35);
  { const up=pitchT>.7, s=$("topv").querySelector("span"), n=up?"View from the front":"View from above"; if(s.textContent!==n) s.textContent=n; $("topv").classList.toggle("on",tall&&up); }
  const F=who.F; let n=0, d=null, act=false;
  if((ptr.over||ptr.down===1)&&ptr.down!==2){ d=aimHead(ptr.x,ptr.y);
    if(d&&ptr.down===1){ act=true; const a=lastD||d, st=Math.max(1,Math.ceil(a.distanceTo(d)/(SIZES[brush][1]*.6))); if(st<14) for(let i=1;i<=st;i++) n+=work(a.clone().lerp(d,i/st).normalize(),dt/st,st>1||i>1); lastD=d; if(tool==="sc"&&scT<=0) scT=.13; }
    else if(ptr.down===1) lastD=null; }
  hand.visible=ring.visible=!!d;
  if(d){ const p=headP(d), nn=headN(d), m=F.G.matrixWorld, wn=nn.clone().transformDirection(m), v=tool==="tonic"||tool==="dye"?.35:clamp(TL[tool].o[opt[tool]][1],0,.5)*(tool==="style"?.3:1);
    ring.position.copy(p).applyMatrix4(m).addScaledVector(wn,.03); ring.quaternion.setFromUnitVectors(V3(0,0,1),wn); ring.scale.setScalar(SIZES[brush][1]*.47);
    hand.position.copy(p).addScaledVector(nn,v+.1).applyMatrix4(m); const back=wn.clone().lerp(V3(.5,-.35,.75),.55).normalize(); hand.lookAt(hand.position.clone().add(back)); if(act&&tool==="clip") hand.position.x+=Math.sin(TIME.value*90)*.006;
    for(const c of HT.sc.children) c.rotation.y=c.userData.s*(act?Math.abs(Math.sin(TIME.value*14))*.3:.22);
    F.look.set(clamp(p.x*1.2,-1,1),clamp(p.y,-1,1),0); } else F.look.multiplyScalar(.9);
  SND.buzz(act&&tool==="clip",n>0); sndT-=dt; if(act&&n&&sndT<0&&tool!=="clip"){ sndT=tool==="sc"?.15:.11; tool==="sc"?SND.snip():tool==="style"?SND.squish():SND.spray(); }
  SHAKE.value=lerp(SHAKE.value,n?.05:0,.2);
  if(n){ hits+=n; if(hits>250) show("hint",false); dirtyT=dirtyT||.25; } if(dirtyT){ dirtyT-=dt; if(dirtyT<=0){ dirtyT=0; refresh(); } }
  // patience
  job.left-=dt; const k=clamp(job.left/job.time); $("pat").style.width=k*100+"%"; if(job.left<0&&!job.late){ job.late=true; F.mood="mad"; toast("Taking too long: half tips",1); }
}

// ---------- Talking ----------
const bag=(list,key)=>{ let L=list.map((q,i)=>key+i).filter(k=>!S.seen.includes(k)); if(!L.length){ S.seen=S.seen.filter(k=>!k.startsWith(key)); L=list.map((q,i)=>key+i); } const k=pick(L); S.seen.push(k); return list[+k.slice(key.length)]; };
let cancel=null;
function say(t,mood){ $("line").textContent=t; who.F.talk=Math.max(.5,SND.voice(t,who.g.pitch)||t.length*.02); if(mood) who.F.mood=mood; }
const NICK=()=>who.g.nick||who.g.name.split(/[ ,_]/)[0];
function chatLook(k,title){ const c=$("chat"); c.classList.remove("asking","hurry","liked","bored"); void c.offsetWidth; if(k) c.classList.add(k); $("chatN").textContent=title[0].toUpperCase()+title.slice(1); }
function question(q,limit){ // resolves to crazy | dull | quiet | gone
  return new Promise(done=>{
    const all=[...q.n.map(t=>[t,0]),[q.c,1]]; for(let i=2;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [all[i],all[j]]=[all[j],all[i]]; }
    const strike=S.own.book?pick(all.filter(a=>!a[1])):null; let over=false, t=limit||1, sec=-1;
    show("chat"); chatLook("asking",`Answer ${NICK()}!`); show("tip",S.served<3); show("clock",!!limit); SND.ask(); say(q.q,job.late?"mad":"ok");
    const end=(r,b)=>{ if(over) return; over=true; ticks.delete(clock); cancel=null; show("clock",false); show("tip",false); if(b){ b.className=r==="crazy"?"yes":"bad"; b.disabled=true; b.querySelector("kbd").remove(); b.style.paddingLeft=".9rem"; b.firstChild.textContent=`You: “${b.firstChild.textContent}”`; $("choices").replaceChildren(b); } done(r); };
    $("choices").replaceChildren(...all.map((a,i)=>{ const b=document.createElement("button"), k=document.createElement("kbd"), s=document.createElement("span"); k.textContent=i+1; s.textContent=a[0]; b.append(k,s); if(a===strike){ b.className="no"; b.disabled=true; } b.onclick=()=>end(a[1]?"crazy":"dull",b); return b; }));
    const clock=dt=>{ if(!limit) return; t-=dt; $("clock").style.setProperty("--p",clamp(t/limit)); const n=Math.max(0,Math.ceil(t)); if(n!==sec){ sec=n; $("tm").textContent=n; if(n<=5&&n>0){ $("chat").classList.add("hurry"); SND.tick(); who.F.mood="flat"; } } if(t<=0) end("quiet"); }; ticks.add(clock); cancel=()=>end("gone");
  });
}

// ---------- Tip effects ----------
const STAR=n=>Array.from({length:n*2},(_,i)=>{ const a=i/n*Math.PI, r=i%2?37:50; return (50+Math.sin(a)*r).toFixed(1)+","+(50-Math.cos(a)*r).toFixed(1); }).join(" ");
const potOf=j=>j.crazy*5-j.dull*3-j.quiet*2+(j.extra||0);
function setPot(v,hit){ const p=$("pot"); p.hidden=v==null||(!v&&!hit); if(v==null) return; p.textContent=(v<0?"−":"+")+Math.abs(v); p.className=v<0?"neg":""; if(hit&&!calm) $("coins").animate([{transform:"scale(1)"},{transform:hit>0?"scale(1.16) rotate(-2deg)":"translateX(-6px)"},{transform:hit>0?"scale(1)":"translateX(6px)"},{transform:"none"}],{duration:220}); }
function fly(from,to,i,down,land){ // one coin: hop out, then swoop to the target (or drop off the screen)
  const c=document.createElement("i"); c.className="coin fly"; $("fx").append(c); const a=(i*2.4)%6.28, hop=[from[0]+Math.cos(a)*62*U,from[1]+(Math.sin(a)*46-24)*U], at=(p,s,r)=>({transform:`translate(${p[0]}px,${p[1]}px) scale(${s}) rotateY(${r}deg)`});
  const k=down?[{...at(from,.6,0),easing:"ease-out"},{...at([from[0]+(18+i*24)*U,from[1]-14*U],1.1,200),easing:"cubic-bezier(.5,0,1,.6)"},{...at([from[0]+(40+i*38)*U,from[1]+H*.6],.9,900),opacity:0}]:[{...at(from,.2,0),easing:"cubic-bezier(.1,.8,.3,1)"},{...at(hop,1.35,180),offset:.38,easing:"cubic-bezier(.6,0,.8,.6)"},{...at(to,.75,720)}];
  c.animate(k,{duration:down?1000:760,delay:i*65,fill:"both"}).onfinish=()=>{ c.remove(); land?.(); };
}
function burst(big,label,n,j=job){ // n: change in tips, 0 for words only
  const v=V3(0,4.05,0).project(cam), x=clamp((v.x+1)/2*W,100*U,W-100*U), y=clamp((1-v.y)/2*H,130*U,H*.5), good=n>0||n===0&&big==="Ha!", d=document.createElement("div"); d.className="burst"+(good?"":" neg");
  d.innerHTML=`<svg viewBox="0 0 100 100"><polygon points="${STAR(good?16:11)}" fill="${good?"#a81529":"#1b2a52"}" transform="translate(2 4)"/><polygon class="spin1" points="${STAR(good?16:11)}" fill="${good?"#ffc42e":"#d7263d"}"/>${good?`<polygon points="${STAR(16)}" fill="#fff3c9" transform="translate(9 9) scale(.82)"/>`:""}</svg><div><b></b><span></span></div>`;
  const b=d.querySelector("b"); b.textContent=big; if(big.length>3) b.style.fontSize="2.4rem"; d.querySelector("span").textContent=label; $("fx").append(d);
  const T=(s,r,dx=0,dy=0)=>`translate(${x+dx}px,${y+dy}px) scale(${s}) rotate(${r}deg)`, quiet=calm;
  d.animate(quiet?[{transform:T(1,0),opacity:1},{transform:T(1,0),opacity:1,offset:.85},{transform:T(1,0),opacity:0}]:good?[{transform:T(0,-40),opacity:1},{transform:T(1.25,8),offset:.13},{transform:T(.94,-5),offset:.2},{transform:T(1,-4),offset:.27},{transform:T(1.04,-2),opacity:1,offset:.78},{transform:T(.2,24),opacity:0}]:[{transform:T(2.1,10),opacity:0},{transform:T(.92,-6),opacity:1,offset:.1},{transform:T(1,-6,-9),offset:.15},{transform:T(1,-6,9),offset:.2},{transform:T(1,-6,-5),offset:.25},{transform:T(1,-6),offset:.3},{transform:T(1,-6),opacity:1,offset:.75},{transform:T(.9,-14,0,70),opacity:0}],{duration:good?1700:1500,fill:"both"}).onfinish=()=>d.remove();
  if(!n) return; const pot=potOf(j), r=$("coins").getBoundingClientRect(), to=[r.left+22*U,r.top+r.height/2];
  if(quiet){ setPot(pot); return; }
  if(n>0){ const m=Math.min(n,10); let left=m; setTimeout(()=>{ for(let i=0;i<m;i++) fly([x,y],to,i,false,()=>{ left--; SND.ching(m-left); if(j===job&&!j.billed) setPot(potOf(j)-Math.round(left*n/m),1); }); },480); }
  else { setPot(pot,-1); for(let i=0;i<-n;i++) fly(to,null,i,true); }
}
// Small talk is earned by cutting: ASK_EVERY is the share of the haircut to cut before each question.
const ASK_EVERY=.35, ASK_GAP=9, ASK_MAX=2;
const cutEnough=me=>new Promise(r=>{ const from=me.done; let t=0; ticks.add(function f(dt){ t+=dt; if(!cutting||job!==me||(t>=ASK_GAP&&me.done-from>=me.todo*ASK_EVERY)){ ticks.delete(f); r(); } }); });
async function smallTalk(){
  const mine=job.g.qs.slice(), me=job; let n=0;
  while(n<ASK_MAX){
    await cutEnough(me); if(!cutting||job!==me) return;
    const q=n%2===1&&mine.length?mine.splice(Math.floor(Math.random()*mine.length),1)[0]:bag(TALK.any,"a"); n++;
    const r=await question(q,S.own.coffee?26:17); if(r==="gone"||!cutting) return;
    if(r==="crazy"){ me.crazy++; me.streak=(me.streak||0)+1; chatLook("liked",`${NICK()} loved that`); burst("+5",["Crazy!","Unhinged!","Unstoppable!","Seek help!","Legend!"][Math.min(4,me.streak-1)],5); SND.good(); say(me.crazy===2?me.g.wow:pick(TALK.crazyReact),me.late?"mad":Math.random()<.5?"wow":"happy"); }
    else if(r==="dull"){ me.dull++; me.streak=0; chatLook("bored",`${NICK()} is bored`); burst("−3","Too normal",-3); SND.meh(); say(pick(TALK.boringReact),"flat"); }
    else { me.quiet++; me.streak=0; chatLook("bored","You said nothing"); burst("−2","Awkward",-2); SND.meh(); say(pick(TALK.silentReact),"flat"); }
    if(r==="quiet") $("choices").replaceChildren(); await wait(2.8); if(!cutting) return; show("chat",false); who.F.mood=me.late?"mad":"ok";
    if(me.late&&!me.nag&&cutting){ me.nag=1; show("chat"); show("clock",false); show("tip",false); $("choices").replaceChildren(); chatLook("bored",`${NICK()} is getting impatient`); say(pick(TALK.slow),"mad"); await wait(2.5); if(!cutting) return; show("chat",false); await wait(2); }
  }
}

// ---------- A customer, start to finish ----------
const SIT=.74, DOOR=V3(R.door.x,0,R.door.z+.7);
const doorSwing=async(open)=>{ if(open) SND.bell(); const a=R.hinge.rotation.y,b=open?-1.5:0; await tween(.35,k=>R.hinge.rotation.y=lerp(a,b,ease(k)),1); };
async function walk(P,to){ const a=P.P.position.clone(), d=a.distanceTo(to), r=Math.atan2(to.x-a.x,to.z-a.z), r0=P.P.rotation.y; let dr=r-r0; dr=Math.atan2(Math.sin(dr),Math.cos(dr)); SHAKE.value=.12;
  await tween(d/2.9,k=>{ P.P.position.lerpVectors(a,to,k); P.P.rotation.y=r0+dr*Math.min(1,k*d*1.6); P.pose(1,0,TIME.value*speed); P.P.position.y=P.P.userData.bob; },1); P.pose(0,0,0); P.P.position.y=0; }
async function sit(P,quick){ const a=P.P.position.clone(), r=P.P.rotation.y, dr=Math.atan2(Math.sin(-r),Math.cos(-r)), f=k=>{ const e=ease(k); P.P.position.set(lerp(a.x,0,e),lerp(a.y,SIT,e)+Math.sin(k*Math.PI)*.5,lerp(a.z,0,e)); P.P.rotation.y=r+dr*e; P.pose(0,e,0); }; if(quick) f(1); else await tween(.7,f,1); R.spin.add(P.P); }
async function cape(P,on){ P.cape.visible=true; await tween(.35,k=>{ const e=on?ease(k):1-ease(k); P.cape.scale.set((P.g.buff?1.22:1)*e+.001,e+.001,1.05*e+.001); P.cape.position.y=(1-e)*3.4; },1); P.cape.visible=on; }
async function hatOff(P){ if(!P.hat) return; await tween(.5,k=>{ P.hat.position.y=HEAD_Y+k*3.5; P.hat.rotation.y=k*7; P.hat.scale.setScalar(1-k*.999); },1); P.hat.visible=false; }
const boot=(g)=>{ const P=makePerson(g); P.F.hair.fill(startHair(g)); scene.add(P.P); return P; };

async function serve(){
  mode="wide"; yaw=yawT=0; pitch=pitchT=.12; R.spin.rotation.y=0; sweep(); show("top"); show("who",false); setPot(null); coinUI();
  job=newJob(); who=boot(job.g); setTarget(); makePhoto(); const P=who;
  P.P.position.copy(DOOR).add(V3(0,0,-.55)); P.P.rotation.y=0; doorSwing(true); await wait(.35); await walk(P,DOOR.clone().add(V3(.5,0,1.2))); doorSwing(false); await walk(P,V3(-1.2,0,2.3)); await walk(P,V3(0,0,2.1)); await sit(P); 
  mode="ask"; P.F.mood="happy"; await hatOff(P);
  $("askN").textContent=job.g.name; $("askT").textContent=`${job.g.hi} ${job.ask} ${pick(TALK.showPic)}`; $("askR").textContent=job.note+"."; $("go").textContent="Start cutting"; show("ask"); P.F.talk=SND.voice(job.g.hi+job.ask,job.g.pitch)+.4;
  await new Promise(r=>$("go").onclick=r); SND.init(); show("ask",false); await cape(P,true);
  // cutting
  $("refN").textContent=job.cut.name[0].toUpperCase()+job.cut.name.slice(1); $("refT").textContent=$("note").textContent=job.note; show("ref"); $("top").classList.add("slim"); show("match",false); show("who"); $("whoN").textContent=job.g.name;
  job.time=job.left=(S.own.coffee?210:140)+(job.beard?20:0)+(job.dye>=0?20:0); hits=0; seeing=false; P.F.mood="ok"; mode="cut"; cutting=true; show("dock"); show("sl"); show("sr"); show("hint",S.served<2); dockUI(); refresh(); size();
  $("go").onclick=()=>setPeek(false); smallTalk();
  await new Promise(r=>$("done").onclick=r); cutting=false; cancel?.(); setPeek(false); ptr.down=0; SND.buzz(false); hand.visible=ring.visible=false; SHAKE.value=0;
  for(const k of ["dock","sl","sr","hint","chat","who"]) show(k,false); mode="final"; seeing=false; if(tall) floats(); P.F.hair.mark(null); show("match",false);
  // reveal: lone hairs the barber missed get tidied
  { const h=P.F.hair, fine=[]; for(let i=0;i<h.n;i++) fine[i]=why(i)[0]===0; for(let i=0;i<h.n;i++){ const nb=ROOTS[i].nb.filter(j=>h.start[j]>0); if(!fine[i]&&h.len[i]>job.T.l[i]&&nb.filter(j=>fine[j]).length>nb.length*.6){ h.len[i]=job.T.l[i]; h.dirty=true; } } }
  const q=quality(), pct=Math.round(q*100), good=q>=.7; S.served++; S.best=Math.max(S.best,pct); P.F.look.set(0,0,0);
  yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw)); const y0=yaw, p0=pitch; await Promise.all([cape(P,false),tween(calm?.4:1.9,k=>{ const e=ease(k); yaw=yawT=lerp(y0,calm?0:Math.PI*2,e); pitch=pitchT=lerp(p0,.12,e); })]); yaw=yawT=0;
  $("pct").textContent=pct+"% match"; $("verdict").textContent=q>=.93?"Masterpiece":q>=.8?"Great cut":good?"Good cut":q>=.4?"Not what they asked for":"Absolute disaster"; show("score"); good?SND.good():SND.bad(); P.F.mood=good?"happy":q>=.4?"sad":"mad"; if(good) confetti(); await wait(1.9); show("score",false);
  // the big question
  $("chat").classList.add("final"); const kind=good?"good":q>=.4?"off":"awful", r=await question(bag(TALK[kind],kind),0); await (async()=>{ P.F.mood=r==="crazy"?"wow":"flat"; const c=r==="crazy"; if(good) job.extra=c?10:-5; chatLook(c?"liked":"bored",c?`${NICK()} ${good?"loved that":"is speechless"}`:`${NICK()} ${good?"is let down":"wants money back"}`); good?burst(c?"+10":"−5",c?"Legendary!":"Too normal",c?10:-5):burst(c?"Ha!":"Uh oh",c?"Smaller refund":"Bigger refund",0);
    if(r==="crazy"){ SND.coin(); say(good?pick([job.g.wow,"I KNEW it. Take my money.","That explains everything."]):pick(["...You know what, fair enough.","I'm too confused to be angry.","Oh. Well. When you put it like that."]),good?"happy":"wow"); }
    else { SND.meh(); say(good?pick(["Oh. That's... a normal answer.","Huh. I thought there'd be more to it."]):pick(["That's it? That's your excuse?","I want some of my money back."]),good?"flat":"mad"); } await wait(3); })();
  show("chat",false); $("chat").classList.remove("final"); show("ref",false); $("top").classList.remove("slim");
  // the bill
  const rows=[], add=(n,v)=>{ v=Math.round(v); if(v) rows.push([n,v]); return v; }; let sum=0;
  if(good) sum+=add(`${pct}% match`,job.pay*lerp(.8,1.6,(q-.7)/.3)); else sum+=add(`Refund, ${pct}% match`,-lerp(22,8,q/.7)*(r==="crazy"?.5:1.5));
  let tips=job.crazy*5+(good&&r==="crazy"?10:0); sum+=add(`Crazy answers, ${job.crazy+(good&&r==="crazy"?1:0)}`,tips); const st=styleBonus(); if(tips&&st) sum+=add(`Shop style, +${st}%`,(tips+Math.max(0,job.pay*.5))*st/100); if(tips&&S.own.jar) sum+=add("Bigger tip jar",tips*.4);
  sum+=add(`Boring answers, ${job.dull+(good&&r==="dull"?1:0)}`,-(job.dull*3+(good&&r==="dull"?5:0))); sum+=add("Awkward silences",-job.quiet*2); if(job.late&&tips) sum+=add("Took too long",-tips/2);
  const before=S.coins; S.coins=Math.max(0,S.coins+sum); save();
  job.billed=1; setPot(null); const head=v=>$("billH").textContent=sum>=0?`You made ${v}`:`You lost ${v}`; head(calm?Math.abs(sum):0); const nS=q>=.93?5:q>=.8?4:good?3:q>=.4?2:1;
  $("stars").innerHTML=[0,1,2,3,4].map(i=>`<svg viewBox="0 0 24 24"><path fill="${i<nS?"#ffc42e":"#dbe3f1"}" d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8z"/></svg>`).join(""); $("stars").setAttribute("aria-label",nS+" out of 5 stars");
  $("billL").replaceChildren(...rows.flatMap(([n,v])=>{ const a=document.createElement("dt"),b=document.createElement("dd"); a.textContent=n; b.textContent=(v>0?"+":"−")+Math.abs(v); if(v<0) b.className="neg"; return [a,b]; }));
  { const a=document.createElement("dt"),b=document.createElement("dd"); a.className=b.className="sum"; a.textContent="Coins now"; b.textContent=S.coins; $("billL").append(a,b); }
  mode="wide"; sum>0&&SND.coin();
  // leave
  scene.add(P.P); P.P.position.set(0,SIT,0); P.P.rotation.y=0; const leave=(async()=>{ await tween(.6,k=>{ const e=ease(k); P.P.position.set(0,lerp(SIT,0,e)+Math.sin(k*Math.PI)*.4,lerp(0,1.9,e)); P.pose(0,1-e,0); },1); await walk(P,V3(-2,0,2.2)); doorSwing(true); await walk(P,DOOR.clone().add(V3(0,0,-.5))); P.F.hair.dispose(); P.dispose(); await doorSwing(false); SHAKE.value=0; })();
  [...$("stars").children].forEach((e,i)=>e.style.setProperty("--i",i)); [...$("billL").children].forEach((e,i)=>e.style.setProperty("--i",4+(i>>1)*2));
  show("bill"); tween(calm?.01:1.1,k=>{ $("cn").textContent=Math.round(lerp(before,S.coins,k)); head(Math.round(Math.abs(sum)*k)); });
  if(!calm&&sum){ const a=$("billH").getBoundingClientRect(), c=$("coins").getBoundingClientRect(), up=[a.left+a.width*.4,a.top+a.height/2], to=[c.left+22*U,c.top+c.height/2]; for(let i=0;i<Math.min(12,Math.abs(sum));i++) sum>0?fly(up,to,i,false,()=>{ SND.ching(i); $("coins").animate([{transform:"scale(1.12)"},{transform:"none"}],140); }):fly(to,null,i%6,true); }
  const shop=await new Promise(r=>{ $("next").onclick=()=>r(0); $("toShop").onclick=()=>r(1); }); show("bill",false); dropPhoto(); speed=4; await leave; speed=1; who=null; if(shop) await shopping();
}
function confetti(){ if(calm) return; for(let i=0;i<70;i++) setTimeout(()=>dropHair(V3((Math.random()-.5)*3.4,4.6+Math.random(),(Math.random()-.2)*1.6),new THREE.Color(pick(["#d7263d","#2467f0","#ffc42e","#ffffff","#ff6fb5"]))),i*12); }

// ---------- Shop ----------
let tab="Decor"; const TABS={Tools:TOOLS,Decor:DECOR,Walls:WALLS,Floors:FLOORS,Chairs:CHAIRS,Sign:[]}, SLOT={Walls:"wall",Floors:"floor",Chairs:"chair"};
function shopUI(){
  coinUI(); $("tabs").replaceChildren(...Object.keys(TABS).map(k=>btn(k,k===tab,()=>{ tab=k; shopUI(); $("list").scrollTop=0; })));
  if(tab==="Sign"){ const l=document.createElement("label"), i=document.createElement("input"); l.textContent="Name on the sign"; i.id="signName"; i.maxLength=26; i.value=S.name; i.oninput=()=>{ S.name=i.value.trim()||"Barber shop"; setSign(S.name); save(); focus={p:V3(0,4.6,-2.5),t:2.5}; }; l.append(i); $("list").replaceChildren(l); return; }
  $("list").replaceChildren(...TABS[tab].map(it=>{
    const d=document.createElement("div"), b=document.createElement("b"), s=document.createElement("span"), u=document.createElement("button"), own=S.own[it.id], slot=SLOT[tab]; d.className="it";
    if(slot){ let c; if(it.draw){ c=document.createElement("canvas"); c.width=c.height=256; it.draw(c.getContext("2d")); } else if(it.tex) c=(SKIN_CACHE[it.id]??=it.tex()).image; const p=document.createElement("div"); p.className="pic"; p.style.background=c?`url(${c.toDataURL()}) center/cover`:`linear-gradient(135deg,${it.seat} 55%,${it.metal} 55%)`; d.append(p); }
    b.textContent=it.name; s.textContent=[it.info,it.style?`+${it.style}% style`:""].filter(Boolean).join(" ")||"Free";
    if(!own){ const c=document.createElement("i"); c.className="coin"; u.append(c,String(it.price)); u.disabled=S.coins<it.price; u.setAttribute("aria-label",`Buy ${it.name} for ${it.price} coins`); u.onclick=()=>{ S.coins-=it.price; S.own[it.id]=1; if(slot) S[slot]=it.id; SND.coin(); toast(it.name+"!"); done(1); }; }
    else { u.className="own"; if(slot){ const on=S[slot]===it.id; u.textContent=on?"In use":"Use"; u.disabled=on; u.onclick=()=>{ S[slot]=it.id; done(1); }; } else if(tab==="Decor"){ u.textContent=S.off[it.id]?"Put out":"Put away"; u.onclick=()=>{ S.off[it.id]?delete S.off[it.id]:S.off[it.id]=1; done(!S.off[it.id]); }; } else { u.textContent="Owned"; u.disabled=true; } }
    const done=look=>{ applyShop(S); save(); shopUI(); if(look&&tab==="Decor"){ const g=R.items[it.id], p=new THREE.Box3().setFromObject(g).getCenter(V3()); focus={p,t:2}; } };
    d.append(b,u,s); return d;
  }));
}
async function shopping(){ mode="shop"; show("shop"); show("top",false); shopUI(); await new Promise(r=>$("open").onclick=r); show("shop",false); focus=null; }

// ---------- Loop ----------
let last=performance.now(), snapT=0;
function loop(now){
  requestAnimationFrame(loop); const dt=Math.min(.05,(now-last)/1000); last=now; step(dt);
}
function step(dt,draw=true){
  TIME.value+=dt; if(mode!=="shop") shopT=0; else if(!focus) shopT+=dt; for(const f of [...ticks]) f(dt);
  if(mode==="cut"&&who) cutTick(dt); if(mode==="title") yaw=yawT=yaw+dt*.5; yaw=lerp(yaw,yawT,1-Math.exp(-dt*12)); pitch=lerp(pitch,pitchT,1-Math.exp(-dt*8)); R.spin.rotation.y=yaw;
  who?.F.update(dt); clipTick(dt); roomTick(TIME.value,dt); camTick(dt); SND.music(R.items.juke.visible&&mode!=="title"&&!S.mute);
  if(!draw) return;
  ren.setViewport(0,0,W,H); ren.clear(); ren.render(scene,cam); drawPhotos();
}
const muteUI=()=>{ $("mw").style.display=S.mute?"none":""; SND.setMute(S.mute); }; $("mute").onclick=()=>{ S.mute=!S.mute; SND.init(); muteUI(); save(); };

async function start(){
  size(); muteUI(); applyShop(S); coinUI();
  who=boot({...pick(GUYS.filter(g=>["merv","harry","zorp","kai","andre"].includes(g.id))),hat:null}); await0(sit(who,1)); who.cape.visible=true; who.F.mood="happy";
  requestAnimationFrame(loop); const b=$("start"); b.disabled=false; b.textContent=S.served?"Open the shop again":"Open the shop"; show("reset",S.served>0);
  $("reset").onclick=e=>{ if(e.target.dataset.sure){ S=structuredClone(FRESH); save(); applyShop(S); setSign(S.name); coinUI(); show("reset",false); b.textContent="Open the shop"; } else { e.target.dataset.sure=1; e.target.textContent="Tap again to erase your coins and upgrades"; } };
  await new Promise(r=>b.onclick=r); SND.init(); show("title",false); who.F.hair.dispose(); who.dispose(); who=null; yaw=yawT=0;
  if(S.served) await shopping(); for(;;) await serve();
}
const await0=p=>p;
window.GAME={get S(){return S},get who(){return who},get job(){return job},get mode(){return mode},quality,work,setTool(t,o,b){tool=t;opt[t]=o;if(b!=null)brush=b;dockUI();},step,refresh,view:(y,p)=>{yawT=y;pitchT=p;},TL,shopUI,applyShop};
const hot=window.claude?.hot; if(hot?.ready) hot.ready(d=>{ load(d); setSign(S.name); start(); }); else { load(hot?.data); start(); }
}
