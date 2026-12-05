# כושר ביתי 360 💪

אתר אימונים ביתיים אישיים במשקל גוף בלבד, 10–20 דקות ביום.
האתר רץ בחינם: GitHub Pages לאחסון, Firebase להתחברות ולמסד הנתונים, ו-Cloudflare Workers + Gemini למאמן החכם (לא חובה).

## מה יש באתר
- הרשמה והתחברות עם Google בלחיצה, או עם מייל וסיסמה (כולל איפוס סיסמה ואימות מייל)
- שאלון של 5 שלבים: פרטים אישיים, מטרה, רמה, לוח זמנים, מגבלות ובדיקת בטיחות
- מנוע תוכנית אישית: חימום, סבבים ושחרור, התקדמות שבועית, שבוע הקלה כל 4 שבועות, והתאמה אוטומטית לפי "קל / בדיוק / קשה"
- נגן אימון מודרך: הדמיה (תמונות אמיתיות שמתחלפות בצורה חלקה), טיימר, סבבים, מנוחה, הקראה קולית בעברית, וצפצופים בשלוש השניות האחרונות. המסך לא נכבה באמצע אימון
- מעקב: רצף ימים, לוח של 8 שבועות, גרף משקל, היסטוריית אימונים
- ספריית תרגילים (48 תרגילים) עם הסבר, הדמיה וקישור לסרטוני הדגמה
- החלפת תרגיל בלחיצה, ואפשרות לסמן תרגיל שלא יוצע יותר
- רישום החזרות שבוצעו בפועל, והתוכנית מתאימה את עצמה לכל תרגיל
- מבחן כושר (שכיבות סמיכה, פלאנק, סקוואטים בדקה) בהתחלה וכל 4 שבועות, עם גרפים
- אימון נספר רק אם בוצעו לפחות 60% ממנו
- תזכורת ביומן בימי האימון בלבד, כקובץ ‎.ics
- אפשר להתקין את האתר כאפליקציה (PWA), והוא עובד גם בלי אינטרנט
- מחיקת חשבון וכל הנתונים בלחיצה אחת

## אבטחה
- סיסמאות מנוהלות על ידי Firebase Auth ולא נשמרות אצלנו
- כללי Firestore (`firestore.rules`): כל משתמש ניגש רק לנתונים שלו, וכל שדה נבדק (סוג, טווח, גודל)
- CSP (מדיניות תוכן) מגבילה מאיפה מותר לטעון סקריפטים
- כל הטקסט מוצג דרך textContent, כך שאין חשש ל-XSS
- עד 3 אימונים ביום לכל משתמש (נאכף בכללי האבטחה)
- Firebase App Check עם reCAPTCHA Enterprise (חסימת בוטים)
- מפתח ה-AI נמצא רק ב-Worker. ה-Worker מאמת את טוקן ההתחברות של המשתמש, מגביל לכתובת האתר שלכם ומגביל ל-15 שאלות ביום למשתמש

---

## הקמה, צעד אחר צעד (בערך 20 דקות)

### 1. Firebase (התחברות ומסד נתונים, חינם)
1. נכנסים ל-https://console.firebase.google.com, לוחצים **Create project** ונותנים שם (למשל `calisthenics-360`). את Google Analytics אפשר לכבות.
2. **Build → Authentication → Get started**, ואז מפעילים את **Google** ואת **Email/Password**.
3. **Build → Firestore Database → Create database**, בוחרים **Production mode** ומיקום `eur3` (אירופה).
4. בלשונית **Rules** מוחקים הכול, מדביקים את התוכן של הקובץ `firestore.rules` ולוחצים **Publish**.
5. ⚙️ **Project settings → General → Your apps**, לוחצים על אייקון ה-Web `</>`, נותנים שם ולוחצים Register.
   מעתיקים את הערכים של `firebaseConfig` לקובץ `js/firebase-config.js`.

### 2. GitHub Pages (אחסון, חינם)
1. מעלים את כל הקבצים לריפו ב-GitHub.
2. **Settings → Pages**: ב-Source בוחרים `Deploy from a branch`, ואז `main` ו-`/ (root)`, ולוחצים Save.
3. אחרי דקה-שתיים האתר עולה בכתובת `https://USERNAME.github.io/REPO/`.
4. חוזרים ל-Firebase: **Authentication → Settings → Authorized domains → Add domain**, ומוסיפים `USERNAME.github.io`.

זהו, האתר עובד. ✅

### 3. בדיקה
- נכנסים לאתר, נרשמים, ממלאים את השאלון ומתחילים אימון.
- כדאי להיכנס גם מחשבון שני ולוודא שלא רואים בו את הנתונים של החשבון הראשון.

### 4. המאמן החכם (לא חובה, חינם)
1. מפתח AI: https://aistudio.google.com/apikey → **Create API key**.
2. נרשמים ל-https://dash.cloudflare.com (חינם), ואז **Workers & Pages → Create → Worker**. נותנים שם `calisthenics-coach` ולוחצים Deploy.
3. **Edit code**, מוחקים הכול, מדביקים את `worker/coach-worker.js` ולוחצים Deploy.
4. ב-**Settings → Variables and Secrets** מוסיפים:
   - `GEMINI_API_KEY` (סוג **Secret**): המפתח מסעיף 1
   - `FIREBASE_PROJECT_ID`: מזהה הפרויקט ב-Firebase
   - `ALLOWED_ORIGIN`: `https://USERNAME.github.io` (בלי `/` בסוף ובלי שם הריפו)
5. (מומלץ) **Storage → KV → Create namespace** בשם `coach-rate`. אחר כך ב-Worker: **Settings → Bindings → KV** ומחברים בשם `RATE`.
6. מעתיקים את כתובת ה-Worker (`https://calisthenics-coach.XXX.workers.dev`) ל-`COACH_URL` שבקובץ `js/firebase-config.js`.

> המכסה החינמית של Gemini מוגבלת ומשתנה מדי פעם. אם היא נגמרת, רק המאמן לא זמין לזמן מה, והאימונים ממשיכים לעבוד כרגיל.

## מבנה הקבצים
```
index.html              מעטפת האתר + CSP
css/style.css           עיצוב
js/app.js               מסכים וניווט
js/engine.js            מנוע התוכנית האישית
js/exercises.js         מאגר התרגילים (עברית, רמות, הנחיות)
js/player.js            נגן האימון
js/store.js             Firebase / מצב הדגמה
js/coach.js             פנייה למאמן החכם
js/firebase-config.js   ← כאן מדביקים את ההגדרות
firestore.rules         כללי אבטחה למסד הנתונים
worker/coach-worker.js  שרת המאמן החכם (Cloudflare)
sw.js, manifest         אפליקציה ועבודה בלי אינטרנט
```

## בדיקה מקומית
```
python3 -m http.server 8000
```
ואז פותחים http://localhost:8000. כל עוד לא הוגדר Firebase, האתר רץ ב"מצב הדגמה" ושומר את הנתונים רק בדפדפן.

## קרדיטים
תמונות התרגילים: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, נחלת הכלל).
