'use client';
import {useMemo,useState} from 'react';
import content from './jawaher-financial-cases.json';

type GroupTuple=[string,string,string,string?];
type CaseItem={id:string;group:string;title:string;when:string;debit:string;credit:string;explain:string;source:string;checks:string;report:string;sample:number};
const groups=(content.groups as GroupTuple[]).map(([id,title,icon,tone])=>({id,title,icon,tone:tone||'teal'}));
const cases=content.cases as CaseItem[];
const trail=['المستند الأصلي','المراجعة والاعتماد','القيد في اليومية','دفتر الأستاذ','ميزان المراجعة','القوائم والتقارير'];

export default function NativeAccountingAtlas({companyName,userName}:{companyName:string;userName:string}){
  const [group,setGroup]=useState<string>(groups[0]?.id||'sales');
  const [search,setSearch]=useState('');
  const [selectedId,setSelectedId]=useState<string>(cases[0]?.id||'');
  const groupCases=useMemo(()=>cases.filter(c=>c.group===group&&[c.title,c.explain,c.debit,c.credit,c.source].some(v=>v.includes(search.trim()))),[group,search]);
  const selected=groupCases.find(c=>c.id===selectedId)||groupCases[0]||cases.find(c=>c.group===group)||cases[0]||null;
  const summary=useMemo(()=>groups.map(g=>({
    ...g,
    count:cases.filter(c=>c.group===g.id).length,
    first:cases.find(c=>c.group===g.id)?.id||''
  })),[]);
  return <section className="atlas-native" dir="rtl">
    <div className="atlas-hero">
      <div>
        <small>ميزان جواهر · أطلس أصلي داخل الصفحة</small>
        <h2>أطلس القيود التفاعلي</h2>
        <p>عرض مباشر داخل المنصة بنفس ألوان الموقع، بدون صفحة داخل صفحة أخرى. اختاري المجموعة ثم المعالجة لعرض القيد وأثره المحاسبي.</p>
        <p className="atlas-hero-meta">المنشأة: {companyName} • المستخدم: {userName}</p>
      </div>
      <div className="atlas-orb"><span>🧭</span></div>
    </div>

    <div className="atlas-shell">
      <div className="atlas-toolbar">
        <div className="atlas-chips">
          {summary.map(g=><button type="button" key={g.id} className={group===g.id?'active':''} onClick={()=>{setGroup(g.id);setSelectedId(g.first);}}><span>{g.icon}</span>{g.title}<small>{g.count}</small></button>)}
        </div>
        <label className="atlas-search">بحث داخل المجموعة الحالية
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحثي بعنوان المعالجة أو الحساب..."/>
        </label>
      </div>

      <div className="atlas-layout">
        <div className="atlas-board-wrap">
          <div className="atlas-board">
            <div className="atlas-board-title">خريطة المسارات المحاسبية</div>
            <div className="atlas-hub">مركز المخططات والمعالجات المحاسبية</div>
            <div className="atlas-nodes">
              {summary.map(g=><button type="button" key={g.id} className={group===g.id?'selected':''} onClick={()=>{setGroup(g.id);setSelectedId(g.first);}}>
                <b>{g.icon} {g.title}</b>
                <small>{g.count} معالجة</small>
              </button>)}
            </div>
            <p className="atlas-board-note">اختاري أي مجموعة من العقد أعلاه لعرض معالجاتها التفصيلية. الخطوط والبطاقات لأغراض الشرح فقط ولا تنشئ قيودًا فعلية.</p>
          </div>

          <section className="atlas-cases">
            <div className="atlas-section-heading">
              <div>
                <h3>{groups.find(g=>g.id===group)?.title||'المعالجات'}</h3>
                <p>{groupCases.length} نتيجة متاحة</p>
              </div>
            </div>
            <div className="atlas-case-list">
              {groupCases.length?groupCases.map(c=><button type="button" key={c.id} className={selected?.id===c.id?'active':''} onClick={()=>setSelectedId(c.id)}>
                <span className="atlas-case-bullet">◇</span>
                <span><b>{c.title}</b><small>{c.when}</small></span>
                <i>←</i>
              </button>):<div className="atlas-empty">لا توجد نتائج مطابقة لعبارة البحث الحالية.</div>}
            </div>
          </section>
        </div>

        <aside className="atlas-detail">
          {selected?<>
            <div className="atlas-section-heading">
              <div>
                <small>تفاصيل المعالجة</small>
                <h3>{selected.title}</h3>
              </div>
              <span className="atlas-amount">{new Intl.NumberFormat('ar-SA').format(selected.sample)} ر.س</span>
            </div>
            <p className="atlas-detail-text">{selected.explain}</p>
            <dl className="atlas-detail-grid">
              <div><dt>متى تحدث؟</dt><dd>{selected.when}</dd></div>
              <div><dt>مستند الإثبات</dt><dd>{selected.source}</dd></div>
              <div><dt>مدين</dt><dd>{selected.debit}</dd></div>
              <div><dt>دائن</dt><dd>{selected.credit}</dd></div>
              <div><dt>فحوص المراجعة</dt><dd>{selected.checks}</dd></div>
              <div><dt>الأثر على التقارير</dt><dd>{selected.report}</dd></div>
            </dl>
            <div className="atlas-journey">
              {trail.map((step,i)=><div key={step}><span>{i+1}</span><b>{step}</b><p>{i===0?selected.source:i===1?selected.checks:i===2?`مدين: ${selected.debit} | دائن: ${selected.credit}`:i===3?'ترحيل الأثر إلى الحسابات المعنية.':i===4?'ظهور الأرصدة في ميزان المراجعة بحسب الترحيل.':selected.report}</p></div>)}
            </div>
          </>:<div className="atlas-empty">اختاري مجموعة ثم معالجة لعرض تفاصيلها.</div>}
        </aside>
      </div>
    </div>
  </section>;
}
