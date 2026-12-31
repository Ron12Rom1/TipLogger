/* Work & earnings: loaded after app.js and extends it. shift.amount = tips, shift.hours = paid hours. */
const jget=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const getRates=()=>jget('japanikaRates',[]),getActive=()=>jget('japanikaActive',null);
const rateFor=date=>(getRates().filter(r=>r.from<=date).pop()??getRates()[0])?.rate;
const round1=n=>Math.round(n*10)/10;
const hasRate=x=>Number.isFinite(x.rate);
// integer agorot avoids floating point drift
const salaryOf=x=>hasRate(x)?Math.round(round1(x.hours)*Math.round(x.rate*100))/100:0;
const salarySum=a=>a.reduce((s,x)=>s+Math.round(salaryOf(x)*100),0)/100;
const totalSum=a=>Math.round((sum(a)+salarySum(a))*100)/100;
const hm=d=>d.toTimeString().slice(0,5);
const clock=ms=>[ms/36e5,ms/6e4%60,ms/1e3%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':');
const breakOf=(a,now)=>a.breakMs+(a.breakStart?now-a.breakStart:0);

$('overview').insertAdjacentHTML('afterbegin',`<div class="panel clock"><div id="clockInfo"></div><div class="row-actions"><button type="button" class="ghost" id="breakBtn">Start break</button><button type="button" class="primary" id="clockBtn">Clock in</button></div></div>
<div class="period"><select id="period" aria-label="Period"><option value="today">Today</option><option value="week">This week</option><option value="month" selected>This month</option><option value="last">Last month</option><option value="year">This year</option><option value="all">All time</option><option value="custom">Custom</option></select><input type="date" id="from" hidden aria-label="From"><input type="date" id="to" hidden aria-label="To"></div>`);
document.querySelector('.hero').insertAdjacentHTML('afterend','<div class="stats-grid money"><article class="stat"><span>Tips</span><b id="pTips"></b></article><article class="stat"><span>Main salary</span><b id="pSalary"></b></article><article class="stat"><span>Shifts</span><b id="pShifts"></b><small id="pHours"></small></article></div><small class="muted" id="pNote"></small>');
$('hoursInput').min='0.01';
$('hoursInput').closest('label').insertAdjacentHTML('beforebegin','<label>Start time<input type="time" id="startInput"></label><label>End time<input type="time" id="endInput"></label><label>Unpaid break (min)<input type="number" id="breakInput" min="0" step="1" value="0"></label><label>Hourly salary (₪)<input type="number" id="rateInput" min="0" step="0.01" placeholder="Not recorded"></label>');
document.querySelector('.modal-actions').insertAdjacentHTML('beforebegin','<p id="calc"></p>');
$('settings').insertAdjacentHTML('afterbegin','<h3 class="set-title">Salary</h3><div class="panel types"><div class="type-row"><input type="number" id="newRate" min="0" step="0.01" placeholder="₪ per hour" aria-label="Hourly salary"><input type="date" id="rateFrom" aria-label="Effective from"><button type="button" class="mini-btn" id="saveRate">Save</button></div><small class="muted">Saved shifts keep the rate they were recorded with.</small><div id="rateList"></div></div>');
$('insights').insertAdjacentHTML('beforeend','<div class="panel"><h3>Monthly earnings</h3><small class="muted" id="sameDays"></small><div id="months"></div></div>');

function renderRates(){$('rateList').innerHTML=getRates().slice().reverse().map(r=>`<div class="top-line"><span>From ${dateFmt(r.from)}</span><b>${money(r.rate)} / hour</b></div>`).join('')}
$('saveRate').onclick=()=>{
  const rate=Number($('newRate').value),from=$('rateFrom').value;
  if($('newRate').value===''||!(rate>=0)||!from)return showToast('Enter a rate and a date');
  localStorage.setItem('japanikaRates',JSON.stringify([...getRates().filter(r=>r.from!==from),{from,rate}].sort((a,b)=>a.from.localeCompare(b.from))));
  $('newRate').value='';renderRates();showToast('Salary saved');
};

function range(){
  const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=n.getDate(),iso=(a,b,c)=>localISO(new Date(a,b,c)),t=localISO(n);
  return {today:[t,t],week:[iso(y,m,d-n.getDay()),iso(y,m,d-n.getDay()+6)],month:[iso(y,m,1),iso(y,m+1,0)],last:[iso(y,m-1,1),iso(y,m,0)],year:[y+'-01-01',y+'-12-31'],all:['0000','9999'],custom:[$('from').value||'0000',$('to').value||'9999']}[$('period').value];
}
function renderWork(){
  const [a,b]=range(),list=shifts.filter(x=>x.date>=a&&x.date<=b),label=$('period').selectedOptions[0].text,missing=list.filter(x=>!hasRate(x)).length;
  document.querySelector('.hero .eyebrow').textContent='COMBINED · '+label.toUpperCase();
  countUp($('allTime'),totalSum(list));
  $('allTimeSub').textContent=`All time: ${money(totalSum(shifts))} · ${plural(shifts.length)}`;
  $('avgAll').textContent=money(list.length?totalSum(list)/list.length:0);
  $('pTips').textContent=money(sum(list));$('pSalary').textContent=money(salarySum(list));
  $('pShifts').textContent=list.length;$('pHours').textContent=fmtHours(hoursOf(list))+' paid hours';
  $('pNote').textContent=missing?`${plural(missing)} in this period with no salary recorded (counted as tips only).`:'';
  renderMonths();renderRates();
}
function renderMonths(){
  const keys=[...new Set(shifts.map(x=>x.date.slice(0,7)))].sort().reverse(),max=Math.max(1,...keys.map(k=>totalSum(inMonth(k))));
  const change=(now,old)=>old?`${now>=old?'+':'−'}${money(Math.abs(now-old))} (${((now-old)/old*100).toFixed(1)}%)`:'no earlier data';
  const before=k=>{const [y,m]=k.split('-').map(Number);return localISO(new Date(y,m-2,1)).slice(0,7)};
  const n=new Date(),cur=localISO(n).slice(0,7),prev=before(cur),upTo=k=>inMonth(k).filter(x=>Number(x.date.slice(8))<=n.getDate());
  $('sameDays').textContent=upTo(prev).length?`This month vs the same days last month: ${change(totalSum(upTo(cur)),totalSum(upTo(prev)))}`:'';
  $('months').innerHTML=keys.map(k=>{const g=inMonth(k),t=totalSum(g),p=inMonth(before(k)),h=hoursOf(g);
    return `<details class="month"><summary><span>${toDate(k+'-02').toLocaleDateString('en',{month:'long',year:'numeric'})}${k===cur?' (so far)':''}</span><b>${money(t)} combined</b></summary><p>Tips ${money(sum(g))} · Salary ${money(salarySum(g))}<br>${plural(g.length)} · ${fmtHours(h)} hours<br>${money(t/g.length)} per shift · ${money(h?t/h:0)} per hour · ${money(avg(g))} tips per shift${k===cur?'':`<br>Vs previous month: ${change(t,p.length?totalSum(p):0)}`}</p></details><div class="split"><i style="width:${sum(g)/max*100}%"></i><i style="width:${salarySum(g)/max*100}%"></i></div>`}).join('')||'<div class="empty">No data yet.</div>';
}
const baseRender=render;render=intro=>{baseRender(intro);renderWork()};
const baseHistory=renderHistory;
renderHistory=()=>{
  baseHistory();
  for(const el of $('historyBody').querySelectorAll('.shift')){
    const x=shifts.find(s=>s.id===el.querySelector('[data-edit]').dataset.edit),total=totalSum([x]);
    el.querySelector('.shift-pay b').textContent=money(total);
    el.querySelector('.shift-pay small').textContent=money(x.hours?total/x.hours:0)+' / hour';
    const lines=[x.start&&`${x.start} – ${x.end}, break ${x.breakMin} min`,`Paid time: ${fmtHours(x.hours)} hours`,`Tips: ${money(x.amount)} (${money(rate([x]))} / hour)`,hasRate(x)?`Salary: ${fmtHours(x.hours)} h × ${money(x.rate)} = ${money(salaryOf(x))}`:'Salary: not recorded. Edit to add a rate.',`Total: ${money(total)}`].filter(Boolean);
    el.querySelector('.shift-more p').insertAdjacentHTML('beforeend','<br>'+lines.map(esc).join('<br>'));
  }
};

let clockingOut=false,rateTouched=false,finished=null;
document.querySelector('#shiftForm .modal-actions').insertAdjacentHTML('afterbegin','<button type="button" class="ghost" id="resumeBtn" hidden>Resume shift</button>');
function calc(){
  const s=$('startInput').value,e=$('endInput').value,timed=entry==='times'&&!!(s&&e);
  if(entry==='times'&&!timed)$('hoursInput').value='';
  if(timed){
    const d=$('dateInput').value,from=new Date(`${d}T${s}`),to=new Date(`${d}T${e}`);
    if(to<from)to.setDate(to.getDate()+1);
    const elapsed=(to-from)/6e4,paid=elapsed-Math.max(0,Number($('breakInput').value)||0);
    $('hoursInput').value=paid>=0?Math.max(.1,round1(paid/60)):'';
  }
  const x={hours:Number($('hoursInput').value)||0,rate:$('rateInput').value===''?undefined:Number($('rateInput').value)},tips=Number($('amountInput').value)||0;
  $('calc').textContent=`Paid ${fmtHours(x.hours)} h · Salary ${money(salaryOf(x))} + Tips ${money(tips)} = ${money(salaryOf(x)+tips)}`;
}
const baseOpen=openModal;
openModal=x=>{
  baseOpen(x);clockingOut=false;rateTouched=false;finished=null;$('resumeBtn').hidden=true;
  $('startInput').value=x?.start||'';$('endInput').value=x?.end||'';$('breakInput').value=x?.breakMin||0;
  $('rateInput').value=(x?x.rate:rateFor($('dateInput').value))??'';setEntry(x&&!x.start?'hours':'times');
};
$('shiftForm').addEventListener('input',e=>{if(e.target.id==='rateInput')rateTouched=true;if(e.target.id==='dateInput'&&!$('editId').value&&!rateTouched)$('rateInput').value=rateFor($('dateInput').value)??'';calc()});
$('shiftForm').onsubmit=e=>{
  e.preventDefault();if(!$('modal').classList.contains('open'))return;calc();
  if(entry==='times'&&!($('startInput').value&&$('endInput').value))return showToast('Enter both start and end time');
  const id=$('editId').value,hours=round1(Number($('hoursInput').value)),amount=Number($('amountInput').value),r=$('rateInput').value;
  if(!(hours>0&&hours<=24))return showToast('Paid time must be above 0 and up to 24 hours');
  if(!(amount>=0)||Number(r)<0)return showToast('Amounts cannot be negative');
  
  const x={id:id||'s'+Date.now().toString(36),date:$('dateInput').value,amount,type:$('typeInput').value,hours,notes:$('notesInput').value.trim()};
  if(entry==='times')Object.assign(x,{start:$('startInput').value,end:$('endInput').value,breakMin:Math.max(0,Number($('breakInput').value)||0)});
  if(r!=='')x.rate=Number(r);
  // remember a new rate for future shifts, but never from an edit of an older one
  const last=getRates().at(-1);
  if(r!==''&&(!id||finished)&&(!last||x.date>=last.from)&&x.rate!==last?.rate){
    localStorage.setItem('japanikaRates',JSON.stringify([...getRates().filter(q=>q.from!==x.date),{from:x.date,rate:x.rate}]));
  }
  shifts=id?shifts.map(s=>s.id===id?x:s):[...shifts,x];save();
  if(clockingOut)localStorage.removeItem('japanikaActive');
  closeModal();render();tick();showToast('Shift saved');
};

function tick(){
  const a=getActive(),now=Date.now();
  $('breakBtn').hidden=!a;$('clockBtn').textContent=a?'Clock out':'Clock in';
  document.querySelector('.clock').classList.toggle('on',!!a);
  if(!a){$('clockInfo').textContent='Not on a shift';return}
  const paid=now-a.start-breakOf(a,now),r=rateFor(localISO(new Date(a.start)));
  $('breakBtn').textContent=a.breakStart?'End break':'Start break';
  $('clockInfo').innerHTML=`<b>${clock(now-a.start)}</b><small>Started ${hm(new Date(a.start))} · paid ${clock(paid)}${a.breakStart?' · on break':''}<br>${r===undefined?'Set your salary in Settings':'Estimated salary '+money(salaryOf({hours:paid/36e5,rate:r}))}</small>`;
}
const setActive=a=>{localStorage.setItem('japanikaActive',JSON.stringify(a));tick()};
$('clockBtn').onclick=()=>{
  const a=getActive(),now=Date.now();
  if(!a)return setActive({start:now,breakMs:0,breakStart:null});
  const start=new Date(a.start),date=localISO(start),rate=rateFor(date);
  const x={id:'s'+now.toString(36),date,amount:0,type:getTypes().includes(read('japanikaType',''))?read('japanikaType',''):getTypes()[0],notes:'',start:hm(start),end:hm(new Date(now)),breakMin:Math.round(breakOf(a,now)/6e4)};
  if(rate!==undefined)x.rate=rate;
  if(now-a.start>=864e5){openModal({...x,id:'',end:''});clockingOut=true;return showToast('Over 24 hours: set the real end time')}
  const mins=(new Date(`2000-01-02T${x.end}`)-new Date(`2000-01-02T${x.start}`))/6e4;
  x.hours=Math.max(.1,round1(((mins+1440)%1440-x.breakMin)/60));
  // the shift ends and is saved right now; tips can be added later
  shifts=[...shifts,x];save();localStorage.removeItem('japanikaActive');render();tick();
  openModal(x);finished={id:x.id,active:a};
  $('modalTitle').textContent='Shift finished';$('amountInput').value='';$('resumeBtn').hidden=false;calc();
};
$('resumeBtn').onclick=()=>{
  if(!finished)return;
  shifts=shifts.filter(s=>s.id!==finished.id);save();setActive(finished.active);finished=null;closeModal();render();
};
$('breakBtn').onclick=()=>{const a=getActive(),now=Date.now();setActive(a.breakStart?{...a,breakMs:breakOf(a,now),breakStart:null}:{...a,breakStart:now})};
$('period').onchange=()=>{$('from').hidden=$('to').hidden=$('period').value!=='custom';renderWork()};
$('from').onchange=$('to').onchange=renderWork;
$('wipeGo').addEventListener('click',()=>{renderWork();tick()});

function restoreWork(d){
  for(const x of shifts){
    if(!(Number.isFinite(x.rate)&&x.rate>=0))delete x.rate;
    if(!/^\d\d:\d\d$/.test(x.start)||!/^\d\d:\d\d$/.test(x.end)){delete x.start;delete x.end}
    x.breakMin=Math.max(0,Number(x.breakMin)||0);
  }
  save();
  if(Array.isArray(d.rates))localStorage.setItem('japanikaRates',JSON.stringify(d.rates.filter(r=>/^\d{4}-\d\d-\d\d$/.test(r.from)&&Number.isFinite(r.rate)&&r.rate>=0)));
  if(Number.isFinite(d.active?.start)&&Number.isFinite(d.active.breakMs))localStorage.setItem('japanikaActive',JSON.stringify(d.active));else localStorage.removeItem('japanikaActive');
  tick();
}
$('rateFrom').value=localISO();
setInterval(tick,1000);tick();render();

/* ---------- one way to enter time: start/end OR hours ---------- */
var entry='times';
const field=id=>$(id).closest('label');
$('hoursInput').required=false;
document.querySelector('#shiftForm .form-grid').insertAdjacentHTML('beforebegin','<div class="seg" id="entrySeg"><button type="button" data-entry="times">Start and end time</button><button type="button" data-entry="hours">Hours worked</button></div>');
function setEntry(m){
  entry=m;
  for(const id of ['startInput','endInput','breakInput'])field(id).hidden=m!=='times';
  field('hoursInput').hidden=m!=='hours';
  for(const b of $('entrySeg').children)b.setAttribute('aria-pressed',b.dataset.entry===m);
  calc();
}
$('entrySeg').onclick=e=>{if(e.target.dataset.entry)setEntry(e.target.dataset.entry)};

/* ---------- tidier main screen, every amount labelled ---------- */
const head=document.querySelector('#overview > .section-head');
head.hidden=head.nextElementSibling.hidden=true;
document.querySelector('.goal-panel .eyebrow').textContent='MONTHLY TIPS GOAL';
document.querySelector('.goal-panel').append(head.querySelector('.goal-edit'));
$('addTop').textContent='＋ Add past shift';$('addTop').className='ghost wide';
$('recentList').closest('.panel').append($('addTop'));
$('history').querySelector('.toolbar').insertAdjacentHTML('afterend','<button type="button" class="ghost wide" id="addHistory">＋ Add past shift</button>');
$('addHistory').onclick=()=>openModal();
document.querySelector('.hero-foot span').textContent='AVERAGE COMBINED PER SHIFT';
$('bestTip').previousElementSibling.textContent='Most tips in one shift';
$('topShifts').previousElementSibling.querySelector('h3').textContent='Top shifts by tips';
const split=x=>`tips ${money(x.amount)} · ${hasRate(x)?'salary '+money(salaryOf(x)):'no salary'}`;
const labelledRender=render;
render=intro=>{
  labelledRender(intro);
  $('allTimeSub').textContent=`All-time combined: ${money(totalSum(shifts))}`;
  sorted().slice(0,4).forEach((x,i)=>{$('recentList').querySelectorAll('.recent-amount')[i].innerHTML=`${money(totalSum([x]))} total<small>${split(x)}</small>`});
  const month=sum(inMonth(localISO().slice(0,7)));
  $('goalText').innerHTML=`${money(month)} tips <span>of ${money(goal)}</span>`;
  $('goalRemaining').textContent=money(Math.max(0,goal-month))+' in tips to go';
  if(month<goal)$('goalPace').textContent=$('goalPace').textContent.replace(' a day',' tips a day');
};
const labelledHistory=renderHistory;
renderHistory=()=>{
  labelledHistory();
  for(const el of $('historyBody').querySelectorAll('.shift')){
    const x=shifts.find(s=>s.id===el.querySelector('[data-edit]').dataset.edit);
    el.querySelector('.shift-pay small').textContent=split(x);
    el.querySelector('.shift-pay b').textContent=money(totalSum([x]))+' total';
  }
};
render();
