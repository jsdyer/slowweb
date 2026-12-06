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
