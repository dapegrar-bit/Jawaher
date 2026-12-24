const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(file)=>fs.readFileSync(path.join(root,file),'utf8');
const page=read('web/app/page.tsx');
const atlas=read('web/app/NativeAccountingAtlas.tsx');
const css=read('web/app/globals.css');
const cases=JSON.parse(read('web/app/jawaher-financial-cases.json'));
const checks={
 'القائمة لا تعرض نظرة عامة داخل مركز المخططات':!page.includes("keys:['waem-diagrams','jf-overview'"),
 'المركز والمخطط والأطلس يعرضون الواجهة الأصلية':page.includes("['waem-diagrams','waem-atlas','jf-map'].includes(tab)"),
 'الأطلس ليس iframe':!page.includes('<iframe title="أطلس'),
 'العقد والأسهم التفاعلية':atlas.includes('ja-edge')&&atlas.includes('onPointerMove')&&atlas.includes('onWheel'),
 'مراحل المعالجة الست':atlas.includes('القيد في اليومية')&&atlas.includes('ميزان المراجعة'),
 'إيقاف تشغيل الحركة':atlas.includes('إيقاف الحركة'),
 'البيانات التعليمية الأصلية':cases.cases.length===29&&cases.groups.length===8,
 'تنسيق الصفحات المماثلة':css.includes('.app-shell .panel.full-panel .form-row')&&css.includes('.app-shell .panel.full-panel .table-wrap'),
 'الخط الحالي محفوظ':css.includes('var(--pc-font'),
 'قسم تعديل المؤسسة والأمان السابق باقٍ':page.includes('companyLogo')&&read('web/app/Upgrade.tsx').includes('الرقم السري لليوزر')
};
let failed=0;for(const [name,pass] of Object.entries(checks)){console.log((pass?'PASS':'FAIL')+' — '+name);if(!pass)failed++}if(failed)process.exitCode=1;
