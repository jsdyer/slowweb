// A short synthetic dial sequence. No sampled audio or phone numbers.
let ctx, output;
export function silence() {
  if (output) { output.disconnect(); output = null; }
}
export async function ring(connected) {
  silence();
  ctx ||= new AudioContext();
  const bus = output = ctx.createGain();
  bus.gain.value = .06;
  bus.connect(ctx.destination);
  await ctx.resume();
  if (bus !== output || !connected()) return;
  function tone(start, length, hz, end=hz, type='sine') {
    const osc = ctx.createOscillator(), volume = ctx.createGain(), t=ctx.currentTime+start;
    osc.type=type;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+length);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(1,t+.008);
    volume.gain.setValueAtTime(1,t+length-.008);
    volume.gain.linearRampToValueAtTime(0,t+length);
    osc.connect(volume).connect(bus);
    osc.start(t); osc.stop(t+length);
  }
  for (const hz of [350,440]) tone(0,.24,hz);
  [697,770,852,852,770,697,941].forEach((hz,i)=>{
    tone(.31+i*.12,.095,hz);
    tone(.31+i*.12,.095,[1209,1336,1477][i%3]);
  });
  tone(1.22,.38,2100);
  tone(1.65,.32,700,1850,'triangle');
  for(let i=0;i<20;i++) tone(1.98+i*.032,.032,600+(i*577)%1300,1600,'sawtooth');
}
