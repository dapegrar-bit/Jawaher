# تحديث ميزان جواهر 2.3 — خطوات الرفع إلى GitHub

هذا المشروع هو تحديث مباشر للملفات التي رُفعت في `Jawaher-main.zip`، ويضيف أول وحدة من متطلبات وائم: عروض الأسعار والعقود المهنية.

## الرفع الآمن
1. أنشئي مستودعًا **خاصًا** على GitHub، أو حددي المستودع الصحيح إذا كان موجودًا.
2. فكّي ضغط ZIP، وتأكدي أن الملفات الأساسية (`api`, `web`, `db`) في جذر المستودع.
3. لا ترفعي `.env` أو كلمات مرور أو مفاتيح API أو ملفات قاعدة البيانات الحية.
4. يفضّل بدء فرع `feature/waem-professional-quotes` وإرسال Pull Request، بدلاً من استبدال `main` مباشرة.
5. اختبري البناء محليًا مع اتصال بالحزم اللازمة، وراجعي نتائج CI.
6. اختبري ترحيل `009_professional_quotes.sql` على نسخة قاعدة بيانات احتياطية قبل تشغيله في الإنتاج.

## نموذج أوامر إذا كان المستودع قائمًا بالفعل
```bash
git checkout -b feature/waem-professional-quotes
# انسخي الملفات المحدثة على فرعك مع الحفاظ على ملفات المشروع الأصلي
git add api/src/professional-quotes.ts api/src/server.ts api/scripts/migrate.mjs api/tsconfig.json api/test/professional-quotes.test.mjs db/009_professional_quotes.sql web/app/page.tsx web/app/ProfessionalQuotes.tsx docs/WAEM_2_3_UPDATE_AR.md GITHUB_UPLOAD_INSTRUCTIONS_AR.md
git commit -m "feat(waem): professional quotes, immutable revisions and contract snapshots"
git push -u origin feature/waem-professional-quotes
```

تنبيه: لا تستخدمي أمر إضافة فرع جديد من ملف ZIP إلا بعد التحقق من نسخة `main` الحالية؛ فقد توجد تغييرات أخرى على GitHub لم تكن ضمن ملف الرفع.
