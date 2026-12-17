/* UTC day arithmetic avoids daylight-saving and local-time changes. */
(function (root) {
  'use strict';
  const DAY = 86400000;
  function dayNumber(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Geçersiz tarih.');
    const ms = Date.parse(value + 'T00:00:00Z');
    if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value || value.startsWith('0000')) throw new Error('Geçersiz tarih.');
    return ms / DAY;
  }
  function range(start, end) {
    const s = dayNumber(start), e = dayNumber(end);
    if (e < s) throw new Error('Bitiş tarihi başlangıçtan önce olamaz.');
    if (e - s > 3660) throw new Error('En fazla 10 yıllık aralık seçin.');
    return [s, e];
  }
  function monthKeys(start, end) {
    const [s,e] = range(start,end);
    const months = new Set();
    for (let i=s; i<=e; i++) months.add(new Date(i*DAY).toISOString().slice(0,7));
    return [...months];
  }
  const patterns = {
    '24-48': ['long',null,null],
    '24-72': ['long',null,null,null],
    '12-36': ['day',null],
    '1-1-1': ['day','night',null],
    '1-1-2': ['day','night',null,null],
    '2-2-2': ['day','day','night','night',null,null],
    '5g-10n': ['day','day','day','day','day','night',null,'night',null,'night',null,'night',null,'night',null]
  };
  function pattern(mode) {
    if (!Object.hasOwn(patterns,mode)) throw new Error('Geçersiz nöbet sistemi.');
    return patterns[mode];
  }
  function position(value, shifts) {
    const phase = value ?? 0;
    if (!Number.isInteger(phase) || !shifts[phase]) throw new Error('İlk nöbetin sırasını seçin.');
    return phase;
  }
  function cycleIndex(day, anchor, phase, length) {
    return ((day-anchor+phase)%length+length)%length;
  }
  function continuation(previous, first) {
    const shifts=pattern(previous.mode);
    const day=dayNumber(first);
    const a=dayNumber(previous.anchor), phase=position(previous.phase,shifts);
    if(day<=a) throw new Error('Sonraki ay önceki nöbetten sonra başlamalı.');
    for(let i=0;i<shifts.length;i++) {
      const p=cycleIndex(day+i,a,phase,shifts.length);
      if(shifts[p]) return {mode:previous.mode,anchor:new Date((day+i)*DAY).toISOString().slice(0,10),phase:p};
    }
  }
  function isMixed(mode) { return mode==='1-1-1'||mode==='1-1-2'||mode==='2-2-2'||mode==='5g-10n'; }
  function schedule(anchor, start, end, mode = '24-48') {
    const [s,e] = range(start,end);
    const monthly = Array.isArray(mode);
    const plans = new Map();
    if (monthly) {
      for (const item of mode) {
        if (!item || typeof item.month !== 'string' || plans.has(item.month)) throw new Error('Geçersiz aylık plan.');
        const a = dayNumber(item.anchor);
        if (item.anchor.slice(0,7) !== item.month) throw new Error('İlk nöbet ilgili ay içinde olmalı.');
        const shifts=pattern(item.mode);
        plans.set(item.month,{a,mode:item.mode,shifts,phase:position(item.phase,shifts)});
      }
      const keys = monthKeys(start,end);
      if (plans.size !== keys.length || keys.some(key=>!plans.has(key))) throw new Error('Her ay için sistem ve ilk nöbet seçin.');
    }
    const single = monthly ? null : {a:dayNumber(anchor),mode,shifts:pattern(mode),phase:0};
    const result = [];
    for (let i=s;i<=e;i++) {
      const iso = new Date(i*DAY).toISOString().slice(0,10);
      const p = monthly ? plans.get(iso.slice(0,7)) : single;
      const shift = (!monthly || i>=p.a) ? p.shifts[cycleIndex(i,p.a,p.phase,p.shifts.length)] : null;
      result.push({date:iso,weekday:(new Date(i*DAY).getUTCDay()+6)%7,duty:!!shift,mode:p.mode,shift});
    }
    return result;
  }
  function dates(anchor,start,end,mode='24-48') {
    return schedule(anchor,start,end,mode).filter(d=>d.duty).map(d=>d.date);
  }
  function shiftLabel(mode,shift) {
    if (shift==='night') return 'Gece nöbeti (12 saat)';
    return mode === '12-36' || shift==='day' ? 'Gündüz nöbeti (12 saat)' : 'Nöbet';
  }
  function monthGroups(anchor,start,end,mode='24-48') {
    const groups = [];
    let group;
    for (const day of schedule(anchor,start,end,mode)) {
      const month=day.date.slice(0,7);
      if (!group || group.month!==month) { group={month,days:[]}; groups.push(group); }
      group.days.push(day);
    }
    return groups;
  }
  function csvText(anchor, start, end, mode='24-48') {
    return '\uFEFF' + ['Tarih;Durum', ...schedule(anchor,start,end,mode).filter(d=>d.duty).map(d=>d.date+';'+shiftLabel(d.mode,d.shift))].join('\r\n') + '\r\n';
  }
  function icsText(anchor, start, end, now = new Date(), mode='24-48') {
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//cisey//Nobet Takvimi//TR','CALSCALE:GREGORIAN'];
    for (const entry of schedule(anchor,start,end,mode).filter(d=>d.duty)) {
      const day=entry.date;
      if (day === '9999-12-31') throw new Error('Takvim etkinliği bitiş tarihi temsil edilemiyor.');
      const first = day.replace(/-/g, '');
      const next = new Date((dayNumber(day) + 1) * DAY).toISOString().slice(0, 10).replace(/-/g, '');
      lines.push('BEGIN:VEVENT', 'UID:nobet-' + first + '@cisey.github.io', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + first, 'DTEND;VALUE=DATE:' + next, 'SUMMARY:' + shiftLabel(entry.mode,entry.shift), 'END:VEVENT');
    }
    return lines.concat('END:VCALENDAR', '').join('\r\n');
  }
  function parseSavedDates(raw) {
    try {
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !Array.isArray(data.values) || data.values.length !== 3) return null;
      dates(...data.values);
      return data.values;
    } catch (_) { return null; }
  }
  function parseSettings(raw) {
    try {
      const data=JSON.parse(raw);
      if (data && data.version===1) {
        const values=parseSavedDates(raw);
        return values ? {values,mode:'24-48'} : null;
      }
      if (!data || data.version!==2 || !Array.isArray(data.values) || data.values.length!==3) return null;
      if (typeof data.mode !== 'string' && !Array.isArray(data.mode)) return null;
      schedule(...data.values,data.mode);
      return {values:data.values,mode:data.mode};
    } catch (_) { return null; }
  }
  function copyText(anchor,start,end,mode='24-48') {
    return schedule(anchor,start,end,mode).filter(d=>d.duty).map(d=>d.date.split('-').reverse().join('.')+(isMixed(d.mode)?' · '+shiftLabel(d.mode,d.shift):'')).join('\n');
  }
  function pngLayout(count) {
    if (!Number.isInteger(count) || count<1 || count>122) throw new Error('Geçersiz takvim boyutu.');
    const columns=count<=2?1:count<=6?2:count<=24?3:count<=100?4:5;
    const cardWidth=320, cardHeight=280, gap=16, padding=20, header=94;
    return {columns,cardWidth,cardHeight,gap,padding,header,
      width:padding*2+columns*cardWidth+(columns-1)*gap,
      height:header+Math.ceil(count/columns)*(cardHeight+gap)+padding};
  }
  // A4 pages with JPEG images drawn by the same renderer as the PNG clipboard.
  function calendarPdf(images) {
    if(!images.length || images.length>61) throw new Error('Geçersiz PDF sayfa sayısı.');
    const parts=[], offsets=[0], utf8=new TextEncoder();
    let length=0;
    const add=value=>{
      const bytes=typeof value==='string'?utf8.encode(value):value;
      parts.push(bytes);length+=bytes.byteLength;
    };
    function object(id, body, stream) {
      offsets[id]=length;
      add(id+' 0 obj\n'+body+'\n');
      if(stream){add('stream\n');add(stream);add('\nendstream\n');}
      add('endobj\n');
    }
    add('%PDF-1.4\n');
    add(new Uint8Array([37,226,227,207,211,10]));
    object(1,'<< /Type /Catalog /Pages 2 0 R >>');
    object(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
    images.forEach(({width,height,bytes},i)=>{
      if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||
         bytes.byteLength<4||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)
        throw new Error('PDF takvim görseli geçersiz.');
      const id=3+i*3, w=595.28, h=841.89, pad=27;
      const scale=Math.min((w-2*pad)/width,(h-2*pad)/height);
      const dw=width*scale, dh=height*scale;
      const f=n=>n.toFixed(3);
      const commands=utf8.encode('q '+f(dw)+' 0 0 '+f(dh)+' '+f((w-dw)/2)+' '+f(h-pad-dh)+' cm /Calendar Do Q');
      object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Calendar '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>');
      object(id+1,'<< /Length '+commands.byteLength+' >>',commands);
      object(id+2,'<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.byteLength+' >>',bytes);
    });
    const startxref=length;
    add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+startxref+'\n%%EOF\n');
    return new Blob(parts,{type:'application/pdf'});
  }
  const api = { dayNumber, dates, monthGroups, csvText, icsText, parseSavedDates, parseSettings, monthKeys, schedule, copyText, pngLayout, continuation, isMixed, shiftLabel, calendarPdf };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShiftCalendar = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
