// שכבת נתונים: Firebase (Auth + Firestore) כשההגדרות קיימות, אחרת מצב הדגמה מקומי.
import { firebaseConfig, RECAPTCHA_SITE_KEY } from './firebase-config.js?v=8';

const FB_VER = '11.1.0';
const FB = `https://www.gstatic.com/firebasejs/${FB_VER}/`;

export const isDemo = !firebaseConfig.apiKey || firebaseConfig.apiKey === 'PASTE_HERE';

let fb = null;          // { auth, db, m: modules }
let currentUser = null;
const listeners = [];

function emit(u) { currentUser = u; listeners.forEach(cb => cb(u)); }

export async function init() {
  if (isDemo) {
    const raw = localStorage.getItem('c360_demo_user');
    emit(raw ? JSON.parse(raw) : null);
    return;
  }
  const [appM, authM, fsM] = await Promise.all([
    import(FB + 'firebase-app.js'),
    import(FB + 'firebase-auth.js'),
    import(FB + 'firebase-firestore.js'),
  ]);
  const app = appM.initializeApp(firebaseConfig);
  // App Check: מוודא שהבקשות למסד הנתונים מגיעות מהאתר האמיתי ולא מבוטים
  if (RECAPTCHA_SITE_KEY) {
    try {
      const ac = await import(FB + 'firebase-app-check.js');
      ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider(RECAPTCHA_SITE_KEY), isTokenAutoRefreshEnabled: true });
    } catch (e) { console.warn('App Check', e); }
  }
  const auth = authM.getAuth(app);
  auth.languageCode = 'he';
  await authM.setPersistence(auth, authM.browserLocalPersistence);
  const db = fsM.initializeFirestore(app, {
    localCache: fsM.persistentLocalCache({ tabManager: fsM.persistentMultipleTabManager() }),
  });
  fb = { auth, db, a: authM, f: fsM };
  await new Promise(res => {
    let first = true;
    authM.onAuthStateChanged(auth, u => {
      emit(u ? { uid: u.uid, email: u.email, name: u.displayName || '', verified: u.emailVerified, provider: u.providerData[0]?.providerId } : null);
      if (first) { first = false; res(); }
    });
  });
}

export function onAuth(cb) { listeners.push(cb); }
export function user() { return currentUser; }

// ---------- התחברות ----------
const ERR_HE = {
  'auth/invalid-email': 'כתובת מייל לא תקינה',
  'auth/missing-password': 'חסרה סיסמה',
  'auth/weak-password': 'הסיסמה חלשה מדי – לפחות 8 תווים',
  'auth/email-already-in-use': 'המייל כבר רשום – נסו להתחבר',
  'auth/invalid-credential': 'מייל או סיסמה שגויים',
  'auth/user-not-found': 'מייל או סיסמה שגויים',
  'auth/wrong-password': 'מייל או סיסמה שגויים',
  'auth/too-many-requests': 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות',
  'auth/popup-closed-by-user': 'החלון נסגר לפני סיום ההתחברות',
  'auth/popup-blocked': 'הדפדפן חסם חלון קופץ – אפשרו חלונות קופצים לאתר',
  'auth/network-request-failed': 'אין חיבור לאינטרנט',
  'auth/requires-recent-login': 'מטעמי אבטחה צריך להתחבר מחדש ואז לנסות שוב',
  'auth/unauthorized-domain': 'הדומיין לא מאושר ב-Firebase (Authentication → Settings → Authorized domains)',
};
export function errText(e) { return ERR_HE[e?.code] || e?.message || 'שגיאה לא צפויה'; }

function demoLogin(email, name) {
  const u = { uid: 'demo-' + btoa(unescape(encodeURIComponent(email))).replace(/[^a-z0-9]/gi, '').slice(0, 20), email, name, verified: true, provider: 'demo' };
  localStorage.setItem('c360_demo_user', JSON.stringify(u));
  emit(u);
}

export async function signInGoogle() {
  if (isDemo) return demoLogin('demo@example.com', 'משתמש הדגמה');
  const p = new fb.a.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  await fb.a.signInWithPopup(fb.auth, p);
}

export async function signUpEmail(email, pw, name) {
  if (pw.length < 8) throw { code: 'auth/weak-password' };
  if (isDemo) return demoLogin(email, name);
  const cred = await fb.a.createUserWithEmailAndPassword(fb.auth, email, pw);
  if (name) await fb.a.updateProfile(cred.user, { displayName: name.slice(0, 40) });
  try { await fb.a.sendEmailVerification(cred.user); } catch {}
  emit({ ...currentUser, name });
}

export async function signInEmail(email, pw) {
  if (isDemo) return demoLogin(email, email.split('@')[0]);
  await fb.a.signInWithEmailAndPassword(fb.auth, email, pw);
}

export async function resetPassword(email) {
  if (isDemo) return;
  await fb.a.sendPasswordResetEmail(fb.auth, email);
}

export async function signOut() {
  if (isDemo) { localStorage.removeItem('c360_demo_user'); return emit(null); }
  await fb.a.signOut(fb.auth);
}

export async function getIdToken() {
  if (isDemo || !fb?.auth.currentUser) return null;
  return fb.auth.currentUser.getIdToken();
}

// ---------- נתונים ----------
const dkey = k => `c360_${currentUser.uid}_${k}`;
const dget = (k, d) => JSON.parse(localStorage.getItem(dkey(k)) || JSON.stringify(d));
const dset = (k, v) => localStorage.setItem(dkey(k), JSON.stringify(v));

function userDoc() { return fb.f.doc(fb.db, 'users', currentUser.uid); }

export async function getProfile() {
  if (isDemo) return dget('profile', null);
  const s = await fb.f.getDoc(userDoc());
  return s.exists() ? s.data().profile : null;
}

export async function saveProfile(profile) {
  if (isDemo) return dset('profile', profile);
  await fb.f.setDoc(userDoc(), { profile, updatedAt: fb.f.serverTimestamp() }, { merge: true });
}

// מזהה האימון: תאריך + מספר (עד 3 ביום – נאכף גם בכללי האבטחה)
export async function addLog(log, n) {
  const id = `${log.date}_${n}`;
  if (isDemo) { const l = dget('logs', []); l.push({ ...log, id }); return dset('logs', l); }
  await fb.f.setDoc(fb.f.doc(userDoc(), 'logs', id), { ...log, createdAt: fb.f.serverTimestamp() });
}

export async function getLogs() {
  if (isDemo) return dget('logs', []);
  const q = fb.f.query(fb.f.collection(userDoc(), 'logs'), fb.f.orderBy('date', 'asc'), fb.f.limit(1000));
  const s = await fb.f.getDocs(q);
  return s.docs.map(d => ({ id: d.id, ...d.data(), createdAt: undefined }));
}

export async function addWeight(date, kg) {
  if (isDemo) { const w = dget('weights', {}); w[date] = kg; return dset('weights', w); }
  await fb.f.setDoc(fb.f.doc(userDoc(), 'weights', date), { date, kg });
}

export async function getWeights() {
  if (isDemo) { const w = dget('weights', {}); return Object.keys(w).sort().map(d => ({ date: d, kg: w[d] })); }
  const s = await fb.f.getDocs(fb.f.query(fb.f.collection(userDoc(), 'weights'), fb.f.orderBy('date', 'asc'), fb.f.limit(500)));
  return s.docs.map(d => d.data());
}

// מבחני כושר
export async function addTest(t) {
  if (isDemo) { const all = dget('tests', {}); all[t.date] = t; return dset('tests', all); }
  await fb.f.setDoc(fb.f.doc(userDoc(), 'tests', t.date), t);
}
export async function getTests() {
  if (isDemo) { const all = dget('tests', {}); return Object.keys(all).sort().map(k => all[k]); }
  const s = await fb.f.getDocs(fb.f.query(fb.f.collection(userDoc(), 'tests'), fb.f.orderBy('date', 'asc'), fb.f.limit(200)));
  return s.docs.map(d => d.data());
}

// מחיקת חשבון וכל הנתונים (זכות להישכח)
export async function deleteAccount() {
  if (isDemo) {
    Object.keys(localStorage).filter(k => k.startsWith(`c360_${currentUser.uid}_`)).forEach(k => localStorage.removeItem(k));
    return signOut();
  }
  for (const sub of ['logs', 'weights', 'tests']) {
    const s = await fb.f.getDocs(fb.f.collection(userDoc(), sub));
    await Promise.all(s.docs.map(d => fb.f.deleteDoc(d.ref)));
  }
  await fb.f.deleteDoc(userDoc());
  await fb.a.deleteUser(fb.auth.currentUser);
}
