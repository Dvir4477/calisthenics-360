// המאמן החכם – פונה ל-Worker (שמחזיק את מפתח ה-AI בסוד). המפתח לעולם לא נמצא בדפדפן.
import { COACH_URL } from './firebase-config.js?v=6';
import { getIdToken, isDemo } from './store.js?v=6';
import { GOALS } from './engine.js?v=6';

export const coachEnabled = !!COACH_URL;

export async function askCoach(question, profile, history = [], stats = '') {
  if (!COACH_URL) throw new Error('המאמן החכם עוד לא הופעל באתר הזה');
  if (isDemo) throw new Error('המאמן החכם זמין רק אחרי חיבור Firebase');
  const token = await getIdToken();
  const ctx = {
    age: profile.age, sex: profile.sex === 'f' ? 'אישה' : 'גבר', weight: profile.weight, height: profile.height,
    level: profile.level, goal: GOALS[profile.goal], minutes: profile.minutes, limits: profile.limits,
  };
  const res = await fetch(COACH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ question: question.slice(0, 600), profile: ctx, history: history.slice(-6), stats: String(stats).slice(0, 900) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'המאמן לא זמין כרגע, נסו שוב מאוחר יותר');
  return cleanText(data.answer);
}

// ניקוי Markdown בסיסי לתצוגה נקייה (הטקסט מוצג כ-textContent, כך שאין סיכון XSS)
function cleanText(t = '') {
  return String(t)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .replace(/(^|\s)\*(\S[^*]*?)\*/g, '$1$2')
    .replace(/^#+\s*/gm, '')
    .trim();
}
