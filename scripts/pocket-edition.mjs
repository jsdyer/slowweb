// Usage: node scripts/pocket-edition.mjs ECCC_DIRECTORY HALIFAXNEXT DECADEBOX issue-2026-12-14.json
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const [weather,transit,desk,out]=process.argv.slice(2);
const json=file=>JSON.parse(readFileSync(file,'utf8'));
const {scheduled}=await import(pathToFileURL(resolve(transit,'web/model.mjs')));
const index=json(transit+'/web/data/index.json'),chart=json(desk+'/web/desk-2026-12-18.json');
const date='2026-12-14';
const cities=[
 ['Halifax','8202251','Halifax Stanfield','8202250','1073','FerD','Halifax to Alderney'],
 ['Dartmouth','8202251','Halifax Stanfield','8202250','1074','FerD','Alderney to Halifax'],
 ['Woodside','8202251','Halifax Stanfield','8202250','1075','FerW','Woodside to Halifax'],
 ['Toronto','6158731','Toronto Pearson','6158350'],['Montréal','7025251','Montréal Trudeau','7025250'],
 ['Vancouver','1108395','Vancouver Intl','1108447']
].map(([town,id,label,old,stop,route,direction])=>{
 const obs=json(weather+'/'+id+'.json').find(r=>r.LOCAL_DATE.slice(0,10)===date &&r.CLIMATE_IDENTIFIER===id);
 if(!obs||['MAX_TEMPERATURE','MIN_TEMPERATURE'].some(k=>!Number.isFinite(obs[k])||obs[k+'_FLAG']))throw Error(id);
 const city={town,id,label,old,high:obs.MAX_TEMPERATURE,low:obs.MIN_TEMPERATURE};
 if(stop){
  const bucket=index.stops.find(s=>s.id===stop).bucket;
  const data=json(transit+'/web/data/stops-'+bucket+'.json');
  if(index.sha256!==data.edition||date<index.start||date>index.through)throw Error('edition');
  const times=scheduled(index,data.stops[stop],date,route).filter(d=>d.sequence===1).map(d=>d.seconds).sort((a,b)=>a-b);
  if(!times.length||times.some(t=>t%60))throw Error('time');
  city.board={stop,direction,route,times};
 }
 return city;
});
const issue={date,weatherRetrieved:'2026-12-26',edition:index.edition,scheduleRetrieved:index.retrieved,chartRetrieved:chart.retrieved,cities,chart:chart.charts.map(r=>r.slice(0,3))};
writeFileSync(out,JSON.stringify(issue,null,1)+'\n',{flag:'wx'});
