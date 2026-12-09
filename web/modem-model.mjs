// Decimal kilobits per second. These are illustrative rates, not service promises.
export const presets = [
  [14.4, '14.4K modem'], [33.6, '33.6K modem'], [56, '56K modem'],
  [1500, '1.5 Mb/s DSL'], [1000000, '1 Gb/s fibre'],
];

export const duration = (bytes, rate) => bytes * 8 / (1000 * rate);

export function clock(seconds) {
  if (seconds === 0) return '0 s';
  if (seconds < .001) return '<1 ms';
  if (seconds < 1) return Math.round(seconds*1000)+' ms';
  if (seconds < 59.95) return seconds.toFixed(1)+' s';
  const n = Math.round(seconds);
  return (n>=3600 ? Math.floor(n/3600)+' h ' : '')+Math.floor(n%3600/60)+' min '+n%60+' s';
}

export function advance(seconds, milliseconds, scale, limit) {
  return Math.min(limit, seconds + Math.max(0,milliseconds)*scale/1000);
}

export const examples = [['Text page',32,'kB'],['Photo',4,'MB'],['Song',7,'MB'],['Disc image',700,'MiB'],['System download',5,'GB']];
export function fileBytes(size,unit){
  const factor=new Map([['B',1],['kB',1e3],['MB',1e6],['GB',1e9],['MiB',2**20],['GiB',2**30]]).get(unit);
  const bytes=Math.round(Number(size)*factor);
  return Number.isSafeInteger(bytes)&&bytes>=1&&bytes<=1e12 ? bytes : null;
}
export function transfer(bytes,speed,minutes){
  const capacity=Math.floor(speed*1000*minutes*60/8);
  return {capacity,remaining:Math.max(0,bytes-capacity),fraction:Math.min(1,capacity/bytes),seconds:duration(bytes,speed)};
}
