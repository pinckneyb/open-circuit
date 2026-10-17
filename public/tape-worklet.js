/* Approximate tape systems. Digital delay speed is explicitly an interpretation. */
class TapeProcessor extends AudioWorkletProcessor {
 constructor(){super();this.p={machine:'fripp',time:6,feedback:.78,speed:1,tone:4800,wear:.18,mix:.65,volume:.45,run:false,reverse:false};this.size=Math.ceil(sampleRate*50)+2;this.tape=[new Float32Array(this.size),new Float32Array(this.size)];this.echo=[new Float32Array(Math.ceil(sampleRate)),new Float32Array(Math.ceil(sampleRate))];this.history=[new Float32Array(sampleRate*6),new Float32Array(sampleRate*6)];this.seed=[new Float32Array(1),new Float32Array(1)];this.periods=[17,19.3,23.1,25.7,29.2,31.1,37.3];this.muted=Array(7).fill(false);this.recording=false;this.chunk=null;this.cpos=0;this.frames=0;this.volume=.45;this.mix=.65;this.inputValues=[0,0];this.wetValues=[0,0];this.resultValues=[0,0];this.reset();this.port.onmessage=({data:d})=>{
  if(d.type==='params'){Object.assign(this.p,d.values);if(d.values.periods)this.periods=d.values.periods;if(d.values.muted)this.muted=d.values.muted;}
  if(d.type==='reset')this.reset();
  if(d.type==='seed'){this.seed=d.channels;this.age=0;this.travel=0;this.lastReport=-Infinity;}
  if(d.type==='splice'){const n=Math.min(this.hcount,this.history[0].length);let peak=0;for(const b of this.history)for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(b[(this.hpos-n+i+b.length)%b.length]));if(n<sampleRate*.15||peak<.00001){this.port.postMessage({type:'empty'});return;}this.seed=this.history.map(b=>{const s=new Float32Array(n);for(let i=0;i<n;i++)s[i]=b[(this.hpos-n+i+b.length)%b.length];return s;});this.age=0;this.travel=0;this.lastReport=-Infinity;this.port.postMessage({type:'spliced',seconds:n/sampleRate});}
  if(d.type==='record'){if(d.on){if(this.recording)return;this.recording=true;this.chunk=new Float32Array(32768);this.cpos=0;this.frames=0;}else this.finishRecording();}
 };}
 reset(){this.tape.forEach(b=>b.fill(0));this.echo.forEach(b=>b.fill(0));this.history.forEach(b=>b.fill(0));this.hpos=0;this.hcount=0;this.pos=0;this.epos=0;this.age=0;this.travel=0;this.lastReport=-Infinity;this.lp=[0,0];this.pre=[0,0];this.seed=[new Float32Array(1),new Float32Array(1)];this.delay=sampleRate*this.p.time/this.p.speed;}
 flush(){if(this.cpos){const a=this.chunk.slice(0,this.cpos);this.port.postMessage({type:'recordChunk',samples:a},[a.buffer]);this.cpos=0;}}
 finishRecording(){if(!this.recording)return;this.flush();this.recording=false;this.port.postMessage({type:'recordDone'});}
 read(b,p){p=(p%b.length+b.length)%b.length;const i=Math.floor(p),f=p-i;return b[i]*(1-f)+b[(i+1)%b.length]*f;}
 sampleLoop(c,p,n,reverse=false,offset=0){if(p<0||p>=n)return 0;const edge=Math.min(1,p/(sampleRate*.015),(n-1-p)/(sampleRate*.015));return this.read(this.seed[c],offset+(reverse?n-1-p:p))*Math.max(0,edge);}
  process(inputs,outputs){const out=outputs[0],ins=inputs[0]||[],p=this.p;if(!out||!out[0])return true;const alpha=1-Math.exp(-2*Math.PI*Math.min(p.tone,sampleRate*.4)/sampleRate),target=Math.max(1,Math.min(this.size-2,sampleRate*p.time/p.speed));let inputPeak=0,outputPeak=0;
  for(let i=0;i<out[0].length;i++){
   const x=this.inputValues;x[0]=ins[0]?.[i]||0;x[1]=(ins[1]||ins[0])?.[i]||0;if(!p.run){out[0][i]=0;if(out[1])out[1][i]=0;continue;}
   for(let c=0;c<2;c++)this.history[c][this.hpos]=x[c];this.hpos=(this.hpos+1)%this.history[0].length;this.hcount=Math.min(this.hcount+1,this.history[0].length);
   this.delay+=(target-this.delay)*.00008;this.volume+=(p.volume-this.volume)*.002;this.mix+=(p.mix-this.mix)*.002;const wet=this.wetValues;wet[0]=wet[1]=0;
   if(p.machine==='fripp'||p.machine==='discreet'){
    const mod=p.wear*sampleRate*.0012*(Math.sin(this.age/sampleRate*3.1)+.2*Math.sin(this.age/sampleRate*41));
    for(let c=0;c<2;c++){let input=x[c];if(p.machine==='discreet'){this.pre[c]+=alpha*(input-this.pre[c]);const short=this.read(this.echo[c],this.epos-sampleRate*.38);this.echo[c][this.epos]=this.pre[c]+short*.3;input=this.pre[c]+short*.4;}const delayed=this.read(this.tape[c],this.pos-this.delay-mod);this.lp[c]+=alpha*(delayed-this.lp[c]);const drive=1+p.wear*1.8,aged=p.wear>0?Math.tanh(this.lp[c]*drive)/drive:this.lp[c];this.tape[c][this.pos]=Math.max(-2,Math.min(2,input+aged*Math.min(.96,Math.max(0,p.feedback))));wet[c]=aged;}
   }else if(p.machine==='airports'){
    const total=this.seed[0].length,n=Math.max(1,Math.min(sampleRate*1.8,Math.floor(total/7)));
    for(let lane=0;lane<7;lane++){if(this.muted[lane])continue;const period=Math.max(n,this.periods[lane]*sampleRate),phase=this.travel%period,start=Math.floor(lane*Math.max(0,total-n)/6),pan=lane/6*Math.PI/2,v=(this.sampleLoop(0,phase,n,p.reverse,start)+this.sampleLoop(1,phase,n,p.reverse,start))*.5;wet[0]+=v*Math.cos(pan)*.42;wet[1]+=v*Math.sin(pan)*.42;}
    for(let c=0;c<2;c++){this.lp[c]+=alpha*(wet[c]-this.lp[c]);wet[c]=this.lp[c];}
   }else{const n=this.seed[0].length,phase=this.travel%n;for(let c=0;c<2;c++){const v=this.sampleLoop(c,phase,n,p.reverse);this.lp[c]+=alpha*(v-this.lp[c]);wet[c]=this.lp[c];}}
   const result=this.resultValues;for(let c=0;c<2;c++){const noise=p.wear*.00065*(Math.random()*2-1);result[c]=Math.tanh((x[c]*(1-this.mix)+(wet[c]+noise)*this.mix)*this.volume);if(out[c])out[c][i]=result[c];inputPeak=Math.max(inputPeak,Math.abs(x[c]));outputPeak=Math.max(outputPeak,Math.abs(result[c]));}
   if(this.recording){this.chunk[this.cpos++]=result[0];this.chunk[this.cpos++]=result[1];this.frames++;if(this.cpos>=this.chunk.length)this.flush();if(this.frames>=sampleRate*300)this.finishRecording();}
   this.pos=(this.pos+1)%this.size;this.epos=(this.epos+1)%this.echo[0].length;this.age++;this.travel+=p.speed*(1+p.wear*.001*Math.sin(this.age/sampleRate*3.1));
  }
  if(p.run&&this.age-this.lastReport>sampleRate/24){this.lastReport=this.age;this.port.postMessage({type:'visual',age:this.age/sampleRate,inputPeak,outputPeak,delay:this.delay/sampleRate,phases:this.periods.map(v=>(this.travel/sampleRate%v)/v)});}return true;
 }
}
registerProcessor('tape-processor',TapeProcessor);

