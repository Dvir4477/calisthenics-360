// מנוע התוכנית האישית – מבוסס חוקים, דטרמיניסטי, חינמי ועובד גם בלי אינטרנט.
import { EXERCISES, BY_ID } from './exercises.js?v=8';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function todayStr(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function daysBetween(a, b) {
  return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
}

function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const GOALS = {
  general: 'כושר כללי ובריאות',
  strength: 'כוח ושרירים',
  fatloss: 'ירידה במשקל ושריפת שומן',
  tone: 'חיטוב והגדרה',
  mobility: 'גמישות, יציבה וגב בריא',
};

export const LIMITS = {
  knee: 'רגישות בברכיים',
  back: 'רגישות בגב תחתון',
  wrist: 'רגישות בפרקי ידיים',
  shoulder: 'רגישות בכתפיים',
  jump: 'בלי קפיצות (שכנים / רצפה)',
};

// BMI – לצורך התאמת עצימות בלבד
export function bmi(p) { return p.weight && p.height ? p.weight / ((p.height / 100) ** 2) : null; }

export function currentWeek(p, date = todayStr()) {
  return clamp(Math.floor(daysBetween(p.startDate, date) / 7) + 1, 1, p.weeks);
}

function allowed(p) {
  const lim = new Set(p.limits || []);
  const excluded = new Set(p.excluded || []);
  if (p.when === 'evening') lim.add('jump'); // לפני השינה – בלי קפיצות ודופק גבוה
  const b = bmi(p);
  if (b && b >= 32) lim.add('jump'); // הגנה על המפרקים
  return EXERCISES.filter(e => {
    if (excluded.has(e.id) && !['warmup', 'stretch'].includes(e.type)) return false;
    if (e.flags.includes('chair') && !p.hasChair) return false;
    for (const f of e.flags) if (lim.has(f)) return false;
    return true;
  });
}

// תבניות יום – מתחלפות בכל אימון
const TEMPLATES = [
  ['push', 'legs', 'core', 'glutes', 'cardio', 'core'],
  ['glutes', 'core', 'push', 'legs', 'cardio', 'push'],
  ['legs', 'push', 'core', 'cardio', 'glutes', 'core'],
];
const DAY_NAMES = ['גוף מלא A', 'גוף מלא B', 'גוף מלא C'];

const FALLBACK = { cardio: ['legs', 'core', 'glutes'], push: ['core', 'glutes'], legs: ['glutes', 'core'], glutes: ['core'], core: ['glutes'] };

export function buildWorkout(p, sessionIndex, date = todayStr(), uid = 'x', swaps = {}) {
  const week = currentWeek(p, date);
  const deload = week % 4 === 0 && week !== p.weeks;
  const rand = rng(hash(`${uid}|${sessionIndex}|${week}`));
  const adj = p.adjust || 0;
  const userLvl = clamp(p.level + Math.floor((week - 1) / 4) + (adj >= 2 ? 1 : adj <= -2 ? -1 : 0), 1, 3);

  // עצימות
  let progress = 1 + 0.06 * (week - 1);
  if (deload) progress *= 0.85;
  progress *= 1 + 0.08 * adj;
  if (p.age >= 50) progress *= 0.9;
  if (p.age >= 65) progress *= 0.85;

  const pool = allowed(p);
  const byType = t => pool.filter(e => e.type === t);

  // תבנית + התאמה למטרה
  let slots = [...TEMPLATES[sessionIndex % 3]];
  if (p.goal === 'fatloss') slots[slots.indexOf('core')] = 'cardio';
  if (p.goal === 'strength') slots = slots.map(s => s === 'cardio' ? (sessionIndex % 2 ? 'push' : 'legs') : s);
  if (p.goal === 'mobility') slots = slots.map(s => s === 'cardio' ? 'glutes' : s);
  if (p.when === 'evening' && p.goal !== 'fatloss') slots = slots.map(s => s === 'cardio' ? 'core' : s);

  const K = p.minutes <= 10 ? 4 : p.minutes <= 15 ? 5 : 6;
  slots = slots.slice(0, K);

  const used = new Set();
  const pick = (type, maxLvl) => {
    const types = [type, ...(FALLBACK[type] || [])];
    for (const t of types) {
      let c = byType(t).filter(e => !used.has(e.id) && e.level <= maxLvl);
      if (!c.length) continue;
      const top = Math.max(...c.map(e => e.level));
      const best = c.filter(e => e.level >= top - 1);
      const choice = best[Math.floor(rand() * best.length)];
      used.add(choice.id);
      return choice;
    }
    return null;
  };

  // זמני עבודה/מנוחה
  const baseRest = { 1: 30, 2: 20, 3: 15 }[userLvl] + (p.goal === 'strength' ? 10 : 0) - (p.goal === 'fatloss' ? 5 : 0);
  const workTime = { 1: 30, 2: 40, 3: 45 }[userLvl];

  const prescribe = ex => {
    const perf = clamp(Number(p.perf?.[ex.id]) || 1, 0.6, 1.5); // ביצועים בפועל באימונים קודמים
    const lvlBonus = (1 + 0.25 * Math.max(0, userLvl - ex.level)) * perf;
    if (ex.unit === 'time') {
      const sec = clamp(Math.round(ex.base * lvlBonus * progress / 5) * 5, 15, 90);
      return { id: ex.id, unit: 'time', sec, perSide: !!ex.perSide };
    }
    const reps = clamp(Math.round(ex.base * lvlBonus * progress * (p.goal === 'strength' ? 0.85 : 1)), 4, 40);
    const sec = clamp(Math.round(reps * (ex.perSide ? 2 : 1) * 3), 20, Math.max(workTime + 20, 60));
    return { id: ex.id, unit: 'reps', reps, sec, perSide: !!ex.perSide };
  };

  // חימום ושחרור
  const nWarm = p.minutes <= 10 ? 3 : 4;
  const nCool = p.goal === 'mobility' ? 5 : p.minutes <= 10 ? 2 : 3;
  const warm = shuffle(byType('warmup'), rand).slice(0, nWarm).map(e => ({ id: e.id, unit: 'time', sec: e.base, perSide: false }));
  const cool = shuffle(byType('stretch'), rand).slice(0, nCool).map(e => ({ id: e.id, unit: 'time', sec: e.perSide ? 40 : 30, perSide: !!e.perSide }));

  // קודם בוחרים את התוכנית הרגילה, ורק אחר כך מחילים החלפות – כך החלפה משנה תרגיל אחד בלבד
  const poolIds = new Set(pool.map(e => e.id));
  const base = slots.map(t => pick(t, userLvl));
  const main = base.map((ex, i) => {
    const sw = swaps[i];
    if (sw && poolIds.has(sw) && !base.some((b, j) => j !== i && b && b.id === sw)) ex = BY_ID[sw];
    if (!ex) return null;
    const item = prescribe(ex);
    item.slot = i; item.type = ex.type;
    return item;
  }).filter(Boolean);

  const warmSec = warm.reduce((s, x) => s + x.sec, 0);
  const coolSec = cool.reduce((s, x) => s + x.sec, 0);
  const mainBudget = p.minutes * 60 - warmSec - coolSec - 20;
  let rest = baseRest;
  const roundOf = () => main.reduce((s, x) => s + x.sec + rest, 0) + 30;
  // להכניס לפחות 2 סבבים בזמן שנבחר: קודם מקצרים מנוחה, ואז מורידים תרגיל
  while (Math.floor(mainBudget / roundOf()) < 2) {
    if (rest > 15) rest -= 5;
    else if (main.length > 3) main.pop();
    else { main.forEach(x => { x.sec = Math.max(20, x.sec - 5); if (x.reps) x.reps = Math.max(4, x.reps - 1); }); if (main.every(x => x.sec <= 20)) break; }
  }
  const roundSec = roundOf();
  const rounds = clamp(Math.floor(mainBudget / roundSec), 2, 5);

  const est = Math.round((warmSec + coolSec + rounds * roundSec) / 60);

  return {
    title: DAY_NAMES[sessionIndex % 3],
    week, totalWeeks: p.weeks, deload, level: userLvl,
    rest, rounds, est,
    blocks: [
      { key: 'warm', name: 'חימום', items: warm, rounds: 1, rest: 0 },
      { key: 'main', name: 'אימון מרכזי', items: main, rounds, rest },
      { key: 'cool', name: 'שחרור ומתיחות', items: cool, rounds: 1, rest: 0 },
    ],
  };
}

// חלופות לתרגיל באותה קבוצת שרירים (לכפתור "החלף")
export function alternatives(p, w, slot) {
  const main = w.blocks.find(b => b.key === 'main').items;
  const cur = main.find(x => x.slot === slot);
  if (!cur) return [];
  const inUse = new Set(main.map(x => x.id));
  return allowed(p).filter(e => e.type === cur.type && e.level <= w.level && !inUse.has(e.id)).map(e => e.id);
}

function shuffle(a, rand) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// רצף צעדים לנגן האימון
export function toSteps(w) {
  const steps = [{ kind: 'ready', sec: 8, next: w.blocks[0].items[0] }];
  for (const b of w.blocks) {
    for (let r = 1; r <= b.rounds; r++) {
      b.items.forEach((it, i) => {
        steps.push({ kind: 'work', block: b.name, blockKey: b.key, item: it, round: r, rounds: b.rounds, sec: it.sec });
        const last = i === b.items.length - 1;
        const nextIt = last ? null : b.items[i + 1];
        if (b.rest && !last) steps.push({ kind: 'rest', sec: b.rest, next: nextIt });
        if (b.key === 'main' && last && r < b.rounds) steps.push({ kind: 'rest', sec: 30, next: b.items[0], roundBreak: r + 1 });
      });
    }
    const bi = w.blocks.indexOf(b);
    if (bi < w.blocks.length - 1) steps.push({ kind: 'rest', sec: 15, next: w.blocks[bi + 1].items[0], blockBreak: w.blocks[bi + 1].name });
  }
  return steps;
}

export function describe(it) {
  if (it.unit === 'time') return `${it.sec} שניות${it.perSide ? ' (חצי לכל צד)' : ''}`;
  return `${it.reps} חזרות${it.perSide ? ' לכל צד' : ''}`;
}

export { BY_ID };

// סטטיסטיקות
export function stats(logs, p, date = todayStr()) {
  const dates = [...new Set(logs.map(l => l.date))].sort();
  const total = logs.length;
  const minutes = Math.round(logs.reduce((s, l) => s + (l.durationSec || 0), 0) / 60);
  // רצף: ספירת ימי אימון מתוכננים רצופים שבהם התאמן (מדלג על ימים שאינם ימי אימון)
  let streak = 0;
  const set = new Set(dates);
  const d = new Date(date + 'T12:00:00');
  if (!set.has(date)) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400; i++) {
    const s = todayStr(d);
    if (set.has(s)) streak++;
    else if (p.days.includes(d.getDay())) break;
    d.setDate(d.getDate() - 1);
  }
  return { total, minutes, streak, lastDate: dates[dates.length - 1] || null };
}

export function nextTrainingDay(p, date = todayStr()) {
  const d = new Date(date + 'T12:00:00');
  for (let i = 0; i < 8; i++) {
    if (p.days.includes(d.getDay())) return { offset: i, date: todayStr(d), dow: d.getDay() };
    d.setDate(d.getDate() + 1);
  }
  return null;
}

export const DOW_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
