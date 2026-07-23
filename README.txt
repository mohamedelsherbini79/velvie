━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  VELVEI — Brand Files · Abu Dhabi, UAE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

الملفات الموجودة في هذا الفولدر:

1. velvei-brand-identity.html
   → لوحة الهوية البصرية الكاملة
   → فيها: الألوان، الخطوط، الشعار، الموكاب

2. velvei-experience.html
   → الموقع الكامل (Landing Page)
   → فيها: Hero, Manifesto, Founder, Ritual, Ingredients, Waitlist
   → قائمة الانتظار متصلة الآن بقاعدة بيانات حقيقية (شوف server/ تحت)
   → PWA فعلي (manifest.json + service-worker.js + أيقونات)

3. velvei-logo.svg
   → الشعار بصيغة SVG قابل للتكبير

4. manifest.json + service-worker.js + icons/
   → ملفات الـ PWA (تثبيت كتطبيق + عمل offline بسيط)

5. server/
   → باك اند حقيقي (Node.js + Express + قاعدة بيانات SQLite)
   → يخزّن إيميلات قائمة الانتظار فعليًا في server/velvei.db
   → يخدّم الموقع نفسه + الـ API من نفس السيرفر (مافي مشاكل CORS)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
كيف تشغّل السيرفر (مطلوب لقاعدة البيانات + الـ PWA)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ملاحظة: فتح velvei-experience.html مباشرة (دبل كليك) بيشتغل بصريًا
لكن بدون قاعدة بيانات ولا PWA — لازم تشغّل السيرفر عشان الاتنين يشتغلوا.

المتطلبات: Node.js (نزّله من https://nodejs.org لو مش مثبت عندك،
هذا الجهاز حاليًا ما فيه Node مثبت).

1. افتح الـ Terminal / PowerShell جوه فولدر server:
     cd server

2. أول مرة بس، ثبّت المكتبات:
     npm install

3. شغّل السيرفر:
     npm start

4. افتح المتصفح على:
     http://localhost:3000/velvei-experience.html

من هنا: أي إيميل يسجّل في الفورم بيتخزن فعليًا في server/velvei.db،
والعداد بيرجع رقم حقيقي (73 وهمي كقاعدة + عدد التسجيلات الحقيقية،
سقف 100). الـ PWA (زرار "install app" وعمل offline) بيشتغل بس
لما الموقع يتفتح عن طريق السيرفر (http://) مش عن طريق فتح الملف مباشرة.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
BRAND COLORS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Velvet Plum   #3B1F2B   (Primary / Background)
Deep Ink      #211318   (Deep Dark)
Alabaster     #F6F1EC   (Light / Text on Dark)
Dusty Clay    #C98A83   (Accent / Route)
Quiet Sage    #8FA38A   (Secondary Accent)
Warm Gold     #C9A66B   (Tertiary Accent)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TYPOGRAPHY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Display   → Fraunces (Google Fonts)
Body AR   → Tajawal (Google Fonts)
Body EN   → Inter (Google Fonts)
Mono      → IBM Plex Mono (Google Fonts)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TAGLINES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EN  →  Skin, guided.
AR  →  طريقك المدروس لبشرة صحية

Social handle: @velvei.ae

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
