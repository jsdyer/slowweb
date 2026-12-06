export const initial=()=>({lines:72,on:72,busy:0});
export function restore(query){
 const values=['lines','on','busy'].map(k=>/^\d+$/.test(query.get(k))?Number(query.get(k)):NaN);
 const [lines,on,busy]=values;
 return values.every(Number.isSafeInteger)&&lines>=1&&lines<=144&&on<=lines&&busy+on<=10000?{lines,on,busy}:initial();
}
export function step({lines,on,busy},action,n=1){
 if(action==='reset')return initial();
 if(action==='resize'){
  lines=Math.max(1,Math.min(144,n));
  busy+=Math.max(0,on-lines);
  on=Math.min(on,lines);
 }else if(action==='drop')on=Math.max(0,on-1);
 else if(action==='dial'||action==='retry'){
  const callers=action==='retry'?busy:Math.min(n,10000-on-busy);
  const accepted=Math.min(callers,lines-on);
  on+=accepted;
  busy=(action==='retry'?0:busy)+callers-accepted;
 }
 return {lines,on,busy};
}
export function budget({lines,on,busy}){
 const short=Math.max(0,on+busy-lines);
 return {monthly:60*lines,annual:720*lines,short,extra:60*short};
}
