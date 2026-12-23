/*************** PRIVATE CEO & HR DESK (paste at the very END of Code.gs) ***************/
// Page: ceo.html (not in the menu, not indexed). Protected by a key you choose:
//   Apps Script ▸ Project settings ▸ Script properties ▸ Add property  OWNER_KEY = <a long secret phrase>
// Data goes to these tabs of your main spreadsheet (created automatically on first save):
//   CEO_Weekly_Pulse, Hire_Log, OneOnOne_Log, Faculty_Scorecard, CEO_Journal, CEO_Checklist, CEO_Projects, CEO_Project_Log, CEO_SWOT_Scored_Scored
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
/* ---- projects & tasks with the 4 priority boxes (Eisenhower) ---- */
const CP_HEAD = ['name', 'type', 'status', 'progress', 'priority', 'due', 'note', 'updated'];
const CP_STATUS = ['Not started', 'In progress', 'On hold', 'Completed', 'Failed-Rejected'], CP_PRIO = ['Do First', 'Schedule', 'Delegate', "Don't Do"];
function cpSheet_() { return ceoSheet_('CEO_Projects', CP_HEAD); }
function cpRows_() {
  const s = cpSheet_(), last = s.getLastRow(); if (last < 2) return [];
  const v = s.getRange(2, 1, last - 1, CP_HEAD.length).getValues(), tz = 'Asia/Kolkata', out = [];
  v.forEach((r, i) => { if (!String(r[0]).trim()) return; const o = { row: i + 2 };
    CP_HEAD.forEach((h, j) => o[h] = r[j] instanceof Date ? Utilities.formatDate(r[j], tz, h === 'updated' ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd') : r[j]); out.push(o); });
  return out;
}
function cpFindRow_(s, p) {
  let row = Number(p.row) || 0, name = String(p.name || '').trim();
  if (row > 1 && String(s.getRange(row, 1).getValue()).trim() !== name) row = 0;
  if (!row && s.getLastRow() > 1) { const n = s.getRange(2, 1, s.getLastRow() - 1, 1).getValues();
    for (let i = 0; i < n.length; i++) if (String(n[i][0]).trim().toLowerCase() === name.toLowerCase()) { row = i + 2; break; } }
  return row;
}
function cpSave_(p) {
  const name = String(p.name || '').trim().slice(0, 120); if (!name) throw new Error('name is required');
  const s = cpSheet_(), now = new Date(), tz = 'Asia/Kolkata', status = CP_STATUS.indexOf(p.status) >= 0 ? p.status : 'In progress';
  let prog = p.progress === '' || p.progress == null ? '' : Math.max(0, Math.min(100, Math.round(Number(p.progress)))); if (status === 'Completed') prog = 100;
  const prio = CP_PRIO.indexOf(p.priority) >= 0 ? p.priority : '', note = String(p.note || '').slice(0, 500), stamp = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm');
  const due = /^\d{4}-\d{2}-\d{2}$/.test(String(p.due || '')) ? new Date(p.due + 'T00:00:00') : '', type = p.type === 'Small task' ? 'Small task' : 'Project';
  let row = cpFindRow_(s, p);
  if (!row) { if (!prio) throw new Error('choose a priority'); s.appendRow([name, type, status, prog, prio, due, note, stamp]); }
  else { s.getRange(row, 2, 1, 3).setValues([[type, status, prog]]); if (prio) s.getRange(row, 5).setValue(prio); if (due) s.getRange(row, 6).setValue(due);
    if (note) s.getRange(row, 7).setValue(note); s.getRange(row, 8).setValue(stamp); }
  ceoSheet_('CEO_Project_Log', ['date', 'time', 'name', 'status', 'progress', 'note'])
    .appendRow([Utilities.formatDate(now, tz, 'yyyy-MM-dd'), Utilities.formatDate(now, tz, 'HH:mm'), name, status, prog, note, now]);
}
function cpPrio_(p) {
  if (CP_PRIO.indexOf(p.priority) < 0) throw new Error('bad priority');
  const s = cpSheet_(), row = cpFindRow_(s, p); if (!row) throw new Error('project not found: reload the page');
  s.getRange(row, 5).setValue(p.priority); s.getRange(row, 8).setValue(Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm'));
}
/* ---- SWOT: points (S/W/O/T) and a conclusion per topic, tab CEO_SWOT ---- */
const SW_HEAD = ['id', 'topic', 'kind', 'logic', 'date', 'points'];   // kind S/W/O/T = a scored point, C = conclusion (points = net score then)
function swSheet_() { return ceoSheet_('CEO_SWOT_Scored', SW_HEAD); }
function swRows_() {
  const s = swSheet_(), last = s.getLastRow(); if (last < 2) return [];
  return s.getRange(2, 1, last - 1, SW_HEAD.length).getValues().map(r => ({ id: String(r[0]), topic: String(r[1]), kind: String(r[2]), text: String(r[3]),
    date: r[4] instanceof Date ? Utilities.formatDate(r[4], 'Asia/Kolkata', 'yyyy-MM-dd') : String(r[4]), points: r[5] === '' ? '' : Number(r[5]) })).filter(r => r.id);
}
function swAdd_(p) {
  const topic = String(p.topic || '').trim().slice(0, 100), kind = String(p.kind || ''), text = String(p.text || '').trim().slice(0, 1500);
  if (!topic) throw new Error('give the analysis a topic'); if (['S', 'W', 'O', 'T', 'C'].indexOf(kind) < 0) throw new Error('bad kind'); if (!text) throw new Error('write the point');
  const pts = p.points === '' || p.points == null ? '' : Math.max(-1000, Math.min(1000, Math.round(Number(p.points)) || 0));
  if (kind !== 'C' && pts === '') throw new Error('give the point a score');
  swSheet_().appendRow([Utilities.getUuid().slice(0, 8), topic, kind, text, new Date(), pts, new Date()]);
}
function swScore_(p) {
  const s = swSheet_(), last = s.getLastRow(); if (last < 2) return;
  const ids = s.getRange(2, 1, last - 1, 1).getValues(), v = Math.max(1, Math.min(10, Math.round(Number(p.points)) || 1));
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(p.id)) { s.getRange(i + 2, 6).setValue(v); return; }
}
function swDel_(p) {
  const s = swSheet_(), last = s.getLastRow(); if (last < 2) return;
  const ids = s.getRange(2, 1, last - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === String(p.id)) { s.deleteRow(i + 2); return; }
}
function ceoAll_() {
  const out = {ok: true};
  out.swot = swRows_();
  out.projects = cpRows_();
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
  } else if (p.op === 'proj') { cpSave_(p);
  } else if (p.op === 'projprio') { cpPrio_(p);
  } else if (p.op === 'swotadd') { swAdd_(p);
  } else if (p.op === 'swotdel') { swDel_(p);
  } else if (p.op === 'swotscore') { swScore_(p); }
  return ceoAll_();
};
