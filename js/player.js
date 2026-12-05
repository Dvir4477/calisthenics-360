// נגן אימון מודרך: הדמיה, טיימר, סבבים, מנוחה, קול וצפצופים
import { h, demoImg } from './ui.js?v=8';
import { BY_ID } from './exercises.js?v=8';
import { describe } from './engine.js?v=8';

let audioCtx = null;
function beep(freq = 880, ms = 150, vol = 0.25) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = freq; o.type = 'sine';
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + ms / 1000);
  } catch {}
}
let heVoice = null;
function say(text, on) {
  if (!on || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'he-IL'; u.rate = 1.05;
    heVoice = heVoice || speechSynthesis.getVoices().find(v => v.lang?.startsWith('he') || v.lang?.startsWith('iw'));
    if (heVoice) u.voice = heVoice;
    speechSynthesis.speak(u);
  } catch {}
}

export function runPlayer(root, workout, steps, { onExit, onFinish }) {
  let i = 0, paused = false, remaining = steps[0].sec, lastTick = performance.now(), raf = 0, wake = null;
  let voiceOn = localStorage.getItem('c360_voice') !== '0';
  const startedAt = Date.now();
  const doneWork = new Set();
  const sets = []; // { id, target, done }  – חזרות בפועל באימון המרכזי
  const totalWork = steps.filter(s => s.kind === 'work').length;

  const requestWake = async () => { try { wake = await navigator.wakeLock?.request('screen'); } catch {} };
  requestWake();
  const onVis = () => { if (document.visibilityState === 'visible') requestWake(); };
  document.addEventListener('visibilitychange', onVis);

  const R = 66, C = 2 * Math.PI * R;
  const ringSvg = `<svg width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="${R}" stroke="#2a333f" stroke-width="10" fill="none"/><circle class="arc" cx="75" cy="75" r="${R}" stroke="#c8f53c" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>`;

  const pbar = h('i', { style: 'width:0%' });
  const label = h('div', { class: 'label' });
  const name = h('div', { class: 'name' });
  const target = h('div', { class: 'target' });
  const cue = h('div', { class: 'cue' });
  const demoWrap = h('div');
  const tnum = h('div', { class: 't' });
  const ring = h('div', { class: 'ring', html: ringSvg }); ring.append(tnum);
  const arc = ring.querySelector('.arc');
  const pauseBtn = h('button', { class: 'btn', onclick: () => togglePause() }, '⏸ השהה');
  const doneBtn = h('button', { class: 'btn primary', onclick: () => onDone() }, 'סיימתי ✔');
  const picker = h('div', { class: 'picker hidden' });
  const prevBtn = h('button', { class: 'iconbtn', 'aria-label': 'הקודם', onclick: () => go(i - 1) }, '⏮');
  const skipBtn = h('button', { class: 'iconbtn', 'aria-label': 'דלג', onclick: () => next(false) }, '⏭');
  const voiceBtn = h('button', { class: 'iconbtn', 'aria-label': 'קול', onclick: () => { voiceOn = !voiceOn; localStorage.setItem('c360_voice', voiceOn ? '1' : '0'); voiceBtn.textContent = voiceOn ? '🔊' : '🔇'; } }, voiceOn ? '🔊' : '🔇');
  const exitBtn = h('button', { class: 'iconbtn', 'aria-label': 'יציאה', onclick: () => { if (confirm('לצאת מהאימון? ההתקדמות באימון הזה לא תישמר.')) cleanup(onExit); } }, '✕');
  const sub = h('div', { class: 'small muted' });

  const wrap = h('div', { class: 'player' },
    h('div', { class: 'pbar' }, pbar),
    h('div', { class: 'top' }, exitBtn, sub, voiceBtn),
    h('div', { class: 'stage' }, demoWrap, label, name, target, h('div', { class: 'timer' }, ring), cue),
    picker,
    h('div', { class: 'controls' }, prevBtn, pauseBtn, doneBtn, skipBtn));

  // אחרי "סיימתי" בתרגיל חזרות באימון המרכזי – שואלים כמה חזרות יצאו בפועל
  function onDone() {
    const s = steps[i];
    if (s.kind === 'work' && s.blockKey === 'main' && s.item.unit === 'reps') {
      if (!paused) togglePause();
      const t = s.item.reps;
      const opts = [...new Set([Math.max(0, t - 4), t - 3, t - 2, t - 1, t, t + 1, t + 2, t + 3, t + 5].filter(n => n >= 0))];
      picker.replaceChildren(
        h('div', { class: 'picker-title' }, `כמה חזרות יצאו${s.item.perSide ? ' (לכל צד)' : ''}?`),
        h('div', { class: 'picker-row' }, opts.map(n => h('button', { class: 'chip' + (n === t ? ' on' : ''), onclick: () => record(n) }, String(n)))),
        h('button', { class: 'btn ghost small', onclick: () => record(null) }, 'לא ספרתי'));
      picker.classList.remove('hidden');
      return;
    }
    next(true);
  }
  function record(n) {
    const s = steps[i];
    sets.push({ id: s.item.id, target: s.item.reps, done: n });
    picker.classList.add('hidden');
    if (paused) togglePause();
    next(true);
  }
  root.replaceChildren(wrap);
  window.scrollTo(0, 0);

  let cueTimer = 0;
  function show() {
    const s = steps[i];
    remaining = s.sec;
    wrap.classList.toggle('rest', s.kind !== 'work');
    pbar.style.width = Math.round(i / steps.length * 100) + '%';
    clearInterval(cueTimer);
    const ex = s.kind === 'work' ? s.item : s.next;
    const info = ex ? BY_ID[ex.id] : null;
    if (info) { demoWrap.replaceChildren(demoImg(ex.id)); }

    picker.classList.add('hidden');
    if (s.kind === 'ready') {
      label.textContent = 'מתכוננים';
      name.textContent = 'ראשון: ' + info.he;
      target.textContent = describe(ex);
      cue.textContent = 'מניחים את הטלפון במקום שרואים אותו ומתמקמים';
      sub.textContent = `${workout.title} · שבוע ${workout.week}`;
      doneBtn.textContent = 'בואו נתחיל ▶';
      say('מתכוננים. התרגיל הראשון: ' + info.he, voiceOn);
    } else if (s.kind === 'rest') {
      label.textContent = s.blockBreak ? `מנוחה · עכשיו: ${s.blockBreak}` : s.roundBreak ? `מנוחה · סבב ${s.roundBreak} מתחיל` : 'מנוחה';
      name.textContent = 'הבא: ' + (info?.he || '');
      target.textContent = ex ? describe(ex) : '';
      cue.textContent = 'נושמים עמוק, שותים מים 💧';
      doneBtn.textContent = 'דלג על המנוחה';
      say(`מנוחה. הבא: ${info?.he || ''}`, voiceOn);
    } else {
      label.textContent = `${s.block}${s.rounds > 1 ? ` · סבב ${s.round}/${s.rounds}` : ''}`;
      name.textContent = info.he;
      target.textContent = describe(s.item);
      let ci = 0; cue.textContent = info.cues[0];
      cueTimer = setInterval(() => { ci = (ci + 1) % info.cues.length; cue.textContent = info.cues[ci]; }, 5000);
      doneBtn.textContent = s.item.unit === 'reps' ? 'סיימתי ✔' : 'הבא ⏭';
      beep(1046, 200);
      say(s.item.unit === 'reps' ? `${info.he}. ${s.item.reps} חזרות${s.item.perSide ? ' לכל צד' : ''}` : `${info.he}. ${s.item.sec} שניות`, voiceOn);
    }
    sub.textContent = `${Math.min(doneWork.size + (s.kind === 'work' ? 1 : 0), totalWork)}/${totalWork} תרגילים`;
    prevBtn.disabled = i === 0;
    lastTick = performance.now();
    draw();
  }

  function draw() {
    const s = steps[i];
    const sec = Math.max(0, Math.ceil(remaining));
    tnum.textContent = sec >= 60 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : sec;
    arc.setAttribute('stroke-dashoffset', String(C * (1 - remaining / s.sec)));
    arc.setAttribute('stroke', s.kind === 'work' ? '#c8f53c' : '#3ddc97');
  }

  let lastBeep = -1;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (paused) { lastTick = now; return; }
    remaining -= (now - lastTick) / 1000; lastTick = now;
    const sec = Math.ceil(remaining);
    if (sec <= 3 && sec > 0 && sec !== lastBeep) { lastBeep = sec; beep(660, 120); }
    if (remaining <= 0) { lastBeep = -1; next(steps[i].kind === 'work'); return; }
    draw();
  }

  function next(completed) {
    if (steps[i].kind === 'work' && completed) doneWork.add(i);
    go(i + 1);
  }
  function go(n) {
    if (n < 0) return;
    if (n >= steps.length) {
      beep(784, 150); setTimeout(() => beep(1046, 300), 160);
      say('כל הכבוד! סיימת את האימון', voiceOn);
      const durationSec = (Date.now() - startedAt) / 1000;
      return cleanup(() => onFinish({ durationSec, completed: doneWork.size, total: totalWork, sets }));
    }
    i = n; show();
  }
  function togglePause() {
    paused = !paused;
    pauseBtn.textContent = paused ? '▶ המשך' : '⏸ השהה';
    demoWrap.firstChild?.classList.toggle('paused', paused);
    if (paused) speechSynthesis?.cancel?.();
  }
  function cleanup(cb) {
    cancelAnimationFrame(raf); clearInterval(cueTimer);
    document.removeEventListener('visibilitychange', onVis);
    try { wake?.release(); } catch {}
    try { speechSynthesis.cancel(); } catch {}
    cb && cb();
  }

  const onHash = () => cleanup(null);
  window.addEventListener('hashchange', onHash, { once: true });
  const _cleanup = cleanup;
  cleanup = cb => { window.removeEventListener('hashchange', onHash); _cleanup(cb); };

  show();
  raf = requestAnimationFrame(loop);
}
