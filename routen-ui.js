{
const $=i=>document.getElementById(i),R=6371000,rad=Math.PI/180,C=Math.cos(47.54*rad);
let cur='lang',pos=null,watch=null,msg='';
const xy=([a,o])=>[o*rad*R*C,a*rad*R],dist=(a,b)=>{const p=xy(a),q=xy(b);return Math.hypot(p[0]-q[0],p[1]-q[1])};
const dm=(v,l,n)=>{let g=Math.floor(v),m=(v-g)*60;if(+m.toFixed(3)===60){g++;m=0}return `${String(g).padStart(n,'0')}° ${m.toFixed(3).padStart(6,'0').replace('.',',')}′ ${l}`};
function offTrack(p,r){let b=1e9;const P=xy(p);for(let i=1;i<r.length;i++){const A=xy(r[i-1]),B=xy(r[i]),d=[B[0]-A[0],B[1]-A[1]],t=Math.max(0,Math.min(1,((P[0]-A[0])*d[0]+(P[1]-A[1])*d[1])/(d[0]**2+d[1]**2)));b=Math.min(b,Math.hypot(P[0]-A[0]-t*d[0],P[1]-A[1]-t*d[1]))}return b}
function draw(){
  const S=$('rkarte'),w=S.clientWidth||361,h=Math.round(w*.92),r=ROUTEN.find(x=>x.id===cur),P=r.p.map(xy);
  const xs=P.concat(ANFAHRT.map(xy)).map(p=>p[0]),ys=P.map(p=>p[1]),top=xy([47.5445,9.68])[1];
  let x0=Math.min(...xs)-250,x1=Math.max(...xs)+350,y0=Math.min(...ys)-300,y1=Math.max(Math.max(...ys),top)+850;
  const k=Math.min(w/(x1-x0),h/(y1-y0)),mx=(x0+x1)/2,my=(y0+y1)/2,X=p=>{const q=xy(p);return [(w/2+(q[0]-mx)*k),(h/2-(q[1]-my)*k)]};
  const path=l=>'M'+l.map(p=>X(p).map(v=>v.toFixed(1)).join(' ')).join('L');
  const T=(p,t,o='')=>{const [a,b]=X(p);return `<text x="${a}" y="${b}" font-size="13" ${o}>${t}</text>`};
  S.style.height=h+'px';S.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const land=path(KARTE.ufer)+`L${w+3000} -3000L-3000 -3000Z`;
  let s=`<rect width="${w}" height="${h}" fill="var(--w1)"/><path d="${path(KARTE.t15)}" fill="none" stroke="var(--l1)" stroke-width="1.5"/>`+KARTE.t35.map(l=>`<path d="${path(l)}" fill="none" stroke="var(--l2)" stroke-width="2.5"/>`).join('')+
   `<path d="${path(KARTE.schon)}Z" fill="#b3261e" fill-opacity=".22" stroke="var(--no)" stroke-dasharray="5 4"/><path d="${land}" fill="var(--land)"/><path d="${path(KARTE.insel)}Z" fill="var(--land)"/>`+
   `<path d="${path(r.p)}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/><path d="${path(r.p)}" fill="none" stroke="#ff7a1a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
  const s0=ROUTEN[1].p[0];s+=`<path d="${path([...ANFAHRT,s0])}" fill="none" stroke="#1d0d00" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="${path([...ANFAHRT,s0])}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5"/>`;
  const last=r.p.length-1;r.p.forEach((p,i)=>{const [a,b]=X(p),e=i===0||i===last,start=false;if(r.namen[i]==='O1'||r.namen[i]==='W1')return;s+=`<circle cx="${a}" cy="${b}" r="${e||start?(r.ganz?12:11):r.ganz?2.5:4.5}" fill="${e||start?'#1d0d00':'#fff'}" stroke="#ff7a1a" stroke-width="2"/>`+(e||start?`<text x="${a}" y="${b+4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${r.namen[i][0]}</text>`:'')});
  {const [a,b]=X(ANFAHRT[0]);s+=`<circle cx="${a}" cy="${b}" r="12" fill="#ff7a1a" stroke="#1d0d00" stroke-width="2"/><text x="${a}" y="${b+4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#1d0d00">L</text>`}
  const ink='fill="var(--ink)" font-weight="600" text-anchor="middle"';
  s+=T([47.5462,9.6832],'Lindau',ink)+(cur!=='ost'?T([47.5558,9.6655],'Bad Schachen',ink):T([47.5535,9.7035],'Reutin',ink)+T([47.5455,9.7215],'Zech',ink));
  const bar=500*k;s+=`<path d="M12 ${h-14}h${bar}" stroke="var(--ink)" stroke-width="3"/><text x="${16+bar}" y="${h-9}" font-size="13" fill="var(--ink)">500 m</text>`;
  if(pos){const [a,b]=X(pos);if(a>0&&a<w&&b>0&&b<h)s+=`<circle cx="${a}" cy="${b}" r="15" fill="#1667ff" fill-opacity=".25"/><circle cx="${a}" cy="${b}" r="7" fill="#1667ff" stroke="#fff" stroke-width="2"/>`}
  S.innerHTML=s;
  document.querySelectorAll('#rwahl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===cur));
  $('rinfo').innerHTML=`<h3>${r.n}</h3><p>${r.txt}</p><p><b>${(r.schlepp+2*ANKM).toFixed(1).replace('.',',')} km</b> ab und bis Hafen Lindau, davon ${r.schlepp.toFixed(1).replace('.',',')} km Schleppen. Gesamtzeit etwa <b>${dauer(r.schlepp/4+2*ANKM/8)}</b> bei 4 km/h oder <b>${dauer(r.schlepp/3.5+2*ANKM/8)}</b> bei 3,5 km/h, An- und Heimfahrt mit 8 km/h gerechnet.</p>`;
  $('rpkt').innerHTML=r.ganz?'':r.p.map((p,i)=>`<li>${dm(p[0],'N',2)}, ${dm(p[1],'O',3)}</li>`).join('');
  $('rpth').textContent=r.ganz?'Die Wegpunkte stehen unter „West“ und „Ost“. L ist der Hafen Lindau, dein Start und Ziel.':'';$('rpos').textContent=pos?`${Math.round(Math.min(offTrack(pos,r.p),offTrack(pos,[...ANFAHRT,ROUTEN[1].p[0]]))).toLocaleString('de-DE')} m neben der Route. Nächstgelegener Punkt: ${[...r.p.map((p,i)=>[dist(pos,p),r.namen[i]]),[dist(pos,ANFAHRT[0]),'Hafen Lindau']].sort((a,b)=>a[0]-b[0])[0][1]}.`:msg;
}
const dauer=h=>{const m=Math.round(h*60);return m<60?m+' Minuten':`${Math.floor(m/60)} Std. ${m%60} Min`},NAME={lang:'Lang',west:'West',ost:'Ost'};
const gpx=r=>`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Petri Lindau" xmlns="http://www.topografix.com/GPX/1/1">\n<rte><name>Schleppen ${NAME[r.id]}</name>\n${(r.weg||r.p).map((p,i)=>`<rtept lat="${p[0]}" lon="${p[1]}"><name>${(r.wegNamen||r.namen)[i]}</name></rtept>`).join('\n')}\n</rte>\n</gpx>\n`;
$('rwahl').onclick=e=>{if(e.target.dataset.r){cur=e.target.dataset.r;draw()}};
$('rgps').onclick=()=>{
  if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null;pos=null;msg='';$('rgps').textContent='Meine Position zeigen';draw();return}
  if(!navigator.geolocation){msg='Dieses Gerät gibt keine Position weiter.';draw();return}
  msg='Suche Position …';$('rgps').textContent='Position ausschalten';draw();
  watch=navigator.geolocation.watchPosition(p=>{pos=[p.coords.latitude,p.coords.longitude];draw()},()=>{if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;pos=null;msg='Keine Position erhalten. Erlaube den Standort in den iPhone-Einstellungen.';$('rgps').textContent='Meine Position zeigen';draw()},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})};
$('rgpx').onclick=async()=>{const r=ROUTEN.find(x=>x.id===cur),f=new File([gpx(r)],`Schleppen-${NAME[r.id]}.gpx`,{type:'application/gpx+xml'});
  try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}catch{}};
if(window.PETRI_DEMO){$('rknopf').style.display='none';$('rdemo').hidden=false}
function sub(k){$('otiefe').hidden=k!=='tiefe';$('oroute').hidden=k!=='route';document.querySelectorAll('#osub button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===k));if(k==='route')draw()}
$('osub').onclick=e=>{if(e.target.dataset.s)sub(e.target.dataset.s)};
new ResizeObserver(()=>{if($('rkarte').clientWidth)draw()}).observe($('rkarte').parentNode);
sub(window.PETRI_DEMO?'route':'tiefe');
}
