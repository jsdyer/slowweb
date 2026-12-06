// Small original illustrations for measured tasks and byte experiments.
// Keep the network receipt separate from what the simulated browser draws.
const icons={
  ferry:'<path fill="#384375" d="M0 60h104L92 80H12zM14 36h76v24H14zM26 19h51v17H26zM51 0h2v19h-2z"/><path fill="#f9d078" d="M5 64h94l-4 6H9zM31 23h14v8H31zm23 0h15v8H54zM20 41h15v12H20zm24 0h15v12H44zm24 0h15v12H68z"/>',
  map:'<path fill="#71bb84" d="M0 15l34-14 34 13 36-13v68L68 82 34 68 0 82z"/><path fill="none" stroke="#fff5c7" stroke-width="7" d="M2 51l28-9 28 18 43-30M76 15L43 75"/><circle cx="62" cy="33" r="13" fill="#cc364e"/>',
  globe:'<circle cx="51" cy="41" r="39" fill="#3173bc"/><g fill="none" stroke="#99f3b2" stroke-width="3"><ellipse cx="51" cy="41" rx="18" ry="39"/><path d="M12 41h78M18 21h66M18 61h66M51 2v78"/></g>',
  photo:'<path fill="#fff8dc" d="M0 0h104v82H0z"/><path fill="#65bcd4" d="M6 6h92v60H6z"/><circle cx="75" cy="22" r="12" fill="#ffdc78"/><path fill="#377569" d="M6 66V47l28-26 28 31 15-11 21 19v6z"/>',
  news:'<path fill="#fffaf1" d="M0 0h104v81H0z"/><path fill="#39446b" d="M7 8h90v13H7zM7 27h44v31H7zm51 0h39v4H58zm0 9h39v4H58zm0 9h39v4H58zm0 9h39v4H58zM7 65h90v6H7z"/>',
  music:'<path fill="#fff6b2" d="M27 9l60-9v62H76V19l-39 6v43H27z"/><ellipse cx="20" cy="68" rx="17" ry="11" fill="#fff6b2"/><ellipse cx="70" cy="61" rx="17" ry="11" fill="#fff6b2"/>',
  film:'<path fill="#262741" d="M0 8h104v66H0z"/><path fill="#ffcf54" d="M40 20l33 21-33 21z"/><path stroke="#fff" stroke-width="4" stroke-dasharray="6 8" d="M4 15h96M4 67h96"/>',
  home:'<path fill="#ffe1a0" d="M16 39h71v43H16z"/><path fill="#bb4258" d="M0 43L51 0l53 43z"/><path fill="#324467" d="M26 49h15v15H26zm31 0h18v33H57z"/>'
};
const art={
  'dartmouth-archive':['photo','Ferry photo archive','#466e81'],
  'alderney-ferry':['ferry','Departure board','#6098ac'],
  'halifax-transit-ferry':['ferry','Harbour transit','#7974a8'],
  'halifax-map-layers':['map','Map layers','#506d92'],
  'chebucto-community-net':['globe','Community bulletin','#564a88'],
  'vancouver-community-network':['globe','Community access','#29635e'],
  'early-web-project':['globe','World Wide Web','#283e76'],
  'npr-text':['news','Text news','#963e55'],
  'demo-100000':['photo','Photo gallery','#8469a3'],
  'demo-1000000':['music','Stereo player','#81517c'],
  'demo-5000000':['film','Video player','#256271'],
  custom:['home','Home page builder','#5f6483']
};
export function illustration(key) {
  const [icon,label,bg]=art[key] || ['home','Web page','#425577'];
  // Only fixed labels from the artwork table enter this SVG.
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 182" shape-rendering="crispEdges">
    <defs><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><path fill="#fff" opacity=".25" d="M2 2h2v2H2z"/></pattern></defs>
    <path fill="${bg}" d="M0 0h480v182H0z"/><path fill="url(#dots)" d="M0 0h480v182H0z"/>
    <path fill="#171734" d="M46 25h400v144H46z"/><path fill="#e5e0d3" d="M39 18h400v144H39z"/>
    <path fill="#192b80" d="M44 23h390v22H44z"/><path fill="#ecebd9" d="M49 28h12v12H49zm357 0h19v12h-19z"/>
    <path fill="${bg}" d="M50 53h126v100H50z"/><g transform="translate(61 62)">${icons[icon]}</g>
    <text x="189" y="85" font-size="18" font-family="monospace" font-weight="bold" fill="#22245e">${label}</text>
    <path fill="#73747d" d="M190 100h221v4H190zm0 12h182v4H190zm0 12h208v4H190z"/>
    <path fill="#272fbb" d="M190 139h54v4h-54zm68 0h76v4h-76z"/>
  </svg>`;
  return {src:'data:image/svg+xml,'+encodeURIComponent(svg),alt:label+' in an illustrated retro window'};
}
