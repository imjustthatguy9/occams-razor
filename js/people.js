// Heads, hair and bodies. A head has radius about 1; people are scaled by .5 in the room.
const V3 = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
const lerp = (a,b,t) => a+(b-a)*t;
const smooth = (a,b,x) => { const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
const pick = a => a[Math.floor(Math.random()*a.length)];
const hash = i => { const s=Math.sin(i*127.1+11.7)*43758.5453; return s-Math.floor(s); };
const mat = (c,o={}) => new THREE.MeshStandardMaterial({color:c,roughness:.75,...o,metalness:Math.min(o.metalness||0,.22)}); // no reflections in the room, so real metalness would look black
function mesh(geo,m,x=0,y=0,z=0,parent){ const o=new THREE.Mesh(geo,typeof m==="string"?mat(m):m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; if(parent)parent.add(o); return o; }
const ball = (r,m,x,y,z,p) => mesh(new THREE.SphereGeometry(r,24,18),m,x,y,z,p);
const box = (w,h,d,m,x,y,z,p) => mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl = (a,b,h,m,x,y,z,p,n=24) => mesh(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);

// ---------- Head shape: the same formula is repeated in the hair shader ----------
const HS = V3(.82,1.02,.94);
function headP(d,out=V3()){
  const j=1-smooth(-.9,.1,d.y);
  return out.set(d.x*HS.x*(1-.22*j), d.y*HS.y, d.z*HS.z*(d.z>0?1-.06*j:1-.25*j));
}
function headN(d){
  const a=V3(d.y,-d.x,0); if(a.lengthSq()<1e-4)a.set(1,0,0); a.normalize();
  const b=V3().crossVectors(d,a).normalize(), e=.02;
  const p=headP(d), u=headP(d.clone().addScaledVector(a,e).normalize()).sub(p), v=headP(d.clone().addScaledVector(b,e).normalize()).sub(p);
  const n=u.cross(v).normalize(); return n.dot(d)<0?n.negate():n;
}
const HAIRLINE=[[0,.52],[.7,.5],[1.05,.22],[1.25,-.08],[1.42,-.08],[1.5,.2],[1.75,.2],[1.92,-.28],[3.15,-.48]];
function curve(T,x){ for(let i=1;i<T.length;i++) if(x<=T[i][0]) return lerp(T[i-1][1],T[i][1],(x-T[i-1][0])/(T[i][0]-T[i-1][0])); return T[T.length-1][1]; }
const isScalp = d => d.y>curve(HAIRLINE,Math.atan2(Math.abs(d.x),d.z));
const BEARDTOP=[[0,-.3],[.36,-.3],[.6,-.45],[.95,-.4],[1.2,-.1],[1.42,-.09]];
function isBeard(d){
  const a=Math.atan2(Math.abs(d.x),d.z);
  if(a>1.42||d.y<-.9||d.y>curve(BEARDTOP,a)) return false;
  return !(Math.abs(d.x)<.27&&d.y<-.4&&d.y>-.6);
}
// Hair roots, shared by every head
const ROOTS=[];
{ const N=3600;
  for(let i=0;i<N;i++){
    const y=1-2*(i+.5)/N, r=Math.sqrt(1-y*y), a=i*2.399963+hash(i)*.12, d=V3(Math.sin(a)*r,y,Math.cos(a)*r);
    const face=!isScalp(d); if(face&&!isBeard(d)) continue;
    ROOTS.push({d,p:headP(d),n:headN(d),face,r:hash(i+.5)});
  }
  for(const a of ROOTS){ a.nb=[]; ROOTS.forEach((b,j)=>{ if(a!==b&&a.d.distanceToSquared(b.d)<.0144) a.nb.push(j); }); }
}
const headGeo=(()=>{
  const g=new THREE.SphereGeometry(1,72,56), P=g.attributes.position, d=V3(), q=V3(); g.userData.near=[];
  for(let i=0;i<P.count;i++){
    d.fromBufferAttribute(P,i).normalize(); headP(d,q); P.setXYZ(i,q.x,q.y,q.z);
    const c=[]; ROOTS.forEach((r,j)=>{ const s=r.d.distanceTo(d); if(s<.1) c.push([j,1-s/.1]); });
    if(c.length) g.userData.near.push([i,c]);
  }
  g.computeVertexNormals(); return g;
})();

// ---------- Hair ----------
const TIME={value:0}, SHAKE={value:0};
const HAIR_GLSL=`
attribute vec3 aRoot,aNorm,aFlow,aCol; attribute vec4 aData; attribute float aMark;
uniform float uTime,uShake; varying vec3 vHair; varying float vMark;
vec3 headS(vec3 d){ float j=1.-smoothstep(-.9,.1,d.y); return vec3(d.x*.82*(1.-.22*j),d.y*1.02,d.z*.94*(d.z>0.?1.-.06*j:1.-.25*j)); }
vec3 strand(float t){
  float L=aData.x, curl=aData.y, r=aData.z;
  float h=min(L*.55,.2+.12*r);
  vec3 p0=aRoot-aNorm*.03, p1=aRoot+aNorm*h, p2=p1+aFlow*(L-h);
  vec3 q=mix(mix(p0,p1,t),mix(p1,p2,t),t);
  vec3 s=normalize(cross(aNorm,vec3(.31,.2,.93))), b=cross(s,aNorm);
  float w=t*(5.+3.*r)+r*40.;
  q+=(s*sin(w)+b*cos(w))*t*min(L,.8)*(curl*.16+.03);
  q+=(s*sin(uTime*2.+r*9.+t*2.))*t*t*L*(.02+uShake);
  vec3 d=normalize(q/vec3(.82,1.02,.94)), c=headS(d);
  float l=length(c)*(1.+(.03+.13*r)*smoothstep(0.,.35,t)*smoothstep(.1,.5,L));
  if(length(q)<l) q=normalize(c)*l;
  float m=.55+max(0.,-1.15-q.y)*1.5, xz=length(q.xz);
  if(q.y<-.75&&xz<m) q.xz*=m/max(xz,.05);
  return q;
}
void hairV(out vec3 P,out vec3 Nn){
  float t=position.y, L=aData.x;
  vec3 c=strand(t), T=normalize(strand(min(t+.06,1.06))-strand(t-.06)+aNorm*.0001);
  vec3 S=normalize(cross(T,abs(T.y)>.95?vec3(0.,0.,1.):vec3(0.,1.,0.))), B=cross(S,T);
  vec3 o=S*position.x+B*position.z;
  float w=aData.w*smoothstep(0.,.04,L)*(L<.2?.8:1.);
  P=c+o*w; Nn=normalize(o+aNorm*.55);
  vHair=aCol*mix(.55,1.12,smoothstep(0.,.8,t+(L<.2?.5:0.))); vMark=aMark;
}`;
function hairMat(depth){
  const m=depth?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}):new THREE.MeshStandardMaterial({roughness:.62});
  m.onBeforeCompile=s=>{
    s.uniforms.uTime=TIME; s.uniforms.uShake=SHAKE;
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+HAIR_GLSL)
      .replace("#include <beginnormal_vertex>",depth?"":"vec3 hP,objectNormal; hairV(hP,objectNormal);")
      .replace("#include <begin_vertex>",depth?"vec3 hP,hN; hairV(hP,hN); vec3 transformed=hP;":"vec3 transformed=hP;");
    if(!depth) s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vHair; varying float vMark; uniform float uTime;")
      .replace("#include <color_fragment>","diffuseColor.rgb*=vHair;")
      .replace("#include <emissivemap_fragment>",`float pu=.45+.25*sin(uTime*5.);
        if(vMark>.5) totalEmissiveRadiance+=(vMark<1.5?vec3(1.,.08,.04):vMark<2.5?vec3(.05,.25,1.):vec3(1.,.75,0.))*pu;`);
  };
  m.customProgramCacheKey=()=>depth?"hairD":"hair";
  return m;
}
const HMAT=hairMat(false), HDEPTH=hairMat(true);
const tuft=(()=>{ // a tapered strand, y = 0 root to 1 tip
  const g=new THREE.CylinderGeometry(1,1,1,5,6,false), P=g.attributes.position;
  for(let i=0;i<P.count;i++){ const t=P.getY(i)+.5, k=t>.99?.18:Math.pow(1-t,.45)*.85+.15; P.setXYZ(i,P.getX(i)*k,t,P.getZ(i)*k); }
  return g;
})();
const SMOOTH_ATTR={}; for(const k of ["Root","Norm"]) { const a=new Float32Array(ROOTS.length*3); ROOTS.forEach((r,i)=>(k==="Root"?r.p:r.n).toArray(a,i*3)); SMOOTH_ATTR[k]=new THREE.InstancedBufferAttribute(a,3); }

class Hair {
  constructor(headMesh,{color,skin,curly,big}){
    const n=ROOTS.length; this.n=n; this.head=headMesh; this.curly=curly; this.skin=new THREE.Color(skin);
    this.len=new Float32Array(n); this.mode=new Uint8Array(n); this.dye=new Int8Array(n).fill(-1); this.start=new Float32Array(n);
    const g=this.geo=new THREE.InstancedBufferGeometry(); g.index=tuft.index; g.setAttribute("position",tuft.attributes.position); g.setAttribute("normal",tuft.attributes.normal);
    g.instanceCount=n; g.setAttribute("aRoot",SMOOTH_ATTR.Root); g.setAttribute("aNorm",SMOOTH_ATTR.Norm);
    const at=(k,s)=>{ const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k,a); return a; };
    this.aFlow=at("aFlow",3); this.aCol=at("aCol",3); this.aData=at("aData",4); this.aMark=at("aMark",1);
    this.base=new THREE.Color(color); this.dyes=DYES.map(d=>new THREE.Color(d.c));
    this.goal=ROOTS.map((r,i)=>this.flow(i,0)); this.goal.forEach((f,i)=>f.toArray(this.aFlow.array,i*3));
    for(let i=0;i<n;i++){ this.aData.setXYZW(i,0,curly?1:0,ROOTS[i].r,(ROOTS[i].face?.042:.056)*(curly?1.15:1)*(big?1.1:1)); }
    this.mesh=new THREE.Mesh(g,HMAT); this.mesh.customDepthMaterial=HDEPTH; this.mesh.castShadow=this.mesh.receiveShadow=true; this.mesh.frustumCulled=false;
    headMesh.add(this.mesh); this.dirty=this.moving=true;
  }
  flow(i,m){
    const {d,n,face,r}=ROOTS[i], s=Math.sign(d.x)||1, w=(r-.5)*.35;
    if(face) return d.y>-.42&&Math.abs(d.x)<.4 ? V3(s*.9,-.55,.35).normalize() : V3(d.x*.35+w*.5,-1,.22*Math.max(0,d.z)).normalize();
    if(m===1) return V3(n.x*.55+w*.4,n.y*.6+.75,n.z*.55).normalize();
    if(m===2) return V3(d.x*.25+w*.4,.12+d.y*.1,-1).normalize();
    if(this.curly) return n.clone().add(V3(w,.12,w*.6)).normalize();
    const front=smooth(-.1,.6,d.z)*smooth(.2,.6,d.y);
    return V3(d.x*lerp(.35,1.1,front)+s*front*.55+w,-1+.35*front,lerp(d.z*.3-.1,.3,front)).normalize();
  }
  // f(root,i) returns {l,m,dye}
  fill(f){ for(let i=0;i<this.n;i++){ const t=f(ROOTS[i],i); this.len[i]=t.l; this.dye[i]=t.dye??-1; this.setMode(i,t.m||0); this.goal[i].toArray(this.aFlow.array,i*3); } this.dirty=true; }
  setMode(i,m){ if(this.mode[i]!==m){ this.mode[i]=m; this.goal[i]=this.flow(i,m); this.moving=true; } }
  update(dt){
    if(this.moving){
      const A=this.aFlow.array, k=1-Math.exp(-dt*9); let left=0;
      for(let i=0;i<this.n;i++){ const g=this.goal[i], j=i*3, x=g.x-A[j],y=g.y-A[j+1],z=g.z-A[j+2]; if(x*x+y*y+z*z>1e-4){ A[j]+=x*k;A[j+1]+=y*k;A[j+2]+=z*k; left++; } }
      this.aFlow.needsUpdate=true; this.moving=left>0;
    }
    if(!this.dirty) return; this.dirty=false;
    const c=new THREE.Color(), D=this.aData.array, C=this.aCol.array;
    for(let i=0;i<this.n;i++){ D[i*4]=this.len[i]; c.copy(this.dye[i]<0?this.base:this.dyes[this.dye[i]]); const v=.82+ROOTS[i].r*.36; C[i*3]=c.r*v;C[i*3+1]=c.g*v;C[i*3+2]=c.b*v; }
    this.aData.needsUpdate=this.aCol.needsUpdate=true;
    // tint the scalp under the hair
    const vc=this.head.geometry.attributes.color;
    for(const [i,near] of headGeo.userData.near){
      let w=0,a=0,r=0,g=0,b=0;
      for(const [j,k] of near){ w+=k; if(this.len[j]>.01){ const o=k*(this.len[j]<.08?.55:this.len[j]<.2?.75:.92); a+=o; r+=o*C[j*3];g+=o*C[j*3+1];b+=o*C[j*3+2]; } }
      const s=this.skin, m=a/w; if(a>0){r/=a;g/=a;b/=a;}
      vc.setXYZ(i,lerp(s.r,r*.6,m),lerp(s.g,g*.6,m),lerp(s.b,b*.6,m));
    }
    vc.needsUpdate=true;
  }
  mark(f){ for(let i=0;i<this.n;i++) this.aMark.array[i]=f?f(i):0; this.aMark.needsUpdate=true; }
  dispose(){ this.geo.dispose(); this.head.geometry.dispose(); }
}

// Starting mess, per hair root
function startHair(g){
  const s=g.start;
  return (r,i)=>{
    const d=r.d, h=hash(i*3.3);
    if(r.face) return {l:!g.beard?0:g.beard==="long"?.75+h*.35+(d.y<-.5?.25:-.25):.32+h*.12};
    if(s==="long") return {l:1.05+h*.3};
    if(s==="afro") return {l:.98+h*.16};
    if(s==="wild") return {l:.7+h*.65, m:h>.75?1:0};
    if(s==="ring") return {l:d.y>.66?0:.5+h*.2};
    if(s==="neat") return {l:.72+h*.12};
    return {l:.75+h*.3, m:h>.93&&!g.hat?1:0};
  };
}

// ---------- Head with a face ----------
function makeHead(g){
  const G=new THREE.Group(), skinM=mat("#ffffff",{vertexColors:true,roughness:g.metal?.35:.7,metalness:g.metal?.55:0});
  const geo=headGeo.clone(), sc=new THREE.Color(g.skin), col=new Float32Array(geo.attributes.position.count*3);
  for(let i=0;i<col.length;i+=3) sc.toArray(col,i); geo.setAttribute("color",new THREE.BufferAttribute(col,3));
  const H=mesh(geo,skinM,0,0,0,G), S=mat(g.skin,{roughness:.7,metalness:g.metal?.55:0}), dark=mat("#1b1416",{roughness:.4});
  const at=(x,y,z,o=0)=>{ const d=V3(x,y,z).normalize(); return headP(d).addScaledVector(headN(d),o); };
  // ears and nose
  for(const s of [-1,1]){
    if(g.acc.includes("wolfears")){ const e=mesh(new THREE.ConeGeometry(.2,.5,16),g.hair,s*.86,.32,-.05,G); e.rotation.z=-s*.5; e.scale.z=.5; }
    const e=ball(.19,S,s*.83,-.06,-.03,G); e.scale.set(.45,1,.75);
    if(g.id==="vlad"||g.id==="zorp"){ const t=mesh(new THREE.ConeGeometry(.12,.4,12),S,s*.93,.16,-.06,G); t.rotation.z=-s*.4; t.scale.z=.6; }
  }
  const np=at(0,-.16,1,.05), nose=ball(.14,S,np.x,np.y,np.z,G); nose.scale.set(.95,.95,1.15);
  // eyes
  const F={eyes:[],brows:[],G,H}; const er=g.big?.2:.155;
  for(const s of [-1,1]){
    const p=at(s*.34,.1,.94,-.05), e=new THREE.Group(); e.position.copy(p); G.add(e); e.lookAt(p.x*1.6,p.y,p.z*3);
    ball(er,mat(g.metal?"#1a2230":"#ffffff",{roughness:.25}),0,0,0,e).scale.z=.7;
    const pu=ball(er*.52,g.metal?mat("#59f0ff",{emissive:"#22c8e0"}):g.id==="vlad"?mat("#a3121f",{roughness:.2}):dark,0,0,er*.52,e); pu.scale.z=.45;
    if(!g.metal) ball(er*.15,mat("#ffffff",{emissive:"#888888"}),er*.18,er*.2,er*.76,e);
    const lid=mesh(new THREE.SphereGeometry(er*1.08,20,12,0,Math.PI*2,0,Math.PI/2),S,0,0,0,e); lid.scale.z=.78; lid.rotation.x=-.55;
    e.userData={pu,lid}; F.eyes.push(e);
    const bp=at(s*.36,.36,.9,.03), thick=g.acc.includes("brows"), b=mesh(new THREE.CapsuleGeometry(thick?.06:.036,.2,4,10),g.hair,bp.x,bp.y,bp.z,G);
    b.rotation.set(0,s*.35,Math.PI/2+s*-.12); b.userData={y:bp.y,z:b.rotation.z,s}; F.brows.push(b);
  }
  // mouth
  const mp=at(0,-.5,.88,.0), M=new THREE.Group(); M.position.copy(mp); M.rotation.x=.42; G.add(M);
  F.open=ball(.15,mat("#5a1520",{roughness:.5}),0,0,-.005,M); F.open.scale.set(1.1,.1,.3); F.open.castShadow=false;
  F.smile=mesh(new THREE.TorusGeometry(.17,.024,8,20,Math.PI*.8),dark,0,.1,.02,M); F.smile.rotation.z=Math.PI*1.1; F.smile.castShadow=false;
  if(g.acc.includes("fangs")) for(const s of [-1,1]){ const f=mesh(new THREE.ConeGeometry(.03,.11,8),"#ffffff",s*.08,-.03,.06,M); f.rotation.x=Math.PI; }
  // accessories that live on the head
  const has=k=>g.acc.includes(k), ey=F.eyes[1].position;
  if(has("glasses")||has("shades")){
    const f=mat(has("shades")?"#101014":"#2b2f3a",{roughness:.3}), z=ey.z+.17;
    for(const s of [-1,1]){
      mesh(new THREE.TorusGeometry(.2,.022,8,28),f,s*ey.x*1.02,ey.y,z,G);
      if(has("shades")) mesh(new THREE.CircleGeometry(.2,28),mat("#15151c",{roughness:.12,metalness:.4}),s*ey.x*1.02,ey.y,z,G);
      const a=box(.025,.03,.86,f,s*.76,ey.y+.03,z-.45,G); a.rotation.y=-s*.24;
    }
    box(.12,.025,.025,f,0,ey.y+.03,z,G);
  }
  if(has("patch")){ const p=mesh(new THREE.CircleGeometry(.22,24),mat("#15110f",{side:2}),-ey.x,ey.y,ey.z+.15,G); p.rotation.y=-.3; const b=mesh(new THREE.TorusGeometry(.93,.018,6,48),"#15110f",0,.14,0,G); b.rotation.x=Math.PI/2; b.scale.x=.9; }
  if(has("antennae")) for(const s of [-1,1]){ const a=cyl(.03,.04,.9,S,s*.3,1.3,.35,G); a.rotation.z=-s*.25; ball(.11,mat("#ffe14d",{emissive:"#8a6a00"}),s*.42,1.76,.35,G); }
  if(has("bolts")) for(const s of [-1,1]){ const b=cyl(.09,.09,.22,mat("#3f4a5c",{metalness:.7,roughness:.3}),s*.95,-.06,0,G); b.rotation.z=Math.PI/2; ball(.07,mat("#ff4d3d",{emissive:"#a01205"}),s*1.08,-.06,0,G); }
  if(has("bone")){ const b=new THREE.Group(); b.position.set(0,np.y-.05,np.z+.06); G.add(b); const c=cyl(.03,.03,.36,"#f3ead6",0,0,0,b); c.rotation.z=Math.PI/2; for(const s of [-1,1]) ball(.055,"#f3ead6",s*.19,0,0,b); }
  F.hair=new Hair(H,{color:g.hair,skin:g.skin,curly:g.start==="afro",big:g.big});
  // expression
  F.mood="ok"; F.talk=0; F.blink=2; F.look=V3();
  F.update=dt=>{
    F.hair.update(dt);
    F.talk=Math.max(0,F.talk-dt); F.blink-=dt; if(F.blink<-.13) F.blink=1.5+Math.random()*4;
    const m=F.mood, k=1-Math.exp(-dt*14), tk=F.talk>0?.35+.45*Math.abs(Math.sin(TIME.value*13)):0;
    const oy=Math.max(tk,m==="wow"?.95:m==="happy"?.55:.06), ox=m==="wow"?.8:m==="happy"?1.25:1.05;
    F.open.scale.y=lerp(F.open.scale.y,oy,k); F.open.scale.x=lerp(F.open.scale.x,ox,k);
    F.smile.visible=F.open.scale.y<.2; const sad=m==="sad"||m==="mad";
    F.smile.rotation.z=sad?Math.PI*.1:Math.PI*1.1; F.smile.position.y=sad?-.1:.1; F.smile.scale.x=m==="flat"?.7:1; F.smile.scale.y=m==="flat"?.12:1; if(m==="flat")F.smile.position.y=0;
    const open=F.blink<0?0:m==="flat"?.45:m==="wow"?1.25:.9;
    for(const e of F.eyes){ const L=e.userData.lid; L.rotation.x=lerp(L.rotation.x,lerp(1.05,-1.35,open/1.25),k*1.6>1?1:k*1.6); e.userData.pu.position.x=lerp(e.userData.pu.position.x,F.look.x*er*.38,k*.6); e.userData.pu.position.y=lerp(e.userData.pu.position.y,F.look.y*er*.3,k*.6); }
    for(const b of F.brows){ const u=b.userData, up=m==="wow"?.13:m==="happy"?.06:m==="mad"?-.05:0, tilt=m==="mad"?.45:m==="sad"?-.4:0; b.position.y=lerp(b.position.y,u.y+up,k); b.rotation.z=lerp(b.rotation.z,u.z-u.s*-tilt,k); }
  };
  return F;
}

// ---------- Whole person, feet at y 0, head centre at y 4.75 ----------
const HEAD_Y=4.75;
function capeTex(){ const c=document.createElement("canvas"); c.width=256;c.height=8; const x=c.getContext("2d"); x.fillStyle="#fdfdfb";x.fillRect(0,0,256,8); x.fillStyle="#c9d6ee"; for(let i=0;i<256;i+=16)x.fillRect(i,0,4,8); const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping;t.repeat.x=3;t.colorSpace=THREE.SRGBColorSpace; return t; }
const CAPE_TEX=capeTex();
function makePerson(g){
  const P=new THREE.Group(), w=g.buff?1.22:1, S=mat(g.skin,{metalness:g.metal?.55:0,roughness:g.metal?.35:.7}), shirt=mat(g.coat||g.shirt), pants=mat(g.pants);
  const F=makeHead(g); F.G.position.y=HEAD_Y; P.add(F.G);
  cyl(.36,.42,.7,S,0,3.7,-.05,P);
  const body=mesh(new THREE.CapsuleGeometry(.72,.75,8,24),shirt,0,2.6,0,P); body.scale.set(w*1.05,1.05,.78);
  const has=k=>g.acc.includes(k), fz=.59;
  if(g.coat){ const v=mesh(new THREE.CapsuleGeometry(.4,.95,6,16),g.shirt,0,2.6,.3,P); v.scale.z=.8; }
  if(g.tie){ box(.16,.16,.08,g.tie,0,3.18,fz,P); const t=box(.2,.85,.05,g.tie,0,2.7,fz+.05,P); }
  if(has("chain")||has("shell")){ const c=mesh(new THREE.TorusGeometry(.42,has("chain")?.06:.04,8,30),mat(has("chain")?"#ffc42e":"#f3ead6",{metalness:has("chain")?.7:0,roughness:.3}),0,3.12,.42,P); c.rotation.x=.62; }
  if(has("collar")){ const c=mesh(new THREE.CylinderGeometry(.95,.5,.9,28,1,true,Math.PI*.35,Math.PI*1.3),mat("#1a0a10",{side:2}),0,3.75,-.1,P); c.rotation.x=-.12; }
  if(has("scarf")){ const c=mesh(new THREE.TorusGeometry(.45,.12,8,24),"#d7263d",0,3.42,0,P); c.rotation.x=Math.PI/2; }
  if(has("spikecollar")){ const c=mesh(new THREE.TorusGeometry(.43,.07,8,24),"#111115",0,3.55,0,P); c.rotation.x=Math.PI/2; for(let i=0;i<10;i++){ const a=i/10*Math.PI*2,s=mesh(new THREE.ConeGeometry(.05,.16,8),mat("#d6dbe4",{metalness:.8,roughness:.25}),Math.sin(a)*.55,3.55,Math.cos(a)*.55,P); s.rotation.set(Math.PI/2,0,-a,"YXZ"); s.rotation.y=a; s.rotation.z=0; } }
  if(has("headset")){ const c=mesh(new THREE.TorusGeometry(.5,.07,8,24),"#ff3e6c",0,3.5,.05,P); c.rotation.x=1.3; }
  if(has("star")){ const s=mesh(new THREE.CylinderGeometry(.16,.16,.05,5),mat("#ffc42e",{metalness:.7,roughness:.3}),.35,2.95,fz-.02,P); s.rotation.x=Math.PI/2; }
  const limb=(x,y,r,len,m,end)=>{ const a=new THREE.Group(); a.position.set(x,y,0); P.add(a); mesh(new THREE.CapsuleGeometry(r,len,6,14),m,0,-len/2-r*.4,0,a); if(end) ball(r*1.12,S,0,-len-r*1.3,0,a); return a; };
  const arms=[-1,1].map(s=>{ const a=limb(s*.86*w,3.15,.21*w,1.05,shirt,1); a.rotation.z=s*.16; if(has("band")) cyl(.26,.26,.2,"#d7263d",0,-1.05,0,a); return a; });
  const legs=[-1,1].map(s=>{ const t=new THREE.Group(); t.position.set(s*.36,1.62,0); P.add(t); mesh(new THREE.CapsuleGeometry(.29,.5,6,14),pants,0,-.35,0,t);
    const k=new THREE.Group(); k.position.y=-.75; t.add(k); mesh(new THREE.CapsuleGeometry(.25,.42,6,14),pants,0,-.3,0,k); const sh=box(.4,.24,.72,"#1d1a1c",0,-.75,.13,k); return {t,k}; });
  // cape for the chair
  const pts=[[.46,3.62],[.62,3.5],[1.0,3.3],[1.28,2.95],[1.4,2.4],[1.52,1.7],[1.66,1.05]].map(p=>new THREE.Vector2(...p));
  const cape=mesh(new THREE.LatheGeometry(pts,48),new THREE.MeshStandardMaterial({map:CAPE_TEX,roughness:.8,side:2}),0,0,.1,P); cape.scale.set(w,1,1.05); cape.visible=false;
  const collar=mesh(new THREE.TorusGeometry(.47,.08,10,30),"#d7263d",0,3.6,0,cape); collar.rotation.x=Math.PI/2;
  const hat=g.hat?makeHat(g.hat):null; if(hat){ hat.position.y=HEAD_Y; P.add(hat); }
  P.scale.setScalar(.5);
  const O={P,F,arms,legs,cape,hat,body,g};
  O.pose=(walk,sit,t)=>{
    legs.forEach((L,i)=>{ const s=Math.sin(t*9+i*Math.PI); L.t.rotation.x=lerp(s*.6*walk,-1.45,sit); L.k.rotation.x=lerp(Math.max(0,-s)*.7*walk,1.45,sit); });
    arms.forEach((a,i)=>{ a.rotation.x=lerp(Math.sin(t*9+(1-i)*Math.PI)*.55*walk,-.55,sit); });
    F.G.rotation.z=Math.sin(t*4.5)*.05*walk; P.userData.bob=Math.abs(Math.sin(t*9))*.05*walk;
  };
  O.dispose=()=>{ P.removeFromParent(); P.traverse(o=>{ if(o.geometry&&o.geometry!==tuft) o.geometry.dispose(); }); };
  return O;
}
function makeHat(k){
  const G=new THREE.Group();
  if(k==="wizard"){ mesh(new THREE.CylinderGeometry(1.5,1.55,.08,36),"#3340a8",0,.55,0,G); const c=mesh(new THREE.ConeGeometry(.95,2.1,30),"#3340a8",0,1.6,0,G); for(let i=0;i<7;i++){ const a=i*2.4,h=.2+i*.2,r=.92*(1-h/2.1)+.02; ball(.07,mat("#ffd23e",{emissive:"#6a4a00"}),Math.sin(a)*r,.6+h,Math.cos(a)*r,G); } }
  if(k==="crown"){ const m=mat("#ffc42e",{metalness:.75,roughness:.25}); mesh(new THREE.CylinderGeometry(.86,.8,.4,30,1,true),mat("#ffc42e",{metalness:.75,roughness:.25,side:2}),0,.8,0,G); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; mesh(new THREE.ConeGeometry(.17,.42,4),m,Math.sin(a)*.84,1.15,Math.cos(a)*.84,G); ball(.08,i%2?"#d7263d":"#2467f0",Math.sin(a)*.85,.82,Math.cos(a)*.85,G); } }
  if(k==="cowboy"){ const b=mesh(new THREE.CylinderGeometry(1.6,1.6,.08,40),"#8a5a2b",0,.62,0,G); b.scale.z=.8; const c=mesh(new THREE.CylinderGeometry(.7,.9,.95,30),"#8a5a2b",0,1.1,0,G); mesh(new THREE.CylinderGeometry(.9,.92,.16,30),"#3a2412",0,.74,0,G); }
  if(k==="chef"){ mesh(new THREE.CylinderGeometry(.86,.84,.7,30),"#ffffff",0,.9,0,G); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; ball(.5,"#ffffff",Math.sin(a)*.5,1.55,Math.cos(a)*.5,G); } ball(.6,"#ffffff",0,1.7,0,G); }
  if(k==="tricorn"){ const b=mesh(new THREE.CylinderGeometry(1.5,1.1,.5,3),"#1c1a20",0,.85,0,G); b.rotation.y=Math.PI; const c=ball(.88,"#1c1a20",0,.72,0,G); c.scale.y=.75; const s=mesh(new THREE.CircleGeometry(.2,20),"#f5f0e2",0,.85,1.0,G); }
  if(k==="bandana"){ const s=mesh(new THREE.SphereGeometry(1.12,30,16,0,Math.PI*2,0,Math.PI*.42),mat("#d7263d",{side:2}),0,.06,-.06,G); s.scale.set(.92,1.05,1.02); ball(.16,"#d7263d",0,.25,-1.15,G); }
  return G;
}
