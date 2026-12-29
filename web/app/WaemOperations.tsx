'use client';
import {useMemo,useState} from 'react';

type Unit={id:string;title:string;tab:string|null;details:string};
export const WAEM_UNITS:Unit[]=[
  {id:"00",title:"تهيئة المنشأة",tab:"sector-settings",details:"تهيئة القطاع والسياسة متاحة؛ معالج التهيئة متعدد الخطوات غير مكتمل"},
  {id:"01",title:"إدارة العملاء",tab:"contacts",details:"سجل الجهات موجود؛ الفصل بين العملاء والموردين يحتاج تدقيقاً"},
  {id:"02",title:"إدارة الموردين",tab:"contacts",details:"سجل جهات الاتصال موجود مع عمليات مشتريات"},
  {id:"03",title:"بيانات الموظفين المالية",tab:null,details:"ملف الموظف المالي والربط بالرواتب لم ينفذا"},
  {id:"04",title:"عروض الأسعار الفنية والمالية",tab:"professional-quotes",details:"نظام عروض بإصدارات وقبول/رفض"},
  {id:"05",title:"إدارة العقود",tab:"professional-quotes",details:"عقود ناتجة من عروض معتمدة؛ العقود المستقلة والملحقات لاحقاً"},
  {id:"06",title:"دليل الخدمات والحزم",tab:"catalog",details:"كتالوج خدمات موجود؛ حزم الاشتراك تحتاج تنفيذ"},
  {id:"07",title:"فواتير المبيعات",tab:"sales",details:"الفواتير موجودة؛ أتعاب النسب المشروطة تحتاج دراسة"},
  {id:"08",title:"المبيعات والتحصيلات",tab:"sales",details:"تحصيلات مرتبطة بالفواتير جزئياً"},
  {id:"09",title:"فواتير المشتريات",tab:"purchases",details:"فواتير مشتريات موجودة"},
  {id:"10",title:"إدارة المصروفات",tab:null,details:"وحدة مصروفات منفصلة وإجراءات موافقة تحتاج تطوير"},
  {id:"11",title:"سندات القبض والصرف",tab:"sales",details:"وظائف سداد موجودة جزئياً وتحتاج شاشة موحدة"},
  {id:"12",title:"الدفعات والاستحقاقات",tab:null,details:"جداول العقود والتذكير لم تنفذ"},
  {id:"13",title:"المبالغ المقدمة",tab:"advances",details:"تسجيل مقدمات العملاء والموردين وتسويتها مع الفواتير والقيود؛ المعالجة الضريبية تحتاج اعتماداً مستقلاً"},
  {id:"14",title:"الذمم المدينة والدائنة",tab:"aging",details:"تقارير أعمار الذمم موجودة"},
  {id:"15",title:"الإشعارات الدائنة والمدينة",tab:null,details:"دورة الإشعار المنظّم لم تنفذ"},
  {id:"16",title:"الصندوق والبنوك",tab:"sector-cash",details:"عرض حركة نقدية متاح؛ الحسابات البنكية التفصيلية جزئية"},
  {id:"17",title:"التسويات البنكية",tab:null,details:"مطابقة كشوف الحساب البنكية لم تنفذ"},
  {id:"18",title:"السلف والعهد",tab:null,details:"وحدة العهد والسلف لم تنفذ"},
  {id:"19",title:"الرواتب والأجور",tab:null,details:"محرك رواتب وتأمينات وفق قواعد نافذة لم ينفذ"},
  {id:"20",title:"الأصول الثابتة والإهلاك",tab:null,details:"سجل أصول وإهلاك لم ينفذ"},
  {id:"21",title:"دليل الحسابات",tab:"accounts",details:"دليل حسابات فعلي متاح"},
  {id:"22",title:"القيود اليومية والأستاذ العام",tab:"journals",details:"محرك القيود متاح؛ دفتر الأستاذ من القائمة"},
  {id:"23",title:"مراكز التكلفة",tab:"sector-projects",details:"تحليل المشاريع جزئي؛ نموذج مراكز تكلفة عام غير مكتمل"},
  {id:"24",title:"الأرصدة الافتتاحية",tab:null,details:"استيراد الأرصدة والتحقق ومنع التكرار لم تنفذ"},
  {id:"25",title:"الإقفال المحاسبي",tab:"settings",details:"الفترات المالية موجودة؛ الإقفال الشامل يحتاج اختبارات"},
  {id:"26",title:"القوائم والتقارير المالية",tab:"financial",details:"تقارير مالية وميزان مراجعة متاحة"},
  {id:"27",title:"الضرائب والزكاة",tab:"compliance",details:"تهيئة الامتثال فقط؛ الإقرارات والزكاة غير مكتملة"},
  {id:"28",title:"الفوترة الإلكترونية",tab:"compliance",details:"تجهيز ومحاكاة فقط، لا يوجد ربط إنتاجي مع ZATCA"},
  {id:"29",title:"بوابات الدفع والفوترة التلقائية",tab:"bridge",details:"جسر تكاملات؛ بوابات الدفع الإنتاجية لم تنفذ"},
  {id:"30",title:"لوحة التحكم المالية",tab:"dashboard",details:"لوحة مؤشرات أساسية متاحة"},
  {id:"31",title:"الصلاحيات والرقابة الداخلية",tab:"audit",details:"صلاحيات أساسية وسجل تدقيق موجودان؛ الموافقات المتقدمة لاحقاً"}
];
const categories=[
  {name:'التهيئة والبيانات الأساسية',ids:['00','01','02','03']},
  {name:'العروض والعقود والخدمات',ids:['04','05','06']},
  {name:'المبيعات والمشتريات والتحصيل',ids:['07','08','09','10','11','12','13','14','15']},
  {name:'البنوك والموظفون والأصول',ids:['16','17','18','19','20']},
  {name:'المحاسبة العامة',ids:['21','22','23','24','25','26']},
  {name:'الامتثال ولوحة الإدارة',ids:['27','28','29','30','31']}
];
export default function WaemOperations({go}:{go:(tab:string)=>void}){
 const [q,setQ]=useState('');
 const [chosen,setChosen]=useState<string|null>('04');
 const current=WAEM_UNITS.find(x=>x.id===chosen);
 const groups=useMemo(()=>categories.map(g=>({...g,items:WAEM_UNITS.filter(x=>g.ids.includes(x.id)&&(x.id+' '+x.title+' '+x.details).includes(q.trim()))})).filter(g=>g.items.length),[q]);
 const linked=WAEM_UNITS.filter(u=>u.tab).length;
 return <section className="panel full-panel waem-map" dir="rtl">
 <div className="panel-heading"><div><h2>وائم | خريطة النظام المالي والمحاسبي</h2><p>الفهرس الكامل 00–31 مربوط بالشاشات الفعلية في ميزان جواهر. اضغطي على أي وحدة لمعرفة مكانها.</p></div></div>
 <div className="waem-note"><strong>تنبيه مهم:</strong> هذا فهرس تنقّل وتتبّع تنفيذ، وليس إعلانًا بأن الوحدات الـ32 مكتملة. بعض البطاقات تشير إلى شاشة موجودة جزئيًا، وبعضها يحتاج برمجة لاحقة؛ الربط الرسمي مع زاتكا وبوابات الدفع غير مفعل.</div>
 <div className="waem-stats"><div><b>32</b><span>وحدة في الفهرس</span></div><div><b>{linked}</b><span>مرتبطة بصفحات موجودة كليًا أو جزئيًا</span></div><div><b>{32-linked}</b><span>دون صفحة مخصصة بعد</span></div></div>
 <label className="waem-search">البحث في العمليات<input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="مثال: العقود، الرواتب، الفواتير، القيود..." /></label>
 <div className="waem-layout"><div>{groups.map(group=><div key={group.name}><h3 className="waem-category">{group.name}</h3><div className="waem-cards">{group.items.map(u=><button type="button" className={'waem-unit '+(chosen===u.id?'selected':'')} key={u.id} onClick={()=>setChosen(u.id)} aria-pressed={chosen===u.id}><span className="waem-unit-id">{u.id}</span><strong>{u.title}</strong><span className={u.tab?'waem-availability linked':'waem-availability pending'}>{u.tab?'صفحة مرتبطة · تحقق من النطاق':'تحتاج تنفيذ'}</span></button>)}</div></div>)}</div>
 <aside className="waem-details">{current?<><span className="waem-unit-id">الوحدة {current.id}</span><h3>{current.title}</h3><p>{current.details}</p><p><strong>حالة العمل:</strong> {current.tab?'يوجد مسار في التطبيق. هذا لا يعني اكتمال الوحدة بالكامل.':'هذه الوحدة غير منفذة كشاشة مستقلة في الإصدار الحالي.'}</p>{current.tab?<button type="button" className="primary" onClick={()=>go(current.tab!)}>فتح الشاشة الموجودة ←</button>:<p className="waem-note">لن نعرض زرًا وهميًا؛ يلزم بناء قاعدة البيانات وواجهة API والشاشة واختبارها أولًا.</p>}</>:<p>اختاري وحدة من القائمة.</p>}</aside></div>
 </section>;
}
