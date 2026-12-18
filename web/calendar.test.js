const test = require('node:test');
const assert = require('node:assert/strict');
const { dates, dayNumber } = require('./calendar.js');
test('inclusive 24/48 cycle', () => assert.deepEqual(dates('2026-12-16','2026-12-16','2026-12-22'), ['2026-12-16','2026-12-19','2026-12-22']));
test('negative cycle across year', () => assert.deepEqual(dates('2027-01-03','2026-12-29','2027-01-03'), ['2026-12-31','2027-01-03']));
test('leap day', () => assert.deepEqual(dates('2024-02-29','2024-02-26','2024-03-03'), ['2024-02-26','2024-02-29','2024-03-03']));
test('reject normalized date', () => assert.throws(() => dayNumber('2026-02-30')));
test('reject reversed interval', () => assert.throws(() => dates('2026-01-01','2026-02-01','2026-01-01')));
test('empty interval result', () => assert.deepEqual(dates('2026-12-16','2026-12-17','2026-12-18'), []));
test('reject excessively long range', () => assert.throws(() => dates('2026-01-01','1900-01-01','2026-01-01')));
const { monthGroups } = require('./calendar.js');
test('partial months and duty classification across year', () => {
  const groups = monthGroups('2026-12-31','2026-12-30','2027-01-03');
  assert.deepEqual(groups.map(g => g.month), ['2026-12','2027-01']);
  assert.deepEqual(groups[0].days.map(d => [d.weekday,d.duty]), [[2,false],[3,true]]);
  assert.deepEqual(groups[1].days.map(d => d.duty), [false,false,true]);
});
test('month grouping preserves leap day', () => assert.equal(monthGroups('2024-02-29','2024-02-28','2024-03-01')[0].days[1].date,'2024-02-29'));
const { csvText, icsText } = require('./calendar.js');
test('CSV includes BOM, Turkish labels and inclusive dates', () => assert.equal(csvText('2026-12-16','2026-12-16','2026-12-19'), '\uFEFFTarih;Durum\r\n2026-12-16;Nöbet\r\n2026-12-19;Nöbet\r\n'));
test('ICS has exclusive next-day end and UTC stamp', () => {
  const out = icsText('2026-12-31','2026-12-31','2026-12-31',new Date('2026-12-16T06:00:00Z'));
  assert.match(out,/DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101\r\n/);
  assert.match(out,/DTSTAMP:20261216T060000Z\r\n/);
  assert.ok(out.endsWith('END:VCALENDAR\r\n'));
});
test('ICS rejects unrepresentable next date', () => assert.throws(() => icsText('9999-12-31','9999-12-31','9999-12-31')));
const { parseSavedDates } = require('./calendar.js');
test('restores valid versioned settings', () => {
  const values = ['2026-12-16','2026-12-16','2026-12-31'];
  assert.deepEqual(parseSavedDates(JSON.stringify({version:1,values})),values);
});
test('rejects malformed, outdated and invalid stored settings', () => {
  for (const raw of [null,'{','{}',JSON.stringify({version:2,values:['2026-12-16','2026-12-16','2026-12-31']}),JSON.stringify({version:1,values:['2026-12-16','2026-12-31','2026-12-16']}),JSON.stringify({version:1,values:['2026-02-30','2026-12-16','2026-12-31']})]) assert.equal(parseSavedDates(raw),null);
});
const { schedule, monthKeys, parseSettings } = require('./calendar.js');
test('12/36 repeats every two days and includes dates before anchor', () => {
  assert.deepEqual(dates('2026-12-17','2026-12-13','2026-12-20','12-36'),['2026-12-13','2026-12-15','2026-12-17','2026-12-19']);
});
const monthlyPlan = [{month:'2026-12',mode:'24-48',anchor:'2026-12-28'},{month:'2027-01',mode:'12-36',anchor:'2027-01-02'}];
test('monthly plan changes cycle and does not infer a duty before first shift', () => {
  assert.deepEqual(dates('','2026-12-28','2027-01-06',monthlyPlan),['2026-12-28','2026-12-31','2027-01-02','2027-01-04','2027-01-06']);
  assert.equal(schedule('','2026-12-28','2027-01-06',monthlyPlan).find(x=>x.date==='2027-01-01').duty,false);
});
test('monthly mode validates coverage and anchors', () => {
  assert.throws(()=>dates('','2026-12-28','2027-01-06',monthlyPlan.slice(0,1)));
  assert.throws(()=>dates('','2026-12-28','2027-01-06',[...monthlyPlan,monthlyPlan[0]]));
  assert.throws(()=>dates('','2026-12-28','2027-01-06',[monthlyPlan[0],{...monthlyPlan[1],anchor:'2026-12-31'}]));
  assert.throws(()=>dates('2026-12-28','2026-12-28','2026-12-31','invalid'));
});
test('month list covers leap year and year transitions', () => {
  assert.deepEqual(monthKeys('2024-02-29','2024-03-01'),['2024-02','2024-03']);
  assert.deepEqual(monthKeys('2026-12-31','2027-01-01'),['2026-12','2027-01']);
});
test('exports distinguish daytime duties', () => {
  assert.match(csvText('','2026-12-28','2027-01-06',monthlyPlan),/2027-01-02;Gündüz nöbeti \(12 saat\)/);
  assert.match(icsText('','2026-12-28','2027-01-06',new Date('2026-12-16T00:00:00Z'),monthlyPlan),/SUMMARY:Gündüz nöbeti \(12 saat\)/);
});
test('old settings migrate and new monthly settings restore', () => {
  const values=['2026-12-16','2026-12-16','2026-12-31'];
  assert.deepEqual(parseSettings(JSON.stringify({version:1,values})),{values,mode:'24-48'});
  const monthlyValues=['','2026-12-28','2027-01-06'];
  assert.deepEqual(parseSettings(JSON.stringify({version:2,values:monthlyValues,mode:monthlyPlan})),{values:monthlyValues,mode:monthlyPlan});
  assert.equal(parseSettings(JSON.stringify({version:2,values})),null);
});

const { copyText, pngLayout } = require('./calendar.js');
test('copy text is chronological Turkish date format without letters', () => {
  assert.equal(copyText('2027-01-03','2027-01-01','2027-01-10'),'03.01.2027\n06.01.2027\n09.01.2027');
  assert.equal(copyText('2027-01-03','2027-01-01','2027-01-06','12-36'),'01.01.2027\n03.01.2027\n05.01.2027');
  assert.equal(copyText('2027-01-03','2027-01-04','2027-01-05'),'');
});
test('copy text respects monthly transition', () => {
  assert.equal(copyText('','2026-12-28','2027-01-06',monthlyPlan),'28.12.2026\n31.12.2026\n02.01.2027\n04.01.2027\n06.01.2027');
});
test('PNG layout bounds canvas dimensions and area for all allowed month counts', () => {
  for (let n=1;n<=122;n++) {
    const l=pngLayout(n);
    assert.ok(l.width<=8192 && l.height<=8192 && l.width*l.height<16000000);
    assert.ok(l.header+Math.ceil(n/l.columns)*(l.cardHeight+l.gap)<=l.height);
  }
  assert.throws(()=>pngLayout(0));
  assert.throws(()=>pngLayout(123));
});

test('HTML references the exact current calendar script fingerprint', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const crypto = require('node:crypto');
  const js = fs.readFileSync(path.join(__dirname,'calendar.js'));
  const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  const hash = crypto.createHash('sha1').update('blob '+js.length+'\0').update(js).digest('hex');
  assert.ok(html.includes('src="web/calendar.js?v='+hash+'"'));
});
test('reported January 2027 inputs calculate ten duties and copy text', () => {
  const values=['2026-12-31','2027-01-01','2027-01-31'];
  assert.deepEqual(dates(...values), Array.from({length:10},(_,i)=>'2027-01-'+String((i+1)*3).padStart(2,'0')));
  assert.equal(copyText(...values).split('\n').length,10);
});

function pageSource() {
  return require('node:fs').readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
}
function clipboardHarness({supported=true, deny=false}={}) {
  const source=pageSource();
  const begin=source.indexOf('const calendarCopyStatus =');
  const end=source.indexOf('const outputStatus=',begin);
  assert.ok(begin>=0 && end>begin);
  const status={textContent:''}, button={disabled:false};
  let handler, items, renderCount=0, resolvePng;
  const blob=new Blob(['png'],{type:'image/png'});
  const pending=new Promise(resolve=>{resolvePng=()=>resolve(blob);});
  button.addEventListener=(event,fn)=>{assert.equal(event,'click');handler=fn;};
  const snapshot={values:['2026-12-31','2027-01-01','2027-01-31'],mode:'24-48'};
  const sandbox={
    calculated:snapshot,
    document:{getElementById(id){return id==='calendar-copy-status'?status:button;}},
    navigator:{clipboard:supported?{async write(value){items=value;if(deny)throw new Error('denied');assert.equal(await value[0].data['image/png'],blob);}}:undefined},
    ClipboardItem:class {constructor(data){this.data=data;} static supports(type){return type==='image/png';}},
    renderCalendarBlob(value){assert.equal(value,snapshot);renderCount++;return pending;}
  };
  require('node:vm').runInNewContext(source.slice(begin,end),sandbox);
  return {status,button,handler,resolvePng,get items(){return items;},get renderCount(){return renderCount;},sandbox};
}
test('image clipboard starts in click handler before PNG resolves',async()=>{
  const h=clipboardHarness();
  const done=h.handler();
  assert.equal(h.renderCount,1);
  assert.ok(h.items && h.items[0].data['image/png']);
  assert.equal(h.button.disabled,true);
  h.resolvePng();
  await done;
  assert.equal(h.status.textContent,'Takvim görseli kopyalandı.');
  assert.equal(h.button.disabled,false);
});
test('unsupported and denied image clipboard show PNG fallback',async()=>{
  for(const options of [{supported:false},{deny:true}]){
    const h=clipboardHarness(options);
    await h.handler();
    h.resolvePng();
    assert.match(h.status.textContent,/Görsel kopyalanamadı/);
    assert.equal(h.button.disabled,false);
  }
});
test('changing schedule during image encoding cancels stale clipboard data',async()=>{
  const h=clipboardHarness();
  const done=h.handler();
  h.sandbox.calculated=null;
  h.resolvePng();
  await done;
  assert.equal(h.status.textContent,'');
  assert.equal(h.button.disabled,false);
});
test('visible duty list has Turkish dates without shift duration suffix',()=>{
  const html=pageSource();
  const lines=html.split('\n');
  const i=lines.findIndex(line=>line.includes('li.textContent = fmt.format'));
  const statement=lines.slice(i-1,i+1).join('\n');
  assert.ok(statement);
  const li={};
  require('node:vm').runInNewContext(statement,{ShiftCalendar:require('./calendar.js'),li,day:{date:'2027-01-03',mode:'24-48'},fmt:new Intl.DateTimeFormat('tr-TR',{dateStyle:'full',timeZone:'UTC'})});
  assert.equal(li.textContent,'3 Ocak 2027 Pazar');
  assert.match(html,/<button id="copy-calendar-image" type="button">Görseli kopyala<\/button>/);
});

test('PNG renderer uses a single month-system heading and only duty legend',async()=>{
  const html=pageSource();
  const start=html.indexOf('function calendarMonthTitle(');
  const end=html.indexOf('const calendarCopyStatus =',start);
  assert.ok(start>=0 && end>start);
  const labels=[];
  const ctx={scale(){},fillRect(){},fillText(text){labels.push(text);}};
  const canvas={getContext(){return ctx;},toBlob(callback,type){callback(new Blob(['test'],{type}));}};
  const sandbox={ShiftCalendar:require('./calendar.js'),document:{createElement(){return canvas;}},monthFmt:new Intl.DateTimeFormat('tr-TR',{month:'long',year:'numeric',timeZone:'UTC'})};
  const vm=require('node:vm');
  vm.runInNewContext(html.slice(start,end),sandbox);
  const blob=await sandbox.renderCalendarBlob({values:['2026-12-31','2027-01-01','2027-01-31'],mode:'24-48'});
  assert.equal(blob.type,'image/png');
  assert.equal(labels[0],'Ocak 2027 - Sistem: 24/48');
  assert.equal(labels.filter(x=>x==='Ocak 2027 - Sistem: 24/48').length,1);
  assert.ok(labels.includes('Nöbet günü'));
  assert.equal(labels.at(-1),'https://cisey.github.io/nobet/');
  assert.ok(!labels.some(x=>/nöbet başlangıcı yok/i.test(x)));
  labels.length=0;
  await sandbox.renderCalendarBlob({values:['','2026-12-28','2027-01-06'],mode:monthlyPlan});
  assert.ok(labels.includes('Aralık 2026 - Sistem: 24/48'));
  assert.ok(labels.includes('Ocak 2027 - Sistem: 12/36'));
  assert.ok(!labels.some(x=>/nöbet başlangıcı yok/i.test(x)));
});

test('only one theme switch and per-month shift controls remain',()=>{
  const html=pageSource();
  assert.match(html,/<header class="page-header"><h1>Nöbet Çizelgesi<\/h1><button id="theme-toggle"/);
  assert.doesNotMatch(html,/<select\b|id="mode"|id="start"|id="end"|id="anchor"|id="theme"/);
  assert.match(html,/radio\.name='monthly-mode-'\+key/);
  assert.match(html,/const mode = currentPlan\(\);/);
  assert.match(html,/const values = planValues\(mode\);/);
  assert.match(html,/id="add-month"/);
});
test('radio choice helpers restore selected settings without losing current value on invalid choice',()=>{
  const html=pageSource();
  const vm=require('node:vm');
  const sandbox={};
  vm.runInNewContext(html.slice(html.indexOf('function selectedChoice('),html.indexOf("const themeToggle = document.getElementById('theme-toggle');")),sandbox);
  let current='system';
  const radios=['system','light','dark'].map(value=>({value,get checked(){return current===value;},set checked(v){if(v)current=value;}}));
  const group={querySelector(){return radios.find(r=>r.checked);},querySelectorAll(){return radios;}};
  assert.equal(sandbox.selectedChoice(group),'system');
  assert.equal(sandbox.setChoice(group,'dark'),true);
  assert.equal(sandbox.selectedChoice(group),'dark');
  assert.equal(sandbox.setChoice(group,'invalid'),false);
  assert.equal(sandbox.selectedChoice(group),'dark');
});
test('monthly plan reads selected radios and date inputs separately',()=>{
  const html=pageSource();
  const vm=require('node:vm');
  const rows=[{dataset:{month:'2026-12'},querySelector:s=>s==='.choice-group'?{value:'24-48'}:{value:'2026-12-28'}},{dataset:{month:'2027-01'},querySelector:s=>s==='.choice-group'?{value:'12-36'}:{value:'2027-01-02'}}];
  const sandbox={ShiftCalendar:require('./calendar.js'),monthInputs:{querySelectorAll:()=>rows},selectedChoice:g=>g.value};
  vm.runInNewContext(html.slice(html.indexOf('function currentPlan('),html.indexOf('function planValues(')),sandbox);
  const plan=sandbox.currentPlan();
  assert.equal(JSON.stringify(plan),JSON.stringify(monthlyPlan));
  assert.deepEqual(dates('','2026-12-28','2027-01-06',plan),['2026-12-28','2026-12-31','2027-01-02','2027-01-04','2027-01-06']);
});

test('theme toggle switches between light and dark and saves the choice',()=>{
  const html=pageSource(), vm=require('node:vm');
  let click;
  const button={setAttribute(k,v){this[k]=v;},addEventListener(event,fn){click=fn;}};
  const body={dataset:{}}, stored={};
  const sandbox={document:{body,getElementById:()=>button},window:{matchMedia:()=>({matches:true})},localStorage:{getItem:()=> 'light',setItem:(k,v)=>{stored[k]=v;}}};
  vm.runInNewContext(html.slice(html.indexOf('const themeToggle ='),html.indexOf('let persistPlan = false;')),sandbox);
  assert.equal(body.dataset.theme,'light');
  click(); assert.equal(body.dataset.theme,'dark'); assert.equal(stored['nobet.theme'],'dark');
  click(); assert.equal(body.dataset.theme,'light'); assert.equal(stored['nobet.theme'],'light');
});
test('month-only planning covers full months, leap years and year transitions',()=>{
  const html=pageSource(), vm=require('node:vm');
  const sandbox={ShiftCalendar:require('./calendar.js')};
  vm.runInNewContext(html.slice(html.indexOf('function monthBounds('),html.indexOf('function syncPlan(')),sandbox);
  assert.equal(JSON.stringify(sandbox.monthBounds('2024-02')),JSON.stringify(['2024-02-01','2024-02-29']));
  assert.equal(sandbox.nextMonth('2026-12'),'2027-01');
  assert.equal(JSON.stringify(sandbox.planValues(monthlyPlan)),JSON.stringify(['','2026-12-01','2027-01-31']));
  assert.throws(()=>sandbox.planValues([{month:'2026-12'},{month:'2027-02'}]));
  assert.throws(()=>sandbox.monthBounds('2027-13'));
  assert.throws(()=>sandbox.nextMonth('9999-12'));
});
test('legacy fixed mode migrates to actual first shift for every month',()=>{
  const html=pageSource(),vm=require('node:vm');
  const sandbox={ShiftCalendar:require('./calendar.js')};
  vm.runInNewContext(html.slice(html.indexOf('function monthBounds('),html.indexOf('function syncPlan(')),sandbox);
  vm.runInNewContext(html.slice(html.indexOf('function migratePlan('),html.indexOf('function blankPlan(')),sandbox);
  const plan=sandbox.migratePlan({values:['2026-12-31','2027-01-01','2027-02-28'],mode:'24-48'});
  assert.equal(JSON.stringify(plan),JSON.stringify([{month:'2027-01',mode:'24-48',anchor:'2027-01-03'},{month:'2027-02',mode:'24-48',anchor:'2027-02-02'}]));
  assert.equal(sandbox.migratePlan({values:['','2026-12-28','2027-01-06'],mode:monthlyPlan}),monthlyPlan);
});

test('compact planner retains both clipboard actions and keeps outputs collapsed below the calendar',()=>{
  const html=pageSource();
  assert.match(html, /id="duty-list-wrap"[\s\S]*?<details class="output-options" id="output-options">\s*<summary>Diğer çıktı seçenekleri<\/summary>[\s\S]*?id="export-pdf"[\s\S]*?id="export-csv"[\s\S]*?id="export-calendar"/);
  assert.doesNotMatch(html, /<details[^>]+id="output-options"[^>]+\bopen\b/);
  assert.match(html,/id="copy-calendar-image"/);
  assert.match(html,/id="copy-dates"/);
  assert.match(html,/if\(index!==0\) row\.append\(title\)/);
  assert.doesNotMatch(html,/id="plan-settings"|id="remember"|class="usage-note"/);
  assert.match(html,/<button type="submit">Hesapla<\/button>[\s\S]*?class="month-actions"[\s\S]*?id="clear-saved"/);
  assert.match(html,/<div class="plan-feedback">[\s\S]*?id="undo-clear"/);
  assert.match(html,/grid-template-columns:78px minmax\(0,1fr\)/);
});

test('both 12-hour patterns distinguish day, night and rest across the year boundary',()=>{
  const {continuation}=require('./calendar.js');
  for(const [mode,expected] of [
    ['1-1-2',['day','night',null,null,'day','night']],
    ['2-2-2',['day','day','night','night',null,null]]
  ]){
    const first={month:'2026-12',anchor:'2026-12-31',mode};
    const second={month:'2027-01',auto:true,...continuation(first,'2027-01-01')};
    assert.deepEqual(schedule('','2026-12-31','2027-01-05',[first,second]).map(x=>x.shift),expected);
    assert.match(copyText('','2026-12-31','2027-01-05',[first,second]),/Gece nöbeti/);
    const values=['','2026-12-01','2027-01-31'];
    assert.deepEqual(parseSettings(JSON.stringify({version:2,values,mode:[first,second]})),{values,mode:[first,second]});
  }
});
test('continuation retains phase or skips rest at the beginning of the month',()=>{
  const {continuation}=require('./calendar.js');
  assert.deepEqual(continuation({mode:'2-2-2',anchor:'2026-12-31',phase:1},'2027-01-01'),{mode:'2-2-2',anchor:'2027-01-01',phase:2});
  assert.deepEqual(continuation({mode:'2-2-2',anchor:'2026-12-31',phase:3},'2027-01-01'),{mode:'2-2-2',anchor:'2027-01-03',phase:0});
  assert.deepEqual(continuation({mode:'24-48',anchor:'2026-12-31'},'2027-01-01'),{mode:'24-48',anchor:'2027-01-03',phase:0});
});

test('choosing the first duty outside the displayed month moves the planning window without changing the duty phase',()=>{
  const html=pageSource(), vm=require('node:vm');
  const sandbox={ShiftCalendar:require('./calendar.js')};
  vm.runInNewContext(html.slice(html.indexOf('function monthBounds('),html.indexOf('function syncPlan(')),sandbox);
  const plan=[
    {month:'2026-12',mode:'2-2-2',anchor:'2027-01-02',phase:2},
    {month:'2027-01',mode:'2-2-2',anchor:'2027-01-02',phase:2,auto:true},
    {month:'2027-02',mode:'12-36',anchor:'2027-02-02'}
  ];
  const shifted=sandbox.followFirstDate(plan);
  assert.equal(shifted[0].month,'2027-01');
  assert.equal(shifted[0].phase,2);
  assert.equal(shifted[0].auto,false);
  assert.equal(shifted[1],plan[2]);
  assert.equal(shifted[2].month,'2027-03');
  assert.equal(shifted[2].auto,true);
  assert.equal(sandbox.followFirstDate(shifted),shifted);
  assert.equal(sandbox.followFirstDate([{month:'2026-12',mode:'24-48',anchor:'2026-11-30'}])[0].month,'2026-11');
  assert.match(html,/if\(index===0\) \{ dateInput.min='0001-01-01'; dateInput.max='9999-12-31'; \}/);
  assert.doesNotMatch(html,/monthPicker|\.type=['"]month['"]/);
});

test('24/72 and 1-1-1 produce independent schedules and continue on the correct phase',()=>{
  const C=require('./calendar.js');
  assert.deepEqual(C.dates('2026-12-31','2026-12-31','2027-01-10','24-72'),['2026-12-31','2027-01-04','2027-01-08']);
  const first={month:'2026-12',anchor:'2026-12-31',mode:'1-1-1'};
  const second={month:'2027-01',auto:true,...C.continuation(first,'2027-01-01')};
  assert.deepEqual(C.schedule('','2026-12-31','2027-01-05',[first,second]).map(e=>e.shift),['day','night',null,'day','night',null]);
  assert.match(C.copyText('','2026-12-31','2027-01-05',[first,second]),/01\.01\.2027 · Gece nöbeti/);
  assert.ok(C.isMixed('1-1-1'));
});

test('Çakma 12/36 schedules five consecutive days and five alternating nights in fifteen days',()=>{
  const C=require('./calendar.js'),mode='5g-10n';
  const plan=C.schedule('2027-01-01','2027-01-01','2027-01-17',mode);
  assert.deepEqual(plan.map(e=>e.shift),['day','day','day','day','day','night',null,'night',null,'night',null,'night',null,'night',null,'day','day']);
  const first={month:'2026-12',anchor:'2026-12-26',mode};
  const second={month:'2027-01',auto:true,...C.continuation(first,'2027-01-01')};
  assert.deepEqual(second,{month:'2027-01',mode,anchor:'2027-01-02',phase:7,auto:true});
  const rows=C.schedule('','2026-12-31','2027-01-05',[first,second]);
  assert.deepEqual(rows.map(e=>e.shift),['night',null,'night',null,'night',null]);
  const values=['','2026-12-01','2027-01-31'];
  assert.deepEqual(C.parseSettings(JSON.stringify({version:2,values,mode:[first,second]})),{values,mode:[first,second]});
  assert.throws(()=>C.schedule('','2027-01-01','2027-01-31',[{...second,phase:6}]));
});

test('download controls export the displayed plan with Turkish shift labels and a direct PDF', async()=>{
  const html=pageSource(), vm=require('node:vm');
  const events={}, els={}, files=[];
  const plan=[{month:'2027-01',mode:'1-1-1',anchor:'2027-01-01'}];
  const sandbox={
    ShiftCalendar:require('./calendar.js'), calculated:null, Blob,
    document:{getElementById(id){return els[id] ||= {addEventListener(_,fn){events[id]=fn;}};},
      createElement(){return {click(){files.at(-1).name=this.download;},remove(){}};},body:{append(){}}},
    URL:{createObjectURL(blob){files.push({blob});return 'blob:test';},revokeObjectURL(){}},
    setTimeout(fn){fn();},
    renderCalendarPdf:async()=>new Blob(['%PDF-1.4'],{type:'application/pdf'})
  };
  vm.runInNewContext(html.slice(html.indexOf('const outputStatus='),html.indexOf('function invalidateResults()')),sandbox);
  await events['export-pdf']();events['export-csv']();assert.equal(files.length,0);
  sandbox.calculated={values:['','2027-01-01','2027-01-31'],mode:plan};
  events['export-csv']();events['export-calendar']();await events['export-pdf']();
  assert.equal(files[2].name,'nobet-cizelgesi-2027-01-01-2027-01-31.pdf');
  assert.equal(files[2].blob.type,'application/pdf');
  assert.equal(files[0].name,'nobet-cizelgesi-2027-01-01-2027-01-31.csv');
  assert.equal(files[1].name,'nobet-cizelgesi-2027-01-01-2027-01-31.ics');
  assert.match(await files[0].blob.text(),/2027-01-02;Gece nöbeti/);
  assert.match(await files[1].blob.text(),/DTSTART;VALUE=DATE:20270102\r\nDTEND;VALUE=DATE:20270103\r\nSUMMARY:Gece nöbeti/);
});

test('a new plan uses today on the device, not the UTC date',()=>{
  const html=pageSource(), vm=require('node:vm');
  const sandbox={};
  vm.runInNewContext(html.slice(html.indexOf('function blankPlan('),html.indexOf('let initialPlan=blankPlan()')),sandbox);
  const local={getFullYear:()=>2027,getMonth:()=>0,getDate:()=>1,
    toISOString:()=> '2026-12-31T21:00:00.000Z'};
  assert.equal(JSON.stringify(sandbox.blankPlan(local)),
    JSON.stringify([{month:'2027-01',mode:'24-48',anchor:'2027-01-01'}]));
});

test('color PDF renders at most two months per A4 page without losing the last month',async()=>{
  const html=pageSource(), vm=require('node:vm');
  const model=require('./calendar.js');
  const drawn=[];
  const jpeg=new Uint8Array([255,216,255,217]);
  const dummy={getContext(){return {scale(){},fillRect(){},fillText(x){drawn.push(x);}};},
    toBlob(cb,type){assert.equal(type,'image/jpeg');cb(new Blob([jpeg],{type}));}};
  const snapshot={values:['2027-01-01','2027-01-01','2027-03-31'],mode:'24-48'};
  const sandbox={ShiftCalendar:model,calculated:snapshot,Uint8Array,document:{createElement(){return dummy;}},
    monthFmt:new Intl.DateTimeFormat('tr-TR',{month:'long',year:'numeric',timeZone:'UTC'})};
  vm.runInNewContext(html.slice(html.indexOf('function calendarMonthTitle('),html.indexOf('const calendarCopyStatus =')),sandbox);
  const pdf=await sandbox.renderCalendarPdf(snapshot);
  assert.equal(pdf.type,'application/pdf');
  const bytes=Buffer.from(await pdf.arrayBuffer()), str=bytes.toString('latin1');
  assert.ok(str.startsWith('%PDF-1.4'));
  assert.match(str,/\/Count 2\b/);
  assert.equal([...str.matchAll(/\/Subtype \/Image/g)].length,2);
  for(const month of ['Ocak','Şubat','Mart']) assert.ok(drawn.some(s=>s.startsWith(month)));
  assert.ok(!drawn.includes('https://cisey.github.io/nobet/'));
  const start=Number(/startxref\n(\d+)/.exec(str)[1]);
  assert.equal(str.slice(start,start+4),'xref');
  const offsets=str.slice(start).split('\n').slice(3,11);
  offsets.forEach((line,i)=>{const off=Number(line.slice(0,10)); assert.equal(str.slice(off,off+String(i+1).length+6),(i+1)+' 0 obj');});
});

test('PNG and PDF draw the active dark theme, and switching to light affects the next export',async()=>{
  const html=pageSource(), vm=require('node:vm'), model=require('./calendar.js');
  const used=[];
  const ctx={scale(){},fillRect(){used.push(this.fillStyle);},fillText(){}};
  const canvas={getContext(){return ctx;},toBlob(fn,type){fn(new Blob([new Uint8Array([255,216,255,217])],{type}));}};
  const snapshot={values:['2027-01-01','2027-01-01','2027-01-31'],mode:'1-1-2'};
  const body={dataset:{theme:'dark'}};
  const sandbox={document:{body,createElement(){return canvas;}},ShiftCalendar:model,calculated:snapshot,Uint8Array,
    monthFmt:new Intl.DateTimeFormat('tr-TR',{month:'long',year:'numeric',timeZone:'UTC'})};
  vm.runInNewContext(html.slice(html.indexOf('function calendarMonthTitle('),html.indexOf('const calendarCopyStatus =')),sandbox);
  await sandbox.renderCalendarBlob(snapshot);
  for(const color of ['#191b1a','#262a27','#2e6d4e','#69559d','#343a36']) assert.ok(used.includes(color),color);
  used.length=0;
  await sandbox.renderCalendarPdf(snapshot);
  assert.equal(used[0],'#191b1a');
  body.dataset.theme='light';used.length=0;
  await sandbox.renderCalendarBlob(snapshot);
  assert.equal(used[0],'#f5f5f1');
  assert.ok(!used.includes('#191b1a'));
});

test('dark clipboard copy offers a white-background hint without blocking the copy',async()=>{
  const h=clipboardHarness();
  h.sandbox.document.body={dataset:{theme:'dark'}};
  const done=h.handler();
  assert.ok(h.items);
  h.resolvePng();
  await done;
  assert.equal(h.status.className,'copy-theme-note');
  assert.match(h.status.textContent,/⚠️ Beyaz arka plan için üstten açık temaya geç/);
  h.sandbox.document.body.dataset.theme='light';
  await h.handler();
  assert.equal(h.status.className,'');
  assert.equal(h.status.textContent,'Takvim görseli kopyalandı.');
});
