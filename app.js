{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DEMO=window.PETRI_DEMO, now=()=>DEMO?new Date(DEMO.now):new Date();
const num=s=>{const v=parseFloat(String(s).replace(',','.'));return isFinite(v)?v:null};
const de=(v,n=0)=>v==null||!isFinite(v)?'–':v.toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n});
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes()), dm=d=>d.getDate()+'.'+(d.getMonth()+1)+'.';
const mem={}, load=(k,f)=>{try{const v=localStorage.getItem('petri.'+k);return v?JSON.parse(v):mem[k]??f}catch{return mem[k]??f}};
const save=(k,v)=>{mem[k]=v;try{localStorage.setItem('petri.'+k,JSON.stringify(v));return true}catch{return false}};
const ZERO=391.89;
let D=DEMO?DEMO.data:load('cache2',{}), catches=load('catches',[]), spots=load('spots',[]), set=load('set',{draft:70,clar:'klar',off:0}), W=null;

async function get(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(u,{signal:c.signal,cache:'no-store'});if(!r.ok)throw r.status;return await r.json()}finally{clearTimeout(t)}}
// Bright Sky füllt Lücken mit fernen Stationen (z. B. Hochgratbahn, 1720 m). Wind nur aus Lindau und Umgebung übernehmen.
function localWind(x,src){
  const ok=k=>{const s=(src||[]).find(s=>s.id===(x.fallback_source_ids?.[k]??x.source_id));return !!s&&(s.observation_type==='forecast'||s.distance<=10000&&Math.abs(s.height-400)<=150)};
  const y={...x,ps:x.fallback_source_ids?.pressure_msl??x.source_id};for(const k of Object.keys(y))if(/^wind_/.test(k)&&!ok(k))y[k]=null;return y}
async function refresh(){
  if(DEMO){draw();return}
  const n=new Date(),q='lat=47.552&lon=9.69',B='https://api.brightsky.dev/',P='https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/KONSTANZ/W/';
  const iso=h=>encodeURIComponent(new Date(+n+h*36e5).toISOString());
  const r=await Promise.allSettled([get(B+'current_weather?'+q),get(`${B}weather?${q}&date=${iso(-6)}&last_date=${iso(36)}`),get(B+'alerts?'+q),get(P+'measurements.json?start=P7D')]);
  const ok=i=>r[i].status==='fulfilled';
  if(ok(0)){D.cur=localWind(r[0].value.weather,r[0].value.sources);D.station=r[0].value.sources?.find(s=>s.id===D.cur.source_id)?.station_name}
  if(ok(1)){D.fc=r[1].value.weather.map(x=>localWind(x,r[1].value.sources));D.fcAt=+n}
  if(ok(2)){D.al=r[2].value.alerts;D.alAt=+n}
  if(ok(3)&&r[3].value.length){const v=r[3].value;D.lv=v.filter((_,i)=>i%8===0||i===v.length-1).map(x=>[+new Date(x.timestamp),x.value])}
  save('cache2',D);draw();
}
function calc(){
  const n=now(),fc=(D.fc||[]).map(x=>({...x,t:new Date(x.timestamp)})),fut=fc.filter(x=>x.wind_speed!=null&&x.t>=+n-36e5&&x.t<=+n+12*36e5);
  const c=D.cur&&n-new Date(D.cur.timestamp)<2.5*36e5?D.cur:null, near=fc.reduce((b,x)=>!b||Math.abs(x.t-n)<Math.abs(b.t-n)?x:b,null);
  const fresh=fut.length>=3&&(DEMO||n-D.fcAt<6*36e5);
  const g=x=>x.wind_gust_speed??(x.wind_speed==null?0:x.wind_speed*1.5);
  const next=fut.filter(x=>x.t<=+n+6*36e5);
  let lvl=0,src='',peak=0,warned=false,wd=270;
  next.forEach(x=>{peak=Math.max(peak,g(x))});
  if(c)peak=Math.max(peak,c.wind_gust_speed_10||0);
  lvl=gustLevel(peak);
  const al=(D.al||[]).filter(a=>(!a.expires||new Date(a.expires)>n));
  al.forEach(a=>{
    const ev=(a.event_de||'').toUpperCase();
    if(!/WIND|STURM|ORKAN|BÖEN|GEWITTER/.test(ev)||new Date(a.onset||a.effective)>+n+6*36e5)return;
    const m=/(\d{2,3})(?:\s*km\/h)?(?:\s*(?:und|bis|-)\s*(\d{2,3}))?\s*km\/h/.exec(a.description_de||'');
    let k=m?Math.max(+m[1],+(m[2]||0)):46, l=Math.max(gustLevel(k),/GEWITTER/.test(ev)?2:1);
    if(l>=lvl&&k>=peak){src=a.headline_de;peak=Math.max(peak,k);warned=true;const r=/(nordwest|nordost|südwest|südost|west|ost|nord|süd)licher/i.exec(a.description_de||'');wd={nordwest:315,nordost:45,südwest:225,südost:135,west:270,ost:90,nord:0,süd:180}[r?.[1].toLowerCase()]??270} lvl=Math.max(lvl,l);
  });
  let wmax=next.reduce((b,x)=>{const h=wave(x.wind_speed||0,x.wind_direction||0);return h>b?h:b},0);
  if(warned)wmax=Math.max(wmax,wave(peak*.65,wd));
  const wo=c?.wind_speed_10!=null, fw=fut[0], spd=wo?c.wind_speed_10:fw?.wind_speed, dir=wo?c.wind_direction_10:fw?.wind_direction, gust=wo?c.wind_gust_speed_10:fw?.wind_gust_speed;
  const p1=c?.pressure_msl??near?.pressure_msl, dp=pressureTrend(fc,n);
  const [a,b,up,down]=window_(n), cloud=c?.cloud_cover??near?.cloud_cover, wet=c?.precipitation_10!=null?c.precipitation_10>0:(near?.precipitation||0)>.05;
  const dusk=Math.abs(n-up)<45*6e4||Math.abs(n-down)<45*6e4||n<up||n>down;
  const light=dusk?'daemmer':(cloud==null||cloud>70||wet)?'trueb':'hell';
  return {n,c,wo,near,fut,fresh,lvl,peak,src,al,wmax,spd,dir,gust,p1,dp,a,b,up,down,cloud,wet,light,g,temp:c?.temperature??near?.temperature};
}
const TITLES=['Ruhig auf dem See','Frischer Wind','Starkwind möglich','Sturmgefahr, nicht rausfahren'];
function draw(){
  W=calc();const w=W;
  $('stamp').textContent=DEMO?DEMO.label:D.fcAt?'Stand '+dm(new Date(D.fcAt))+' '+hm(new Date(D.fcAt)):'Noch keine Daten';
  const bar=$('bar');bar.className='';
  if(!w.fresh){$('state').textContent='Keine aktuellen Winddaten';$('why').textContent='Prüfe die Verbindung und die Sturmwarnleuchten, bevor du rausfährst.'}
  else{
    $('state').textContent=TITLES[w.lvl];
    $('why').textContent=`Böen bis ${de(w.peak)} km/h (Windstärke ${bft(w.peak)}) in den nächsten sechs Stunden, Wellen vor Lindau ${waveTxt(w.wmax).replace(" ","\u00a0")}.`;
    if(w.lvl>=2){bar.className='on';bar.textContent=w.src||(w.lvl===3?'Sturmböen in der Vorhersage':'Starkwind in der Vorhersage')}
  }
  if(DEMO){bar.className='on';bar.textContent='Vorschau: feste Messwerte vom 24.12.2026, keine Live-Daten'}
  scene(w.fresh?w.wmax:0);
  const L=level(), tr=w.dp==null?'':Math.abs(w.dp)<1?'gleichbleibend':w.dp>0?'steigend':'fallend';
  $('fig').innerHTML=[
    [w.spd==null?'–':de(w.spd)+' km/h',`Wind aus ${w.dir==null?'–':wdir(w.dir)}${w.wo?', gemessen '+hm(new Date(w.c.timestamp)):', Vorhersage'}`],
    [w.fresh?waveTxt(w.wmax):'–','Wellen bis, nächste 6 Std., geschätzt'],
    [w.p1?Math.round(w.p1)+' hPa':'–','Luftdruck '+tr],
    [w.temp==null?'–':de(w.temp,1)+' °C',w.cloud==null?'Luft':w.wet?'Luft, etwas Regen':w.cloud>70?'Luft, bedeckt':w.cloud>30?'Luft, wolkig':'Luft, sonnig'],
    [L?de(L.cm)+' cm':'–','Pegel Kleiner See'],
    [hm(w.a)+'–'+hm(w.b),'Angelzeit heute']].map(([a,b])=>`<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('');
  const alOld=!DEMO&&(!D.alAt||w.n-D.alAt>3*36e5);
  $('alerts').innerHTML=(alOld?'<p class="note">Amtliche Warnungen konnten nicht aktualisiert werden.</p>':'')+w.al.map(a=>`<div class="warn"><b>${esc(a.headline_de)}</b><br>${esc(a.description_de)}<br><span class="note">${esc(when(a))}</span></div>`).join('');
  $('hours').innerHTML=w.fut.map(x=>{const v=w.g(x);return `<div class="h l${gustLevel(v)}"><span>${hm(x.t)}</span><i style="width:${Math.min(100,v/80*100).toFixed(1)}%"></i><span>${de(v)} km/h ${wdir(x.wind_direction||0)}</span></div>`}).join('')||'<p class="note">Keine Vorhersage geladen.</p>';
  const go=ranked().filter(f=>!isClosed(f,w.n)&&f.m[w.n.getMonth()]>0).slice(0,3);
  $('today').innerHTML=(trollBan(w.n)?'<p><b class="no">Schleppangeln ist gesperrt</b> bis 10. Januar, 12 Uhr. Heute geht nur Werfen, Vertikalangeln oder Ansitz.</p>':'')+go.map(f=>{const t=f.t[season(w.n)];return `<div><h3>${esc(f.n)}</h3><p>${esc(t[1])}, ${esc(t[0])}</p>${f.natural?'':cols(f)}</div>`}).join('');
  drawLevel();drawFish();drawCatches();hint();
}
const waveTxt=h=>h<.1?'unter 10 cm':h<1?de(Math.round(h*20)*5)+' cm':de(h,1)+' m';
const when=a=>{const f=s=>{const d=new Date(s);return dm(d)+' '+hm(d)};return `Gültig ${f(a.onset||a.effective)}${a.expires?' bis '+f(a.expires):''}`};
function scene(h){
  const A=Math.min(15,2+h*13),L=190,y=94,p=k=>{let s=`M-20 150L-20 ${y+k*16}`;for(let x=-20;x<=780;x+=10)s+=`L${x} ${(y+k*16+Math.sin((x+k*70)/L*6.283)*A*(1-k*.2)).toFixed(1)}`;return s+'L780 150Z'};
  const bx=380,by=y+Math.sin(bx/L*6.283)*A,rot=Math.atan(Math.cos(bx/L*6.283)*A*6.283/L)*32;
  $('scene').innerHTML=`<path d="M0 92L60 60 120 78 190 38 260 70 330 44 410 80 500 34 570 66 650 42 760 84V150H0Z" fill="#fff" opacity=".13"/><path d="${p(0)}" fill="#3f98a6"/><g transform="translate(${bx} ${by}) rotate(${rot.toFixed(1)})"><path d="M-62-14H58L74-24 60 8H-52Q-62 4-62-14Z" fill="#e9eef0"/><path d="M-62-14H58L74-24 72-19 58-9H-61Z" fill="#8fa0a6"/><path d="M-6-14V-38H20L30-14Z" fill="#dfe8ea"/><path d="M4-18V-33H17L23-18Z" fill="#0b4f5c"/><path d="M-50-14L-86-62" stroke="#fff" stroke-width="2"/><path d="M-86-62L-128 14" stroke="#fff" stroke-width=".8"/><rect x="-70" y="-20" width="10" height="24" rx="2" fill="#ff7a1a"/></g><path d="${p(1)}" fill="#24788a"/><path d="${p(2)}" fill="#125a69"/>`;
}
// Pegel
function level(){const l=D.lv?.at(-1);if(!l)return null;return {t:new Date(l[0]),cm:l[1]+(set.off||0),k:l[1],old:now()-l[0]>6*36e5}}
function drawLevel(){
  const L=level();
  if(!L){$('lvl').textContent='–';$('lvl2').textContent='Pegel konnte nicht geladen werden.'}
  else{
    $('lvl').textContent=de(L.cm)+' cm';
    const p=D.lv.find(x=>Math.abs(L.t-x[0]-864e5)<3*36e5), q=D.lv.find(x=>Math.abs(L.t-x[0]-6.9*864e5)<864e5/2), s=v=>(v>0?'+':v<0?'−':'±')+Math.abs(Math.round(v))+' cm';
    $('lvl2').textContent=`${de(ZERO+L.cm/100,2)} m über Null, Stand ${dm(L.t)} ${hm(L.t)}. ${set.off||set.cal?'Mit dem Pegel Lindau abgeglichen.':'Umgerechnet vom Pegel Konstanz.'}${p?' Seit gestern '+s(L.k-p[1])+'.':''}${q?' Seit einer Woche '+s(L.k-q[1])+'.':''}${L.old?' Achtung, der Wert ist veraltet.':''}`;
  }
  const v=D.lv||[],T=$('trend');
  if(v.length>6&&v.at(-1)[0]-v[0][0]>20*36e5){
    T.style.display='';const w=T.clientWidth||340,o=set.off||0,a=Math.min(...v.map(x=>x[1]))-1,b=Math.max(...v.map(x=>x[1]))+1,X=t=>(t-v[0][0])/(v.at(-1)[0]-v[0][0])*w,Y=z=>105-(z-a)/(b-a)*85;
    T.setAttribute('viewBox',`0 0 ${w} 130`);T.innerHTML=`<path d="M0 110L${v.map(x=>X(x[0]).toFixed(1)+' '+Y(x[1]).toFixed(1)).join('L')}L${w} 110Z" fill="var(--link)" opacity=".25"/><path d="M${v.map(x=>X(x[0]).toFixed(1)+' '+Y(x[1]).toFixed(1)).join('L')}" fill="none" stroke="var(--link)" stroke-width="2.5"/><g font-size="13" fill="var(--soft)"><text x="0" y="126">${dm(new Date(v[0][0]))}</text><text x="${w}" y="126" text-anchor="end">heute</text><text x="0" y="14">${de(a+1+o)} bis ${de(b-1+o)} cm</text></g>`;
  }else T.style.display='none';
  if(document.activeElement!==$('draft'))$('draft').value=set.draft;
  $('spots').innerHTML=spots.map((s,i)=>{const d=L?s.d+(L.cm-s.cm)/100:null,k=d==null?null:d*100-set.draft;return `<div class="spot"><div><h3>${esc(s.n)}</h3><p class="note" style="margin:2px 0">Gemessen ${de(s.d,2)} m am ${esc(s.at)}</p>${k==null?'':`<b class="${k<30?'no':'ok'}">${k<=0?'Zu flach für dein Boot':de(k)+' cm unter dem Rumpf'+(k<30?', knapp':'')}</b>`}</div><div style="text-align:right"><b style="font-size:26px">${de(d,2)} m</b><br><button data-ds="${i}">Löschen</button></div></div>`}).join('')||'<p>Noch keine Stelle gespeichert.</p>';
}
$('spotf').onsubmit=e=>{e.preventDefault();const L=level(),d=num($('sdepth').value);if(d==null||d<=0||!L||L.old){$('calmsg').textContent=!L||L.old?'Ohne aktuellen Pegel lässt sich die Stelle nicht speichern.':'Bitte eine Tiefe in Metern eintragen.';return}spots.push({n:$('sname').value.trim(),d,cm:L.cm,at:dm(now())+now().getFullYear()});save('spots',spots);e.target.reset();drawLevel()};
$('spots').onclick=e=>{const i=e.target.dataset.ds;if(i==null)return;if(!e.target.dataset.s){e.target.dataset.s=1;e.target.textContent='Wirklich?';return}spots.splice(i,1);save('spots',spots);drawLevel()};
$('draft').oninput=e=>{const v=num(e.target.value);if(v>0){set.draft=v;save('set',set);drawLevel()}};
$('calf').onsubmit=e=>{e.preventDefault();const L=level(),v=num($('cal').value);if(!L){$('calmsg').textContent='Es ist noch kein Pegel geladen.';return}const off=v==null?NaN:Math.round((v-ZERO)*100-L.k);if(!(Math.abs(off)<=40)){$('calmsg').textContent='Der Wert passt nicht. Erwartet wird etwas wie '+de(ZERO+L.k/100,2)+'.';return}const diff=off-(set.off||0);spots.forEach(s=>s.cm+=diff);save('spots',spots);set.off=off;set.cal=1;save('set',set);$('calmsg').textContent=`Abgeglichen: Lindau liegt ${off===0?'gleich wie':Math.abs(off)+' cm '+(off>0?'über':'unter')} Konstanz.`;drawLevel();draw()};
// Fische
function ranked(){const m=now().getMonth();return [...FISH].sort((a,b)=>isClosed(a,now())-isClosed(b,now())||b.m[m]-a.m[m])}
function cols(f){return (SPEC[f.id]||COL[W.light][set.clar]).map(([n,c])=>`<span class="sw"><i style="background:${c}"></i>${n}</span>`).join('')}
function mine(f){const r=advise(catches,f.id,query(null)),a=[r.v.v&&de(r.v.v,1)+' km/h',r.pb.v&&de(Math.round(r.pb.v/10)*10)+' g Blei',r.bait&&esc(r.bait)].filter(Boolean);return a.length?`<dt>Deine Fänge</dt><dd>${a.join(', ')}</dd>`:''}
function drawFish(){
  const open=new Set([...document.querySelectorAll('details.f[open]')].map(x=>x.dataset.id)),n=now(),S=season(n);
  document.querySelectorAll('#clar button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===set.clar));
  $('light').textContent='Licht gerade: '+({hell:'sonnig, Faustregel: helle und silberne Köder',trueb:'bedeckt, Faustregel: dunkle Köder mit klarem Umriss',daemmer:'Dämmerung oder Nacht, Faustregel: dunkle Umrisse und Leuchtköder'})[W.light]+'. In der Tiefe zählt der Kontrast mehr als die Farbe, Rot verschwindet zuerst. Wissenschaftlich belegt sind die Farbtipps nicht: In einer finnischen Studie an 16 Seen machte die Köderfarbe beim Hecht keinen messbaren Unterschied.';
  $('fishlist').innerHTML=ranked().map(f=>{const s=status(f,n),t=f.t[S],r=f.m[n.getMonth()];
    const row=(a,b)=>b?`<dt>${a}</dt><dd>${b}</dd>`:'';
    return `<details class="f" data-id="${f.id}"${open.has(f.id)?' open':''}><summary><h3>${esc(f.n)}</h3><b class="${s.open?'ok':'no'}">${s.open?'Offen':'Geschont'}</b><span class="sub">${esc(s.txt)}</span><span class="sub">${f.size?'ab '+f.size+' cm':'kein Schonmaß'}</span></summary><dl>${row('Schonzeit',f.felchen&&n<F27?'2026 ganzjährig, ab 2027 '+span(f.closed):f.closed?span(f.closed):'keine')}${row('Pro Tag',f.limit?'höchstens '+f.limit:'')}${s.open?row('Aussicht',['gering','mäßig','gut','sehr gut'][r])+(t[0]==='–'?'':row('Tiefe',t[0])+row('Köder',t[1])+(f.natural?row('Farbe','bei Naturködern zweitrangig'):row('Farbe',cols(f)))+(f.v?row('Schleppen',trollBan(n)?'gesperrt bis 10.1., 12 Uhr':f.v):'')+mine(f)):''}${row('Wichtig',[f.land,f.note,f.felchen&&n.getFullYear()>2028?'Diese Felchenregel war bis Ende 2028 angekündigt. Bitte neu prüfen.':''].filter(Boolean).join(' '))}</dl></details>`}).join('');
}
$('clar').onclick=e=>{const c=e.target.dataset.c;if(c){set.clar=c;save('set',set);draw()}};
// Fangbuch
$('cfish').innerHTML=FISH.map(f=>`<option value="${f.id}">${f.n}</option>`).join('')+'<option value="x">Andere Art (in Notiz)</option>';
const fish=id=>FISH.find(f=>f.id===id), name=c=>fish(c.f)?.n||'Andere Art';
const cTime=()=>$('ctime').value?new Date($('ctime').value):now();
const dayCount=(id,t)=>catches.filter(c=>c.f===id&&new Date(c.t).toDateString()===t.toDateString()).reduce((a,c)=>a+c.n,0);
function hint(){
  const f=fish($('cfish').value),t=cTime(),l=num($('clen').value),H=$('hint'),bad=[];
  if(!f){H.textContent='';return}
  if(isClosed(f,t))bad.push('Schonzeit: dieser Fisch darf nicht entnommen werden.');
  if(f.size&&l!=null&&l<f.size)bad.push(`Untermaßig: ${de(l,l%1?1:0)} cm, erlaubt ab ${f.size} cm.`);
  const n=dayCount(f.id,t);if(f.limit&&n+(num($('cn').value)||1)>f.limit)bad.push(`Tagesgrenze: ${n} von ${f.limit} schon eingetragen.`);
  H.className='wide '+(bad.length?'no':'ok');
  H.textContent=bad.length?bad.join(' '):f.size?`Schonmaß ${f.size} cm`+(l!=null?', passt.':'.'):f.limit?`Heute ${n} von ${f.limit}.`:'Kein Schonmaß.';
}
$('cf').oninput=()=>{hint();save('draft2',FORM.map(i=>$(i).value))};
const FORM=['cfish','clen','cwt','cn','cdep','cspd','clead','cbait','ccol','cplace','ctime','cnote'];
load('draft2',[]).forEach((v,i)=>{if(FORM[i]&&v)$(FORM[i]).value=v});
$('cf').onsubmit=e=>{e.preventDefault();hint();
  const n=Math.round(num($('cn').value)||0);if(n<1){$('msg').textContent='Bitte mindestens ein Stück eintragen.';return}
  const t=cTime(),now_=Math.abs(t-now())<36e5,L=level(),v=i=>$(i).value.trim(),bad=$('hint').className.includes('no')?$('hint').textContent:'';
  catches.unshift({id:Date.now(),f:$('cfish').value,t:+t,l:num(v('clen')),g:num(v('cwt')),n,d:num(v('cdep')),v:num(v('cspd')),pb:num(v('clead')),k:now_&&W.fresh?cond():{cl:now_?set.clar:null},b:v('cbait'),c:v('ccol'),o:v('cplace'),x:v('cnote'),bad,
    w:now_&&W.fresh?`Wind ${de(W.spd)} km/h ${wdir(W.dir||0)}, ${W.p1?Math.round(W.p1):'–'} hPa, ${de(W.temp)} °C`:'',p:now_&&L?L.cm:null});
  catches.sort((a,b)=>b.t-a.t);const s=save('catches',catches);
  $('msg').textContent=s?'Gespeichert. Jetzt noch ins Papier-Fangbuch.':'Nur bis zum Schließen gemerkt: Dieses Gerät erlaubt kein Speichern.';
  ['clen','cwt','cnote','ctime'].forEach(i=>$(i).value='');$('cn').value=1;save('draft2',FORM.map(i=>$(i).value));drawCatches();hint()};
const line=c=>{const d=new Date(c.t);return [`${dm(d)}${d.getFullYear()} ${hm(d)}`,name(c),c.n+' Stück',c.l!=null&&de(c.l,c.l%1?1:0)+' cm',c.g!=null&&de(c.g)+' g',c.o,c.b&&'Köder '+c.b+(c.c?' '+c.c:''),c.d!=null&&de(c.d)+' m tief',c.v!=null&&de(c.v,1)+' km/h',c.pb!=null&&de(c.pb)+' g Blei',c.x].filter(Boolean).join(', ')};
const cond=()=>({li:W.light,cl:set.clar,wi:W.spd??null,pr:W.dp==null?null:W.dp>1?1:W.dp<-1?-1:0});
$('tfish').innerHTML=FISH.map(f=>`<option value="${f.id}">${f.n}</option>`).join('');$('tfish').value=load('tfish','hecht');
$('tfish').onchange=()=>{save('tfish',$('tfish').value);drawTip()};$('tdep').oninput=drawTip;
const query=d=>({month:now().getMonth(),d,...(W.fresh?cond():{cl:set.clar})});
function drawTip(){
  const f=fish($('tfish').value),r=advise(catches,f.id,query(num($('tdep').value))),n=now();
  const val=(e,u,k)=>e.v?`<b>${k?de(e.v,1):de(Math.round(e.v/10)*10)} ${u}</b><span>${k?'Tempo':'Blei'}, bei ähnlichen Fängen ${de(e.lo,k)} bis ${de(e.hi,k)}</span>`:`<b>–</b><span>${k?'Tempo':'Blei'}: ${e.n<3?`noch ${3-e.n} ${3-e.n===1?'Fang':'Fänge'} mit Angabe nötig`:'noch keine Fänge unter ähnlichen Bedingungen'}</span>`;
  const used=Math.max(r.v.used||0,r.pb.used||0);
  $('tip').innerHTML=(isClosed(f,n)?`<p class="no">${esc(f.n)}: ${esc(status(f,n).txt)}.</p>`:'')+(trollBan(n)?'<p class="no">Schleppangeln ist bis 10. Januar, 12 Uhr, gesperrt.</p>':'')+
  `<div class="fig"><div>${val(r.v,'km/h',1)}</div><div>${val(r.pb,'g',0)}</div></div>`+
  (r.bait?`<p>Köder, der dabei am besten lief: <b>${esc(r.bait)}</b></p>`:'')+
  (!r.v.v&&f.v?`<p>Startwert fürs Tempo: ${f.v}.</p>`:'')+
  `<p class="note">${used?`Stützt sich auf ${used} ähnliche Fänge. ${used<8?'Das ist erst eine grobe Richtung.':used<20?'Das ist schon brauchbar.':'Das ist gut gestützt.'} `:''}Verglichen werden Jahreszeit, Licht, Sicht, Wind, Luftdruck und Tiefe. Die App kennt nur Fänge, keine Fahrten ohne Biss.</p>`;
}
function drawCatches(){
  drawTip();
  $('catches').innerHTML=catches.map(c=>{const d=new Date(c.t);return `<div class="c ${c.done?'done':''}"><h3>${c.n>1?c.n+' × ':''}${esc(name(c))}</h3><b>${[c.l!=null&&de(c.l,c.l%1?1:0)+' cm',c.g!=null&&de(c.g)+' g'].filter(Boolean).join(' · ')}</b><p class="note" style="grid-column:1/-1;margin:0">${dm(d)}${d.getFullYear()} ${hm(d)}${[c.o,[c.b,c.c].filter(Boolean).join(' '),c.d!=null&&de(c.d)+' m tief',c.v!=null&&de(c.v,1)+' km/h',c.pb!=null&&de(c.pb)+' g Blei',c.w,c.p!=null&&'Pegel '+de(c.p)+' cm',c.x].filter(Boolean).map(x=>' · '+esc(x)).join('')}</p>${c.bad?`<p class="no" style="grid-column:1/-1">${esc(c.bad)}</p>`:''}<div class="row"><button data-k="${c.id}">${c.done?'Übertragen ✓':'Als übertragen abhaken'}</button><button data-del="${c.id}">Löschen</button></div></div>`}).join('')||'<p>Noch kein Fang eingetragen. Petri Heil!</p>';
  const m={};catches.forEach(c=>{if(c.c){const k=name(c)+'|'+c.c.trim().toLowerCase();m[k]=(m[k]||0)+c.n}});
  const top=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,3);
  $('best').innerHTML=catches.length>=3&&top.length?`<h3>Deine besten Farben bisher</h3><p>${top.map(([k,n])=>{const[a,b]=k.split('|');return `${esc(a)}: ${esc(b)} (${n})`}).join('<br>')}</p>`:'';
}
$('catches').onclick=e=>{const b=e.target,k=b.dataset.k,x=b.dataset.del;
  if(k){const c=catches.find(c=>c.id==k);c.done=!c.done}
  else if(x){if(!b.dataset.s){b.dataset.s=1;b.textContent='Wirklich löschen?';return}catches=catches.filter(c=>c.id!=x)}else return;
  save('catches',catches);drawCatches();hint()};
async function copy(t,m,ok){try{await navigator.clipboard.writeText(t);m.textContent=ok}catch{m.textContent='Kopieren wurde vom Gerät abgelehnt.'}}
$('copy').onclick=()=>{const o=catches.filter(c=>!c.done);o.length?copy(o.map(line).join('\n'),$('msg'),o.length+' offene Fänge kopiert.'):$('msg').textContent='Es ist nichts offen.'};
const cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
$('csv').onclick=()=>copy([['Datum','Zeit','Fisch','Stück','Länge cm','Gewicht g','Ort','Köder','Farbe','Tiefe m','Tempo km/h','Blei g','Wetter','Pegel cm','Notiz','Übertragen'],...catches.map(c=>{const d=new Date(c.t);return [`${dm(d)}${d.getFullYear()}`,hm(d),name(c),c.n,c.l==null?'':de(c.l,1),c.g,c.o,c.b,c.c,c.d==null?'':de(c.d,1),c.v==null?'':de(c.v,1),c.pb,c.w,c.p,c.x,c.done?'ja':'nein']})].map(r=>r.map(cell).join(';')).join('\n'),$('msg'),'Tabelle kopiert. In Excel oder OpenOffice einfügen, Trennzeichen Semikolon.');
// Mehr
$('rules').innerHTML=RULES.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('');
$('bk').onclick=()=>copy(JSON.stringify({petri:1,catches,spots,set}),$('bmsg'),'Sicherung kopiert. Zum Beispiel in die Notizen einfügen.');
$('rsb').onclick=()=>{try{const b=JSON.parse($('rs').value);if(b.petri!==1||!Array.isArray(b.catches)||!Array.isArray(b.spots))throw 0;
  const C=b.catches.filter(c=>c&&Number.isFinite(c.id)&&Number.isFinite(c.t)&&Number.isFinite(c.n)).map(c=>({...c,l:Number.isFinite(c.l)?c.l:null,g:Number.isFinite(c.g)?c.g:null,d:Number.isFinite(c.d)?c.d:null,v:Number.isFinite(c.v)?c.v:null,pb:Number.isFinite(c.pb)?c.pb:null,k:c.k&&typeof c.k==='object'?c.k:{},p:Number.isFinite(c.p)?c.p:null,b:String(c.b??''),c:String(c.c??'')})),ids=new Set(catches.map(c=>c.id)),add=C.filter(c=>!ids.has(c.id));
  catches=[...catches,...add].sort((a,b)=>b.t-a.t);const have=new Set(spots.map(s=>s.n));spots.push(...b.spots.filter(s=>s&&Number.isFinite(s.d)&&Number.isFinite(s.cm)&&!have.has(s.n)));
  save('catches',catches);save('spots',spots);$('rs').value='';$('bmsg').textContent=add.length+' Fänge übernommen.';draw()}catch{$('bmsg').textContent='Das ist keine gültige Sicherung.'}};
$('live').hidden=!!DEMO;
$('say').onclick=()=>{const s=window.speechSynthesis;if(!s)return;if(s.speaking){s.cancel();return}
  const w=W,L=level(),o=ranked().filter(f=>!isClosed(f,w.n)&&f.m[w.n.getMonth()]>0).slice(0,3).map(f=>f.n.replace(/ \(.*/,''));
  const u=new SpeechSynthesisUtterance(`${$('state').textContent}. ${$('why').textContent.replace('km/h','Kilometer pro Stunde')} ${w.al.map(a=>a.headline_de).join('. ')}. ${L?`Pegel im Kleinen See ${Math.round(L.cm)} Zentimeter.`:''} Aussichtsreich sind ${o.join(', ')}. ${trollBan(w.n)?'Schleppangeln ist gesperrt.':''} ${w.light==='hell'?'Helle Köder nehmen.':'Dunkle Köder nehmen.'}`);
  u.lang='de-DE';s.speak(u)};
function tab(){const t=['heute','pegel','fische','orte','buch','mehr'].includes(location.hash.slice(1))?location.hash.slice(1):'heute';
  document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==t);document.querySelectorAll('nav button').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  document.querySelector('header').hidden=t!=='heute';scrollTo(0,0);if(t==='pegel')drawLevel()}
document.querySelector('nav').onclick=e=>{const t=e.target.dataset.t;if(t){location.hash=t;tab()}};
addEventListener('hashchange',tab);
draw();tab();refresh();
if(!DEMO){setInterval(refresh,6e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden){draw();refresh()}});
  navigator.storage?.persist?.();
  // Neue Fassung beim Öffnen und beim Zurückkehren suchen, dann einmal neu laden (nicht mitten in einer Eingabe).
  if('serviceWorker' in navigator){const sw=navigator.serviceWorker,had=!!sw.controller;let due=false,done=false;
    const go=()=>{if(!due||done||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;done=true;location.reload()};
    sw.addEventListener('controllerchange',()=>{if(had){due=true;go()}});document.addEventListener('focusout',()=>setTimeout(go,300));
    sw.register('sw.js',{updateViaCache:'none'}).then(r=>{const chk=()=>r.update().catch(()=>{});
      document.addEventListener('visibilitychange',()=>{if(!document.hidden){chk();go()}});
      $('upd').onclick=async()=>{$('updmsg').textContent='Suche …';try{await r.update();$('updmsg').textContent=r.installing||r.waiting?'Neue Fassung gefunden, wird geladen …':'Du hast die neueste Fassung.'}catch{$('updmsg').textContent='Keine Verbindung. Versuch es später noch einmal.'}}}).catch(()=>{})}}
}
