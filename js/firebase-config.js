// ⚙️ הגדרות – להדביק כאן את הערכים מ-Firebase Console
// (Project settings → General → Your apps → Web app → SDK setup and configuration)
// הערכים האלה ציבוריים מטבעם ומותר שיהיו באתר. האבטחה האמיתית היא בכללי Firestore (firestore.rules).
// כל עוד apiKey נשאר "PASTE_HERE" האתר רץ ב"מצב הדגמה" – הנתונים נשמרים רק בדפדפן.

export const firebaseConfig = {
  apiKey: 'PASTE_HERE',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: '000000000000',
  appId: '1:000000000000:web:0000000000000000',
};

// כתובת ה-Worker של המאמן החכם (Cloudflare). להשאיר ריק כדי לכבות את המאמן.
// לדוגמה: 'https://calisthenics-coach.YOUR_NAME.workers.dev'
export const COACH_URL = '';
