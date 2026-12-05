// מאגר תרגילים – משקל גוף בלבד.
// התמונות: free-exercise-db (נחלת הכלל / Unlicense) – https://github.com/yuhonas/free-exercise-db
// type: push | legs | glutes | core | cardio | warmup | stretch
// level: 1 מתחיל, 2 בינוני, 3 מתקדם
// unit: reps (חזרות) | time (שניות)
// flags: knee (עומס על ברכיים), jump (קפיצות/רעש), wrist (עומס על פרקי ידיים), back (עומס על גב תחתון), shoulder, chair (צריך כיסא יציב), perSide (כל צד בנפרד)

export const IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

export const EXERCISES = [
  // ---------- דחיפה (חזה, כתפיים, יד אחורית) ----------
  { id: 'Incline_Push-Up', he: 'שכיבות סמיכה בשיפוע', type: 'push', level: 1, unit: 'reps', base: 10, flags: ['wrist'],
    cues: ['ידיים על ספה או שולחן יציב, ברוחב כתפיים', 'גוף ישר כמו קרש – בטן אסופה', 'יורדים עד שהחזה כמעט נוגע, ודוחפים חזרה'] },
  { id: 'Pushups', he: 'שכיבות סמיכה', type: 'push', level: 2, unit: 'reps', base: 10, flags: ['wrist', 'shoulder'],
    cues: ['ידיים מעט רחבות מהכתפיים', 'מרפקים בזווית של כ-45° מהגוף', 'אגן לא צונח ולא מתרומם'] },
  { id: 'Push-Up_Wide', he: 'שכיבות סמיכה רחבות', type: 'push', level: 2, unit: 'reps', base: 8, flags: ['wrist', 'shoulder'],
    cues: ['ידיים רחבות מהכתפיים', 'יורדים לאט – 2 שניות למטה', 'מרגישים את החזה עובד'] },
  { id: 'Push-Ups_-_Close_Triceps_Position', he: 'שכיבות סמיכה צרות (יד אחורית)', type: 'push', level: 3, unit: 'reps', base: 8, flags: ['wrist'],
    cues: ['ידיים צמודות מתחת לחזה', 'מרפקים נשארים צמודים לגוף', 'אפשר על הברכיים אם קשה'] },
  { id: 'Decline_Push-Up', he: 'שכיבות סמיכה רגליים מוגבהות', type: 'push', level: 3, unit: 'reps', base: 8, flags: ['wrist', 'shoulder'],
    cues: ['כפות רגליים על ספה או מדרגה', 'גוף ישר מהעקב עד הראש', 'עובד חזק על חזה עליון וכתפיים'] },
  { id: 'Push_Up_to_Side_Plank', he: 'שכיבת סמיכה + פלאנק צד', type: 'push', level: 3, unit: 'reps', base: 6, flags: ['wrist', 'shoulder'],
    cues: ['שכיבת סמיכה אחת', 'מסתובבים לצד ומרימים יד לתקרה', 'חוזרים ומחליפים צד'] },
  { id: 'Bench_Dips', he: 'מקבילים על כיסא', type: 'push', level: 2, unit: 'reps', base: 10, flags: ['shoulder', 'chair'],
    cues: ['ידיים על קצה כיסא יציב (צמוד לקיר!)', 'יורדים עד זווית 90° במרפק', 'גב קרוב לכיסא, כתפיים רחוקות מהאוזניים'] },

  // ---------- רגליים ----------
  { id: 'Bodyweight_Squat', he: 'סקוואט', type: 'legs', level: 1, unit: 'reps', base: 15, flags: ['knee'],
    cues: ['רגליים ברוחב כתפיים', 'יושבים אחורה כמו לכיסא', 'ברכיים בכיוון האצבעות, עקבים על הרצפה'] },
  { id: 'Split_Squats', he: 'סקוואט מפוצל', type: 'legs', level: 2, unit: 'reps', base: 10, flags: ['knee'], perSide: true,
    cues: ['רגל אחת קדימה, אחת אחורה', 'יורדים ישר למטה – ברך אחורית כמעט נוגעת', 'גו זקוף'] },
  { id: 'Bodyweight_Walking_Lunge', he: 'מכרעים בהליכה', type: 'legs', level: 2, unit: 'reps', base: 10, flags: ['knee'], perSide: true,
    cues: ['צעד ארוך קדימה', 'שתי הברכיים בזווית 90°', 'אפשר לעשות במקום אם אין מקום'] },
  { id: 'Crossover_Reverse_Lunge', he: 'מכרע אחורי מוצלב', type: 'legs', level: 2, unit: 'reps', base: 10, flags: ['knee'], perSide: true,
    cues: ['צעד אחורה ובאלכסון מאחורי הרגל השנייה', 'יורדים בשליטה', 'עובד על ישבן צדדי'] },
  { id: 'Freehand_Jump_Squat', he: 'סקוואט קפיצה', type: 'legs', level: 3, unit: 'reps', base: 10, flags: ['knee', 'jump'],
    cues: ['סקוואט ואז קפיצה מתפרצת', 'נוחתים רך על כריות כף הרגל', 'ישר לסקוואט הבא'] },

  // ---------- ישבן וגב ----------
  { id: 'Butt_Lift_Bridge', he: 'גשר ישבן', type: 'glutes', level: 1, unit: 'reps', base: 15, flags: [],
    cues: ['שכיבה על הגב, ברכיים כפופות', 'דוחפים דרך העקבים ומרימים אגן', 'מחזיקים שנייה למעלה ומכווצים ישבן'] },
  { id: 'Single_Leg_Glute_Bridge', he: 'גשר ישבן רגל אחת', type: 'glutes', level: 2, unit: 'reps', base: 10, flags: [], perSide: true,
    cues: ['רגל אחת מורמת וישרה', 'אגן נשאר ישר – לא נוטה לצד', 'עלייה מתפרצת, ירידה איטית'] },
  { id: 'Glute_Kickback', he: 'בעיטה לאחור בשש', type: 'glutes', level: 1, unit: 'reps', base: 12, flags: ['wrist'], perSide: true,
    cues: ['עמידת שש – ידיים וברכיים על הרצפה', 'מרימים רגל כפופה לתקרה', 'גב לא מתקמר'] },
  { id: 'Superman', he: 'סופרמן', type: 'glutes', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['שכיבה על הבטן, ידיים קדימה', 'מרימים ידיים, חזה ורגליים מעט', 'מבט לרצפה, צוואר ארוך'] },
  { id: 'Hyperextensions_With_No_Hyperextension_Bench', he: 'פשיטת גב על הרצפה', type: 'glutes', level: 2, unit: 'reps', base: 12, flags: ['back'],
    cues: ['שכיבה על הבטן, ידיים ליד הרקות', 'מרימים חזה לאט', 'ללא תנופה'] },

  // ---------- בטן וליבה ----------
  { id: 'Plank', he: 'פלאנק', type: 'core', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['על האמות, מרפקים מתחת לכתפיים', 'גוף ישר, ישבן מכווץ', 'נושמים רגיל – לא עוצרים נשימה'] },
  { id: 'Side_Bridge', he: 'פלאנק צד', type: 'core', level: 2, unit: 'time', base: 25, flags: ['shoulder'], perSide: true,
    cues: ['על אמה אחת, גוף בקו ישר', 'אגן גבוה', 'אפשר על ברך תחתונה להקלה'] },
  { id: 'Dead_Bug', he: 'חיפושית מתה', type: 'core', level: 1, unit: 'reps', base: 12, flags: [],
    cues: ['שכיבה על הגב, ידיים לתקרה, ברכיים ב-90°', 'מורידים יד ורגל נגדיות', 'גב תחתון צמוד לרצפה כל הזמן'] },
  { id: 'Crunches', he: 'כפיפות בטן', type: 'core', level: 1, unit: 'reps', base: 15, flags: [],
    cues: ['ידיים ליד הראש בלי למשוך את הצוואר', 'מרימים רק את השכמות', 'נושפים בעלייה'] },
  { id: 'Reverse_Crunch', he: 'כפיפות בטן הפוכות', type: 'core', level: 1, unit: 'reps', base: 12, flags: [],
    cues: ['ברכיים לחזה', 'מגלגלים אגן מהרצפה', 'יורדים לאט'] },
  { id: 'Alternate_Heel_Touchers', he: 'נגיעות עקב לסירוגין', type: 'core', level: 1, unit: 'reps', base: 20, flags: [],
    cues: ['שכמות מעט מורמות', 'נוגעים ביד בעקב – צד צד', 'עובד על בטן צדדית'] },
  { id: 'Air_Bike', he: 'אופניים באוויר', type: 'core', level: 2, unit: 'reps', base: 20, flags: [],
    cues: ['מרפק לברך הנגדית', 'רגל שנייה נמתחת', 'קצב מבוקר – לא מהר מדי'] },
  { id: 'Flutter_Kicks', he: 'בעיטות פרפר', type: 'core', level: 2, unit: 'time', base: 30, flags: ['back'],
    cues: ['ידיים מתחת לישבן', 'רגליים ישרות, תנועות קטנות למעלה-למטה', 'גב תחתון צמוד לרצפה'] },
  { id: 'Russian_Twist', he: 'סיבובים רוסיים', type: 'core', level: 2, unit: 'reps', base: 20, flags: ['back'],
    cues: ['ישיבה בהטיה לאחור, גב ישר', 'מסובבים כתפיים מצד לצד', 'רגליים על הרצפה להקלה'] },
  { id: 'Leg_Pull-In', he: 'משיכת ברכיים לחזה', type: 'core', level: 2, unit: 'reps', base: 15, flags: [],
    cues: ['ישיבה, ידיים מאחור לתמיכה', 'מושכים ברכיים לחזה', 'ומיישרים בלי לגעת ברצפה'] },
  { id: 'Jackknife_Sit-Up', he: 'כפיפת סכין', type: 'core', level: 3, unit: 'reps', base: 12, flags: ['back'],
    cues: ['ידיים ורגליים מתרוממות יחד', 'נוגעים בקרסוליים', 'יורדים בשליטה'] },
  { id: 'Spider_Crawl', he: 'זחילת עכביש', type: 'core', level: 3, unit: 'reps', base: 10, flags: ['wrist', 'shoulder'], perSide: true,
    cues: ['מעמידת שכיבת סמיכה', 'ברך מגיעה למרפק באותו צד', 'גוף נמוך ויציב'] },

  // ---------- קרדיו / שריפה ----------
  { id: 'Mountain_Climbers', he: 'מטפסי הרים', type: 'cardio', level: 2, unit: 'time', base: 30, flags: ['wrist'],
    cues: ['עמידת שכיבת סמיכה', 'מביאים ברכיים לחזה לסירוגין', 'אגן נמוך, קצב גבוה'] },
  { id: 'Fast_Skipping', he: 'דילוגים מהירים במקום', type: 'cardio', level: 1, unit: 'time', base: 30, flags: ['jump'],
    cues: ['ריצה קלה במקום עם ברכיים גבוהות', 'ידיים עובדות', 'נחיתה רכה'] },
  { id: 'Star_Jump', he: 'קפיצת כוכב', type: 'cardio', level: 2, unit: 'reps', base: 10, flags: ['jump', 'knee'],
    cues: ['מסקוואט קטן – קפיצה', 'פותחים ידיים ורגליים לכוכב', 'נוחתים רך וחוזרים'] },
  { id: 'Split_Jump', he: 'קפיצות מכרע', type: 'cardio', level: 3, unit: 'reps', base: 10, flags: ['jump', 'knee'],
    cues: ['ממכרע – קופצים ומחליפים רגליים באוויר', 'נחיתה רכה', 'מתאים למתקדמים'] },
  { id: 'Knee_Tuck_Jump', he: 'קפיצת ברכיים לחזה', type: 'cardio', level: 3, unit: 'reps', base: 8, flags: ['jump', 'knee'],
    cues: ['קפיצה גבוהה', 'מושכים ברכיים לחזה', 'נוחתים רך ומיד שוב'] },

  // ---------- חימום ----------
  { id: 'Arm_Circles', he: 'סיבובי ידיים', type: 'warmup', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['ידיים לצדדים', 'מעגלים קטנים שגדלים', 'באמצע מחליפים כיוון'] },
  { id: 'Standing_Hip_Circles', he: 'סיבובי אגן', type: 'warmup', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['ידיים על המותניים', 'מעגלים גדולים עם האגן', 'מחליפים כיוון באמצע'] },
  { id: 'Inchworm', he: 'תולעת', type: 'warmup', level: 1, unit: 'time', base: 30, flags: ['wrist', 'back'],
    cues: ['מתכופפים לרצפה', 'הולכים עם הידיים קדימה לפלאנק', 'וחוזרים בהליכה לעמידה'] },
  { id: "World's_Greatest_Stretch", he: 'המתיחה הכי טובה בעולם', type: 'warmup', level: 1, unit: 'time', base: 30, flags: ['knee'],
    cues: ['מכרע עמוק, יד על הרצפה', 'מסובבים את היד השנייה לתקרה', 'מחליפים צד באמצע'] },
  { id: 'Knee_Circles', he: 'סיבובי ברכיים', type: 'warmup', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['רגליים צמודות, ידיים על הברכיים', 'מעגלים עדינים', 'מחליפים כיוון'] },
  { id: 'Shoulder_Circles', he: 'סיבובי כתפיים', type: 'warmup', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['כתפיים למעלה, אחורה ולמטה', 'תנועה איטית וגדולה', 'שחרור צוואר'] },
  { id: 'Wrist_Circles', he: 'סיבובי פרקי ידיים', type: 'warmup', level: 1, unit: 'time', base: 20, flags: [],
    cues: ['שילוב אצבעות', 'מעגלים בשני הכיוונים', 'חשוב לפני שכיבות סמיכה'] },
  { id: 'Dynamic_Chest_Stretch', he: 'פתיחת חזה דינמית', type: 'warmup', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['ידיים קדימה בגובה הכתפיים', 'פותחים לאחור בתנופה קלה', 'וסוגרים קדימה'] },

  // ---------- שחרור ומתיחות ----------
  { id: 'Childs_Pose', he: 'תנוחת הילד', type: 'stretch', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['ישיבה על העקבים', 'ידיים קדימה, מצח לרצפה', 'נשימות עמוקות'] },
  { id: 'Cat_Stretch', he: 'חתול-פרה', type: 'stretch', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['עמידת שש', 'מקמרים גב למעלה ושוקעים למטה', 'עם הנשימה'] },
  { id: 'Hamstring_Stretch', he: 'מתיחת ירך אחורית', type: 'stretch', level: 1, unit: 'time', base: 30, flags: [], perSide: true,
    cues: ['שכיבה על הגב, רגל אחת ישרה למעלה', 'מושכים בעדינות', 'בלי כאב – רק מתיחה'] },
  { id: 'Kneeling_Hip_Flexor', he: 'מתיחת מכופפי ירך', type: 'stretch', level: 1, unit: 'time', base: 30, flags: [], perSide: true,
    cues: ['ברך אחת על הרצפה (על כרית)', 'דוחפים אגן קדימה', 'גו זקוף'] },
  { id: 'Spinal_Stretch', he: 'פיתול עמוד שדרה', type: 'stretch', level: 1, unit: 'time', base: 30, flags: [], perSide: true,
    cues: ['ישיבה, רגל אחת מוצלבת', 'מסובבים את הגו לצד', 'גב ארוך'] },
  { id: 'Upper_Back_Stretch', he: 'מתיחת גב עליון', type: 'stretch', level: 1, unit: 'time', base: 30, flags: [],
    cues: ['שילוב ידיים קדימה', 'מעגלים את הגב העליון', 'מרגישים מתיחה בין השכמות'] },
  { id: 'Runners_Stretch', he: 'מתיחת רצים', type: 'stretch', level: 1, unit: 'time', base: 30, flags: ['knee'], perSide: true,
    cues: ['מכרע נמוך, ידיים על הרצפה', 'מיישרים לאט את הרגל הקדמית', 'נושמים'] },
  // ---------- תרגילים עם איורים שלנו (לא קיימים במאגר התמונות) ----------
  { id: 'Jumping_Jacks', he: "ג'אמפינג ג'קס", type: 'cardio', level: 1, unit: 'time', base: 30, flags: ['jump'], local: true, en: 'jumping jacks',
    cues: ['קופצים ופותחים רגליים וידיים לצדדים', 'חוזרים לעמידה צמודה', 'נחיתה רכה על כריות כף הרגל'] },
  { id: 'High_Knees_March', he: 'הליכה במקום עם ברכיים גבוהות', type: 'cardio', level: 1, unit: 'time', base: 40, flags: [], local: true, en: 'high knees march',
    cues: ['מרימים ברך לגובה המותן', 'יד נגדית עולה קדימה', 'בלי קפיצה, שקט לשכנים'] },
  { id: 'Burpee', he: 'ברפי', type: 'cardio', level: 3, unit: 'reps', base: 8, flags: ['jump', 'knee', 'wrist'], local: true, en: 'burpee',
    cues: ['ידיים לרצפה, רגליים אחורה לפלאנק', 'רגליים חוזרות קדימה', 'קפיצה עם ידיים למעלה'] },
  { id: 'Wall_Sit', he: 'ישיבה על הקיר', type: 'legs', level: 1, unit: 'time', base: 30, flags: ['knee'], local: true, en: 'wall sit',
    cues: ['גב צמוד לקיר', 'ברכיים בזווית 90°, מעל הקרסוליים', 'נושמים ומחזיקים'] },
  { id: 'Calf_Raises', he: 'הרמות עקבים', type: 'legs', level: 1, unit: 'reps', base: 20, flags: [], local: true, en: 'bodyweight calf raises',
    cues: ['עומדים ישר, אפשר להחזיק בקיר', 'עולים על קצות האצבעות', 'יורדים לאט, 2 שניות'] },
  { id: 'Pike_Push_Up', he: 'שכיבת סמיכה בפייק (כתפיים)', type: 'push', level: 3, unit: 'reps', base: 8, flags: ['wrist', 'shoulder'], local: true, en: 'pike push up',
    cues: ['אגן גבוה, גוף בצורת V הפוכה', 'מורידים את הראש לכיוון הרצפה', 'דוחפים חזרה דרך הכתפיים'] },
];

export const BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

export function imgUrls(id) {
  if (BY_ID[id]?.local) return [`img/ex/${id}-0.svg`, `img/ex/${id}-1.svg`];
  const p = encodeURIComponent(id).replace(/%2F/g, '/');
  return [IMG_BASE + p + '/0.jpg', IMG_BASE + p + '/1.jpg'];
}

// קישור לסרטוני הדגמה ביוטיוב (חיפוש לפי שם התרגיל באנגלית)
export function videoUrl(id) {
  const ex = BY_ID[id];
  const q = (ex?.en || id.replace(/_/g, ' ').replace(/-/g, ' ')) + ' proper form';
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
}

export const TYPE_HE = {
  push: 'דחיפה', legs: 'רגליים', glutes: 'ישבן וגב', core: 'בטן וליבה',
  cardio: 'קרדיו', warmup: 'חימום', stretch: 'שחרור',
};
