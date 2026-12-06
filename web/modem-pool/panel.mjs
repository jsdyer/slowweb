import {restore,step,budget} from './model.mjs';
const el=id=>document.getElementById(id),cash=n=>'$'+n.toLocaleString('en-CA');
let state=restore(new URLSearchParams(location.search)),audio;
function tone(){
 if(!el('sound').checked||!window.AudioContext)return;
 audio??=new AudioContext();
 audio.resume().catch(()=>{});
 for(const hz of [480,620]){
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  osc.frequency.value=hz;osc.connect(gain).connect(audio.destination);
  gain.gain.setValueAtTime(0,t);
  for(const start of [t,t+1]){
   gain.gain.linearRampToValueAtTime(.045,start+.01);
   gain.gain.setValueAtTime(.045,start+.47);
   gain.gain.linearRampToValueAtTime(0,start+.49);
   gain.gain.setValueAtTime(0,start+1);
  }
  osc.start();osc.stop(t+1.5);
 }
}
function render(signal,message){
 const {lines,on,busy}=state,free=lines-on,b=budget(state);
 const board=el('board');board.replaceChildren();
 for(let i=0;i<lines;i+=12){
  const row=document.createElement('div'),label=document.createElement('span');
  label.textContent=String(i+1).padStart(3,'0');row.append(label);
  for(let j=i;j<Math.min(lines,i+12);j++){
   const lamp=document.createElement('i');lamp.classList.toggle('lit',j<on);row.append(lamp);
  }
  board.append(row);
 }
 el('signal').textContent=signal;el('display').classList.toggle('blocked',signal==='BUSY');
 el('message').textContent=message+' '+on+' connected · '+free+' free · '+busy+' to redial.';
 el('counts').textContent=busy?(free?'A line is open. Redial to use it.':'Free a line or add one, then redial.'):(free?'Try another call to fill a free line.':'Every line is taken. Try dialling in.');
 el('month').textContent=cash(b.monthly);el('year').textContent=cash(b.annual);
 el('extra').textContent=b.short?'+'+cash(b.extra)+'/mo · '+b.short+' more '+(b.short===1?'line':'lines'):'No extra lines';
 el('lines').value=lines;el('number').textContent=lines;
 el('drop').disabled=!on;el('retry').disabled=!busy;el('add').disabled=lines===144;
 el('dial').disabled=on+busy>=10000;el('rush').disabled=on+busy>9990;
 const link=new URL(location.href);link.search=new URLSearchParams(state);link.hash='exchange';el('share').href=link;
}
function act(action,n=1){
 const before=state;state=step(state,action,n);
 if(action==='dial'||action==='retry'){
  const answered=state.on-before.on,missed=(action==='retry'?before.busy:n)-answered;
  render(missed?'BUSY':'CONNECT',(answered+missed===1?(missed?'The caller heard a busy signal.':'The caller connected.'):answered+' answered. '+missed+' got a busy signal.'));
  if(missed)tone();
 }else render(action==='drop'?'HANG UP':'READY',action==='reset'?'Try caller 73.':before.on>state.on?(before.on-state.on)+' disconnected.':'Line capacity updated.');
}
for(const id of ['dial','retry','drop','reset'])el(id).onclick=()=>act(id);
el('rush').onclick=()=>act('dial',10);
el('add').onclick=()=>act('resize',state.lines+1);
el('lines').oninput=event=>act('resize',event.target.valueAsNumber);
render('READY',location.search?'Setup restored.':'Try caller 73.');
el('exchange').hidden=false;
