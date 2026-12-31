// All sound is made here with Web Audio, no files.
const SND={ctx:null,mute:false};
{
  let out,noise,buzz,buzzG,next=0,step=0;
  SND.init=()=>{
    if(SND.ctx){ SND.ctx.resume(); return; }
    try{
      const A=SND.ctx=new (window.AudioContext||window.webkitAudioContext)(); out=A.createGain(); out.gain.value=SND.mute?0:.5; out.connect(A.destination);
      noise=A.createBuffer(1,A.sampleRate,A.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
      buzz=A.createOscillator(); buzz.type="sawtooth"; buzz.frequency.value=118; const f=A.createBiquadFilter(); f.type="lowpass"; f.frequency.value=900; buzzG=A.createGain(); buzzG.gain.value=0; buzz.connect(f).connect(buzzG).connect(out); buzz.start();
    }catch(e){ SND.ctx=null; }
  };
  SND.setMute=m=>{ SND.mute=m; if(out) out.gain.value=m?0:.5; };
  const tone=(f,t,d,type="sine",v=.2,f2)=>{ const A=SND.ctx; if(!A) return; const o=A.createOscillator(),g=A.createGain(),s=Math.max(A.currentTime,A.currentTime+t); o.type=type; o.frequency.setValueAtTime(f,s); if(f2) o.frequency.exponentialRampToValueAtTime(f2,s+d); g.gain.setValueAtTime(0,s); g.gain.linearRampToValueAtTime(v,s+.008); g.gain.exponentialRampToValueAtTime(.0008,s+d); o.connect(g).connect(out); o.start(s); o.stop(s+d+.02); };
  const hiss=(t,d,fr,v=.2,type="highpass")=>{ const A=SND.ctx; if(!A) return; const b=A.createBufferSource(),g=A.createGain(),f=A.createBiquadFilter(),s=A.currentTime+t; b.buffer=noise; f.type=type; f.frequency.value=fr; g.gain.setValueAtTime(v,s); g.gain.exponentialRampToValueAtTime(.0008,s+d); b.connect(f).connect(g).connect(out); b.start(s,Math.random()*.5,d+.02); };
  SND.buzz=(on,load)=>{ if(!SND.ctx) return; const t=SND.ctx.currentTime; buzzG.gain.setTargetAtTime(on?(load?.16:.09):0,t,.03); buzz.frequency.setTargetAtTime(load?96:122,t,.04); };
  SND.snip=()=>{ hiss(0,.05,3800,.25); hiss(.05,.04,5600,.22); tone(2300,.05,.04,"square",.03); };
  SND.spray=()=>hiss(0,.12,2500,.08); SND.squish=()=>tone(300,0,.09,"sine",.08,520);
  SND.bell=()=>{ tone(1568,0,.7,"sine",.18); tone(2093,.13,.9,"sine",.16); };
  SND.coin=()=>{ tone(988,0,.09,"square",.08); tone(1319,.08,.35,"square",.08); };
  SND.bad=()=>{ [392,370,349,311].forEach((f,i)=>tone(f,i*.24,i===3?.8:.22,"sawtooth",.1)); };
  SND.ask=()=>{ tone(660,0,.1,"triangle",.24); tone(990,.1,.22,"triangle",.24); };
  SND.tick=()=>tone(1200,0,.05,"square",.06);
  SND.ching=i=>tone(988*2**(Math.min(i,12)/12),0,.14,"square",.05);
  SND.good=()=>{ [523,659,784,1047].forEach((f,i)=>tone(f,i*.1,.4,"triangle",.2)); };
  SND.meh=()=>tone(210,0,.25,"triangle",.2,150);
  SND.voice=(text,p)=>{ const n=Math.min(22,Math.ceil(text.length/3.2)); for(let i=0;i<n;i++) if(text[Math.floor(i*3.2)]!==" ") tone(p*(1+((text.charCodeAt(Math.floor(i*3.2))%9)-4)*.05),i*.065,.06,"triangle",.17); return n*.065; };
  // jukebox groove
  const CH=[[57,60,64,67],[62,65,69,72],[55,59,62,65],[60,64,67,71]], hz=m=>440*2**((m-69)/12);
  SND.music=on=>{ const A=SND.ctx; if(!A||!on){ next=0; return; } if(!next||next<A.currentTime-.5) next=A.currentTime+.05;
    while(next<A.currentTime+.2){ const t=next-A.currentTime,b=step%16,c=CH[Math.floor(step/16)%4]; if([0,3,6,10].includes(b)) tone(hz(c[0]-12-(b===10?5:0)),t,.28,"triangle",.17); if(b===4||b===12){ hiss(t,.09,1800,.07); c.forEach(n=>tone(hz(n),t,.22,"sine",.035)); } if(b%2===0) hiss(t,.03,8000,.03); if(b===0||b===8) tone(120,t,.14,"sine",.22,45); if(b===14||b===7) tone(hz(c[(step>>2)%4]+12),t,.18,"triangle",.04); step++; next+=.145; } };
}
