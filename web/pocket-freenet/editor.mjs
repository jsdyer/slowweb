const fixed=n=>String(n).padStart(2,'0');
export const clock=s=>fixed(Math.floor(s/3600))+':'+fixed(Math.floor(s/60)%60);
export const bytes=text=>new TextEncoder().encode(text).length;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function buildIssue(data,opt){
 const city=data.cities[opt.city],board=city.board;
 const [when,song,artist]=data.chart[opt.track];
 const sections=[];
 const add=(key,label,body)=>sections.push({key,label,body,text:'['+label+']\n'+body+'\n'});
 const heading=(opt.name.trim()||city.town)+' / Pocket FreeNet';
 if(opt.weather)add('weather','Weather',opt.customWeather.trim()||
  city.label+' · '+data.date+'\nHigh '+city.high+' C / Low '+city.low+' C\nECCC '+city.id+' · Open Government Licence - Canada');
 if(opt.transit){
  if(opt.customBoard.trim())add('transit','Notice board',opt.customBoard.trim());
  else if(board){
   const show=board.times.filter(t=>t>=opt.start).slice(0,4);
   add('transit','Ferry',board.direction+' · '+data.date+'\n'+(show.length?show.map(clock).join('  ')+' AT':'No more departures in this service day')+'\nSchedule only · Halifax Transit / Halifax Open Data Licence');
  }
 }
 if(opt.music)add('music','RPM Canada / '+when,song+' / '+artist+'\nWikipedia contributors · CC BY-SA 4.0');
 if(opt.note.trim())add('note','Local wire',opt.note.trim());
 const plain=[heading,'Saved issue · '+data.date,'',...sections.map(s=>s.text),'CoolCode.ca / Independent community page'].join('\n');
 const sources=[];
 if(opt.weather&&!opt.customWeather.trim())sources.push(['ECCC','https://api.weather.gc.ca/collections/climate-daily/items/'+city.id+'.'+data.date.split("-").map(Number).join(".")+"?f=json"],['OGL','https://open.canada.ca/en/open-government-licence-canada']);
 if(opt.transit&&!opt.customBoard.trim()&&board)sources.push(['Halifax licence','https://data-hrm.hub.arcgis.com/pages/open-data-licence']);
 if(opt.music)sources.push(['Chart','https://en.wikipedia.org/wiki/List_of_number-one_singles_of_'+when.slice(0,4)+'_(Canada)'],['CC BY-SA','https://creativecommons.org/licenses/by-sa/4.0/']);
 const html='<!doctype html><html lang="en-CA"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(heading)+'</title><body style="margin:1em;background:#082729;color:#e3f9d4;font:16px/1.45 monospace"><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit">'+esc(plain)+'</pre>'+sources.map(([label,url])=>'<a style="color:#ffdd80" href="'+url+'" rel="noreferrer">'+label+'</a>').join(' ')+'</body></html>\n';
 return {plain,html,sections,heading};
}
export const defaults={city:0,track:0,name:'',note:'Library swap at noon. Bring a paperback.',weather:true,transit:true,music:true,customWeather:'',customBoard:'',start:27000};
export function opening(data){
 return {...defaults,track:data.chart.findLastIndex(r=>r[0]<='1995-'+data.date.slice(5))};
}
