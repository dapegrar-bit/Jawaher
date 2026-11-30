# إصلاح خطأ team_board على Render

## سبب الخطأ
يستدعي JawaherService.board جدول team_board الذي ينشئه الترحيل db/006_team_board.sql. كان Dockerfile يبدأ API دون تشغيل الترحيلات، وكان /health يفحص SELECT 1 فقط، ولذلك كان النشر قد ينجح مع مخطط ناقص.

## إصلاح قاعدة Supabase الحالية
1. خذي نسخة احتياطية من قاعدة البيانات. تأكدي من أن مشروع Supabase هو نفسه المحدد في DATABASE_URL لخدمة jawaher-api في Render. لا تشاركي قيمة الاتصال أو كلمة المرور.
2. افتحي SQL Editor ثم New query، والصقي محتوى db/FIX_TEAM_BOARD_RENDER.sql بالكامل وشغليه. يجب أن يظهر team_board أو public.team_board في نتيجة الاستعلام الأخير. هذا الملف يستخدم CREATE TABLE IF NOT EXISTS ويحافظ على RLS والصلاحيات الموجودة في الترحيل الأصلي، ويحدث سجل الترحيلات. لا يحذف جداول أو صفوفًا. يتطلب وجود companies وapp_users وmemberships وصلاحية تعديل المخطط.
3. إذا كانت قاعدة جديدة فارغة، استخدمي db/ALL_SUPABASE_SQL_EDITOR.sql بدل الإصلاح الجزئي. لا تعيدي إنشاء قاعدة مستخدمة ولا تمسحي البيانات. إذا فشل الإصلاح، لا تتجاهلي الخطأ؛ راجعي رسالة SQL والمشروع والصلاحيات.

## نشر النسخة المعدلة
1. فكّي ضغط المشروع المصحح فوق نسخة مستودع GitHub الموجودة محليًا، مع الحفاظ على .git و.env الخاصين بك. لا ترفعي الأسرار. ارفعي الملفات المعدلة إلى الفرع الذي يتابعه Render.
2. في Render: jawaher-api > Settings، تأكدي من Dockerfile Path = ./api/Dockerfile، وDocker Build Context = . (جذر المستودع). امسحي Docker Command المخصص إن كان يتجاوز CMD الأصلي، أو ضعي `sh -c 'node scripts/migrate.mjs && exec node dist/main.js'`، واضبطي Health Check Path على /health. إذا كانت الخدمة مرتبطة بـ Blueprint فإن render.yaml يتضمن المسار أيضًا.
3. حافظي على DATABASE_URL وREDIS_URL وWEB_ORIGIN الحالية. يحتاج حساب قاعدة البيانات المستخدم في DATABASE_URL إلى صلاحيات الترحيل (إنشاء وتعديل الجداول) عند بدء الحاوية. إذا كان حساب التطبيق محدود الصلاحيات عمدًا، نفذي الترحيلات بحساب إداري منفصل بدل توسيع صلاحياته دون مراجعة؛ يتطلب ذلك تعديل آلية التشغيل لهذه البنية.
4. من Manual Deploy اختاري Deploy latest commit. راقبي Logs: Applied 006_team_board.sql أو Already applied 006_team_board.sql أو Repaired 006_team_board.sql، ثم Database schema ready. لا يبدأ خادم HTTP إذا فشل الترحيل.
5. افتحي https://jawaher-api.onrender.com/health. الاستجابة المتوقعة بعد النجاح: {"status":"ok","database":"connected","schema":"ready","version":"2.0.0"}. أصبح جذر API يعرض الفحص نفسه، وليس واجهة المستخدم. افتحي واجهة jawaher-web المعتادة وسجلي الدخول ثم اختبري قراءة لوحة الفريق وإنشاء مهمة وإغلاقها والتحقق من الصلاحيات.

## التغييرات
- api/Dockerfile: تنفيذ الترحيلات عند بدء الحاوية، وهو حل يناسب خدمة Render المجانية دون Pre-deploy Command المدفوع.
- api/scripts/migrate.mjs: ترحيلات متسلسلة مع قفل على مستوى المعاملة، وإصلاح جدولي لوحة الفريق ومساحات العمل إذا كان الترحيل مسجلًا والجدول مفقودًا، ثم التحقق من الأعمدة الأساسية قبل بدء HTTP.
- api/src/server.ts: يعيد /health و/ حالة 503 عند غياب الجداول المطلوبة أو تعذر اتصال القاعدة؛ وإلا يعيد schema: ready. لا يختبر جميع وظائف المحاسبة أو Redis.
- db/ALL_SUPABASE_SQL_EDITOR.sql: معاملة واحدة وتسجيل جميع الترحيلات الستة بعد تنفيذها.
- db/FIX_TEAM_BOARD_RENDER.sql: إصلاح محدود للقاعدة الحالية، دون حذف الصفوف أو الجداول.
- render.yaml: تحديد /health لفحص خدمة API.
- api/test: اختبارات لمحاكاة الترحيلات والتأكد من إعدادات النشر.

## التحقق المحلي
نجحت 51 حالة عبر npm run test:core، و7 حالات عبر npm run test:deployment (هذه السبع مشمولة أيضًا في الـ51). اختبار الترحيلات يستخدم عميل قاعدة محاكى وليس PostgreSQL حقيقيًا. نجح node --check لسكربت الترحيل. تعذر npm install بسبب EAI_AGAIN في الوصول إلى registry.npmjs.org، وبالتالي لم يتم التحقق من بناء TypeScript أو Docker أو التنفيذ على قاعدة Supabase الفعلية. لم تُغيّر أي إعدادات في Render أو Supabase أو GitHub من هذه البيئة.
