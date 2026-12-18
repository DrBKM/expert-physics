(function () {
'use strict';
/* Expert Physics path quiz. Put <div id="epQuiz"></div> on a page, plus assets/quiz.css and this file.
   Used on quiz.html and on the home page. */
const S = window.EP_SITE || {};
const $ = id => document.getElementById(id);
const MOUNT = $('epQuiz');
if (!MOUNT) return;
MOUNT.innerHTML = `<div class="qz">
    <div class="qcard" aria-label="Quiz">
      <div class="qbar" aria-hidden="true"><i id="qBar"></i></div>
      <div id="qBody" aria-live="polite"></div>
      <div class="qnav">
        <button type="button" class="btn line" id="qBack">← Back</button>
        <button type="button" class="linkbtn" id="qRestart">Start again</button>
      </div>
    </div>
    <aside class="qcard pv" aria-label="Your path so far">
      <h2>Your path so far</h2>
      <p class="sub">Fills in as you answer.</p>
      <dl class="kv" id="pvKv"></dl>
      <div id="pvMeter"></div>
      <div class="tip" id="pvTip"></div>
    </aside>
  </div>
  <div class="qtables" id="tables">
    <h2>Selection steps &amp; previous years' qualifying cut-offs</h2>
    <p class="muted">Stage-by-stage process, official qualifying cut-offs and how many candidates qualified last year, for NEET (UG), JEE Main, CSIR-NET (Physical Sciences) and WBCS Prelims. Your category is highlighted after the quiz.</p>
    <div id="gate"></div>
    <div id="locked" class="blur" aria-hidden="true">
      <div class="tabs" role="tablist" id="tabs"></div>
      <div id="tbl"></div>
    </div>
  </div>`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const store = {get: k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
               set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};

/* ===================== CONTENT =====================
   Cut-offs are the official qualifying figures published by NTA (NEET, JEE Main) and WBPSC (WBCS Prelims).
   Update them here once a year; nothing else needs to change. */
const EXAMS = {
  NEET: {
    label: 'NEET (UG)', short: 'NEET', body: 'NTA; counselling by MCC (All India Quota) and WBMCC (West Bengal state quota)',
    goal: {q: 'What is your main target?', opts: [
      ['govt', 'Government MBBS seat in West Bengal', '85% state quota through WBMCC'],
      ['aiq', 'All India Quota, AIIMS, JIPMER or deemed universities', '15% AIQ and central seats through MCC'],
      ['other', 'BDS, AYUSH, B.Sc. Nursing or private MBBS', 'Admission needs the qualifying cut-off, not a top rank']]},
    stage: {q: 'Where are you now?', opts: [
      ['xi', 'Class XI', 'Two years to go', 6], ['xii', 'Class XII', 'Board exams and NEET in the same year', 8],
      ['drop', 'Taking a drop year', 'Full-time preparation', 10]]},
    level: {q: 'What do you score in a full NEET mock test (out of 720)?', help: 'Take your last two or three full mocks. If you have not taken one, choose "Not yet".', opts: [
      ['0', 'Not taken a full mock yet', '', 6], ['1', 'Below 300', '', 10], ['2', '300 – 450', '', 20],
      ['3', '450 – 600', '', 30], ['4', 'Above 600', '', 40]]},
    weak: {q: 'Which subject pulls your score down the most?', opts: [
      ['Physics', 'Physics', 'Numericals, mechanics, electricity'], ['Chemistry', 'Chemistry', 'Physical, organic or inorganic'],
      ['Biology', 'Biology', 'NCERT lines, diagrams, genetics']]},
    steps: [
      ['Register and appear', 'NEET (UG) is a pen-and-paper test of 720 marks: Physics, Chemistry and Biology (Botany + Zoology), +4 for a correct answer and −1 for a wrong one.'],
      ['Result and qualifying cut-off', 'Reach your category\'s qualifying percentile: 50th for UR/EWS, 45th for UR/EWS-PwBD, 40th for OBC, SC, ST and their PwBD candidates. Qualifying makes you eligible for counselling; it does not give a seat.'],
      ['Counselling registration', 'MCC conducts the 15% All India Quota, AIIMS, JIPMER, central and deemed universities; WBMCC conducts the 85% West Bengal state quota and private colleges in the state. You can register for both.'],
      ['Choice filling and locking', 'List colleges and courses (MBBS, BDS, AYUSH, B.Sc. Nursing) in your order of preference before each round closes.'],
      ['Allotment and reporting', 'Download the allotment letter, report to the college with original documents, pay the fee and complete the medical check. Later rounds allow upgrades.']],
    cutTitle: 'NEET (UG) qualifying cut-off marks (out of 720)',
    cutHead: ['Category', 'Percentile', '2024 (revised)', '2025', '2026 (re-test)', 'Qualified in 2026'],
    tipCol: 5,
    cuts: [
      [['UR'], 'General (UR)', '50th', '720 – 162', '686 – 144', '715 – 213', '2,91,133'],
      [['EWS'], 'EWS', '50th', '720 – 162', '686 – 144', '715 – 213', '95,026'],
      [['OBC'], 'OBC', '40th', '161 – 127', '143 – 113', '212 – 177', '5,12,014'],
      [['SC'], 'SC', '40th', '161 – 127', '143 – 113', '212 – 177', '1,59,296'],
      [['ST'], 'ST', '40th', '161 – 127', '143 – 113', '212 – 177', '63,716'],
      [['PwBD'], 'UR / EWS – PwBD', '45th', '161 – 144', '143 – 127', '212 – 194', '3,666 (all PwBD)'],
      [['PwBD'], 'OBC / SC – PwBD', '40th', '143 – 127', '126 – 113', '193 – 177', ''],
      [['PwBD'], 'ST – PwBD', '40th', '142 – 127', '126 – 113', '191 – 178', ''],
      [[], 'All categories', '', '', '', '', '11,21,185']],
    cutNote: 'How to read it: "715 – 213" means candidates of that category scoring from 715 (the top mark) down to 213 qualified, so 213 was the lowest qualifying mark. Qualifying only allows you into counselling; government MBBS seats close far above these marks. "Qualified in 2026" counts every candidate of the category who qualified. Source: NTA (2024 revised result; 2026 re-test result, July 2026).',
    links: [['courses.html#school', 'HS, NEET & JEE programme'], ['portal.html#tests', 'NEET mock tests'], ['publications.html', 'PHYSICS, CONNECTED books']],
    check: [
      ['A ball is thrown straight up at 20 m/s. Taking g = 10 m/s², how high does it rise?', ['10 m', '20 m', '40 m', '2 m'], 1,
       'At the top v = 0, so h = u²/2g = 400/20 = 20 m.', 'Physics'],
      ['How many moles are there in 22 g of CO₂?', ['0.5', '1', '2', '0.25'], 0,
       'Molar mass of CO₂ = 12 + 2×16 = 44 g/mol, so 22/44 = 0.5 mol.', 'Chemistry'],
      ['Which part of the nephron is impermeable to water?', ['Descending limb of the loop of Henle', 'Ascending limb of the loop of Henle', 'Collecting duct', 'Proximal convoluted tubule'], 1,
       'The ascending limb pumps out salts but does not let water through; this builds the concentration gradient of the medulla.', 'Biology'],
      ['Resistors of 6 Ω and 3 Ω are joined in parallel. The equivalent resistance is', ['9 Ω', '4.5 Ω', '2 Ω', '0.5 Ω'], 2,
       '1/R = 1/6 + 1/3 = 1/2, so R = 2 Ω. In parallel the result is always smaller than the smallest resistor.', 'Physics'],
      ['The carbon atoms in ethyne (C₂H₂) are', ['sp³ hybridised', 'sp² hybridised', 'sp hybridised', 'dsp² hybridised'], 2,
       'Each carbon forms one σ bond to H and a triple bond (1 σ + 2 π) to the other carbon: two σ bonds, so sp, linear 180°.', 'Chemistry']]
  },
  JEE: {
    label: 'JEE Main (B.E./B.Tech)', short: 'JEE', body: 'NTA; seats through JoSAA and CSAB (also WBJEE for West Bengal colleges)',
    goal: {q: 'What is your main target?', opts: [
      ['iit', 'An IIT through JEE Advanced', 'JEE Main percentile must clear the qualifying cut-off'],
      ['nit', 'NIT, IIEST Shibpur, IIIT or GFTI', 'Seats by JEE Main rank through JoSAA and CSAB'],
      ['state', 'West Bengal state colleges', 'Jadavpur and other colleges through WBJEE']]},
    stage: {q: 'Where are you now?', opts: [
      ['xi', 'Class XI', 'Two years to go', 6], ['xii', 'Class XII', 'Board exams and JEE in the same year', 8],
      ['drop', 'Taking a drop year', 'Full-time preparation', 10]]},
    level: {q: 'What do you score in a full JEE Main mock (out of 300)?', help: 'Take your last two or three full mocks. If you have not taken one, choose "Not yet".', opts: [
      ['0', 'Not taken a full mock yet', '', 6], ['1', 'Below 60', '', 10], ['2', '60 – 100', 'roughly the qualifying zone', 20],
      ['3', '100 – 180', '', 30], ['4', 'Above 180', '', 40]]},
    weak: {q: 'Which subject pulls your score down the most?', opts: [
      ['Physics', 'Physics', 'Mechanics, electrodynamics, modern physics'], ['Chemistry', 'Chemistry', 'Physical, organic or inorganic'],
      ['Mathematics', 'Mathematics', 'Calculus, algebra, coordinate geometry']]},
    steps: [
      ['Session 1 and Session 2', 'Paper 1 (B.E./B.Tech) has Physics, Chemistry and Mathematics for 300 marks. You may write both sessions; your better NTA percentile is used.'],
      ['Result, rank and qualifying cut-off', 'NTA publishes your percentile, the Common Rank List (CRL), category ranks and the cut-off for JEE Advanced.'],
      ['JEE Advanced (for IITs)', 'About 2.5 lakh candidates who clear the category cut-off may register and write JEE Advanced.'],
      ['JoSAA choice filling', 'Register on JoSAA and list IITs, NITs, IIEST Shibpur, IIITs and GFTIs with branches in your order of preference.'],
      ['Seat acceptance and CSAB', 'Choose Freeze, Float or Slide, upload documents and pay the seat acceptance fee. CSAB special rounds fill the seats left over.']],
    cutTitle: 'JEE Main Paper 1: qualifying percentile for JEE Advanced',
    cutHead: ['Category', '2024', '2025', '2026', 'Qualified in 2026'],
    tipCol: 3,
    cuts: [
      [['UR'], 'General (CRL)', '93.2362181', '93.1023262', '93.4123549', '96,873'],
      [['EWS'], 'GEN-EWS', '81.3266412', '80.3830119', '82.4164528', '25,009'],
      [['OBC'], 'OBC-NCL', '79.6757881', '79.4313582', '80.9232583', '67,597'],
      [['SC'], 'SC', '60.0923182', '61.1526933', '63.9172792', '37,522'],
      [['ST'], 'ST', '46.6975840', '47.9026465', '52.0174712', '18,790'],
      [['PwBD'], 'UR-PwBD', '0.0018700', '0.0079349', '0.0023186', '4,391'],
      [[], 'All categories', '', '', '', '2,50,182']],
    cutNote: 'How to read it: these are NTA percentiles (not marks). A General candidate needed at least the 93.41 percentile in 2026 to be allowed to write JEE Advanced. "Qualified in 2026" is the number who became eligible for JEE Advanced. NIT and IIIT seats go by JoSAA closing ranks, which are much stricter. Source: NTA.',
    links: [['courses.html#school', 'HS, NEET & JEE programme'], ['portal.html#tests', 'JEE mock tests'], ['publications.html', 'PHYSICS, CONNECTED books']],
    check: [
      ['The roots of x² − 5x + k = 0 differ by 1. Then k =', ['4', '6', '5', '25/4'], 1,
       'Roots r and r + 1 add to 5, so r = 2 and the roots are 2 and 3. Their product k = 6.', 'Mathematics'],
      ['A particle moves with v = 3t² m/s along a line, starting at t = 0. Its displacement from t = 0 to t = 2 s is', ['12 m', '6 m', '8 m', '4 m'], 2,
       'x = ∫₀² 3t² dt = [t³]₀² = 8 m.', 'Physics'],
      ['Which has the highest first ionisation enthalpy?', ['Boron', 'Carbon', 'Nitrogen', 'Oxygen'], 2,
       'Nitrogen has a half-filled, extra-stable 2p³ shell, so it is above oxygen even though oxygen is further right.', 'Chemistry'],
      ['lim (x → 0) sin 3x / x =', ['0', '1', '1/3', '3'], 3,
       'sin 3x / x = 3 · (sin 3x / 3x) → 3 × 1 = 3.', 'Mathematics'],
      ['The moment of inertia of a thin uniform ring (mass M, radius R) about a diameter is', ['MR²', 'MR²/2', '2MR²', 'MR²/4'], 1,
       'About the central axis it is MR². By the perpendicular-axis theorem two equal diameters share it: I = MR²/2.', 'Physics']]
  },
  NET: {
    label: 'CSIR-NET (Physical Sciences)', short: 'NET', body: 'NTA on behalf of CSIR; Joint CSIR-UGC NET, held in June and December',
    goal: {q: 'What are you aiming for?', opts: [
      ['jrf', 'JRF (Junior Research Fellowship)', 'Fellowship for a Ph.D.; the highest cut-off'],
      ['ap', 'Assistant Professor (NET)', 'Eligibility for college and university teaching'],
      ['phd', 'Ph.D. admission only', 'The lowest qualifying level']]},
    stage: {q: 'Where are you now?', opts: [
      ['m1', 'M.Sc. first year', 'Final-year students can apply', 6], ['m2', 'M.Sc. final year', '', 8],
      ['done', 'M.Sc. completed, first or second attempt', '', 9], ['rep', 'Written NET several times', '', 10]]},
    level: {q: 'What do you score in a full CSIR-NET mock (out of 200)?', help: 'Count marks after negative marking. If you have not taken one, choose "Not yet".', opts: [
      ['0', 'Not taken a full mock yet', '', 6], ['1', 'Below 50', '', 10], ['2', '50 – 75', 'around the Assistant Professor zone', 22],
      ['3', '75 – 100', 'around the JRF zone', 32], ['4', 'Above 100', '', 40]]},
    weak: {q: 'Which part pulls your score down the most?', opts: [
      ['Mathematical Physics', 'Mathematical Physics', ''], ['Classical & Quantum Mechanics', 'Classical and Quantum Mechanics', ''],
      ['Electromagnetic Theory', 'Electromagnetic Theory', ''], ['Thermal & Statistical Physics', 'Thermal and Statistical Physics', ''],
      ['Electronics & Experimental Methods', 'Electronics and Experimental Methods', ''], ['Part A (aptitude)', 'Part A: general aptitude', '']]},
    steps: [
      ['Apply online', 'Apply on the NTA CSIR-NET website for the June or December session and choose Physical Sciences. M.Sc. final-year students may apply.'],
      ['Computer-based test', 'One paper of 200 marks in three hours: Part A general aptitude (30 marks), Part B core physics (70 marks) and Part C advanced physics (100 marks). Wrong answers carry negative marks.'],
      ['Result and cut-offs', 'CSIR publishes three cut-offs for each subject and category: JRF, Assistant Professor, and Ph.D. admission only. Marks of all three parts are added; there is no separate cut-off for each part.'],
      ['e-certificate', 'Qualified candidates download the JRF or eligibility certificate from the NTA or CSIR website.'],
      ['Join a Ph.D. or a teaching post', 'With JRF, join a Ph.D. at a university or research institute within the validity period to start the fellowship. With NET, apply for Assistant Professor posts.']],
    cutTitle: 'CSIR-NET Physical Sciences: qualifying cut-offs (% of 200 marks)',
    cutHead: ['Category', 'JRF Jun 2025', 'JRF Dec 2025', 'Asst Prof Jun 2025', 'Asst Prof Dec 2025', 'Ph.D. only Dec 2025'],
    tipCol: 2,
    cuts: [
      [['UR'], 'General (UR)', '51.188', '46.125', '46.069', '41.513', '33.000'],
      [['EWS'], 'EWS', '42.375', '39.063', '38.138', '35.157', '33.000'],
      [['OBC'], 'OBC-NCL', '43.375', '37.938', '39.038', '34.144', '33.000'],
      [['SC'], 'SC', '31.625', '28.688', '28.463', '25.819', '25.000'],
      [['ST'], 'ST', '29.188', '25.250', '26.269', '25.000', '26.125'],
      [['PwBD'], 'PwD', '25.125', '25.000', '25.000', '25.000', '25.000']],
    cutNote: 'How to read it: the minimum percentage of the 200 marks. For example, a General candidate needed 46.125% (about 92 marks) for JRF in December 2025. CSIR does not publish how many qualified in each subject; in the June 2026 session 21,810 candidates appeared in Physical Sciences. Source: CSIR HRDG cut-off notices (June 2025, December 2025).',
    links: [['courses.html#msc', 'M.Sc. & NET programme'], ['portal.html#tests', 'CSIR-NET mock tests'], ['publications.html', 'Books & publications']],
    check: [
      ['The eigenvalues of the Pauli matrix σx are', ['0 and 1', '+1 and −1', '+i and −i', '1 and 1'], 1,
       'σx = [[0,1],[1,0]]: det(σx − λI) = λ² − 1 = 0, so λ = ±1. Every Pauli matrix has eigenvalues ±1.', 'Classical & Quantum Mechanics'],
      ['The ground-state energy of a one-dimensional quantum harmonic oscillator of angular frequency ω is', ['0', 'ħω', 'ħω/2', '3ħω/2'], 2,
       'Eₙ = (n + ½)ħω, so the n = 0 state has the zero-point energy ħω/2.', 'Classical & Quantum Mechanics'],
      ['For the position vector r = x î + y ĵ + z k̂, ∇·r equals', ['0', '1', 'r', '3'], 3,
       '∂x/∂x + ∂y/∂y + ∂z/∂z = 1 + 1 + 1 = 3.', 'Mathematical Physics'],
      ['For an ideal Fermi gas at T = 0, the chemical potential equals', ['zero', 'the Fermi energy', 'kT', 'half the Fermi energy'], 1,
       'At absolute zero all states up to the Fermi energy are filled and the occupation steps from 1 to 0 at μ, so μ = E_F.', 'Thermal & Statistical Physics'],
      ['A 120 m long train runs at 72 km/h. How long does it take to pass a pole?', ['6 s', '5 s', '10 s', '1.67 s'], 0,
       '72 km/h = 20 m/s, so 120 m / 20 m/s = 6 s.', 'Part A (aptitude)']]
  },
  WBCS: {
    label: 'WBCS (Exe.) etc.', short: 'WBCS', body: 'West Bengal Public Service Commission (WBPSC)',
    goal: {q: 'Which service group are you aiming for?', opts: [
      ['ab', 'Group A or B', 'WBCS (Exe.), WBPS and others; Mains has an optional subject'],
      ['cd', 'Group C or D', 'Compulsory Mains papers only; a shorter personality test']]},
    stage: {q: 'Where are you now?', opts: [
      ['grad', 'Studying for a degree', 'You can apply once you graduate', 6], ['first', 'Graduate, first attempt', '', 8],
      ['repeat', 'Have written Prelims before', '', 9], ['mains', 'Cleared Prelims, preparing for Mains', '', 10]]},
    level: {q: 'What do you score in a full Prelims mock (out of 200)?', help: 'Count marks after negative marking. If you have not taken one, choose "Not yet".', opts: [
      ['0', 'Not taken a full mock yet', '', 6], ['1', 'Below 80', '', 10], ['2', '80 – 110', 'near the recent cut-off zone', 22],
      ['3', '110 – 140', '', 32], ['4', 'Above 140', '', 40]]},
    weak: {q: 'Which area pulls your score down the most?', opts: [
      ['History & National Movement', 'History & the National Movement', ''], ['Geography', 'Geography (India and West Bengal)', ''],
      ['Polity & Economy', 'Polity and Economy', ''], ['Science & GK', 'General Science and current events', ''],
      ['Arithmetic & Reasoning', 'Arithmetic and reasoning (GMA)', ''], ['English', 'English', '']]},
    steps: [
      ['Apply online', 'Apply on the WBPSC website after the notice and choose the service groups (A, B, C, D) you are eligible for.'],
      ['Preliminary examination', '200 multiple-choice questions for 200 marks in eight areas: English, General Science, current events, history, geography, polity and economy, the national movement and general mental ability. Wrong answers carry negative marks. It only screens for Mains; the marks are not added to the final merit.'],
      ['Main examination', 'Six compulsory papers (language, English, two General Studies papers, Indian Constitution and Economy, Arithmetic and Test of Reasoning); Group A and B candidates also write an optional subject.'],
      ['Personality test', '200 marks for Group A and B, 150 for Group C and 100 for Group D.'],
      ['Final merit and allotment', 'Services are allotted on Mains + personality test marks and your preferences, followed by document verification and the medical check.']],
    cutTitle: 'WBCS Preliminary examination: qualifying cut-off marks (out of 200)',
    cutHead: ['Category', 'WBCS 2021', 'WBCS 2022', 'WBCS 2023', 'Qualified (WBCS 2023)'],
    tipCol: 3,
    cuts: [
      [['UR', 'EWS'], 'Unreserved', '121.67', '130.39', '101.25', ''],
      [['OBC'], 'Backward Class A', '121.67', '130.39', '101.25', ''],
      [['OBC'], 'Backward Class B', '121.67', '130.39', '101.25', ''],
      [['SC'], 'SC', '114.00', '124.44', '94.50', ''],
      [['ST'], 'ST', '94.33', '104.37', '76.25', ''],
      [[], 'All categories', '', '', '', '4,960']],
    cutNote: 'How to read it: the lowest Prelims mark (out of 200) that took a candidate to Mains. In WBCS 2023, 4,960 candidates qualified for Mains; WBPSC does not publish this number by category. Backward Class candidates qualified at the unreserved mark in these years, and PwBD cut-offs are given by type of disability in the WBPSC notice. Source: WBPSC results as reported.',
    links: [['courses.html#jobs', 'Job exams programme'], ['portal.html#tests', 'WBCS mock tests'], ['publications.html', 'WBCS books']],
    check: [
      ['The Permanent Settlement of Bengal (1793) was introduced by', ['Warren Hastings', 'Lord Cornwallis', 'Lord Wellesley', 'Lord Dalhousie'], 1,
       'Lord Cornwallis fixed the land revenue permanently with the zamindars in 1793.', 'History & National Movement'],
      ['Which river was called the "Sorrow of Bengal" before the DVC dams?', ['Teesta', 'Rupnarayan', 'Damodar', 'Ajay'], 2,
       'The Damodar flooded the plains of Bardhaman and Hooghly; the Damodar Valley Corporation (1948) was set up to control it.', 'Geography'],
      ['Which Article of the Constitution protects life and personal liberty?', ['Article 14', 'Article 19', 'Article 21', 'Article 32'], 2,
       'Article 21: no person shall be deprived of life or personal liberty except according to procedure established by law.', 'Polity & Economy'],
      ['A sum doubles itself in 5 years at simple interest. The rate of interest per year is', ['10%', '20%', '25%', '15%'], 1,
       'Interest = the principal in 5 years, i.e. 100% in 5 years, so 20% a year.', 'Arithmetic & Reasoning'],
      ['Which vitamin does the human skin make in sunlight?', ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin K'], 2,
       'UV-B light turns 7-dehydrocholesterol in the skin into vitamin D₃.', 'Science & GK']]
  }
};
const HOURS = {q: 'How many hours can you study on a normal day (outside school or college)?', opts: [
  ['h1', 'Less than 3 hours', '', 6], ['h2', '3 – 6 hours', '', 14], ['h3', 'More than 6 hours', '', 20]]};
const CATS = {q: 'Your category (to highlight your cut-off row)', help: 'Only used on this page.', opts: [
  ['UR', 'General / Unreserved', ''], ['EWS', 'EWS', ''], ['OBC', 'OBC-NCL (or Backward Class A/B in West Bengal)', ''],
  ['SC', 'SC', ''], ['ST', 'ST', ''], ['PwBD', 'PwBD (any category)', '']]};
const ORDER = ['exam', 'goal', 'stage', 'level', 'weak', 'hours', 'cat', 'check', 'result'];
const TOTAL = 8;   // steps before the result

/* ===================== STATE ===================== */
const st = {i: 0, a: {}, qi: 0, ans: [], tab: 'NEET', unlocked: false, who: ''};
const exam = () => EXAMS[st.a.exam] || null;
const optOf = (node, v) => (node.opts || []).find(o => o[0] === v);

function nodeFor(step) {
  const e = exam();
  if (step === 'exam') return {q: 'Which exam are you preparing for?', opts: [
    ['NEET', 'NEET (UG)', 'MBBS, BDS, AYUSH, B.Sc. Nursing'], ['JEE', 'JEE Main / Advanced', 'IITs, NITs, IIEST Shibpur, IIITs'],
    ['NET', 'CSIR-NET (Physical Sciences)', 'JRF, Assistant Professor, Ph.D. admission'], ['WBCS', 'WBCS', 'West Bengal Civil Service, Groups A–D']]};
  if (step === 'hours') return HOURS;
  if (step === 'cat') return CATS;
  return e ? e[step] : null;
}

/* ===================== SCORING ===================== */
function rightCount() { const e = exam(); return e ? st.ans.filter((x, k) => x === e.check[k][2]).length : 0; }
function readiness() {
  const e = exam(); if (!e) return null;
  const s = optOf(e.stage, st.a.stage), l = optOf(e.level, st.a.level), h = optOf(HOURS, st.a.hours);
  if (!s && !l && !h && !st.ans.length) return null;
  const done = st.ans.filter(x => x != null).length;
  const q = done ? Math.round(30 * rightCount() / 5) : 12;   // before the quick check: neutral
  return Math.min(100, (s ? s[3] : 7) + (l ? l[3] : 15) + (h ? h[3] : 10) + q);
}
const band = r => r >= 85 ? ['Strong', 'Keep the pace and polish with timed full-length mocks.']
  : r >= 65 ? ['On track', 'Good base. Tight revision and weekly mocks will move you up.']
  : r >= 40 ? ['Building up', 'The basics are forming. A fixed weekly plan makes the biggest difference now.']
  : ['Foundation stage', 'Start with concepts chapter by chapter, then add short tests.'];

function planFor() {
  const e = exam(), a = st.a, out = [];
  const wrongTopics = st.ans.map((x, k) => x != null && x !== e.check[k][2] ? e.check[k][4] : null).filter(Boolean);
  out.push(`<b>Fix ${esc(a.weak || 'your weak area')} first:</b> give it the first study block of every day for the next four weeks, one chapter at a time, and end each chapter with 15–20 timed questions.`);
  if (wrongTopics.length) out.push(`<b>From your quick check:</b> revise ${esc([...new Set(wrongTopics)].join(', '))}, then redo 20 questions from each of those chapters.`);
  const lv = a.level;
  if (lv === '0') out.push('<b>Take a full-length mock this week</b> to get your real starting score; everything else is planned from it.');
  else if (lv === '1' || lv === '2') out.push('<b>One full mock every Sunday,</b> and spend as long analysing it as writing it: mark each mistake as concept, calculation or careless.');
  else out.push('<b>Two full mocks a week</b> under exam timing, and keep an error notebook you revise every Saturday.');
  if (a.hours === 'h1') out.push('<b>With under 3 hours a day,</b> study in two fixed slots (morning 60 min, evening 90 min) and keep the weekend for revision and a test.');
  else if (a.hours === 'h3') out.push('<b>With 6+ hours,</b> split the day 50% learning, 30% practice, 20% revision, and stop at a fixed time so you stay fresh.');
  else out.push('<b>With 3–6 hours,</b> keep one subject-switch per day and a 20-minute recap of yesterday before starting anything new.');
  if (a.exam === 'NEET') out.push('<b>NCERT first:</b> read the Biology and inorganic Chemistry NCERT lines twice; most NEET marks come straight from them.');
  if (a.exam === 'JEE') out.push(a.goal === 'iit' ? '<b>For JEE Advanced,</b> add multi-concept problems in Physics and Mathematics from Class XI topics by the half-way mark.' : '<b>For JoSAA seats,</b> rank matters more than qualifying: aim 10–15 marks above your target college\'s last closing rank score.');
  if (a.exam === 'NET') out.push(a.goal === 'jrf' ? '<b>For JRF,</b> Part C decides the result: solve the last ten years\' Part C questions topic by topic and keep Part A for a fixed 30 minutes in every mock.' : '<b>Secure Part A and Part B first:</b> 15 aptitude questions done well plus accurate Part B answers usually reach the Assistant Professor cut-off.');
  if (a.exam === 'WBCS') out.push(a.stage === 'mains' ? '<b>For Mains,</b> start answer writing three times a week and revise the optional subject in parallel.' : '<b>Read a daily newspaper (one hour)</b> and keep monthly current-affairs notes; West Bengal–specific questions appear every year.');
  return out;
}

/* ===================== RENDER: QUIZ ===================== */
function renderQuiz() {
  const step = ORDER[st.i];
  const pct = Math.round(100 * Math.min(st.i, TOTAL) / TOTAL);
  $('qBar').style.width = pct + '%';
  $('qBack').disabled = st.i === 0 && !(step === 'check' && st.qi > 0);
  if (step === 'check') return renderCheck();
  if (step === 'result') return renderResult();
  const n = nodeFor(step), sel = st.a[step];
  $('qBody').innerHTML = `<p class="qmeta"><span>Step ${st.i + 1} of ${TOTAL}${st.a.exam && step !== 'exam' ? ' · ' + esc(exam().short) : ''}</span><span>About ${Math.max(1, 3 - Math.floor(st.i / 3))} min left</span></p>
    <h2 class="qq">${esc(n.q)}</h2>${n.help ? `<p class="qhelp">${esc(n.help)}</p>` : '<p class="qhelp">Choose one.</p>'}
    <div class="opts${n.opts.length > 4 ? ' two' : ''}" role="radiogroup">${n.opts.map(o =>
      `<button type="button" class="opt${sel === o[0] ? ' sel' : ''}" role="radio" aria-checked="${sel === o[0]}" data-v="${esc(o[0])}"><span>${esc(o[1])}${o[2] ? `<small>${esc(o[2])}</small>` : ''}</span></button>`).join('')}</div>`;
  $('qBody').querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const v = b.dataset.v;
    if (step === 'exam' && st.a.exam !== v) { st.a = {}; st.ans = []; st.qi = 0; }
    st.a[step] = v;
    if (step === 'exam') st.tab = v;
    if (step === 'cat') { st.qi = 0; }
    st.i++; renderAll();
    $('qBody').scrollIntoView({block: 'nearest', behavior: 'smooth'});
  });
}

function renderCheck() {
  const e = exam(), k = st.qi, q = e.check[k], given = st.ans[k];
  const answered = given != null;
  $('qBody').innerHTML = `<p class="qmeta"><span>Step 8 of ${TOTAL} · Quick check ${k + 1} of 5</span><span>${esc(q[4])}</span></p>
    <h2 class="qq">${esc(q[0])}</h2><p class="qhelp">${answered ? '' : 'Pick an answer to see the explanation. No negative marks here.'}</p>
    <div class="opts" role="radiogroup">${q[1].map((t, j) => {
      const cls = answered ? (j === q[2] ? ' ok' : j === given ? ' bad' : '') : '';
      return `<button type="button" class="opt${cls}" data-j="${j}"${answered ? ' disabled' : ''}><span>${esc(t)}</span></button>`; }).join('')}</div>
    ${answered ? `<p class="explain"><b>${given === q[2] ? '✓ Correct.' : '✗ Not quite. Answer: ' + esc(q[1][q[2]]) + '.'}</b> ${esc(q[3])}</p>` : ''}
    <div class="qnav" style="margin-top:14px">${answered
      ? `<button type="button" class="btn blue" id="qNext">${k < 4 ? 'Next question →' : 'See my result →'}</button>`
      : `<button type="button" class="linkbtn" id="qSkip">Skip the quick check</button>`}</div>`;
  $('qBody').querySelectorAll('.opt:not([disabled])').forEach(b => b.onclick = () => { st.ans[k] = +b.dataset.j; renderAll(); });
  if ($('qNext')) $('qNext').onclick = () => { if (k < 4) st.qi++; else st.i++; renderAll(); };
  if ($('qSkip')) $('qSkip').onclick = () => { st.i++; renderAll(); };
}

function renderResult() {
  const e = exam(), r = readiness(), b = band(r), done = st.ans.filter(x => x != null).length, a = st.a;
  const goal = optOf(e.goal, a.goal), cat = optOf(CATS, a.cat);
  sendLead('done');
  $('qBody').innerHTML = `<div class="res"><p class="qmeta"><span>Your result · ${esc(e.short)}</span><span>Done ✓</span></p>
    <h2 class="qq">${esc(b[0])}: readiness ${r}/100</h2><p class="qhelp">${esc(b[1])} This is a guide from your answers, not a rank prediction.</p>
    <div class="score"><div><b>${r}</b><span>readiness out of 100</span></div>
      <div><b>${done ? rightCount() + '/5' : '—'}</b><span>quick check${done ? '' : ' (skipped)'}</span></div>
      <div><b>${esc(a.weak || '—')}</b><span>focus area</span></div></div>
    <h3 style="font-size:1.1rem">Your next four weeks</h3>
    <ol class="plan">${planFor().map(x => '<li>' + x + '</li>').join('')}</ol>
    <p class="qhelp" style="margin:0">Target: ${esc(goal ? goal[1] : '')}${cat ? ' · Category: ' + esc(cat[1]) : ''}</p>
    <div class="actions">
      ${e.links.map((l, j) => `<a class="btn ${j === 1 ? 'gold' : 'line'}" href="${l[0]}">${esc(l[1])}</a>`).join('')}
    </div>
    <div class="actions" style="margin-top:10px">
      <a class="btn blue" id="waPlan" target="_blank" rel="noopener" href="#">Get a free plan review on WhatsApp</a>
      <button type="button" class="btn line" id="shareQuiz">Share this quiz</button>
      <a class="btn line" href="#tables">See cut-offs ↓</a>
    </div></div>`;
  $('waPlan').href = 'https://wa.me/' + (S.whatsapp || '') + '?text=' + encodeURIComponent(summaryText());
  $('shareQuiz').onclick = async () => {
    const url = location.href.split('#')[0], text = 'Free 3-minute quiz for NEET, JEE, CSIR-NET and WBCS aspirants: readiness, study plan and cut-offs.';
    if (navigator.share) { try { await navigator.share({title: 'Expert Physics path quiz', text: text, url: url}); } catch (x) {} }
    else window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
  };
}
function summaryText() {
  const e = exam(), a = st.a, g = optOf(e.goal, a.goal), s = optOf(e.stage, a.stage), l = optOf(e.level, a.level);
  return `Hello Expert Physics, I took the path quiz.\nExam: ${e.label}\nTarget: ${g ? g[1] : ''}\nStage: ${s ? s[1] : ''}\nMock score: ${l ? l[1] : ''}\nWeak area: ${a.weak || ''}\nQuick check: ${st.ans.some(x => x != null) ? rightCount() + '/5' : 'skipped'}\nReadiness: ${readiness()}/100\nPlease suggest a plan.`;
}

/* ===================== RENDER: PREVIEW ===================== */
function renderPreview() {
  const e = exam(), a = st.a;
  const row = (k, v) => `<div><dt>${k}</dt><dd class="${v ? '' : 'empty'}">${v ? esc(v) : 'not chosen yet'}</dd></div>`;
  const pick = (n, v) => { const o = n && optOf(n, v); return o ? o[1] : ''; };
  $('pvKv').innerHTML = row('Exam', e ? e.label : '') + row('Target', e ? pick(e.goal, a.goal) : '') + row('Stage', e ? pick(e.stage, a.stage) : '')
    + row('Mock score', e ? pick(e.level, a.level) : '') + row('Focus', a.weak || '') + row('Study time', pick(HOURS, a.hours)) + row('Category', pick(CATS, a.cat));
  const r = readiness();
  $('pvMeter').innerHTML = r == null ? '' : `<p class="ready">Readiness: ${r}/100 · ${esc(band(r)[0])}</p>
    <div class="meter" role="img" aria-label="Readiness ${r} out of 100"><i style="left:calc(${r}% - 2px)"></i></div>
    <div class="meterlab"><span>Foundation</span><span>On track</span><span>Strong</span></div>`;
  let tip = 'Pick your exam to start. Every answer changes the advice here.';
  if (e) {
    const latest = (e.cuts.find(c => c[0].indexOf(a.cat) >= 0) || e.cuts[0]);
    tip = a.cat ? `Latest qualifying cut-off for ${esc(latest[1])}: <b>${esc(latest[e.tipCol + 1])}</b> (${esc(e.cutHead[e.tipCol])}). Full table below.`
      : esc(e.steps[1][1]);
  }
  $('pvTip').innerHTML = tip;
}

/* ===================== TABLES + GATE ===================== */
function renderTables() {
  $('tabs').innerHTML = Object.keys(EXAMS).map(k => `<button type="button" class="tab" role="tab" aria-selected="${st.tab === k}" data-k="${k}">${esc(EXAMS[k].label)}</button>`).join('');
  $('tabs').querySelectorAll('.tab').forEach(b => b.onclick = () => { st.tab = b.dataset.k; renderTables(); });
  const e = EXAMS[st.tab], cat = st.a.exam === st.tab ? st.a.cat : (st.a.cat || '');
  $('tbl').innerHTML = `<h3>${esc(e.label)}: selection steps</h3>
    <div class="tbl-wrap"><table><thead><tr><th>Stage</th><th>What happens</th></tr></thead><tbody>
    ${e.steps.map((s, j) => `<tr><th>${j + 1}. ${esc(s[0])}</th><td>${esc(s[1])}</td></tr>`).join('')}</tbody></table></div>
    <h3>${esc(e.cutTitle)}</h3>
    <div class="tbl-wrap"><table><thead><tr>${e.cutHead.map(h => '<th>' + esc(h) + '</th>').join('')}</tr></thead><tbody>
    ${e.cuts.map(c => `<tr class="${!c[0].length ? 'tot' : cat && c[0].indexOf(cat) >= 0 ? 'hl' : ''}">${c.slice(1).map((x, j) => j ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>').join('')}</tr>`).join('')}
    </tbody></table></div><p class="note">${esc(e.cutNote)}</p>`;
}
function renderGate() {
  const lock = $('locked');
  lock.classList.toggle('blur', !st.unlocked); lock.setAttribute('aria-hidden', String(!st.unlocked));
  if (st.unlocked) { $('gate').innerHTML = st.who ? `<p class="signed">✓ Unlocked for ${esc(st.who)}.</p>` : ''; return; }
  $('gate').innerHTML = `<div class="gate"><h3>Unlock the full tables, free</h3>
    <p class="muted" style="margin:0">Leave your name and mobile number. We may send you one WhatsApp message with a plan for your exam — no spam, and you can say stop any time. Already a student? <a href="portal.html">Sign in</a> and come back.</p>
    <div class="grid">
      <div><label for="gName">Your name</label><input id="gName" type="text" autocomplete="name" maxlength="60"></div>
      <div><label for="gPhone">Mobile (10 digits)</label><input id="gPhone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="14" placeholder="98xxxxxxxx"></div>
      <div><label for="gMail">Email (optional)</label><input id="gMail" type="email" autocomplete="email" maxlength="80"></div>
    </div>
    <label class="chk"><input type="checkbox" id="gOk" checked> Expert Physics may contact me on WhatsApp about my exam.</label>
    <p class="err" id="gErr" role="alert"></p>
    <button type="button" class="btn gold" id="gGo">Unlock the tables</button></div>`;
  $('gGo').onclick = unlockWithForm;
}
async function unlockWithForm() {
  const name = $('gName').value.trim(), phone = $('gPhone').value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, ''), mail = $('gMail').value.trim();
  if (name.length < 2) return $('gErr').textContent = 'Please enter your name.';
  if (!/^[6-9]\d{9}$/.test(phone)) return $('gErr').textContent = 'Please enter a valid 10-digit Indian mobile number.';
  if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return $('gErr').textContent = 'Please check the email address, or leave it empty.';
  $('gGo').disabled = true; $('gGo').textContent = 'Unlocking…'; $('gErr').textContent = '';
  const lead = {name: name, phone: phone, email: mail, contact: $('gOk').checked};
  store.set('epQuizLead', {name: name, phone: phone, email: mail, contact: lead.contact, t: Date.now()});
  await sendLead('unlock', lead);
  st.unlocked = true; st.who = name; renderGate();
}

/* ===================== BACKEND (Apps Script: handlers.quizLead) ===================== */
async function call(api, p) {
  const tok = (() => { try { return localStorage.getItem('qt'); } catch (e) { return null; } })();
  const r = await fetch(S.api, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'},
    body: JSON.stringify({api: api, p: p || {}, token: tok})});
  return r.json();
}
const sent = {};
async function sendLead(kind, lead) {
  lead = lead || store.get('epQuizLead');
  if (!S.api || (!lead && !st.signedIn)) return;                    // nobody to record yet
  const key = kind + '|' + st.a.exam + '|' + readiness();
  if (sent[key]) return; sent[key] = 1;
  const e = exam();
  try {
    await call('quizLead', {kind: kind, name: lead && lead.name, phone: lead && lead.phone, email: lead && lead.email, contact: lead ? !!lead.contact : true,
      exam: e ? e.short : '', answers: st.a, check: e && st.ans.some(x => x != null) ? rightCount() + '/5' : '', readiness: readiness()});
  } catch (x) { /* the tables still unlock if the server cannot be reached */ }
}

/* ===================== START ===================== */
function renderAll() { renderQuiz(); renderPreview(); renderTables(); renderGate(); }
$('qBack').onclick = () => {
  const step = ORDER[st.i];
  if (step === 'check' && st.qi > 0) st.qi--;
  else if (step === 'result') { st.i = ORDER.indexOf('check'); st.qi = 4; }
  else if (st.i > 0) st.i--;
  renderAll();
};
$('qRestart').onclick = () => { st.i = 0; st.a = {}; st.ans = []; st.qi = 0; renderAll(); };

const saved = store.get('epQuizLead');
if (saved && saved.name) { st.unlocked = true; st.who = saved.name; }
renderAll();
// signed-in students of the portal unlock at once
(async () => {
  let tok = null; try { tok = localStorage.getItem('qt'); } catch (e) {}
  if (!tok || !S.api || st.unlocked) return;
  try { const m = await call('me', {}); if (m && m.ok) { st.signedIn = true; st.unlocked = true; st.who = m.name || m.email; renderGate(); } } catch (e) {}
})();
})();
