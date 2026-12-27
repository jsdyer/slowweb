import {buildIssue,bytes,opening} from './editor.mjs';
import {duration} from '../modem-model.mjs';
const $=id=>document.getElementById(id);
const say=(k,v)=>$(k).textContent=v;
const value=id=>$(id).value;
let issue,settings,out,timer;
function draw(){
 clearInterval(timer);$('play').disabled=true;$('save').disabled=true;
 const [h,m]=value('start').split(':').map(Number);
 const speed=Number(value('speed')),cap=$('budget').valueAsNumber;
 const city=issue.cities[value('city')];
 const opt={city:value('city'),track:value('track'),start:h*3600+m*60,name:value('name'),note:value('note'),customWeather:value('customWeather'),customBoard:value('customBoard')};
 for(const id of ['music','weather','transit'])opt[id]=$(id).checked;
 $('startLine').hidden=!city.board||!!opt.customBoard.trim()||!opt.transit;
 $('boardHint').hidden=!!city.board||!!opt.customBoard.trim()||!opt.transit;
 $('listen').href='/decadebox/dial-a-day/#date='+issue.chart[opt.track][0]+'&station='+city.old;
 $('chart').href='/charttimemachine/#date='+issue.chart[opt.track][0];
 $('ferry').hidden=!city.board;
 if(city.board)$('ferry').href='/halifaxnext/?stop='+city.board.stop+'#board';
 $('archive').href='/weatherarchive/?a='+city.id+'&from='+issue.date+'&through='+issue.date+'&metric=MAX_TEMPERATURE';
 if(!Number.isInteger(opt.start)&&!$('startLine').hidden){say('status','Enter a board start time.');return}
 const format=value('format');
 const edition=buildIssue(issue,opt);
 out=edition[format];
 const size=bytes(out);
 say('preview',edition.plain);say('bytes',size.toLocaleString('en-CA')+' B');
 say('duration',duration(size,speed).toFixed(2)+' s');
 $('race').href='../#transfer?'+new URLSearchParams({amount:size,units:'B','my-line':speed,minutes:1});
 for(const id of ['music','transit','weather']){
  const yes=buildIssue(issue,{...opt,[id]:true})[format],no=buildIssue(issue,{...opt,[id]:false})[format];
  say(id+'Size','+'+(bytes(yes)-bytes(no))+' B');
 }
 $('load').value=1;
 $('meter').hidden=!$('budget').checkValidity()||!Number.isInteger(cap);
 if($('meter').hidden){say('status','Enter a budget of 128 to 65,536 whole bytes.');return}
 $('meter').max=cap;$('meter').value=Math.min(size,cap);
 say('balance',Math.abs(cap-size).toLocaleString('en-CA')+(size>cap?' B over':' B left'));
 $('balance').classList.toggle('over',size>cap);
 say('status',size>cap?'Over budget. Try plain text or remove a section. You can still save this edition.':'This issue fits. Press Send to replay the visible text.');
 $('play').disabled=$('save').disabled=false;
}
function replay(){
 draw();if($('play').disabled)return;
 const s=$('preview').textContent,start=performance.now(),ms=1000*duration(bytes(out),Number(value('speed')));
 $('play').disabled=true;
 say('status','Simulating the line…');
 const letters=Array.from(s);
 function frame(){
  const part=Math.min(1,(performance.now()-start)/ms);
  $('load').value=part;say('preview',letters.slice(0,Math.floor(letters.length*part)).join(''));
  if(part>=1){clearInterval(timer);$('play').disabled=false;say('status','Received '+bytes(out)+' bytes · '+(ms/1000).toFixed(2)+' seconds of line time.')}
 }
 timer=setInterval(frame,30);frame();
}
function reset(){
 HTMLFormElement.prototype.reset.call($('editor'));$('track').value=settings.track;$('city').value=settings.city;
 $('note').value=settings.note;draw();
}
async function init(){
 issue=await (await fetch('./issue-2026-12-14.json')).json();settings=opening(issue);
 issue.cities.forEach((c,i)=>$('city').add(new Option(c.town,i)));
 issue.chart.forEach(([date,t],i)=>{if(date.startsWith('1995-'))$('track').add(new Option(date.slice(5)+' · '+t,i))});
 $('editor').onsubmit=e=>e.preventDefault();
 $('editor').oninput=e=>{
  if(e.target.id==='city')for(const id of ['name','customWeather','customBoard'])$(id).value='';
  draw();
 };
 $('play').onclick=replay;$('reset').onclick=reset;
 $('save').onclick=()=>{
  const html=value('format')==='html',a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([out],{type:(html?'text/html':'text/plain')+';charset=utf-8'}));
  a.download=html?'pocket.html':'pocket.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
 };
 reset();
}
init().catch(()=>say('status','The issue could not load. Open the static edition below.'));
