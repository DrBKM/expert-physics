/*************** PATH QUIZ LEADS (paste at the very END of Code.gs) ***************/
// quiz.html sends one row when a visitor unlocks the cut-off tables (kind = unlock) and one when a
// known visitor finishes the quiz (kind = done). Rows go to the tab "QuizLeads" of the main spreadsheet,
// created automatically. You also get a short Telegram alert for each new unlock.
HEAD.QuizLeads = ['time', 'kind', 'name', 'phone', 'email', 'contact', 'exam', 'target', 'stage', 'mock', 'weak',
                  'hours', 'category', 'check', 'readiness', 'account'];
handlers.quizLead = function (p, token) {
  const u = userOf(token);                                   // signed-in student, if any
  const phone = normPhone(p.phone) || (u ? normPhone(u.phone) : '');
  const name = String(p.name || (u && u.name) || '').trim().slice(0, 60);
  const email = lc(p.email || (u && u.email) || '').slice(0, 80);
  if (!u && (!name || !phone)) throw new Error('Name and a valid mobile number are needed');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Invalid email');
  const kind = p.kind === 'done' ? 'done' : 'unlock';
  // at most one row of each kind per number (or account) every 10 minutes
  const c = CacheService.getScriptCache(), ck = 'ql_' + kind + '_' + (phone || email);
  if (c.get(ck)) return {ok: true, dup: true};
  c.put(ck, '1', 600);
  const a = p.answers || {}, clip = v => String(v == null ? '' : v).slice(0, 40);
  appendObj('QuizLeads', {time: new Date(), kind: kind, name: name, phone: phone ? "'" + phone : '', email: email,
    contact: p.contact === false ? 'no' : 'yes', exam: clip(p.exam), target: clip(a.goal), stage: clip(a.stage),
    mock: clip(a.level), weak: clip(a.weak), hours: clip(a.hours), category: clip(a.cat), check: clip(p.check),
    readiness: Number(p.readiness) || '', account: u ? 'yes' : ''});
  if (kind === 'unlock')
    tg(P.getProperty('ADMIN_CHAT_ID'), '🧭 PATH QUIZ: new lead\n' + name + ' · ' + (phone || email) +
       '\nExam: ' + clip(p.exam) + ' · readiness ' + (Number(p.readiness) || '—') + '/100' +
       (p.contact === false ? '\n(asked not to be contacted)' : phone ? '\nWhatsApp: https://wa.me/91' + phone : ''));
  return {ok: true};
};
