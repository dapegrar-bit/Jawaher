# ميزان جواهر

تعليمات التشغيل باللغة العربية في START.txt. على Windows شغلي Start-Windows.cmd بعد فتح Docker Desktop.

للتشغيل المحلي على Linux أو macOS شغلي الأوامر من مجلد المشروع. أنشئي .env عند التثبيت الأول فقط.

```sh
test -f .env || (umask 077 && printf 'POSTGRES_PASSWORD=%s\n' "$(openssl rand -hex 32)" > .env)
docker compose build
docker compose run --rm migrate
docker compose up -d db redis api web
```

افتحي http://localhost:3000. كل تسجيل جديد ينشئ منشأة مستقلة. تشمل الحزمة مصادر وائم المرجعية داخل management. مسار النشر المعتمد هو تطبيق web والخادم api.

## Crystal Edition
افتح `Crystal-Preview.html` مباشرة في المتصفح لمعاينة التصميم والتفاعلات ببيانات افتراضية. ملفات `web` و`api` تتضمن التعديلات الفعلية. راجع `docs/CRYSTAL_RELEASE.md` لنطاق الإصدار والقيود.


## إصلاح النشر على Render
راجعي [دليل إصلاح team_board](docs/arabic/RENDER_TEAM_BOARD_FIX.md). يبدأ Docker API بعد نجاح ترحيلات قاعدة البيانات، ويتوفر إصلاح SQL محدود في `db/FIX_TEAM_BOARD_RENDER.sql`.

## تحديث 2.1
راجع [دليل التحديث والتفعيل بالعربية](docs/UPGRADE_2_1_AR.md).

## تحديث 2.2 — Multi-Sector Finance
راجع [دليل الترقية والاستخدام والحدود بالعربية](docs/UPGRADE_2_2_AR.md). يتضمن 20 قالبًا قطاعيًا، وإعدادات محاسبية لكل منشأة، ومستخلصات مرتبطة بالقيود، ومعالجات مقترحة وورقة عمل التوحيد. المعاينات الثابتة لا تعرض هذه الوظائف؛ شغّل التطبيق الفعلي.
