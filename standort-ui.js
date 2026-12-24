{
const $=i=>document.getElementById(i),MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const today=()=>window.PETRI_DEMO?new Date(window.PETRI_DEMO.now):new Date();
let mo=today().getMonth()+1,sel='seeforelle';
function draw(){
  const S=$('schnitt'),w=S.clientWidth||361,H=372,T=92,B=360,cw=(w-40)/ORTE.length,Y=d=>T+Math.sqrt(d/80)*(B-T-14);
  S.setAttribute('viewBox',`0 0 ${w} ${H}`);
  let s=`<rect y="${T}" width="${w}" height="${H-T}" fill="url(#tief)"/><path d="M0 ${Y(14)}L${cw*2.6} ${Y(24)}L${cw*3.6} ${Y(42)}L${cw*5.4} ${Y(66)}L${cw*6.3} ${Y(82)}V${H}H0Z" fill="var(--grund)"/>`;
  for(const d of [5,20,50,80])s+=`<path d="M0 ${Y(d)}H${w}" stroke="#fff" stroke-opacity=".28"/><text x="${w-4}" y="${Y(d)-4}" text-anchor="end" font-size="13" fill="#fff" fill-opacity=".9">${d} m</text>`;
  ['Ufer','Halde, Grund','Freiwasser'].forEach((z,i)=>{s+=`<text x="${cw*3*i+4}" y="16" font-size="14" font-weight="700" fill="var(--ink)">${z}</text>`;if(i)s+=`<path d="M${cw*3*i} 4V${H}" stroke="var(--soft)" stroke-opacity=".5" stroke-dasharray="2 4"/>`});
  ORTE.forEach((o,i)=>{const [a,b,ok]=o.d(mo),x=cw*(i+.5),on=o.id===sel,h=Math.max(12,Y(b)-Y(a)),l=o.lz.includes(mo);
    s+=`<g data-o="${o.id}" style="cursor:pointer"><rect x="${cw*i}" y="22" width="${cw}" height="${H-22}" fill="#fff" fill-opacity="${on?.13:0}"/>`+
    `<text transform="translate(${x-2} ${T-6}) rotate(-48)" font-size="13" font-weight="${on?700:400}" fill="var(--ink)">${o.k}</text>`+
    `<rect x="${x-8}" y="${Y(a)}" width="16" height="${h}" rx="8" fill="${on?'#ff7a1a':'#fff'}" fill-opacity="${ok?1:.32}" stroke="${on?'#ff7a1a':'#fff'}" stroke-width="2"${ok?'':' stroke-dasharray="4 3"'}/>`+
    (l?`<circle cx="${x}" cy="${Y(a)+h/2}" r="5" fill="#b3261e" stroke="#fff" stroke-width="1.5"/>`:'')+'</g>'});
  S.innerHTML='<defs><linearGradient id="tief" x2="0" y2="1"><stop stop-color="#3f98a6"/><stop offset="1" stop-color="#052830"/></linearGradient></defs>'+s;
  $('omon').textContent=MON[mo-1];$('mr').value=mo;
  $('owahl').innerHTML=ORTE.map(o=>`<option value="${o.id}"${o.id===sel?' selected':''}>${o.n}</option>`).join('');
  const o=ORTE.find(x=>x.id===sel),[a,b,ok]=o.d(mo),d=mo===today().getMonth()+1?today():new Date(today().getFullYear()+(mo<today().getMonth()+1?1:0),mo-1,15),zu=o.ids.map(i=>FISH.find(f=>f.id===i)).filter(f=>isClosed(f,d));
  $('odet').innerHTML=`<h3>${o.n}</h3><p><b>${o.typ}.</b> ${o.w(mo)}</p><dl><dt>Tiefe</dt><dd>${a} bis ${b} m, ${ok?'belegt':'Erfahrungswert'}</dd>${o.lz.length?`<dt>Laichzeit</dt><dd>${o.lz.map(x=>MON[x-1]).join(', ')}</dd>`:''}${zu.length?`<dt>Achtung</dt><dd class="no"><b>${zu.map(f=>f.n).join(', ')}: ${d===today()||mo===today().getMonth()+1?'heute':'Mitte '+MON[mo-1]} geschont</b></dd>`:''}<dt>Quelle</dt><dd>${o.q.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('<br>')}</dd></dl>`;
}
$('mr').oninput=e=>{mo=+e.target.value;draw()};
$('schnitt').onclick=e=>{const g=e.target.closest('[data-o]');if(g){sel=g.dataset.o;draw()}};
$('owahl').onchange=e=>{sel=e.target.value;draw()};
new ResizeObserver(()=>{if($('schnitt').clientWidth)draw()}).observe($('schnitt'));
}
