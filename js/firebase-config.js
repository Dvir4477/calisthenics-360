// ⚙️ הגדרות – להדביק כאן את הערכים מ-Firebase Console
// (Project settings → General → Your apps → Web app → SDK setup and configuration)
// הערכים האלה ציבוריים מטבעם ומותר שיהיו באתר. האבטחה האמיתית היא בכללי Firestore (firestore.rules).
// כל עוד apiKey נשאר "PASTE_HERE" האתר רץ ב"מצב הדגמה" – הנתונים נשמרים רק בדפדפן.

export const firebaseConfig = {
  apiKey: 'AIzaSyDmpuYoiSMMwbZWyemLfYeh32wVgT196PU',
  authDomain: 'calisthenics-360.firebaseapp.com',
  projectId: 'calisthenics-360',
  storageBucket: 'calisthenics-360.firebasestorage.app',
  messagingSenderId: '87292229856',
  appId: '1:87292229856:web:2680089691c9f68457f885',
};

// מפתח האתר (Site key) של reCAPTCHA Enterprise (Fraud Defense) עבור Firebase App Check – ציבורי מטבעו. ריק = App Check כבוי.
export const RECAPTCHA_SITE_KEY = '6LcCMkAuAAAAAEnCVpnpqZ17mYYDlnCZFE-j6HpU';

// כתובת ה-Worker של המאמן החכם (Cloudflare). להשאיר ריק כדי לכבות את המאמן.
// לדוגמה: 'https://calisthenics-coach.YOUR_NAME.workers.dev'
export const COACH_URL = 'https://ancient-bar-2621.dvir-elfasi1.workers.dev';
