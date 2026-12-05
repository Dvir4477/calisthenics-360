import { BY_ID, imgUrls } from './exercises.js?v=4';

// ---------- עזרי DOM (בטוחים מ-XSS: טקסט תמיד כ-textContent) ----------
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // רק לתוכן סטטי שלנו (אייקונים)
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
export function toast(msg, err = false) {
  const t = h('div', { class: 'toast' + (err ? ' err' : ''), role: 'status' }, msg);
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}

export function demoImg(id, { paused = false } = {}) {
  const [a, b] = imgUrls(id);
  const box = h('div', { class: 'demo' + (paused ? ' paused' : '') });
  let failed = 0;
  const onerr = () => { if (++failed >= 1 && !box.querySelector('.ph')) box.append(h('div', { class: 'ph' }, '🏋️')); };
  box.append(h('img', { class: 'a', src: a, alt: BY_ID[id]?.he || '', loading: 'lazy', onerror: onerr }),
             h('img', { class: 'b', src: b, alt: '', loading: 'lazy', 'aria-hidden': 'true', onerror: e => e.target.remove() }));
  return box;
}

