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
   → باك اند حقيقي (Node.js + Express + قاعدة بيانات Postgres دائمة)
   → يخزّن إيميلات قائمة الانتظار فعليًا (مش هتضيع لو السيرفر أعاد التشغيل)
   → يخدّم الموقع نفسه + الـ API من نفس السيرفر (مافي مشاكل CORS)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
قاعدة البيانات (Postgres مجانية دائمة — Supabase)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

السيرفر محتاج DATABASE_URL (رابط اتصال Postgres). للحصول عليه:

1. اعمل حساب مجاني على https://supabase.com
2. New Project (اختار أي اسم وباسورد لقاعدة البيانات واحفظه)
3. من Project Settings → Database → Connection string
   → اختار "URI" وانسخ الرابط (فيه الباسورد جوّاه)
4. حط الرابط في server/.env (اعمل نسخة من server/.env.example):
     DATABASE_URL=postgresql://postgres:[password]@...supabase.co:5432/postgres

ملاحظة أمان: ملف .env ما بيترفعش على GitHub (موجود في .gitignore) —
خليه سري ومتنشروش لحد.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
كيف تشغّل السيرفر محليًا
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ملاحظة: فتح velvei-experience.html مباشرة (دبل كليك) بيشتغل بصريًا
لكن بدون قاعدة بيانات ولا PWA — لازم تشغّل السيرفر عشان الاتنين يشتغلوا.

المتطلبات: Node.js (نزّله من https://nodejs.org لو مش مثبت عندك).

1. افتح الـ Terminal / PowerShell جوه فولدر server:
     cd server

2. أول مرة بس، ثبّت المكتبات:
     npm install

3. شغّل السيرفر (بعد ما تحط DATABASE_URL في .env):
     npm start

4. افتح المتصفح على:
     http://localhost:3000/velvei-experience.html

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
النشر على Render
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

نفس DATABASE_URL و ADMIN_USER و ADMIN_PASSWORD لازم يتحطوا في Render
(مش في render.yaml نفسه، ده سري):
Render Dashboard → الخدمة (velvei) → Environment → Add Environment
Variable → لكل واحد فيهم.

من هنا: أي إيميل يسجّل في الفورم بيتخزن دائمًا في Postgres،
والعداد بيرجع رقم حقيقي (73 وهمي كقاعدة + عدد التسجيلات الحقيقية،
سقف 100) ومش بيتصفر لو السيرفر أعاد التشغيل. الـ PWA (زرار
"install app" وعمل offline) بيشتغل بس لما الموقع يتفتح عن طريق
السيرفر (http://) مش عن طريق فتح الملف مباشرة.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
صفحة الـ Admin (مشاهدة التسجيلات)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

/admin → جدول بكل التسجيلات الحقيقية (محمي بباسورد Basic Auth)
/admin/export.csv → تحميل نفس البيانات كملف CSV

محتاج ADMIN_USER و ADMIN_PASSWORD في .env (محلي) و Environment
Variables في Render. لو ADMIN_PASSWORD مش متحطة، الصفحة بترفض
تشتغل (503) بدل ما تفضل مفتوحة من غير حماية.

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
