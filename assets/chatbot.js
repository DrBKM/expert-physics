/* Expert Physics help chat: answers common questions from the site's own pages.
   No server, no AI service, no cost. To change an answer, edit the INTENTS list below.
   Each intent: k = keywords (English, Bengali, Hinglish), w = weight, q = chip label, a = answer (HTML), next = follow-up chips. */
(function () {
  const S = window.EP_SITE || {};
  const wa = (t) => 'https://wa.me/' + (S.whatsapp || '917365023766') + (t ? '?text=' + encodeURIComponent(t) : '');
  const FEE = S.feeDoc || 'enroll.html';
  const INTENTS = [
    { id: 'hello', k: ['hi', 'hello', 'hey', 'namaste', 'নমস্কার', 'হ্যালো'], w: 1, a: 'Hello! I can answer common questions about classes, fees, study material, mock tests, books and payments. What would you like to know?' },
    { id: 'thanks', k: ['thanks', 'thank you', 'thx', 'ধন্যবাদ'], w: 1, a: 'You are welcome! If you need anything else, just ask, or message us on <a href="' + wa() + '" target="_blank" rel="noopener">WhatsApp</a>.' },
    { id: 'programmes', q: 'Which courses do you offer?', k: ['course', 'courses', 'programme', 'program', 'batch', 'offer', 'teach', 'subject', 'kon kon', 'কোর্স', 'ব্যাচ'], w: 2,
      a: '<p>We teach physics and exam preparation, live online:</p><ul><li><b>HS, NEET &amp; JEE physics</b>: Class XI and XII (West Bengal HS, CBSE and other Boards)</li><li><b>B.Sc. Physics</b>: semester-wise, with practicals help</li><li><b>M.Sc., CSIR-NET &amp; GATE</b> (also JEST and IIT-JAM)</li><li><b>Job exams</b>: WBCS, TET (JTET, WBTET, CTET), SSC, PSC, RRB</li></ul><p><a href="courses.html">See all programmes</a></p>', next: ['trial', 'fees', 'quiz'] },
    { id: 'mode', q: 'How are classes held?', k: ['online', 'offline', 'mode', 'zoom', 'meet', 'google meet', 'live', 'classroom', 'class link', 'timing', 'timetable', 'schedule', 'ক্লাস কিভাবে'], w: 2,
      a: '<p>Classes are <b>live and online</b> on Google Meet or Zoom, in small batches. After you enrol, the class link and the timetable reach you by email or WhatsApp before the first class.</p><p><a href="syllabus.html">Syllabus &amp; timetable</a></p>', next: ['trial', 'fees'] },
    { id: 'trial', q: 'Is there a free trial class?', k: ['trial', 'demo', 'free class', 'try', 'sample class', 'ট্রায়াল', 'ডেমো'], w: 3,
      a: '<p>Yes. The first <b>30-minute class is free</b>, so you can see the teaching style before paying anything.</p><p><a href="enroll.html#enquire">Book a free trial class</a> or <a href="' + wa('Hello, I would like to book the free trial class. My class/exam is: ') + '" target="_blank" rel="noopener">message us on WhatsApp</a> with your class, board or university and target exam.</p>', next: ['enrol', 'fees'] },
    { id: 'enrol', q: 'How do I enrol?', k: ['enrol', 'enroll', 'admission', 'join', 'register', 'registration', 'apply', 'how to start', 'ভর্তি', 'জয়েন'], w: 3,
      a: '<p>Four steps:</p><ul><li>Send an enquiry (form or WhatsApp) with your class/board/university and target exam</li><li>Take the free 30-minute trial class</li><li>Choose a batch and pay</li><li>Get your class link and timetable by email or WhatsApp</li></ul><p><a href="enroll.html">Enrolment details</a></p>', next: ['fees', 'pay'] },
    { id: 'fees', q: 'What are the class fees?', k: ['fee', 'fees', 'price', 'cost', 'charge', 'how much', 'koto', 'rate', 'monthly', 'ফি', 'ফিস', 'কত', 'টাকা', 'দাম'], w: 3,
      a: '<p>Class fees depend on the programme and the batch. The full list is in the <a href="' + FEE + '" target="_blank" rel="noopener">fee structure document</a>.</p><p>Study material and mock tests are bought separately in the student portal. Ask me about <b>study material passes</b> for those prices.</p>', next: ['passes', 'pay', 'refund'] },
    { id: 'pay', q: 'How can I pay?', k: ['pay', 'payment', 'upi', 'gpay', 'google pay', 'phonepe', 'paytm', 'bank', 'cash', 'razorpay', 'card', 'netbanking', 'পেমেন্ট', 'টাকা দেব'], w: 2,
      a: '<p><b>Class fees:</b> Google Pay, PhonePe, bank transfer or cash.</p><p><b>Study material, mock tests and book orders on the website:</b> online through Razorpay, by UPI (Google Pay, PhonePe, Paytm), debit or credit card, net banking or wallet. The price is fixed on the payment page.</p>', next: ['locked', 'coupon', 'refund'] },
    { id: 'passes', q: 'Study material prices', k: ['pass', 'passes', 'notes price', 'material price', 'full access', 'view download', 'study material', 'notes', 'chapter', 'pdf', 'নোটস'], w: 2,
      a: '<p>One payment for a <b>course pass</b> unlocks every chapter (view and download) and every mock test of that course, including things added later:</p><ul><li>HS + NEET: ₹6,000</li><li>HS + JEE: ₹6,000</li><li>Exams after M.Sc. (NET, GATE, JEST and similar): ₹6,000</li><li>WBCS and graduate-level exams: ₹10,000</li><li>Other job exams: ₹5,000</li></ul><p><b>View</b> lets you read in the browser; <b>View + Download</b> also gives the PDF. You can upgrade later by paying only the difference.</p><p><a href="portal.html#study">Open study material</a></p>', next: ['share', 'tests'] },
    { id: 'share', q: 'Can I share the notes?', k: ['share', 'sharing', 'forward', 'friend', 'resell', 'copy'], w: 2,
      a: 'No. Your purchase is for your own study only. Sharing, uploading or reselling the material ends your access without a refund. See the <a href="terms.html">terms</a>.' },
    { id: 'tests', q: 'Tell me about mock tests', k: ['mock', 'test', 'tests', 'exam paper', 'practice', 'timer', 'attempt', 'negative marking', 'pyq', 'previous year', 'মক টেস্ট', 'টেস্ট'], w: 2,
      a: '<ul><li>One minute per question; the test submits itself when time is up</li><li>Free tests: unlimited attempts. Paid tests: up to three attempts, best score shown</li><li>If your internet drops, your answers are saved on your device; reopen the test on the same device while time remains</li><li>Negative marking only where the test says so (shown before you start)</li><li><b>Free test reward:</b> finish four different tests in a category and unlock one paid test there for free</li></ul><p><a href="portal.html#tests">Go to mock tests</a></p>', next: ['quiz', 'passes'] },
    { id: 'quiz', q: 'Free 3-minute quiz', k: ['quiz', 'readiness', 'cutoff', 'cut off', 'cut-off', 'qualified', 'level', 'which path', 'plan', 'কোয়িজ'], w: 3,
      a: 'Take our free <b>3-minute path quiz</b> for NEET, JEE, CSIR-NET or WBCS. It shows your readiness and a study plan, and unlocks last year\'s cut-off tables. <a href="quiz.html">Start the quiz</a>', next: ['trial', 'programmes'] },
    { id: 'books', q: 'Buy the books', k: ['book', 'books', 'physics connected', 'physics, connected', 'printed', 'print copy', 'hardcopy', 'classic shelf', 'classicshelf', 'বই', 'ভূগোল দর্পণ'], w: 3,
      a: '<p><b>PHYSICS, CONNECTED</b> for Class XI and XII (HS, NEET &amp; JEE) is available in print.</p><ul><li>Buy from the publisher, Classic Shelf: <a href="https://classicshelf.in/products/physics-connected-1" target="_blank" rel="noopener">Class XI</a> · <a href="https://classicshelf.in/products/physics-connected" target="_blank" rel="noopener">Class XII</a></li><li>Order direct from us (local sales): Class XI ₹1,125, Class XII ₹1,100</li><li>A free sample chapter is on the books page</li></ul><p><a href="publications.html">See the books</a></p>', next: ['shipping', 'refund'] },
    { id: 'shipping', q: 'Book delivery', k: ['ship', 'shipping', 'delivery', 'courier', 'dispatch', 'track', 'tracking', 'deliver'], w: 2,
      a: 'Printed books go to the delivery address in your order form, within India. The dispatch date, courier and any delivery charge are confirmed on WhatsApp or email before you pay the balance, and tracking details are shared once the book is dispatched. Digital purchases are unlocked online, with nothing to ship. <a href="shipping.html">Shipping policy</a>' },
    { id: 'locked', q: 'I paid but it is locked', k: ['locked', 'not unlocked', 'paid but', 'not received', 'not showing', 'payment failed', 'money deducted', 'deducted', 'not working', 'unlock', 'অ্যাক্সেস পাচ্ছি না'], w: 4,
      a: '<p>Please come back to the site and press <b>Refresh</b>; payments are rechecked automatically every few minutes. Make sure you are signed in with the same account you bought with.</p><p>If it is still locked after an hour, send your <b>registered email and the Razorpay Payment ID</b> (starts with "pay_") on <a href="' + wa('My payment is not unlocked. Registered email: , Payment ID: pay_') + '" target="_blank" rel="noopener">WhatsApp</a> or to <a href="mailto:' + (S.email || '') + '">' + (S.email || 'email') + '</a>. We resolve it within 48 hours or refund you.</p>', next: ['refund'] },
    { id: 'refund', q: 'Refund policy', k: ['refund', 'cancel', 'cancellation', 'money back', 'return', 'রিফান্ড', 'ফেরত'], w: 3,
      a: '<ul><li><b>Study material and tests:</b> non-refundable once unlocked, except failed, duplicate or never-unlocked payments (ask within 7 days)</li><li><b>Classes:</b> full refund if you cancel before the first class of the batch; after that, you can stop at the end of any month</li><li><b>Books:</b> cancel for a full refund of the advance before dispatch; damaged or wrong copies are replaced free if reported with photos within 7 days</li></ul><p><a href="refund.html">Full refund policy</a></p>' },
    { id: 'coupon', q: 'Where do I enter a coupon?', k: ['coupon', 'promo', 'discount', 'offer code', 'code', 'কুপন', 'ডিসকাউন্ট'], w: 3,
      a: 'Type the code into the <b>coupon box</b> on the payment panel before you pay. The new price is shown before you pay.' },
    { id: 'signin', q: 'Sign in / account help', k: ['sign in', 'signin', 'login', 'log in', 'password', 'forgot', 'account', 'register', 'otp', 'portal', 'সাইন ইন', 'লগইন', 'পাসওয়ার্ড'], w: 3,
      a: 'Use <b>Student sign in</b> (top right) to open the student portal, where your study material, mock tests and purchases are. If you cannot sign in or have forgotten your password, tap <b>Forgot password?</b> on the sign-in form (a 6-digit code is sent to your email), or message us on <a href="' + wa('I cannot sign in to the student portal. My registered email is: ') + '" target="_blank" rel="noopener">WhatsApp</a>. <a href="portal.html">Open the portal</a>' },
    { id: 'teacher', q: 'Who teaches?', k: ['teacher', 'sir', 'faculty', 'who teaches', 'bipul', 'mahato', 'dr', 'about', 'qualification', 'শিক্ষক', 'স্যার'], w: 2,
      a: 'Classes are taught by <b>Dr. Bipul Kumar Mahato</b>, a physicist with a Ph.D. from S. N. Bose National Centre for Basic Sciences and an M.Sc. from IIT Roorkee, who has done postdoctoral research in the USA and Singapore. <a href="about.html">About the teachers</a>' },
    { id: 'research', q: 'Research and blog', k: ['research', 'paper', 'publication', 'journal', 'blog', 'orcid', 'article'], w: 2,
      a: 'Dr. Mahato\'s peer-reviewed papers are listed on the <a href="publications.html#research">books and publications page</a>, and his articles are on the <a href="blog.html">blog</a>.' },
    { id: 'career', q: 'Jobs and careers', k: ['job', 'jobs', 'career', 'vacancy', 'recruitment', 'চাকরি'], w: 2,
      a: 'Our <a href="career.html">career page</a> lists physics and government job openings. We also coach for WBCS, TET, SSC, PSC and RRB exams.' },
    { id: 'contact', q: 'Contact details', k: ['contact', 'phone', 'call', 'number', 'whatsapp', 'email', 'mail', 'address', 'where', 'location', 'purulia', 'visit', 'reach', 'যোগাযোগ', 'ঠিকানা', 'ফোন'], w: 2,
      a: '<p><b>WhatsApp / phone:</b> <a href="' + wa() + '" target="_blank" rel="noopener">' + (S.phone || '+91 73650 23766') + '</a><br><b>Email:</b> <a href="mailto:' + (S.email || '') + '">' + (S.email || '') + '</a><br><b>Address:</b> ' + (S.address || 'Pratyusha, #03-A, Purulia 723101') + '</p><p><a href="contact.html">Contact page</a></p>' }
  ];
  const CHIPS = ['programmes', 'trial', 'fees', 'passes', 'books', 'locked'];
  const byId = Object.fromEntries(INTENTS.map(i => [i.id, i]));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => ' ' + s.toLowerCase().replace(/[^\p{L}\p{N}\s,]/gu, ' ').replace(/\s+/g, ' ').trim() + ' ';

  function match(text) {
    const t = norm(text); let best = null, score = 0;
    for (const it of INTENTS) {
      let sc = 0;
      for (const k of it.k) {
        const kk = k.toLowerCase();
        const hit = /^[\x00-\x7f]+$/.test(kk) && kk.length <= 3 ? t.includes(' ' + kk + ' ') : t.includes(kk.length <= 3 ? ' ' + kk + ' ' : kk);
        if (hit) sc += it.w + (kk.includes(' ') ? 1 : 0);
      }
      if (sc > score) { score = sc; best = it; }
    }
    return score >= 2 || (best && (best.id === 'hello' || best.id === 'thanks') && score >= 1) ? best : null;
  }

  function build() {
    if (document.getElementById('epb')) return;
    const up = !!document.querySelector('.ep-wa');
    const btn = document.createElement('button');
    btn.className = 'epb-btn' + (up ? ' up' : ''); btn.type = 'button'; btn.setAttribute('aria-haspopup', 'dialog');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 012 2v10a2 2 0 01-2 2H9l-5 4v-4a2 2 0 01-2-2V6a2 2 0 012-2z"/></svg>Ask us';
    const box = document.createElement('div');
    box.className = 'epb' + (up ? ' up' : ''); box.id = 'epb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Expert Physics help chat');
    box.innerHTML = '<div class="epb-h"><span class="epb-av" aria-hidden="true">EP</span><div><b>Expert Physics help</b><small>Classes, fees, books, payments</small></div><button class="epb-x" type="button" aria-label="Close chat">×</button></div>' +
      '<div class="epb-m" id="epbM" aria-live="polite"></div>' +
      '<form class="epb-f" id="epbF"><input id="epbI" type="text" autocomplete="off" maxlength="200" placeholder="Type your question…" aria-label="Type your question"><button class="epb-send" type="submit">Send</button></form>' +
      '<div class="epb-note">Automated answers from our website. For anything else, use WhatsApp.</div>';
    document.body.append(btn, box);
    const M = box.querySelector('#epbM'), I = box.querySelector('#epbI');
    let started = false, misses = 0;
    const scroll = () => { M.scrollTop = M.scrollHeight; };
    const bot = (html, chips) => {
      const d = document.createElement('div'); d.className = 'epb-b epb-bot'; d.innerHTML = html; M.appendChild(d);
      if (chips && chips.length) {
        const c = document.createElement('div'); c.className = 'epb-chips';
        chips.forEach(id => { const it = byId[id]; if (!it || !it.q) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'epb-chip'; b.textContent = it.q; b.onclick = () => ask(it.q, id); c.appendChild(b); });
        M.appendChild(c);
      }
      scroll();
    };
    const me = t => { const d = document.createElement('div'); d.className = 'epb-b epb-me'; d.textContent = t; M.appendChild(d); scroll(); };
    function ask(text, forced) {
      me(text);
      M.querySelectorAll('.epb-chips').forEach(c => c.remove());
      const it = forced ? byId[forced] : match(text);
      setTimeout(() => {
        if (it) { misses = 0; bot(it.a, it.next || (it.id === 'hello' ? CHIPS : ['programmes', 'trial', 'fees'])); }
        else {
          misses++;
          bot('I am not sure about that one. For a quick personal answer, please message us on <a href="' + wa('Hello, I have a question: ' + text) + '" target="_blank" rel="noopener">WhatsApp</a> or use the <a href="contact.html">contact page</a>. Meanwhile, you can pick a topic:', CHIPS);
        }
      }, 250);
    }
    function open() {
      box.classList.add('open'); btn.style.display = 'none';
      if (!started) { started = true; bot('Hello! I am the Expert Physics help desk. Ask me about classes, fees, study material, mock tests, books or payments, or pick a topic below.', CHIPS); }
      setTimeout(() => I.focus(), 50);
    }
    function close() { box.classList.remove('open'); btn.style.display = ''; btn.focus(); }
    btn.onclick = open; box.querySelector('.epb-x').onclick = close;
    box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    box.querySelector('#epbF').onsubmit = e => { e.preventDefault(); const v = I.value.trim(); if (!v) return; I.value = ''; ask(v); };
    if (location.hash === '#help') open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(build, 0)); else setTimeout(build, 0);
})();
