/*************** PRIVATE CEO & HR DESK (paste at the very END of Code.gs) ***************/
// Page: ceo.html (not in the menu, not indexed). Protected by a key you choose:
//   Apps Script ▸ Project settings ▸ Script properties ▸ Add property  OWNER_KEY = <a long secret phrase>
// Data goes to these tabs of your main spreadsheet (created automatically on first save):
//   CEO_Weekly_Pulse, Hire_Log, OneOnOne_Log, Faculty_Scorecard, CEO_Journal, CEO_Checklist
const CEO_TABS = {
  pulse:    ['CEO_Weekly_Pulse',  ['week', 'inquiries', 'demos', 'admissions', 'collected', 'dues', 'attendance', 'cash', 'hours', 'note']],
  hire:     ['Hire_Log',          ['date', 'candidate', 'subject', 'test', 'clarity', 'pacing', 'board', 'patience', 'decision', 'note']],
  oneonone: ['OneOnOne_Log',      ['date', 'person', 'smooth', 'struggle', 'support']],
  faculty:  ['Faculty_Scorecard', ['date', 'teacher', 'classes', 'syllabus', 'testavg', 'feedback', 'note']],
  journal:  ['CEO_Journal',       ['date', 'hat', 'did', 'learned', 'next']],
};
function ceoSheet_(name, head) {
  let s = SS.getSheetByName(name);
  if (!s) { s = SS.insertSheet(name); s.appendRow(head.concat(['saved'])); s.setFrozenRows(1); s.getRange(1, 1, 1, head.length + 1).setFontWeight('bold'); }
  return s;
}
function ceoRows_(name, head, n) {
  const s = ceoSheet_(name, head), last = s.getLastRow();
  if (last < 2) return [];
  const k = Math.min(n || 30, last - 1), tz = 'Asia/Kolkata';
  return s.getRange(last - k + 1, 1, k, head.length).getValues().reverse()
    .map(r => { const o = {}; head.forEach((h, i) => o[h] = r[i] instanceof Date ? Utilities.formatDate(r[i], tz, 'yyyy-MM-dd') : r[i]); return o; });
}
function ceoAll_() {
  const out = {ok: true};
  Object.keys(CEO_TABS).forEach(k => {
    out[k] = ceoRows_(CEO_TABS[k][0], CEO_TABS[k][1], 30);
    if (k === 'pulse') out[k].sort((a, b) => String(b.week).localeCompare(String(a.week)));
  });
  const cl = ceoSheet_('CEO_Checklist', ['item', 'done', 'date']), v = cl.getDataRange().getValues(); out.checklist = {};
  v.slice(1).forEach(r => { if (r[0] && String(r[1]).toUpperCase() === 'TRUE') out.checklist[r[0]] = r[2] instanceof Date ? Utilities.formatDate(r[2], 'Asia/Kolkata', 'd MMM yyyy') : String(r[2] || ''); });
  return out;
}
handlers.ceo = function (p) {
  const key = PropertiesService.getScriptProperties().getProperty('OWNER_KEY');
  if (!key) throw new Error('OWNER_KEY is not set in Script properties');
  if (String(p.key || '') !== key) { Utilities.sleep(800); throw new Error('Wrong key'); }
  if (p.op === 'add') {
    const t = CEO_TABS[p.tab]; if (!t) throw new Error('unknown tab');
    const row = p.row || {}, s = ceoSheet_(t[0], t[1]);
    s.appendRow(t[1].map(h => { const x = row[h]; if (x === undefined || x === null) return '';
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(x))) { const q = String(x).split('-').map(Number); return new Date(q[0], q[1] - 1, q[2]); }
      return x !== '' && !isNaN(x) && !/^0\d/.test(String(x)) ? Number(x) : String(x).slice(0, 2000); }).concat([new Date()]));
  } else if (p.op === 'check') {
    const s = ceoSheet_('CEO_Checklist', ['item', 'done', 'date']), v = s.getDataRange().getValues();
    const i = v.findIndex((r, j) => j > 0 && r[0] === p.item), val = [p.item, p.done ? 'TRUE' : 'FALSE', p.done ? new Date() : ''];
    if (i > 0) s.getRange(i + 1, 1, 1, 3).setValues([val]); else s.appendRow(val);
  }
  return ceoAll_();
};
