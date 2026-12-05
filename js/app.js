import * as S from './store.js?v=5';
import { EXERCISES, BY_ID, imgUrls, TYPE_HE } from './exercises.js?v=5';
import { buildWorkout, toSteps, describe, stats, nextTrainingDay, currentWeek, todayStr, daysBetween, GOALS, LIMITS, DOW_HE } from './engine.js?v=5';
import { askCoach, coachEnabled } from './coach.js?v=5';
import { runPlayer } from './player.js?v=5';
import { h, toast, demoImg } from './ui.js?v=5';

const app = document.getElementById('app');
let profile = null;
let logs = [];

function mount(...nodes) { app.className = ''; app.replaceChildren(...nodes); window.scrollTo(0, 0); }
const go = r => { location.hash = '#/' + r; };

const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="12" r="3"/><path d="M3 12H1m8 0h4m6 0h4M18 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
};

function nav(active) {
  const items = [['home', 'בית', 'home'], ['progress', 'התקדמות', 'chart'], ['library', 'תרגילים', 'list'], ['coach', 'מאמן', 'chat'], ['settings', 'הגדרות', 'gear']];
  const old = document.querySelector('nav.bottom'); if (old) old.remove();
  const n = h('nav', { class: 'bottom', 'aria-label': 'ניווט' }, h('div', { class: 'in' },
    items.map(([r, t, ic]) => h('a', { href: '#/' + r, class: r === active ? 'on' : '' }, h('span', { html: ICONS[ic] }), t))));
  document.body.append(n);
}
function noNav() { document.querySelector('nav.bottom')?.remove(); }

function topbar(right) {
  return h('div', { class: 'topbar' }, h('div', { class: 'logo' }, h('div', { class: 'mark' }, '360'), 'כושר ביתי 360'), right || '');
}
function demoBanner() {
  return S.isDemo ? h('div', { class: 'banner' }, '⚠️ מצב הדגמה: Firebase עדיין לא מחובר, אז הנתונים נשמרים רק בדפדפן הזה. ההוראות לחיבור נמצאות בקובץ README.') : '';
}

// ---------- דף נחיתה ----------
function viewLanding() {
  noNav();
  const f = (ic, t, d) => h('div', { class: 'feature' }, h('div', { class: 'ic' }, ic), h('div', {}, h('b', {}, t), h('div', { class: 'muted small' }, d)));
  mount(
    topbar(h('a', { class: 'btn small', href: '#/auth' }, 'התחברות')),
    h('div', { class: 'card hero' },
      h('h1', {}, 'אימון ביתי אישי.', h('br'), '15 דקות ביום.'),
      h('p', { class: 'muted' }, 'בלי מכון, בלי מתח ובלי משקולות, רק משקל הגוף. עונים על שאלון קצר ומקבלים תוכנית שבנויה בשבילכם ומתקדמת איתכם מאימון לאימון.'),
      h('a', { class: 'btn primary big', href: '#/auth' }, 'בואו נתחיל, זה חינם 💪')),
    h('div', { class: 'card' },
      f('🎯', 'מותאם אישית', 'לפי גיל, משקל, רמה, מטרה ומגבלות (ברכיים, גב, פרקי ידיים).'),
      f('▶️', 'נגן אימון מודרך', 'הדמיה של כל תרגיל, טיימר, סטים, מנוחה והקראה קולית בעברית.'),
      f('📈', 'מתקדם איתכם', 'כל שבוע קצת יותר קשה, עם שבוע הקלה כל 4 שבועות. אחרי כל אימון מדרגים כמה היה קשה והתוכנית מתעדכנת.'),
      f('🌙', 'מתי שנוח', 'בבוקר או לפני השינה. באימוני ערב אין קפיצות ודופק גבוה.'),
      f('🔒', 'פרטי ומאובטח', 'החשבון מוגן, כל משתמש רואה רק את הנתונים שלו, ואפשר למחוק הכול בלחיצה.')),
    h('p', { class: 'center muted small' }, h('a', { href: '#/privacy' }, 'פרטיות ותנאי שימוש')));
}

// ---------- התחברות / הרשמה ----------
function viewAuth() {
  noNav();
  let mode = 'login';
  const err = h('div', { class: 'warnbox hidden' });
  const name = h('input', { type: 'text', autocomplete: 'name', maxlength: 40, placeholder: 'השם שלך' });
  const email = h('input', { type: 'email', autocomplete: 'email', required: true, placeholder: 'name@example.com', dir: 'ltr' });
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true, minlength: 8, placeholder: 'לפחות 8 תווים', dir: 'ltr' });
  const nameRow = h('label', { class: 'f hidden' }, h('span', {}, 'שם'), name);
  const submit = h('button', { class: 'btn primary block', type: 'submit' }, 'התחברות');
  const tabs = h('div', { class: 'chips', style: 'margin-bottom:16px' });
  const showErr = e => { err.textContent = S.errText(e); err.classList.remove('hidden'); };
  const busy = async (btn, fn) => { btn.disabled = true; err.classList.add('hidden'); try { await fn(); } catch (e) { showErr(e); } finally { btn.disabled = false; } };

  const render = () => {
    tabs.replaceChildren(
      h('span', { class: 'chip' + (mode === 'login' ? ' on' : ''), onclick: () => { mode = 'login'; render(); } }, 'יש לי חשבון'),
      h('span', { class: 'chip' + (mode === 'signup' ? ' on' : ''), onclick: () => { mode = 'signup'; render(); } }, 'הרשמה חדשה'));
    nameRow.classList.toggle('hidden', mode !== 'signup');
    pw.setAttribute('autocomplete', mode === 'signup' ? 'new-password' : 'current-password');
    submit.textContent = mode === 'signup' ? 'יצירת חשבון' : 'התחברות';
  };
  render();

  const form = h('form', { onsubmit: e => {
    e.preventDefault();
    busy(submit, () => mode === 'signup' ? S.signUpEmail(email.value.trim(), pw.value, name.value.trim()) : S.signInEmail(email.value.trim(), pw.value));
  } }, nameRow, h('label', { class: 'f' }, h('span', {}, 'מייל'), email), h('label', { class: 'f' }, h('span', {}, 'סיסמה'), pw), submit);

  const g = h('button', { class: 'btn google block', type: 'button', onclick: () => busy(g, S.signInGoogle) },
    h('span', { html: '<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>' }),
    'המשך עם Google');

  const forgot = h('button', { class: 'btn ghost small', type: 'button', onclick: async () => {
    if (!email.value.includes('@')) return showErr({ message: 'קודם כתבו את המייל בשדה למעלה' });
    try { await S.resetPassword(email.value.trim()); toast('נשלח מייל לאיפוס סיסמה'); } catch (e) { showErr(e); }
  } }, 'שכחתי סיסמה');

  mount(topbar(h('a', { class: 'btn small ghost', href: '#/' }, 'חזרה')), demoBanner(),
    h('div', { class: 'card' }, h('h2', {}, 'כניסה מהירה'), h('p', { class: 'muted small' }, 'נכנסים פעם אחת, והאתר זוכר אתכם בכל מכשיר.'),
      g, h('div', { class: 'center muted small', style: 'margin:14px 0' }, 'או עם מייל'), tabs, err, form, h('div', { class: 'center' }, forgot)),
    h('p', { class: 'center muted small' }, 'בהרשמה אתם מאשרים את ', h('a', { href: '#/privacy' }, 'תנאי השימוש והפרטיות'), '.'));
}

// ---------- שאלון ----------
function viewOnboarding(editing = false) {
  noNav();
  const u = S.user();
  const p = editing && profile ? structuredClone(profile) : {
    name: (u?.name || '').slice(0, 40), sex: '', age: '', weight: '', height: '', level: 1, goal: 'general',
    minutes: 15, when: 'evening', days: [0, 1, 2, 3, 4], weeks: 8, limits: [], hasChair: true, adjust: 0, time: '21:30', safetyAck: false,
  };
  let step = 0;
  const STEPS = 5;
  const safety = { heart: false, chest: false, dizzy: false, surgery: false, pregnant: false };

  const chipGroup = (opts, get, set, multi = false) => h('div', { class: 'chips' }, Object.entries(opts).map(([v, t]) => {
    const val = isNaN(v) ? v : Number(v);
    const on = multi ? get().includes(val) : get() === val;
    return h('span', { class: 'chip' + (on ? ' on' : ''), role: 'button', tabindex: 0, onclick: () => {
      if (multi) { const a = get(); set(a.includes(val) ? a.filter(x => x !== val) : [...a, val]); } else set(val);
      render();
    } }, t);
  }));
  const optGroup = (opts, get, set) => Object.entries(opts).map(([v, [t, d]]) => {
    const val = isNaN(v) ? v : Number(v);
    return h('div', { class: 'opt' + (get() === val ? ' on' : ''), role: 'button', tabindex: 0, onclick: () => { set(val); render(); } }, h('b', {}, t), d ? h('small', {}, d) : '');
  });
  const numInput = (key, ph, min, max) => h('input', { type: 'number', inputmode: 'decimal', min, max, value: p[key], placeholder: ph, oninput: e => { p[key] = e.target.value; } });

  const body = h('div');
  const err = h('div', { class: 'warnbox hidden' });

  function validate() {
    if (step === 0) {
      const age = Number(p.age), w = Number(p.weight), ht = Number(p.height);
      if (!p.sex) return 'בחרו מין';
      if (!(age >= 16 && age <= 100)) return 'האתר מיועד לגילאי 16 ומעלה. הזינו גיל תקין';
      if (!(w >= 30 && w <= 300)) return 'משקל לא תקין';
      if (!(ht >= 120 && ht <= 230)) return 'גובה לא תקין (בס"מ)';
    }
    if (step === 2 && !p.days.length) return 'בחרו לפחות יום אחד';
    if (step === 4) {
      const risk = Object.values(safety).some(Boolean);
      if (risk && !p.safetyAck) return 'כדי להמשיך צריך לאשר שתתייעצו עם רופא';
    }
    return null;
  }

  function render() {
    const bar = h('div', { class: 'steps-bar' }, Array.from({ length: STEPS }, (_, i) => h('i', { class: i <= step ? 'on' : '' })));
    let content;
    if (step === 0) content = [
      h('h2', {}, 'קצת עליך'),
      h('label', { class: 'f' }, h('span', {}, 'איך לקרוא לך?'), h('input', { type: 'text', maxlength: 40, value: p.name, oninput: e => { p.name = e.target.value; } })),
      h('label', { class: 'f' }, h('span', {}, 'מין'), chipGroup({ m: 'גבר', f: 'אישה' }, () => p.sex, v => { p.sex = v; })),
      h('div', { class: 'grid3' },
        h('label', { class: 'f' }, h('span', {}, 'גיל'), numInput('age', '30', 16, 100)),
        h('label', { class: 'f' }, h('span', {}, 'משקל (ק"ג)'), numInput('weight', '75', 30, 300)),
        h('label', { class: 'f' }, h('span', {}, 'גובה (ס"מ)'), numInput('height', '175', 120, 230))),
    ];
    if (step === 1) content = [
      h('h2', {}, 'מה המטרה?'),
      optGroup(Object.fromEntries(Object.entries(GOALS).map(([k, v]) => [k, [v]])), () => p.goal, v => { p.goal = v; }),
      h('h2', { style: 'margin-top:18px' }, 'מה הרמה שלך היום?'),
      optGroup({ 1: ['מתחיל/ה', 'פחות מ-10 שכיבות סמיכה, לא מתאמן/ת באופן קבוע'], 2: ['בינוני/ת', '10–25 שכיבות סמיכה, מתאמן/ת מדי פעם'], 3: ['מתקדם/ת', 'יותר מ-25 שכיבות סמיכה, מתאמן/ת באופן קבוע'] }, () => p.level, v => { p.level = v; }),
    ];
    if (step === 2) content = [
      h('h2', {}, 'זמן ולוח זמנים'),
      h('label', { class: 'f' }, h('span', {}, 'כמה זמן ביום?'), chipGroup({ 10: '10 דקות', 15: '15 דקות', 20: '20 דקות' }, () => p.minutes, v => { p.minutes = v; })),
      h('label', { class: 'f' }, h('span', {}, 'מתי בדרך כלל?'), chipGroup({ morning: '☀️ בוקר', evening: '🌙 לפני השינה', any: 'משתנה' }, () => p.when, v => { p.when = v; })),
      h('label', { class: 'f' }, h('span', {}, 'באילו ימים?'), chipGroup(Object.fromEntries(DOW_HE.map((d, i) => [i, d])), () => p.days, v => { p.days = v.sort(); }, true)),
      h('label', { class: 'f' }, h('span', {}, 'תוך כמה זמן רוצים לראות שיפור?'), chipGroup({ 4: 'חודש', 8: 'חודשיים', 12: '3 חודשים' }, () => p.weeks, v => { p.weeks = v; })),
      h('p', { class: 'muted small' }, 'טיפ: 3–5 ימים בשבוע זה הכי טוב לתוצאות. גם ימי מנוחה בונים שריר.'),
    ];
    if (step === 3) content = [
      h('h2', {}, 'מגבלות וציוד'),
      h('p', { class: 'muted small' }, 'נסמן מה שרלוונטי, ונסנן תרגילים שעלולים להזיק:'),
      chipGroup(LIMITS, () => p.limits, v => { p.limits = v; }, true),
      h('h3', { style: 'margin-top:18px' }, 'יש בבית כיסא או ספה יציבים?'),
      chipGroup({ yes: 'כן', no: 'לא' }, () => (p.hasChair ? 'yes' : 'no'), v => { p.hasChair = v === 'yes'; }),
    ];
    if (step === 4) {
      const risk = Object.values(safety).some(Boolean);
      const q = (k, t) => h('div', { class: 'opt' + (safety[k] ? ' on' : ''), onclick: () => { safety[k] = !safety[k]; render(); } }, h('b', {}, (safety[k] ? '✔ ' : '') + t));
      content = [
        h('h2', {}, 'בדיקת בטיחות קצרה'),
        h('p', { class: 'muted small' }, 'מסמנים רק מה שנכון לגביך:'),
        q('heart', 'רופא אמר לי שיש לי בעיה בלב או לחץ דם גבוה'),
        q('chest', 'יש לי כאבים בחזה במאמץ'),
        q('dizzy', 'קורה לי שאני מאבד/ת שיווי משקל או מתעלף/ת'),
        q('surgery', 'עברתי ניתוח או פציעה בחצי השנה האחרונה'),
        q('pregnant', 'הריון או חודשים אחרי לידה'),
        risk ? h('div', { class: 'warnbox' }, 'לפני שמתחילים, חשוב לקבל אישור מרופא או פיזיותרפיסט. התוכנית תתחיל ברמה הכי קלה.',
          h('label', { class: 'row', style: 'margin-top:10px' }, h('input', { type: 'checkbox', checked: p.safetyAck || null, onchange: e => { p.safetyAck = e.target.checked; } }), 'אני מבין/ה ואתייעץ עם רופא')) : '',
        h('p', { class: 'muted small' }, 'האתר לא מחליף ייעוץ רפואי. אם מופיע כאב חד, סחרחורת או קוצר נשימה חריג, עוצרים מיד.'),
      ];
    }
    const back = h('button', { class: 'btn', type: 'button', onclick: () => { if (step > 0) { step--; render(); } else if (editing) go('settings'); } }, step === 0 && !editing ? '' : 'חזרה');
    const next = h('button', { class: 'btn primary', type: 'button', style: 'flex:1', onclick: async () => {
      const e = validate();
      if (e) { err.textContent = e; err.classList.remove('hidden'); return; }
      err.classList.add('hidden');
      if (step < STEPS - 1) { step++; return render(); }
      await finish();
    } }, step < STEPS - 1 ? 'הבא' : (editing ? 'שמירה' : 'בנו לי תוכנית 🚀'));
    if (step === 0 && !editing) back.classList.add('hidden');
    body.replaceChildren(bar, h('div', { class: 'card' }, content, err, h('div', { class: 'row', style: 'margin-top:8px' }, back, next)));
  }

  async function finish() {
    const risk = Object.values(safety).some(Boolean);
    const out = {
      name: String(p.name || '').trim().slice(0, 40),
      sex: p.sex, age: Math.round(Number(p.age)), weight: Math.round(Number(p.weight) * 10) / 10, height: Math.round(Number(p.height)),
      level: risk ? 1 : Number(p.level), goal: p.goal, minutes: Number(p.minutes), when: p.when,
      days: p.days.map(Number), weeks: Number(p.weeks), limits: p.limits, hasChair: !!p.hasChair,
      adjust: editing ? (profile.adjust || 0) : 0, time: p.time || '21:30',
      startDate: editing && profile.startDate ? profile.startDate : todayStr(), safetyAck: !!p.safetyAck,
    };
    if (risk && !out.limits.includes('jump')) out.limits = [...out.limits, 'jump'];
    try {
      await S.saveProfile(out);
      if (!editing) await S.addWeight(todayStr(), out.weight).catch(() => {});
      profile = out;
      toast(editing ? 'נשמר ✔' : 'התוכנית שלך מוכנה!');
      go('home');
    } catch (e) { err.textContent = 'השמירה נכשלה: ' + S.errText(e); err.classList.remove('hidden'); }
  }

  render();
  mount(topbar(), demoBanner(), body);
}

// ---------- בית ----------
function viewHome() {
  nav('home');
  const st = stats(logs, profile);
  const week = currentWeek(profile);
  const today = todayStr();
  const doneToday = logs.some(l => l.date === today);
  const isDay = profile.days.includes(new Date().getDay());
  const w = buildWorkout(profile, logs.length, today, S.user().uid);
  const nextDay = nextTrainingDay(profile, today);
  const dayPassed = Math.max(0, daysBetween(profile.startDate, today));
  const pct = Math.min(100, Math.round(dayPassed / (profile.weeks * 7) * 100));
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'בוקר טוב' : hour < 18 ? 'צהריים טובים' : 'ערב טוב';

  let status;
  if (doneToday) status = h('div', { class: 'card hero' }, h('h2', {}, 'כל הכבוד! האימון של היום מאחוריך 🎉'), h('p', { class: 'muted' }, 'מנוחה ושינה טובה הן חלק מהאימון. נתראה באימון הבא.'));
  else if (!isDay) status = h('div', { class: 'card' }, h('h3', {}, 'היום יום מנוחה 😌'),
    h('p', { class: 'muted small' }, nextDay ? `האימון הבא ביום ${DOW_HE[nextDay.dow]}. אפשר גם להתאמן היום אם בא לך.` : ''));

  const list = h('div', { class: 'exlist' }, w.blocks.map(b => [
    h('div', { class: 'row between', style: 'margin-top:6px' }, h('b', {}, b.name), h('span', { class: 'badge' }, b.rounds > 1 ? `${b.rounds} סבבים` : 'סבב אחד')),
    b.items.map(it => h('div', { class: 'exrow', onclick: () => exModal(it.id) },
      h('div', { class: 'thumb' }, demoImg(it.id)),
      h('div', { class: 'meta' }, h('b', {}, BY_ID[it.id].he), h('span', { class: 'muted small' }, describe(it))),
      h('span', { class: 'badge' }, 'ⓘ'))),
  ]));

  mount(
    topbar(h('span', { class: 'badge acc' }, `שבוע ${week}/${profile.weeks}`)),
    demoBanner(),
    h('h1', {}, `${hello}${profile.name ? ', ' + profile.name : ''} 👋`),
    h('div', { class: 'grid3', style: 'margin:14px 0' },
      h('div', { class: 'stat' }, h('b', {}, st.streak), h('span', {}, 'רצף ימים')),
      h('div', { class: 'stat' }, h('b', {}, st.total), h('span', {}, 'אימונים')),
      h('div', { class: 'stat' }, h('b', {}, st.minutes), h('span', {}, 'דקות'))),
    h('div', { class: 'card' }, h('div', { class: 'row between small' }, h('span', {}, 'ההתקדמות למטרה: ' + GOALS[profile.goal]), h('b', {}, pct + '%')),
      h('div', { class: 'progress', style: 'margin-top:8px' }, h('i', { style: `width:${pct}%` }))),
    status || '',
    h('div', { class: 'card' },
      h('div', { class: 'row between' }, h('h2', {}, `האימון ${doneToday ? 'הבא' : 'של היום'}`), h('span', { class: 'badge acc' }, `~${w.est} דק'`)),
      h('p', { class: 'muted small' }, `${w.title} · רמה ${w.level}${w.deload ? ' · שבוע הקלה 🌿' : ''} · מנוחה ${w.rest} שנ' בין תרגילים`),
      h('button', { class: 'btn primary big', style: 'margin:6px 0 14px', onclick: () => go('workout') }, '▶  התחל אימון'),
      list));
}

// ---------- מודל תרגיל ----------
function exModal(id) {
  const ex = BY_ID[id];
  const close = () => m.remove();
  const m = h('div', { class: 'modal', onclick: e => { if (e.target === m) close(); } },
    h('div', { class: 'sheet', role: 'dialog', 'aria-label': ex.he },
      h('div', { class: 'row between' }, h('h2', {}, ex.he), h('button', { class: 'iconbtn', onclick: close, 'aria-label': 'סגירה' }, '✕')),
      h('div', { class: 'row wrap', style: 'margin-bottom:10px' }, h('span', { class: 'badge acc' }, TYPE_HE[ex.type]), h('span', { class: 'badge' }, ['', 'מתחילים', 'בינוני', 'מתקדם'][ex.level])),
      h('div', { style: 'border-radius:16px;overflow:hidden;margin-bottom:12px' }, demoImg(id)),
      h('h3', {}, 'איך עושים נכון'),
      h('ol', {}, ex.cues.map(c => h('li', {}, c)))));
  document.body.append(m);
}

// ---------- אימון ----------
function viewWorkout() {
  noNav();
  const w = buildWorkout(profile, logs.length, todayStr(), S.user().uid);
  app.className = 'full';
  runPlayer(app, w, toSteps(w), {
    onExit: () => go('home'),
    onFinish: async ({ durationSec, completed, total }) => finishScreen(w, durationSec, completed, total),
  });
}

function finishScreen(w, durationSec, completed, total) {
  app.className = '';
  const pick = async feel => {
    const log = { date: todayStr(), durationSec: Math.round(durationSec), title: w.title, week: w.week, feel, completed, total };
    try {
      await S.addLog(log);
      logs.push(log);
      // התאמה אוטומטית של העצימות
      const delta = feel === 'easy' ? 1 : feel === 'hard' ? -1 : 0;
      if (delta) { profile.adjust = Math.max(-3, Math.min(3, (profile.adjust || 0) + delta)); await S.saveProfile(profile); }
      toast(delta > 0 ? 'מעולה! האימון הבא יהיה קצת יותר קשה 💪' : delta < 0 ? 'סבבה, נוריד קצת עצימות באימון הבא' : 'נשמר ✔');
      go('home');
    } catch (e) { toast('השמירה נכשלה: ' + S.errText(e), true); }
  };
  mount(
    h('div', { class: 'center', style: 'padding-top:8vh' },
      h('div', { style: 'font-size:4rem' }, '🏆'),
      h('h1', {}, 'סיימת!'),
      h('p', { class: 'muted' }, `${Math.round(durationSec / 60)} דקות · ${completed}/${total} תרגילים`)),
    h('div', { class: 'card' }, h('h2', { class: 'center' }, 'איך היה?'),
      h('div', { class: 'grid3' },
        h('button', { class: 'btn', onclick: () => pick('easy') }, '😎 קל מדי'),
        h('button', { class: 'btn primary', onclick: () => pick('ok') }, '👌 בדיוק'),
        h('button', { class: 'btn', onclick: () => pick('hard') }, '🥵 קשה מדי')),
      h('p', { class: 'muted small center', style: 'margin-top:10px' }, 'התשובה שלך מכוונת את העצימות של האימון הבא.')));
}

// ---------- התקדמות ----------
async function viewProgress() {
  nav('progress');
  mount(h('div', { class: 'spinner' }));
  const weights = await S.getWeights().catch(() => []);
  const st = stats(logs, profile);
  const today = todayStr();
  const doneDates = new Set(logs.map(l => l.date));

  // לוח 8 שבועות אחרונים
  const cal = h('div', { class: 'cal' }, ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'].map(d => h('b', {}, d)));
  const start = new Date(today + 'T12:00:00'); start.setDate(start.getDate() - start.getDay() - 7 * 7);
  for (let i = 0; i < 56; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const s = todayStr(d);
    cal.append(h('i', { title: s, class: [doneDates.has(s) ? 'done' : '', profile.days.includes(d.getDay()) && s >= profile.startDate ? 'plan' : '', s === today ? 'today' : ''].join(' ') }));
  }

  // גרף משקל
  const chart = weightChart(weights);
  const kg = h('input', { type: 'number', inputmode: 'decimal', step: '0.1', min: 30, max: 300, placeholder: 'משקל היום', style: 'flex:1' });
  const addW = h('button', { class: 'btn primary', onclick: async () => {
    const v = Math.round(Number(kg.value) * 10) / 10;
    if (!(v >= 30 && v <= 300)) return toast('משקל לא תקין', true);
    try { await S.addWeight(today, v); toast('נשמר ✔'); viewProgress(); } catch (e) { toast(S.errText(e), true); }
  } }, 'שמירה');

  const week = currentWeek(profile);
  const recent = [...logs].reverse().slice(0, 8);
  const feelHe = { easy: '😎 קל', ok: '👌 בדיוק', hard: '🥵 קשה' };

  mount(topbar(), h('h1', {}, 'ההתקדמות שלי'),
    h('div', { class: 'grid3', style: 'margin:14px 0' },
      h('div', { class: 'stat' }, h('b', {}, st.streak), h('span', {}, 'רצף')),
      h('div', { class: 'stat' }, h('b', {}, st.total), h('span', {}, 'אימונים')),
      h('div', { class: 'stat' }, h('b', {}, `${week}/${profile.weeks}`), h('span', {}, 'שבוע'))),
    h('div', { class: 'card' }, h('h3', {}, '8 השבועות האחרונים'), cal,
      h('p', { class: 'muted small', style: 'margin-top:8px' }, '🟩 התאמנת · מסגרת ירוקה = יום אימון מתוכנן')),
    h('div', { class: 'card' }, h('h3', {}, 'משקל'), chart, h('div', { class: 'row', style: 'margin-top:12px' }, kg, addW)),
    week % 4 === 0 ? h('div', { class: 'card hero' }, h('h3', {}, '🧪 מבחן התקדמות'),
      h('p', { class: 'muted small' }, 'השבוע הזמן לבדוק: כמה שכיבות סמיכה אתם עושים ברצף, וכמה זמן אתם מחזיקים פלאנק? תשוו למה שעשיתם בהתחלה.')) : '',
    h('div', { class: 'card' }, h('h3', {}, 'אימונים אחרונים'),
      recent.length ? recent.map(l => h('div', { class: 'row between small', style: 'padding:8px 0;border-bottom:1px solid var(--line)' },
        h('span', {}, l.date.split('-').reverse().join('/')), h('span', {}, l.title), h('span', { class: 'muted' }, `${Math.round(l.durationSec / 60)} דק'`), h('span', {}, feelHe[l.feel] || ''))) :
        h('p', { class: 'muted' }, 'עוד אין אימונים. הראשון מחכה לך בעמוד הבית 💪')));
}

function weightChart(data) {
  if (data.length < 2) return h('p', { class: 'muted small' }, data.length ? `נמדד: ${data[0].kg} ק"ג. אחרי עוד שקילה אחת יופיע כאן גרף.` : 'עוד אין שקילות.');
  const W = 600, H = 180, P = 28;
  const ks = data.map(d => d.kg), min = Math.min(...ks) - 1, max = Math.max(...ks) + 1;
  const x = i => P + i * (W - 2 * P) / (data.length - 1);
  const y = v => H - P - (v - min) / (max - min) * (H - 2 * P);
  const pts = data.map((d, i) => `${x(i)},${y(d.kg)}`).join(' ');
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', '100%'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'גרף משקל');
  const el = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
  el('polyline', { points: pts, fill: 'none', stroke: '#c8f53c', 'stroke-width': 3, 'stroke-linejoin': 'round' });
  data.forEach((d, i) => el('circle', { cx: x(i), cy: y(d.kg), r: 4, fill: '#c8f53c' }));
  const first = data[0].kg, last = data[data.length - 1].kg, diff = Math.round((last - first) * 10) / 10;
  [[0, first], [data.length - 1, last]].forEach(([i, v]) => { const t = el('text', { x: x(i), y: y(v) - 10, fill: '#eef2f6', 'font-size': 14, 'text-anchor': 'middle' }); t.textContent = v; });
  return h('div', {}, svg, h('p', { class: 'small muted' }, `שינוי מההתחלה: ${diff > 0 ? '+' : ''}${diff} ק"ג`));
}

// ---------- ספריית תרגילים ----------
function viewLibrary() {
  nav('library');
  let filter = 'all';
  const grid = h('div', { class: 'exlist' });
  const chips = h('div', { class: 'chips', style: 'margin-bottom:14px' });
  const render = () => {
    chips.replaceChildren(...[['all', 'הכול'], ...Object.entries(TYPE_HE)].map(([k, t]) =>
      h('span', { class: 'chip' + (filter === k ? ' on' : ''), onclick: () => { filter = k; render(); } }, t)));
    grid.replaceChildren(...EXERCISES.filter(e => filter === 'all' || e.type === filter).map(e =>
      h('div', { class: 'exrow', onclick: () => exModal(e.id) }, h('div', { class: 'thumb' }, demoImg(e.id)),
        h('div', { class: 'meta' }, h('b', {}, e.he), h('span', { class: 'muted small' }, TYPE_HE[e.type] + ' · ' + ['', 'מתחילים', 'בינוני', 'מתקדם'][e.level])))));
  };
  render();
  mount(topbar(), h('h1', {}, 'ספריית תרגילים'), h('p', { class: 'muted' }, `${EXERCISES.length} תרגילים במשקל גוף. לוחצים על תרגיל כדי לראות הדמיה והסבר.`), chips, grid,
    h('p', { class: 'muted small center', style: 'margin-top:16px' }, 'תמונות: free-exercise-db (נחלת הכלל)'));
}

// ---------- מאמן AI ----------
const chatHistory = [];
function viewCoach() {
  nav('coach');
  const box = h('div', { class: 'chat' });
  const renderMsgs = () => box.replaceChildren(
    h('div', { class: 'msg ai' }, `היי${profile.name ? ' ' + profile.name : ''}! אני המאמן שלך 🤖💪\nאפשר לשאול על טכניקה, כאבי שרירים, מה לאכול לפני אימון, איך לשמור על מוטיבציה ועוד.`),
    ...chatHistory.map(m => h('div', { class: 'msg ' + (m.role === 'user' ? 'me' : 'ai') }, m.text)));
  renderMsgs();
  const input = h('input', { type: 'text', maxlength: 600, placeholder: 'שאלו אותי משהו...', style: 'flex:1' });
  const send = h('button', { class: 'btn primary', type: 'submit' }, 'שלח');
  const form = h('form', { class: 'chatbox', onsubmit: async e => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    input.value = ''; send.disabled = true;
    const prev = chatHistory.slice();
    chatHistory.push({ role: 'user', text: q }); renderMsgs();
    const typing = h('div', { class: 'msg ai' }, h('span', { class: 'dots' }, 'חושב')); box.append(typing); typing.scrollIntoView({ behavior: 'smooth' });
    try { const a = await askCoach(q, profile, prev); chatHistory.push({ role: 'model', text: a }); }
    catch (err) { chatHistory.pop(); toast(err.message, true); }
    finally { send.disabled = false; renderMsgs(); box.lastChild?.scrollIntoView({ behavior: 'smooth' }); }
  } }, input, send);

  const quick = ['כואבים לי השרירים מאתמול, להתאמן?', 'איך עושים שכיבת סמיכה נכון?', 'מה לאכול אחרי אימון ערב?'];
  mount(topbar(), h('h1', {}, 'המאמן החכם'),
    !coachEnabled ? h('div', { class: 'banner' }, 'המאמן החכם עוד לא הופעל באתר הזה. ההוראות להפעלה (בחינם) נמצאות ב-README, בחלק 4.') : '',
    box,
    h('div', { class: 'chips', style: 'margin-bottom:10px' }, quick.map(q => h('span', { class: 'chip small', onclick: () => { input.value = q; input.focus(); } }, q))),
    form,
    h('p', { class: 'muted small', style: 'margin-top:10px' }, 'המאמן הוא AI ויכול לטעות. הוא לא מחליף רופא. עד 15 שאלות ביום.'));
}

// ---------- הגדרות ----------
function viewSettings() {
  nav('settings');
  const u = S.user();
  const time = h('input', { type: 'time', value: profile.time || '21:30', style: 'max-width:140px' });
  const ics = () => {
    const [hh, mm] = (time.value || '21:30').split(':');
    const byday = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].filter((_, i) => profile.days.includes(i)).join(',');
    const d = todayStr().replace(/-/g, '');
    const url = location.href.split('#')[0];
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//c360//HE', 'BEGIN:VEVENT',
      `UID:${u.uid}-${Date.now()}@c360`, `DTSTAMP:${d}T000000Z`, `DTSTART;TZID=Asia/Jerusalem:${d}T${hh}${mm}00`,
      `RRULE:FREQ=WEEKLY;BYDAY=${byday}`, `DURATION:PT${profile.minutes}M`, 'SUMMARY:💪 אימון 360',
      `DESCRIPTION:האימון שלך מחכה: ${url}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:זמן להתאמן', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = h('a', { href: URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })), download: 'workout-reminder.ics' });
    document.body.append(a); a.click(); a.remove();
    profile.time = time.value; S.saveProfile(profile).catch(() => {});
  };

  const install = window.__installPrompt ? h('button', { class: 'btn block', onclick: async () => { window.__installPrompt.prompt(); window.__installPrompt = null; } }, '📲 התקנה כאפליקציה') :
    h('p', { class: 'muted small' }, 'להתקנה כאפליקציה: באייפון לוחצים שיתוף ← "הוסף למסך הבית". באנדרואיד: תפריט ⋮ ← "התקן אפליקציה".');

  mount(topbar(), h('h1', {}, 'הגדרות'), demoBanner(),
    h('div', { class: 'card' }, h('h3', {}, 'החשבון'), h('p', { class: 'muted small', dir: 'ltr', style: 'text-align:right' }, u.email || ''),
      !u.verified && u.provider === 'password' ? h('p', { class: 'small', style: 'color:#ffd66b' }, 'המייל עוד לא אומת. בדקו את תיבת הדואר.') : '',
      h('button', { class: 'btn block', onclick: () => go('edit') }, '✏️ עדכון השאלון והתוכנית')),
    h('div', { class: 'card' }, h('h3', {}, '⏰ תזכורת יומית'),
      h('p', { class: 'muted small' }, 'מוסיפים לקלנדר בטלפון אירוע קבוע בימי האימון שבחרתם בלבד, עם התראה.'),
      h('div', { class: 'row' }, time, h('button', { class: 'btn primary', style: 'flex:1', onclick: ics }, 'הוספה ליומן'))),
    h('div', { class: 'card' }, h('h3', {}, 'אפליקציה'), install),
    h('div', { class: 'card' }, h('h3', {}, 'פרטיות'),
      h('a', { class: 'btn block', href: '#/privacy', style: 'margin-bottom:10px' }, 'מדיניות פרטיות'),
      h('button', { class: 'btn block', style: 'margin-bottom:10px', onclick: async () => { await S.signOut(); go(''); } }, 'התנתקות'),
      h('button', { class: 'btn block danger', onclick: async () => {
        if (!confirm('למחוק את החשבון ואת כל הנתונים לצמיתות? אי אפשר לבטל את זה.')) return;
        try { await S.deleteAccount(); toast('החשבון נמחק'); go(''); } catch (e) { toast(S.errText(e), true); }
      } }, '🗑 מחיקת החשבון וכל הנתונים')));
}

function viewPrivacy() {
  noNav();
  mount(topbar(h('a', { class: 'btn small ghost', href: S.user() ? '#/settings' : '#/' }, 'חזרה')),
    h('div', { class: 'card' }, h('h2', {}, 'פרטיות ותנאי שימוש'),
      h('h3', {}, 'מה נשמר'), h('p', { class: 'muted' }, 'מייל ושם (להתחברות), תשובות השאלון, היסטוריית האימונים ושקילות. הסיסמה מנוהלת ומוצפנת על ידי Google Firebase ואינה נשמרת אצלנו.'),
      h('h3', {}, 'מי רואה'), h('p', { class: 'muted' }, 'רק אתם. כללי האבטחה במסד הנתונים מאפשרים לכל משתמש לגשת רק לנתונים שלו. אנחנו לא מוכרים ולא משתפים מידע.'),
      h('h3', {}, 'המאמן החכם'), h('p', { class: 'muted' }, 'כששואלים את המאמן, השאלה ונתוני הכושר הבסיסיים (גיל, רמה, מטרה) נשלחים לשירות Google Gemini כדי לקבל תשובה, בלי מייל ובלי שם.'),
      h('h3', {}, 'מחיקה'), h('p', { class: 'muted' }, 'בהגדרות אפשר למחוק את החשבון וכל הנתונים לצמיתות, בכל רגע.'),
      h('h3', {}, 'בריאות'), h('p', { class: 'muted' }, 'האתר נותן תוכנית כושר כללית ואינו תחליף לייעוץ רפואי. מתאמנים באחריותכם, ומתייעצים עם רופא אם יש בעיה רפואית. בכאב חד, סחרחורת או קוצר נשימה חריג עוצרים מיד.'),
      h('h3', {}, 'קרדיטים'), h('p', { class: 'muted' }, 'תמונות התרגילים: free-exercise-db (Unlicense, נחלת הכלל).')));
}

// ---------- ראוטר ----------
async function route() {
  const r = location.hash.replace(/^#\/?/, '') || '';
  const u = S.user();
  if (r === 'privacy') return viewPrivacy();
  if (!u) return r === 'auth' ? viewAuth() : viewLanding();
  if (!profile) {
    mount(h('div', { class: 'spinner' }));
    try { profile = await S.getProfile(); logs = profile ? await S.getLogs() : []; }
    catch (e) { toast('שגיאה בטעינה: ' + S.errText(e), true); }
  }
  if (!profile) return viewOnboarding(false);
  ({ home: viewHome, '': viewHome, auth: viewHome, workout: viewWorkout, progress: viewProgress, library: viewLibrary, coach: viewCoach, settings: viewSettings, edit: () => viewOnboarding(true) }[r] || viewHome)();
}

S.onAuth(u => { if (!u) { profile = null; logs = []; } route(); });
window.addEventListener('hashchange', route);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installPrompt = e; });

mount(h('div', { class: 'spinner' }));
S.init().catch(e => { console.error(e); mount(h('div', { class: 'card warnbox' }, 'שגיאה בחיבור לשרת. בדקו חיבור לאינטרנט ורעננו.')); });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
