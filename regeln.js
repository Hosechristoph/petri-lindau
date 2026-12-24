// Regeln: Bodenseefischereiverordnung Bayern (BoFiV) §§ 5, 15, 20, Stand 24.12.2026,
// inkl. Änderung GVBl. 2026 S. 716 (ab 01.01.2027). Zeiträume: [Monat, Tag, Monat, Tag], jeweils 12 Uhr.
// m = Fangaussicht je Monat (0 bis 3), Erfahrungswerte.
const FISH = [
  {id:'hecht', n:'Hecht', size:0, m:[2,2,1,1,2,3,2,2,3,3,3,2],
   t:{w:['8–20 m an Kanten','Langsam geführter Gummifisch, großer Wobbler, Köderfisch'],f:['1–6 m, Schilf und Krautkanten','Blinker, Gummifisch, flach laufender Wobbler'],s:['4–12 m am Krautrand und an der Halde','Gummifisch, Wobbler, Blinker'],h:['3–12 m, Futterfischen folgen','Großer Gummifisch, Wobbler, Köderfisch']}, v:'3–5 km/h'},
  {id:'zander', n:'Zander', closed:[4,1,5,31], size:40, m:[1,1,1,0,0,3,2,2,3,3,2,1],
   t:{w:['12–25 m, grundnah','Kleiner Gummifisch, sehr langsam'],f:['4–12 m, trübe Bereiche','Schlanker Gummifisch'],s:['5–15 m, morgens und abends flacher','Schlanker Gummifisch, tief laufender Wobbler'],h:['8–20 m, grundnah','Gummifisch 10–14 cm, Köderfisch']}, v:'2,5–4 km/h'},
  {id:'barsch', n:'Barsch (Kretzer)', closed:[4,20,5,10], size:0, limit:30, m:[1,1,2,1,2,3,3,3,3,3,2,1],
   land:'Gefangene Barsche müssen mitgenommen werden, vom 10. Mai bis 15. September erst ab 13 cm.',
   t:{w:['15–35 m, grundnah','Hegene mit Nymphen, kleiner Gummifisch'],f:['3–10 m, Häfen und Halde','Kleiner Gummifisch, Spinner'],s:['4–12 m, unter Futterfischschwärmen','Hegene, Dropshot, kleiner Spinner'],h:['8–20 m','Hegene, Dropshot, kleiner Gummifisch']}},
  {id:'felchen', n:'Felchen', felchen:1, closed:[8,31,5,1], size:0, limit:3, m:[0,0,0,0,3,3,3,2,0,0,0,0],
   land:'Gefangene Felchen müssen mitgenommen und sofort ins Fangbuch eingetragen werden.',
   t:{w:['–','–'],f:['8–20 m im Freiwasser','Hegene mit feinen Nymphen'],s:['10–25 m im Freiwasser, Schwarm am Echolot suchen','Hegene mit feinen Nymphen'],h:['–','–']}},
  {id:'seeforelle', n:'Seeforelle', closed:[11,1,1,10], size:60, m:[3,3,3,3,2,1,1,1,1,2,0,0],
   note:'Gilt auch für andere Forellen außer der Regenbogenforelle.',
   t:{w:['0–10 m, oft knapp unter der Oberfläche','Schleppblinker, schlanker Wobbler, Perlmuttspange'],f:['0–12 m im Freiwasser','Schleppblinker, schlanker Wobbler'],s:['15–35 m an der Sprungschicht','Schleppblinker am Tiefseeblei oder Downrigger'],h:['5–20 m','Schleppblinker, Wobbler']}, v:'3,5–6 km/h'},
  {id:'saibling', n:'Seesaibling (Rötel)', closed:[11,1,12,31], size:0, limit:5, m:[1,2,2,3,3,2,2,2,2,2,0,0],
   land:'Gefangene Seesaiblinge müssen mitgenommen und sofort ins Fangbuch eingetragen werden.',
   t:{w:['30–80 m','Kleine Löffel am Tiefseeblei, Hegene'],f:['30–60 m','Kleine Löffel, Perlmutt, Hegene'],s:['30–80 m','Kleine Löffel, Perlmutt'],h:['30–80 m','Kleine Löffel, Hegene']}, v:'2,5–3 km/h'},
  {id:'rebo', n:'Regenbogenforelle', size:0, m:[2,2,3,3,2,1,1,1,2,2,2,2],
   t:{w:['0–8 m','Kleiner Blinker, Spinner'],f:['0–8 m, Bachmündungen','Spinner, kleiner Wobbler'],s:['10–20 m','Kleiner Schleppblinker'],h:['0–10 m','Spinner, kleiner Blinker']}, v:'3–5 km/h'},
  {id:'aal', n:'Aal', size:50, natural:1, m:[0,0,0,1,2,3,3,3,2,1,0,0],
   note:'Vom Ufer aus bis 1 Uhr nachts erlaubt.',
   t:{w:['–','–'],f:['2–6 m, am Grund','Tauwurm'],s:['2–8 m, am Grund, warme trübe Nächte','Tauwurm, kleiner Köderfisch'],h:['3–8 m','Tauwurm, kleiner Köderfisch']}},
  {id:'wels', n:'Wels', size:0, natural:1, m:[0,0,0,1,2,3,3,3,2,1,0,0],
   note:'In der Schonzeit-Tabelle des bayerischen Bodensees nicht aufgeführt. Vom Ufer aus bis 1 Uhr nachts erlaubt.',
   t:{w:['–','–'],f:['3–8 m','Tauwurmbündel, Köderfisch'],s:['2–10 m, Dämmerung','Köderfisch, Tauwurmbündel'],h:['5–12 m','Köderfisch']}},
  {id:'karpfen', n:'Karpfen', size:25, natural:1, m:[0,0,1,2,3,3,3,3,3,2,1,0],
   t:{w:['Tiefe, ruhige Stellen','Kleine Köder, wenig Futter'],f:['1–4 m, warme Buchten','Mais, Boilie, Wurm'],s:['1–5 m am Krautrand','Boilie, Mais'],h:['3–8 m','Boilie']}},
  {id:'schleie', n:'Schleie', size:20, natural:1, m:[0,0,0,1,3,3,3,2,2,1,0,0],
   t:{w:['–','–'],f:['1–3 m im Kraut','Wurm, Mais'],s:['1–4 m im Kraut, frühmorgens','Wurm, Mais'],h:['2–5 m','Wurm']}},
  {id:'aesche', n:'Äsche', closed:[2,1,4,30], size:35, m:[1,0,0,0,1,1,1,1,1,1,1,1],
   note:'Selten geworden. Zurücksetzen hilft dem Bestand.',
   t:{w:['Mündungen','Nymphe'],f:['Mündungen','Nymphe'],s:['Mündungen','Nymphe, Trockenfliege'],h:['Mündungen','Nymphe']}}
];
const pad = x => String(x).padStart(2,'0');
const key = d => (d.getMonth()+1)*100 + d.getDate() + (d.getHours()>=12 ? .5 : 0);
function inSpan(d,[a,b,c,e]){const t=key(d),s=a*100+b+.5,z=c*100+e+.5;return s>z ? (t>=s||t<z) : (t>=s&&t<z)}
const F27 = new Date(2027,0,1);
function isClosed(f,d){return f.felchen && d<F27 ? true : !!f.closed && inSpan(d,f.closed)}
const span = s => `${s[1]}.${s[0]}. bis ${s[3]}.${s[2]}.`;
function status(f,d){
  if(isClosed(f,d)) return {open:false, txt:`Geschont bis ${f.closed[3]}.${f.closed[2]}., 12 Uhr`};
  return {open:true, txt: f.closed ? `Offen bis ${f.closed[1]}.${f.closed[0]}., 12 Uhr` : 'Keine Schonzeit'};
}
const trollBan = d => inSpan(d,[11,1,1,10]);
const season = d => ['w','w','f','f','f','s','s','s','h','h','h','w'][d.getMonth()];
// Sonnenzeiten Konstanz
function sun(d,rise){
  const lat=47.695,lon=9.131,r=Math.PI/180,day0=new Date(d.getFullYear(),0,0),N=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-day0)/864e5);
  const lh=lon/15,t=N+((rise?6:18)-lh)/24,M=.9856*t-3.289;
  const L=(M+1.916*Math.sin(M*r)+.02*Math.sin(2*M*r)+282.634+360)%360;
  let RA=(Math.atan(.91764*Math.tan(L*r))/r+360)%360;RA=(RA+Math.floor(L/90)*90-Math.floor(RA/90)*90)/15;
  const sd=.39782*Math.sin(L*r),cd=Math.cos(Math.asin(sd)),cH=(Math.cos(90.833*r)-sd*Math.sin(lat*r))/(cd*Math.cos(lat*r));
  const H=(rise?360-Math.acos(cH)/r:Math.acos(cH)/r)/15,UT=((H+RA-.06571*t-6.622-lh)%24+24)%24;
  return new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())+UT*36e5);
}
function lastSun(y,m){const d=new Date(y,m+1,0);d.setDate(d.getDate()-d.getDay());return d}
function window_(d){ // § 5 Abs. 2: 1 h vor Aufgang bis 1 h nach Untergang; ab 1.9. bis Ende Sommerzeit gilt der Aufgang vom 1.9.
  const y=d.getFullYear(),s1=new Date(y,8,1),eo=lastSun(y,9);
  let up=sun(d,true);
  if(d>=s1&&d<eo){const u=sun(s1,true);up=new Date(y,d.getMonth(),d.getDate(),u.getHours(),u.getMinutes())}
  return [new Date(+up-36e5),new Date(+sun(d,false)+36e5),up,sun(d,false)];
}
// Freie Wasserstrecke vor Lindau in km je Windrichtung (aus der Karte geschätzt)
const FETCH=[[0,.5],[45,.5],[90,5],[135,6],[180,5],[205,7],[225,11],[245,15],[260,20],[270,24],[285,38],[295,20],[310,5],[330,1],[360,.5]];
function fetchKm(dir){for(let i=1;i<FETCH.length;i++)if(dir<=FETCH[i][0]){const[a,b]=FETCH[i-1],[c,e]=FETCH[i];return b+(e-b)*(dir-a)/(c-a)}return .5}
function wave(kmh,dir){const U=kmh/3.6;if(U<.5)return 0;const F=fetchKm(dir)*1000;return .283*U*U/9.81*Math.tanh(.0125*Math.pow(9.81*F/(U*U),.42))}
const gustLevel = g => g>=62?3:g>=46?2:g>=29?1:0;
const bft = k => {const l=[1,6,12,20,29,39,50,62,75,89,103,118];let i=0;while(i<12&&k>=l[i])i++;return i};
const wdir = d => ['N','NO','O','SO','S','SW','W','NW'][Math.round(d/45)%8];
// Köderfarbe nach Licht und Sicht
const COL={
 hell:{klar:[['Silber','#c9d2d8'],['Weiß','#ffffff'],['Blau-Silber','#5c9bd1']],mittel:[['Silber','#c9d2d8'],['Gelb-Grün','#c3e032'],['Barschdekor','#6b8f3a']],trueb:[['Gelb-Grün','#c3e032'],['Firetiger','#f0a01e'],['Weiß','#ffffff']]},
 trueb:{klar:[['Dunkelgrün','#23573a'],['Schwarz-Silber','#3b4146'],['Kupfer','#b4693a']],mittel:[['Kupfer','#b4693a'],['Schwarz','#15181a'],['Firetiger','#f0a01e']],trueb:[['Schwarz-Orange','#e2571c'],['Firetiger','#f0a01e'],['Gelb-Grün','#c3e032']]},
 daemmer:{klar:[['Schwarz','#15181a'],['Violett','#5b3a8c'],['Perlmutt','#efe4e8']],mittel:[['Schwarz','#15181a'],['Kupfer','#b4693a'],['UV-Weiß','#e8ecff']],trueb:[['Schwarz','#15181a'],['Schwarz-Orange','#e2571c'],['Gelb-Grün','#c3e032']]}};
const SPEC={felchen:[['Rot','#b32020'],['Schwarz','#15181a'],['Braun','#6e4423']],saibling:[['Perlmutt','#efe4e8'],['Kupfer','#b4693a'],['Nachleuchtend','#d8f5c0']]};
const RULES=[
 ['Angelzeit','Von einer Stunde vor Sonnenaufgang bis eine Stunde nach Sonnenuntergang (Konstanz). Vom 1. September bis zum Ende der Sommerzeit gilt durchgehend der Sonnenaufgang vom 1. September.'],
 ['Schleppangeln','Verboten vom 1. November bis 10. Januar, jeweils 12 Uhr, und immer unter Segel. Höchstens acht Anbissstellen je Boot. Zwillinge und Drillinge nur ohne Widerhaken.'],
 ['Haken und Hegene','Eine Angel hat höchstens zwei Anbissstellen, die Hegene bis zu fünf Einfachhaken. Neben der Hegene ist keine weitere Angel erlaubt.'],
 ['Hakenweite vom Boot','Bei mehr als einer Anbissstelle mindestens 6 mm. Ab 2027 gilt das nur vom 31. August bis 1. Mai.'],
 ['Höchstfang pro Tag','30 Barsche, 5 Seesaiblinge und ab 2027 auch 3 Felchen.'],
 ['Felchen','2026 ganzjährig geschont. Ab 2027 offen vom 1. Mai bis 31. August.'],
 ['Kaulbarsch','Gefangene Kaulbarsche müssen mitgenommen werden.'],
 ['Abstand','Mindestens 25 m zu Netzen, Reusen und Legschnüren.'],
 ['Messen','Ein Maßband oder ein anderes geeignetes Messgerät gehört an Bord.']];
 // Vorschlag aus eigenen Fängen: ähnliche Bedingungen zählen mehr (Jahreszeit, Licht, Sicht, Wind, Luftdruck, Tiefe).
function weight(c,q){
  const m=Math.abs(new Date(c.t).getMonth()-q.month),dm=Math.min(m,12-m),k=c.k||{},eq=(a,b,x)=>a==null||b==null?.8:a===b?1:x;
  const near=(a,b,s,fl)=>a==null||b==null?.7:Math.max(fl,Math.exp(-(((a-b)/s)**2)));
  return Math.exp(-((dm/2)**2))*eq(k.li,q.li,.5)*eq(k.cl,q.cl,.6)*near(k.wi,q.wi,15,.4)*eq(k.pr,q.pr,.7)*(q.d==null?1:near(c.d,q.d,8,.05))*Math.min(c.n||1,5);
}
function advise(catches,id,q){
  const L=catches.filter(c=>c.f===id).map(c=>({c,w:weight(c,q)}));
  const est=key=>{const a=L.filter(x=>x.c[key]>0),s=a.reduce((r,x)=>r+x.w,0),near=a.filter(x=>x.w>.1);
    if(a.length<3||near.length<2||s<.6)return {n:a.length};
    const v=near.map(x=>x.c[key]);return {n:a.length,used:near.length,v:near.reduce((r,x)=>r+x.w*x.c[key],0)/near.reduce((r,x)=>r+x.w,0),lo:Math.min(...v),hi:Math.max(...v)}};
  const m={};L.forEach(({c,w})=>{const k=[c.b,c.c].map(x=>(x||'').trim()).filter(Boolean).join(', ');if(k&&w>.1){const z=k.toLowerCase();(m[z]??={k,w:0}).w+=w}});
  return {all:L.length,v:est('v'),pb:est('pb'),bait:L.length>=3?Object.values(m).sort((a,b)=>b.w-a.w)[0]?.k:null};
}
// Luftdruck-Tendenz über 3 h: nur Werte derselben Station vergleichen, sonst entsteht ein Scheinsprung.
function pressureTrend(fc,n){
  let best=null;
  for(const y of fc){if(y.pressure_msl==null||Math.abs(y.t-n)>3*36e5)continue;
    const x=fc.find(x=>+x.t===y.t-3*36e5&&x.ps===y.ps&&x.pressure_msl!=null);
    const d=Math.abs(y.t-n)+(y.t>n?36e5:0);if(x&&(!best||d<best.d))best={d,v:y.pressure_msl-x.pressure_msl}}
  return best?best.v:null;
}
if(typeof module!=='undefined')module.exports={pressureTrend,FISH,isClosed,status,trollBan,window_,wave,fetchKm,gustLevel,bft,season,COL,advise};
