import {presets, duration, clock, advance} from './modem-model.mjs';
import {illustration} from './page-art.mjs';
import {ring, silence} from './modem-sound.mjs';

const $ = id => document.getElementById(id);
const play = $('play'), sample = $('sample'), custom = $('custom-rate'), size = $('custom-size');
const image = play.querySelector('.scene img'), heading = play.querySelector('.masthead');
const footer = play.querySelector('.guestbook');
const fmt = new Intl.NumberFormat('en-CA');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const embedded = new URLSearchParams(location.search).get('embed') === '1';
document.documentElement.classList.toggle('embed',embedded);
let phase='ready', seconds=0, last=0, frame=0, scale=1, rate=56, bytes=0;
let audioError='', lastPaint=0;
const switches = presets.map(([speed,name]) => {
  const button=document.createElement('button');
  button.type='button';
  const label=document.createElement('span'), time=document.createElement('strong');
  const track=document.createElement('span'), fill=document.createElement('span');
  label.textContent=name;
  track.className='track'; track.append(fill); track.setAttribute('aria-hidden','true');
  button.append(label,time,track);
  button.onclick=()=>{custom.value=''; rate=speed; reset(); if (!$('connect').disabled) run(true);};
  $('speeds').append(button);
  return {speed,button,time,fill};
});
function pickedSize() {
  return sample.value==='custom' ? size.valueAsNumber : Number(sample.selectedOptions[0].dataset.bytes);
}
function state() {
  play.dataset.phase=$('connect').disabled?'invalid':phase;
  $('connect').textContent={ready:'Connect',running:'Pause',paused:'Resume',done:'Replay'}[phase];
  $('line').textContent=({ready:'Ready',running:'Receiving',paused:'Paused',done:'Page loaded'}[phase])+
    (audioError ? ' · '+audioError : '');
  $('fast').setAttribute('aria-pressed',String(scale===10));
}
function draw() {
  const limit=duration(bytes,rate), fraction=seconds/limit;
  const reveal=phase==='ready'||phase==='done'||reduce.matches;
  // Text occupies the first and last portions of the illustrative transfer.
  heading.style.visibility=reveal||fraction>=.005 ? '' : 'hidden';
  footer.style.visibility=reveal||fraction>=.995 ? '' : 'hidden';
  const scan=reveal ? 100 : Math.max(0,Math.min(100,Math.floor((fraction-.01)/.98*100)));
  image.style.clipPath=reveal?'none':'inset(0 0 '+(100-scan)+'% 0)';
  $('progress').value=fraction;
  $('percent').textContent=phase==='ready' ? 'Preview' : Math.floor(fraction*100)+'%';
  $('elapsed').textContent=clock(seconds)+' / '+clock(limit);
  $('bytes').textContent=fmt.format(phase==='done'?bytes:Math.floor(bytes*fraction))+' / '+fmt.format(bytes)+' B';
  for (const {speed,fill} of switches) {
    const part=Math.min(1,seconds/duration(bytes,speed));
    fill.style.width=(reduce.matches&&part<1?0:part*100)+'%';
  }
}
function stop() {
  cancelAnimationFrame(frame);
  silence();
}
function reset() {
  stop();
  phase='ready'; seconds=0;
  bytes=pickedSize();
  const validRate=Number.isFinite(rate)&&rate>0&&custom.validity.valid;
  const valid=validRate&&
    (sample.value!=='custom'||(size.validity.valid&&Number.isSafeInteger(bytes)&&bytes>0));
  const preset=presets.find(([speed])=>speed===rate);
  const name=preset ? preset[1] : 'Custom · '+rate+' kb/s';
  $('connection').textContent=validRate ? name : 'Check the line rate';
  $('sound').disabled=!validRate || rate>56;
  $('sound').parentElement.title=$('sound').disabled ? 'Modem sounds are available up to 56 kb/s.' : 'Play a synthesized dial-up connection sound';
  $('connect').disabled=$('restart').disabled=!valid;
  for (const {speed,button,time} of switches) {
    button.setAttribute('aria-pressed',String(rate===speed));
    time.textContent=valid?clock(duration(bytes,speed)):'—';
  }
  state();
  if (!valid) {
    $('line').textContent='Check your rate or page size.';
    $('elapsed').textContent=$('bytes').textContent='—';
    heading.style.visibility=footer.style.visibility=''; image.style.clipPath='';
    $('progress').value=0;
    $('percent').textContent='Edit';
    for (const {fill} of switches) fill.style.width='0%';
    return;
  }
  draw();
}
function tick(now) {
  if (phase!=='running') return;
  const limit=duration(bytes,rate);
  seconds=advance(seconds,now-last,scale,limit);
  last=now;
  if (seconds>=limit) {phase='done';stop();state();}
  else frame=requestAnimationFrame(tick);
  if (phase==='done' || now-lastPaint>=50) {draw(); lastPaint=now;}
}
function playTone() {
  if ($('sound').checked && rate<=56) {
    ring(()=>phase==='running'&&$('sound').checked).catch(()=>{
      audioError='Audio unavailable'; $('sound').checked=false; state();
    });
  }
}
function run(fromStart) {
  stop();
  if (fromStart) seconds=0;
  last=performance.now(); phase='running'; state(); draw();
  if (fromStart) playTone();
  frame=requestAnimationFrame(tick);
}
$('connect').onclick=()=>{
  if (phase==='running') {stop();phase='paused';state();}
  else run(phase!=='paused');
};
$('restart').onclick=()=>run(true);
$('fast').onclick=()=>{scale=scale===1?10:1;state();};
$('sound').onchange=()=>{if (!$('sound').checked) silence(); else if (phase==='running') playTone();};
function restorePage() {
  const key=new URL(location.href).searchParams.get('page') || history.state?.slowWebPage;
  if (Array.from(sample.options).some(o=>o.value===key)) sample.value=key;
}
function source() {
  const option=sample.selectedOptions[0], note=$('provenance');
  $('own-size').hidden=sample.value!=='custom';
  const url=new URL(location.href);
  if (url.searchParams.has('page')) url.searchParams.set('page',sample.value);
  history.replaceState({...history.state,slowWebPage:sample.value},'',url);
  const data=option.dataset;
  const region=document.createElement('span');
  region.textContent=data.subtitle || (data.receipt?'Measured size · Illustrated preview':'Example size · Illustrated preview');
  heading.replaceChildren(data.title,region);
  footer.textContent='~ '+(data.message || (data.receipt?'See the dated receipt for the original website.':'Welcome to my little corner of the Internet!'))+' ~';
  play.querySelector('.address span').textContent='retro.local/'+sample.value+'.htm';
  const art=data.art ? {src:data.art,alt:data.alt} : illustration(sample.value);
  image.alt=art.alt;
  image.src=art.src;
  if (data.receipt || data.page) {
    const link=document.createElement('a');
    link.href=data.receipt || data.page;
    if (embedded) link.target='_top';
    link.textContent=data.receipt ? 'Measured '+data.date+' · View receipt' : 'Open postcard';
    note.replaceChildren(link,data.page?' · HTML + artwork, before compression':'');
  } else note.textContent=sample.value==='custom'?'Choose a size to simulate.':'Example size';
  reset();
}
function choose(step) {
  sample.selectedIndex=(sample.selectedIndex+step+sample.length)%sample.length;
  source();
}
$('prev').onclick=()=>choose(-1);
$('next').onclick=()=>choose(1);
const cards=Array.from(sample.options).filter(o=>o.dataset.page);
$('shuffle').disabled=cards.length<2;
$('shuffle').onclick=()=>{
  const others=cards.filter(o=>o.value!==sample.value);
  sample.value=others[Math.floor(Math.random()*others.length)].value;
  source();
};
sample.onchange=source;
size.oninput=reset;
function readRate() {
  rate=custom.value===''&&!custom.validity.badInput ? 56 : custom.valueAsNumber;
}
custom.oninput=()=>{readRate();reset();};
window.addEventListener('pageshow',event=>{
  if (event.persisted) return;
  const oldRate=rate;
  restorePage();
  readRate();
  if (rate!==oldRate || bytes!==pickedSize() || history.state?.slowWebPage!==sample.value) source();
});
window.addEventListener('pagehide',()=>{stop();if (phase==='running') {phase='paused';state();}});
restorePage();
readRate();
source();
play.hidden=false;

if (!embedded && location.hash==='#play' && !window.scrollY) play.scrollIntoView();

if(!embedded) import('./transfer.mjs').then(({race})=>{
  race((n,speed,animate)=>{
    sample.value='custom';size.value=n;custom.value=speed;readRate();source();
    if (animate) {
      $('connect').focus({preventScroll:true});
      $('play').scrollIntoView({block:'start'});
      run(true);
    }
  });
  if(location.hash==='#transfer')$('transfer').scrollIntoView();
});
