// The barber shop: room shell, chair, and everything you can buy for it.
function canvasTex(w,h,draw,rx=1,ry=1){ const c=document.createElement("canvas"); c.width=w;c.height=h; draw(c.getContext("2d"),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.anisotropy=8; return t; }
const checks=(a,b)=>canvasTex(128,128,(x)=>{ x.fillStyle=a;x.fillRect(0,0,128,128);x.fillStyle=b;x.fillRect(0,0,64,64);x.fillRect(64,64,64,64); },8,6);

const WALLS=[
  {id:"w0",name:"Barbershop blue",price:0,draw:x=>{x.fillStyle="#3b7dd8";x.fillRect(0,0,256,256);}},
  {id:"w1",name:"Barber stripes",price:60,style:3,draw:x=>{["#fff6f2","#d7263d","#fff6f2","#2450b8"].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*64,0,64,256);});}},
  {id:"w2",name:"Banana print",price:90,style:4,draw:x=>{x.fillStyle="#ff9ec4";x.fillRect(0,0,256,256);x.lineCap="round";for(const [a,b,r] of [[64,64,.3],[192,64,2.2],[128,190,4],[0,190,1.2],[256,190,1.2]]){x.save();x.translate(a,b);x.rotate(r);x.strokeStyle="#ffd52e";x.lineWidth=20;x.beginPath();x.arc(0,-22,34,.5,2.6);x.stroke();x.restore();}}},
  {id:"w3",name:"Leopard",price:140,style:6,draw:x=>{x.fillStyle="#e8a94c";x.fillRect(0,0,256,256);for(let i=0;i<46;i++){const a=hash(i)*256,b=hash(i+99)*256,r=9+hash(i+7)*8;for(const ox of [0,-256,256]){x.strokeStyle="#3a2110";x.lineWidth=6;x.beginPath();x.arc(a+ox,b,r,i,i+4.4);x.stroke();}}}},
  {id:"w4",name:"Outer space",price:220,style:9,draw:x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,"#3a1d78");g.addColorStop(.5,"#6a2f9e");g.addColorStop(1,"#3a1d78");x.fillStyle=g;x.fillRect(0,0,256,256);for(let i=0;i<70;i++){x.fillStyle=i%6?"#ffffff":"#ffd86b";const r=.6+hash(i+5)*2.2;x.beginPath();x.arc(hash(i)*256,hash(i+50)*256,r,0,7);x.fill();}x.fillStyle="#ff9a62";x.beginPath();x.arc(180,90,24,0,7);x.fill();x.strokeStyle="#ffe0b0";x.lineWidth=5;x.beginPath();x.ellipse(180,90,42,10,-.35,0,7);x.stroke();}}
];
const FLOORS=[
  {id:"f0",name:"Classic checks",price:0,tex:()=>checks("#f4f4f2","#23262f")},
  {id:"f1",name:"Red checks",price:50,style:3,tex:()=>checks("#fff4ee","#d7263d")},
  {id:"f2",name:"Wood planks",price:80,style:4,tex:()=>canvasTex(256,256,x=>{for(let i=0;i<4;i++){x.fillStyle=["#b9783f","#a96a34","#c4854a","#b07039"][i];x.fillRect(0,i*64,256,64);x.fillStyle="#6f421d";x.fillRect(0,i*64,256,3);x.fillRect((i*97)%256,i*64,3,64);}},5,4)},
  {id:"f3",name:"Lava (safe)",price:180,style:8,tex:()=>canvasTex(256,256,x=>{x.fillStyle="#ff6a1f";x.fillRect(0,0,256,256);x.fillStyle="#ffc42e";for(let i=0;i<14;i++){x.beginPath();x.arc(hash(i)*256,hash(i+9)*256,6+hash(i+3)*12,0,7);x.fill();}x.fillStyle="#3a1712";for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.ellipse(32+i*64,32+j*64,25+hash(i*4+j)*5,22+hash(i+j*7)*6,hash(i+j),0,7);x.fill();}},4,3)}
];
const CHAIRS=[
  {id:"c0",name:"Red classic",price:0,seat:"#c81f33",metal:"#cfd6e0"},
  {id:"c1",name:"Midnight leather",price:70,style:3,seat:"#22242c",metal:"#d9b45a"},
  {id:"c2",name:"Bubblegum",price:90,style:4,seat:"#ff6fae",metal:"#ffffff"},
  {id:"c3",name:"Solid gold throne",price:350,style:14,seat:"#6a1f8f",metal:"#ffc42e",throne:1}
];
// Decor. style = percent added to tips.
const DECOR=[
  {id:"plant",name:"Big plant",price:35,style:2,info:"His name is Kevin."},
  {id:"rug",name:"Round rug",price:45,style:3,info:"Ties the chair together."},
  {id:"posters",name:"Style posters",price:50,style:3,info:"Haircuts you can't do."},
  {id:"bulbs",name:"Movie star mirror",price:85,style:5,info:"Bulbs all the way round."},
  {id:"gum",name:"Gumball machine",price:75,style:4,info:"Nobody knows the flavour."},
  {id:"cat",name:"Shop cat",price:110,style:6,info:"Technically your manager."},
  {id:"tank",name:"Fish tank",price:130,style:7,info:"They watch every haircut."},
  {id:"juke",name:"Jukebox",price:150,style:7,info:"Plays music while you work."},
  {id:"skel",name:"Waiting skeleton",price:120,style:6,info:"He had a 9:30."},
  {id:"arcade",name:"Arcade cabinet",price:190,style:9,info:"Only game is Tax Simulator."},
  {id:"disco",name:"Disco ball",price:240,style:11,info:"Haircuts, but it's a party."},
  {id:"dino",name:"Dinosaur head",price:400,style:18,info:"Don't ask who shaved it."}
];
const TOOLS=[
  {id:"wide",name:"Lawnmower heads",price:40,info:"Unlocks the large brush size."},
  {id:"pencil",name:"Laser liner",price:45,info:"Unlocks a tiny brush for sharp edges."},
  {id:"tonic",name:"Miracle hair tonic",price:80,info:"Regrows hair you cut by mistake."},
  {id:"mirror",name:"Honest mirror",price:90,info:"Shows how close you are to the photo."},
  {id:"dye",name:"Dye station",price:110,info:"Customers can ask for colour. Pays more."},
  {id:"specs",name:"Barber vision",price:130,info:"Highlights hair that's still wrong."},
  {id:"coffee",name:"Espresso machine",price:100,info:"Customers wait longer and give you more time to answer."},
  {id:"book",name:"Book of Nonsense",price:140,info:"Crosses out one boring answer for you."},
  {id:"jar",name:"Bigger tip jar",price:160,info:"All tips are 40% larger."}
];

const R={W:15,D:9,H:6.6,items:{}};
function buildRoom(scene){
  const G=R.G=new THREE.Group(); scene.add(G); const {W,D,H}=R, bz=-3.6;
  R.floorM=mat("#ffffff",{roughness:.45}); const fl=mesh(new THREE.PlaneGeometry(W,D+4),R.floorM,0,0,bz+(D+4)/2,G); fl.rotation.x=-Math.PI/2; fl.castShadow=false;
  R.wallM=mat("#ffffff",{roughness:.95}); R.wallS=mat("#ffffff",{roughness:.95});
  const wb=mesh(new THREE.PlaneGeometry(W,H),R.wallM,0,H/2,bz,G); wb.castShadow=false;
  for(const s of [-1,1]){ const w=mesh(new THREE.PlaneGeometry(D+4,H),R.wallS,s*W/2,H/2,bz+(D+4)/2,G); w.rotation.y=-s*Math.PI/2; w.castShadow=false; }
  // white tile wainscot
  const tile=(rx)=>mat("#ffffff",{roughness:.25,map:canvasTex(128,128,x=>{x.fillStyle="#c3cedd";x.fillRect(0,0,128,128);x.fillStyle="#fbfcfe";x.fillRect(2,2,124,60);x.fillRect(-64,66,126,60);x.fillRect(66,66,124,60);},rx,2.2)});
  box(W,1.9,.08,tile(15),0,.95,bz+.04,G); box(W,.14,.16,"#d7263d",0,1.96,bz+.08,G); box(W,.22,.14,"#1b2a52",0,.11,bz+.1,G);
  for(const s of [-1,1]){ box(.08,1.9,D+4,tile(13),s*(W/2-.04),.95,bz+(D+4)/2,G); box(.16,.14,D+4,"#d7263d",s*(W/2-.08),1.96,bz+(D+4)/2,G); }
  // mirror, counter, bottles
  R.mirror=new THREE.Group(); R.mirror.position.set(0,3.55,bz+.1); G.add(R.mirror);
  box(3.9,2.7,.12,"#1b2a52",0,0,0,R.mirror);
  const mt=canvasTex(256,180,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,"#d8ecff");g.addColorStop(.5,"#a9cdf0");g.addColorStop(1,"#cfe6fb");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="rgba(255,255,255,.5)";x.beginPath();x.moveTo(40,h);x.lineTo(120,0);x.lineTo(165,0);x.lineTo(85,h);x.fill();x.beginPath();x.moveTo(105,h);x.lineTo(185,0);x.lineTo(198,0);x.lineTo(118,h);x.fill();});
  mesh(new THREE.PlaneGeometry(3.6,2.4),mat("#ffffff",{map:mt,roughness:.1}),0,0,.07,R.mirror).castShadow=false;
  box(5.2,.16,.95,"#f7f9fc",0,1.62,bz+.5,G); box(4.9,1.5,.75,"#1f4fb0",0,.8,bz+.45,G);
  for(let i=-1;i<2;i++){ box(1.45,.6,.04,"#2f68d6",i*1.6,1.12,bz+.84,G); ball(.05,mat("#ffc42e",{metalness:.7,roughness:.3}),i*1.6,1.12,bz+.89,G); }
  ["#d7263d","#2fb7c9","#ffc42e","#f7f9fc","#8a3fd1","#ff8a3d"].forEach((c,i)=>{ const x=-2.2+i*.3+(i>2?2.6:0), h=.32+hash(i)*.3; cyl(.09,.1,h,mat(c,{roughness:.2}),x,1.7+h/2,bz+.45,G); cyl(.035,.05,.14,"#ffffff",x,1.76+h,bz+.45,G); });
  const jar=cyl(.16,.16,.5,mat("#5fd0f5",{transparent:true,opacity:.7,roughness:.05}),.0,1.95,bz+.45,G); for(let i=0;i<3;i++) box(.03,.6,.05,"#1b2a52",-.06+i*.06,2.1,bz+.45,G);
  // sign
  R.signM=mat("#ffffff",{roughness:.6}); mesh(new THREE.BoxGeometry(5.4,1.05,.14),[mat("#a81529"),mat("#a81529"),mat("#a81529"),mat("#a81529"),R.signM,mat("#a81529")],0,5.65,bz+.12,G);
  // door with daylight
  const dx=-5.1; R.door={x:dx,z:bz}; box(2.3,4.5,.14,"#f7f9fc",dx,2.2,bz+.05,G);
  mesh(new THREE.PlaneGeometry(1.95,4.15),new THREE.MeshBasicMaterial({map:canvasTex(128,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#7cc4ff");g.addColorStop(.7,"#dff2ff");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="#e8866a";x.fillRect(0,90,46,130);x.fillStyle="#f2c35b";x.fillRect(46,120,50,100);x.fillStyle="#9a6bc4";x.fillRect(96,70,40,150);x.fillStyle="#fff7d6";for(let i=0;i<12;i++)x.fillRect(8+(i%6)*20,130+Math.floor(i/6)*30,9,14);x.fillStyle="#8d97a8";x.fillRect(0,218,w,40);})}),dx,2.2,bz+.125,G);
  const hinge=R.hinge=new THREE.Group(); hinge.position.set(dx-.98,0,bz+.17); G.add(hinge);
  const fr=mat("#c81f33"); box(.2,4.2,.1,fr,.1,2.15,0,hinge); box(.2,4.2,.1,fr,1.86,2.15,0,hinge); box(1.6,.2,.1,fr,.98,4.15,0,hinge); box(1.6,.9,.1,fr,.98,.5,0,hinge);
  mesh(new THREE.PlaneGeometry(1.6,3.1),mat("#cfeaff",{transparent:true,opacity:.22,roughness:.05}),.98,2.5,0,hinge).castShadow=false; ball(.09,mat("#ffc42e",{metalness:.7,roughness:.3}),1.8,2,.1,hinge);
  // barber pole
  const pt=R.poleT=canvasTex(64,128,(x)=>{x.fillStyle="#fff";x.fillRect(0,0,64,128);[["#d7263d",0],["#2450b8",64]].forEach(([c,o])=>{x.fillStyle=c;for(const k of [-128,0,128]){x.beginPath();x.moveTo(0,o+k);x.lineTo(64,o+k+64);x.lineTo(64,o+k+92);x.lineTo(0,o+k+28);x.fill();}});},2,2);
  const px=-3.2; cyl(.2,.2,1.5,mat("#ffffff",{map:pt,roughness:.2}),px,3.5,bz+.4,G); for(const s of [-1,1]){ cyl(.27,.27,.16,mat("#dfe5ee",{metalness:.7,roughness:.25}),px,3.5+s*.82,bz+.4,G); ball(.2,mat("#dfe5ee",{metalness:.7,roughness:.25}),px,3.5+s*.95,bz+.4,G); }
  // waiting bench on the right
  box(2.6,.2,.9,"#c81f33",5,1.05,bz+.65,G); for(const s of [-1,1]) box(.12,.95,.7,mat("#cfd6e0",{metalness:.7,roughness:.3}),5+s*1.05,.48,bz+.65,G);
  // chair
  R.chair=new THREE.Group(); G.add(R.chair); R.spin=new THREE.Group(); R.chair.add(R.spin);
  R.seatM=mat("#c81f33",{roughness:.35}); R.metM=mat("#cfd6e0",{metalness:.75,roughness:.25});
  cyl(.85,.95,.14,R.metM,0,.07,0,R.chair,40); cyl(.17,.2,.9,R.metM,0,.55,0,R.chair);
  const C=R.spin; const seat=mesh(new THREE.CapsuleGeometry(.24,1.0,8,20),R.seatM,0,1.18,.12,C); seat.rotation.z=Math.PI/2; seat.scale.set(1,1,2.6); box(1.5,.12,1.2,R.metM,0,.98,.08,C);
  const back=mesh(new THREE.CapsuleGeometry(.5,.5,8,20),R.seatM,0,1.75,-.6,C); back.scale.set(1.15,.85,.32); R.back=back;
  for(const s of [-1,1]){ const a=mesh(new THREE.CapsuleGeometry(.1,.75,6,14),R.seatM,s*.86,1.65,.1,C); a.rotation.x=Math.PI/2; box(.08,.5,.1,R.metM,s*.86,1.4,.1,C); box(.07,.9,.07,R.metM,s*.3,.6,.85,C).rotation.x=-.25; }
  box(.9,.08,.42,R.metM,0,.3,1.05,C);
  R.throne=new THREE.Group(); C.add(R.throne); { const g=R.metM; box(1.7,1.45,.14,g,0,1.62,-.7,R.throne); for(let i=-2;i<3;i++) mesh(new THREE.ConeGeometry(.15,.32,10),g,i*.36,2.5-Math.abs(i)*.03,-.7,R.throne); for(const s of [-1,1]) ball(.16,"#d7263d",s*.86,1.7,.65,R.throne); }
  buildDecor(G,bz);
}

function buildDecor(G,bz){
  const add=(id,f)=>{ const g=new THREE.Group(); G.add(g); f(g); g.visible=false; R.items[id]=g; };
  const gold=mat("#ffc42e",{metalness:.7,roughness:.3});
  add("plant",g=>{ g.position.set(3.15,0,bz+.75); cyl(.36,.26,.6,"#d7263d",0,.3,0,g); for(let i=0;i<11;i++){ const l=mesh(new THREE.SphereGeometry(.5,14,8),i%2?"#2f9e4f":"#3fb863",0,0,0,g); l.scale.set(.28,1.5,.08); const a=i*2.4,t=.25+.5*hash(i); l.position.set(Math.sin(a)*t*.9,1.15+.35*(1-t),Math.cos(a)*t*.5); l.rotation.set(Math.cos(a)*t,a,-Math.sin(a)*t); } });
  add("rug",g=>{ const t=canvasTex(256,256,x=>{["#d7263d","#fff6ee","#2450b8","#fff6ee","#d7263d"].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(128,128,126-i*24,0,7);x.fill();});}); const r=mesh(new THREE.CircleGeometry(2.5,56),mat("#ffffff",{map:t,roughness:1}),0,.015,.2,g); r.rotation.x=-Math.PI/2; r.castShadow=false; });
  add("posters",g=>{ const P=(i,x,bg)=>{ const t=canvasTex(180,250,c=>{ c.fillStyle="#fffdf6";c.fillRect(0,0,180,250);c.fillStyle=bg;c.fillRect(10,10,160,190);c.fillStyle=SKINS[i];c.beginPath();c.ellipse(90,125,38,48,0,0,7);c.fill();c.fillStyle=["#2a1c14","#d9b061","#e02a2a"][i];c.beginPath();
      if(i===0){c.ellipse(90,75,72,46,0,0,7);} if(i===1){c.moveTo(48,105);for(let k=0;k<7;k++){c.lineTo(46+k*14,30+(k%2)*8);c.lineTo(56+k*13,85);}c.lineTo(132,105);} if(i===2){c.rect(78,20,24,75);} c.fill();
      c.fillStyle="#1b2a52";c.beginPath();c.arc(75,122,5,0,7);c.arc(105,122,5,0,7);c.fill();c.lineWidth=5;c.strokeStyle="#1b2a52";c.beginPath();c.arc(90,138,14,.3,2.8);c.stroke();c.font="28px 'Lilita One',sans-serif";c.textAlign="center";c.fillText(["The Cloud","The Fire","The Antenna"][i],90,234);}); box(1.12,1.55,.06,mat("#fff",{map:t}),x,3.5+(i%2)*.12,bz+.06,g); }; P(0,3.1,"#ffc42e");P(1,4.45,"#7cc4ff");P(2,5.8,"#ffb0cf"); });
  add("bulbs",g=>{ g.position.set(0,3.55,bz+.2); const m=R.bulbM=mat("#fff3c4",{emissive:"#ffcf5a",emissiveIntensity:1}); const p=(x,y)=>ball(.115,m,x,y,0,g).castShadow=false; box(4.1,.22,.1,gold,0,1.36,0,g);box(4.1,.22,.1,gold,0,-1.36,0,g);box(.22,2.9,.1,gold,-1.96,0,0,g);box(.22,2.9,.1,gold,1.96,0,0,g); for(let i=0;i<9;i++){p(-1.9+i*.475,1.36);p(-1.9+i*.475,-1.36);} for(let i=1;i<6;i++){p(-1.96,-1.36+i*.453);p(1.96,-1.36+i*.453);} });
  add("gum",g=>{ g.position.set(-6.6,0,bz+.9); cyl(.32,.4,.9,"#d7263d",0,.45,0,g); cyl(.1,.1,.4,gold,0,1,0,g); cyl(.36,.32,.45,"#d7263d",0,1.35,0,g); ball(.5,mat("#e8f6ff",{transparent:true,opacity:.28,roughness:.02}),0,1.98,0,g); for(let i=0;i<34;i++){ const a=i*2.4,r=.36*Math.sqrt(hash(i)); ball(.085,["#d7263d","#2467f0","#ffc42e","#ff6fb5","#35b24a"][i%5],Math.sin(a)*r,1.68+hash(i+4)*.34,Math.cos(a)*r,g); } cyl(.2,.3,.14,"#d7263d",0,2.48,0,g); });
  add("cat",g=>{ g.position.set(2.05,1.7,bz+.5); g.rotation.y=-.5; const o="#f09a3e"; const b=ball(.34,o,0,.26,0,g); b.scale.set(1.35,.85,.9); const h=R.catH=new THREE.Group(); h.position.set(.42,.52,.08); g.add(h); ball(.23,o,0,0,0,h); for(const s of [-1,1]){ mesh(new THREE.ConeGeometry(.09,.18,8),o,s*.12,.23,0,h); ball(.035,"#1b1416",s*.09,.04,.2,h); } ball(.03,"#ff8fa3",0,-.03,.23,h); const t=mesh(new THREE.TorusGeometry(.3,.06,8,18,2.6),o,-.42,.16,.12,g); t.rotation.x=1.4; });
  add("tank",g=>{ g.position.set(6.55,0,-.7); g.rotation.y=-Math.PI/2; box(2.3,1.1,.85,"#1b2a52",0,.55,0,g); box(2.2,1.2,.75,mat("#4fc3f7",{transparent:true,opacity:.38,roughness:.05}),0,1.72,0,g); box(2.26,.08,.8,"#1b2a52",0,2.35,0,g); box(2.1,.1,.66,"#f1d9a0",0,1.18,0,g); R.fish=[]; ["#ff8a3d","#ffd52e","#ff5fa2","#d7263d"].forEach((c,i)=>{ const f=new THREE.Group(); const b=ball(.13,c,0,0,0,f); b.scale.set(1.4,1,.5); const t=mesh(new THREE.ConeGeometry(.11,.2,4),c,-.22,0,0,f); t.rotation.z=-Math.PI/2; ball(.025,"#111",.1,.04,.06,f); f.position.y=1.42+i*.2; g.add(f); R.fish.push(f); }); });
  add("juke",g=>{ g.position.set(-6.7,0,-.8); g.rotation.y=Math.PI/2-.15; box(1.5,1.7,.8,"#7a2a14",0,.85,0,g); const a=cyl(.75,.75,.8,"#7a2a14",0,1.7,0,g,36); a.rotation.x=Math.PI/2; const m=R.jukeM=mat("#ff5a4d",{emissive:"#ff3d2e",emissiveIntensity:.9}); mesh(new THREE.TorusGeometry(.62,.07,10,36,Math.PI),m,0,1.7,.42,g); for(const s of [-1,1]) cyl(.07,.07,1.3,mat("#ffd23e",{emissive:"#ff9d00",emissiveIntensity:.8}),s*.62,1.05,.42,g); box(.95,.5,.04,mat("#fff1c9",{emissive:"#6a4a10"}),0,1.7,.41,g); for(let i=0;i<5;i++) box(.07,.75,.05,gold,-.36+i*.18,.7,.42,g); });
  add("skel",g=>{ g.position.set(5.45,1.15,bz+.7); const w="#f3ead6"; cyl(.06,.06,.95,w,0,.55,0,g); for(let i=0;i<4;i++){ const r=mesh(new THREE.TorusGeometry(.27-i*.02,.035,6,20),w,0,.95-i*.15,.04,g); r.rotation.x=Math.PI/2; r.scale.y=.7; } ball(.18,w,0,.08,0,g).scale.y=.6; const h=R.skelH=new THREE.Group(); h.position.set(0,1.4,0); g.add(h); ball(.33,w,0,.06,0,h); box(.34,.18,.3,w,0,-.22,.08,h); for(const s of [-1,1]){ ball(.09,"#1b1416",s*.13,.04,.26,h); const t=cyl(.05,.05,.6,w,s*.17,.05,.32,g); t.rotation.x=Math.PI/2; cyl(.05,.05,.85,w,s*.17,-.4,.62,g); const a=cyl(.045,.045,.8,w,s*.34,.68,.14,g); a.rotation.set(-.4,0,s*.2); box(.14,.08,.3,w,s*.17,-.86,.72,g); } const n=box(.75,.5,.03,mat("#fff",{map:canvasTex(150,100,x=>{x.fillStyle="#fffdf6";x.fillRect(0,0,150,100);x.fillStyle="#1b2a52";x.fillRect(10,12,130,14);for(let i=0;i<4;i++)x.fillRect(10,38+i*14,130-i*16,5);})}),0,.45,.5,g); n.rotation.x=-.5; });
  add("arcade",g=>{ g.position.set(6.5,0,1.8); g.rotation.y=-Math.PI/2+.1; box(1.25,1.2,1.0,"#2450b8",0,.6,0,g); box(1.25,1.7,.7,"#2450b8",0,2.0,-.15,g); const s=box(1.0,.85,.05,new THREE.MeshBasicMaterial({map:canvasTex(160,136,x=>{x.fillStyle="#0c1238";x.fillRect(0,0,160,136);x.fillStyle="#ffd23e";x.font="24px 'Lilita One',sans-serif";x.textAlign="center";x.fillText("TAX",80,34);x.fillText("SIMULATOR",80,60);x.fillStyle="#fff";x.font="13px sans-serif";x.fillText("Insert receipt",80,112);})}),0,1.95,.21,g); s.rotation.x=-.12; box(1.2,.36,.12,mat("#ffc42e",{emissive:"#8a5a00"}),0,2.66,.22,g); const p=box(1.2,.08,.55,"#1b2a52",0,1.28,.38,g); p.rotation.x=.15; cyl(.03,.03,.22,"#ddd",-.3,1.42,.4,g); ball(.08,"#d7263d",-.3,1.55,.4,g); for(let i=0;i<3;i++) cyl(.06,.06,.06,["#35b24a","#ffc42e","#ff6fb5"][i],.1+i*.17,1.36,.4,g); });
  add("disco",g=>{ g.position.set(2.6,5.4,.2); cyl(.02,.02,1.4,"#cfd6e0",0,1,0,g); const b=R.discoB=mesh(new THREE.SphereGeometry(.5,18,12),new THREE.MeshStandardMaterial({color:"#eef3fb",metalness:.35,roughness:.15,flatShading:true,emissive:"#5a6a90"}),0,0,0,g); R.discoL=["#ff4d8d","#4dc3ff","#ffe14d"].map((c,i)=>{ const l=new THREE.PointLight(c,0,16,1.2); G.add(l); return l; }); });
  add("dino",g=>{ g.position.set(6.9,4.3,-1.2); g.rotation.y=-Math.PI/2+.3; const d="#5fae4e"; box(1.5,1.5,.12,"#6f421d",0,0,-.3,g); const n=cyl(.4,.55,.8,d,0,0,.1,g); n.rotation.x=Math.PI/2-.2; const h=ball(.55,d,0,.25,.7,g); h.scale.set(.85,.8,1.1); const s=box(.72,.34,.95,d,0,.24,1.3,g); const j=box(.62,.14,.85,"#4b9440",0,-.12,1.22,g); j.rotation.x=.22; for(let i=0;i<5;i++) for(const k of [-1,1]){ const t=mesh(new THREE.ConeGeometry(.045,.15,6),"#fff",k*.3,.03,.95+i*.17,g); t.rotation.x=Math.PI; } for(const k of [-1,1]){ ball(.12,"#ffd23e",k*.4,.52,.85,g); ball(.06,"#111",k*.47,.53,.92,g); } const w=ball(.3,"#ffd23e",0,.78,.55,g); w.scale.set(1.5,.8,1.2); });
}

const SKIN_CACHE={};
function applyShop(S){
  const w=WALLS.find(a=>a.id===S.wall)||WALLS[0], f=FLOORS.find(a=>a.id===S.floor)||FLOORS[0], c=CHAIRS.find(a=>a.id===S.chair)||CHAIRS[0];
  const wt=SKIN_CACHE[w.id]??=[canvasTex(256,256,w.draw,9,4),canvasTex(256,256,w.draw,8,4)];
  R.wallM.map=wt[0]; R.wallS.map=wt[1]; R.wallM.needsUpdate=R.wallS.needsUpdate=true;
  R.floorM.map=SKIN_CACHE[f.id]??=f.tex(); R.floorM.needsUpdate=true;
  R.seatM.color.set(c.seat); R.metM.color.set(c.metal); R.throne.visible=!!c.throne; R.back.visible=!c.throne;
  for(const k in R.items) R.items[k].visible=!!S.own[k]&&!S.off[k];
}
function setSign(name){
  if(R.signM.map) R.signM.map.dispose();
  R.signM.map=canvasTex(1080,210,(x,w,h)=>{ x.fillStyle="#d7263d";x.fillRect(0,0,w,h);x.strokeStyle="#fff";x.lineWidth=8;x.strokeRect(14,14,w-28,h-28);x.fillStyle="#fff";x.textAlign="center";x.textBaseline="middle";let s=130;do{x.font=s+"px 'Lilita One',Impact,sans-serif";s-=6;}while(x.measureText(name).width>w-90&&s>30);x.fillText(name,w/2,h/2+8); });
  R.signM.needsUpdate=true;
}
function roomTick(t,dt){
  R.poleT.offset.y=-t*.25;
  if(R.items.tank.visible) R.fish.forEach((f,i)=>{ const a=t*(.4+i*.13)+i*2; f.position.x=Math.sin(a)*.8; f.rotation.y=Math.cos(a)>0?0:Math.PI; f.position.z=Math.sin(a*1.7)*.15; });
  if(R.items.cat.visible) R.catH.rotation.y=Math.sin(t*.5)*.5;
  if(R.items.skel.visible) R.skelH.rotation.z=Math.sin(t*.7)*.12;
  if(R.items.bulbs.visible) R.bulbM.emissiveIntensity=.9+Math.sin(t*3)*.15;
  const d=R.items.disco.visible; R.discoB.rotation.y=t; R.discoL.forEach((l,i)=>{ l.intensity=d?5:0; const a=t*.8+i*2.1; l.position.set(Math.sin(a)*4.5,3.4,Math.cos(a)*2.4+.5); });
}
