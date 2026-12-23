'use client';
import {useMemo,useState} from 'react';
import content from './jawaher-financial-cases.json';

type CaseItem={id:string;group:string;title:string;when:string;debit:string;credit:string;explain:string;source:string;checks:string;report:string;sample:number};
const cases=content.cases as CaseItem[];
const groups=content.groups.map(([id,title,icon])=>({id,title,icon}));
export const FLOW_VIEWS=[
  {id:'overview',title:'نظرة عامة',icon:'▦'},
  {id:'cycles',title:'دورات العمل',icon:'⇄'},
  {id:'map',title:'المخطط المحاسبي',icon:'◇'},
  {id:'registry',title:'سجل المعالجات (29)',icon:'▤'},
  {id:'review',title:'مركز المراجعة',icon:'✓'},
  {id:'lab',title:'مختبر التسوية',icon:'▦'},
  {id:'atlas',title:'أطلس القيود التفاعلي',icon:'✺'},
  ...groups.map(g=>({id:g.id,title:g.title,icon:g.icon}))
] as const;
const steps=['المستند الأصلي','مراجعة واعتماد','القيد في اليومية العامة','دفتر الأستاذ العام','ميزان المراجعة','القوائم المالية'];
const stages=['عرض السعر','موافقة العميل','العقد','الفاتورة','التحصيل','القيد والتقرير'];
const fmt=(n:number)=>new Intl.NumberFormat('ar-SA',{maximumFractionDigits:2}).format(n);
function Card({c,onClick,active}:{c:CaseItem;onClick:()=>void;active:boolean}){return <button type="button" className={'jf-case '+(active?'chosen':'')} onClick={onClick}><span className="jf-case-icon">◇</span><span><b>{c.title}</b><small>{c.when}</small></span><span className="jf-case-chevron">←</span></button>}
function Diagram({selected,onChoose,group,dark=false}:{selected:CaseItem|null;onChoose:(c:CaseItem)=>void;group:string;dark?:boolean}){
 const picked=cases.filter(c=>group==='all'||c.group===group);
 const [zoom,setZoom]=useState(1);
 const visible=picked;
 const height=Math.max(450,visible.length*86+75);
 const width=940;
 return <div className={'jf-graph '+(dark?'jf-graph-atlas':'')} aria-label="المخطط المحاسبي التفاعلي">
  <div className="jf-graph-controls">{dark&&<strong className="jf-graph-heading">ميزان جواهر | أطلس المعالجات المحاسبية</strong>}<button type="button" onClick={()=>setZoom(x=>Math.min(1.5,x+.15))}>＋ تكبير</button><button type="button" onClick={()=>setZoom(x=>Math.max(.65,x-.15))}>－ تصغير</button><button type="button" onClick={()=>setZoom(1)}>إعادة الضبط</button></div>
  <div className="jf-graph-scroll"><svg role="img" viewBox={`0 0 ${width} ${height}`} style={{width:width*zoom,height:height*zoom,minWidth:width*zoom}}>
   <defs><marker id="jf-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#b6985a"/></marker></defs>
   <rect x="385" y="12" width="190" height="54" rx="16" fill={dark?"#183a36":"#164737"} stroke="#b6985a" strokeWidth="2"/>
   <text x="480" y="44" fontFamily="Tahoma,Arial" textAnchor="middle" fontSize="19" fontWeight="bold" fill="#fff">ميزان جواهر | المعالجات</text>
   {visible.map((c,i)=>{const yy=100+i*86, left=i%2?70:650, mid=i%2?255:650;return <g key={c.id}>
    <path className="jf-animated-path" d={`M 480 66 V ${yy-18} H ${i%2?495:480} V ${yy+25} H ${i%2?330:650}`} stroke={dark?["#6ba79c","#d2ad6a","#6395b7","#9c85c4"][i%4]:"#b6985a"} fill="none" strokeWidth="2" markerEnd="url(#jf-arrow)"/>
    <g role="button" tabIndex={0} aria-label={'فتح '+c.title} onClick={()=>onChoose(c)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')onChoose(c)}} style={{cursor:'pointer'}}>
    <rect x={left} y={yy} width="275" height="57" rx="13" fill={dark?(selected?.id===c.id?"#234c47":"#102c3d"):(selected?.id===c.id?"#e5f5ed":"#ffffff")} stroke={selected?.id===c.id?"#bf9c55":(dark?["#69bdac","#d4ad68","#759fda","#c4a5da"][i%4]:"#75ad9b")} strokeWidth={selected?.id===c.id?3:1.5}/>
    <text x={left+137.5} y={yy+33} textAnchor="middle" fontFamily="Tahoma,Arial" fontSize="15" fill={dark?"#f4f7f3":"#143d35"}>{c.title.length>29?c.title.slice(0,28)+'…':c.title}</text>
    </g></g>})}
  </svg></div>
  <p className="jf-hint">انقري على أي مربع لفتح المعالجة وقيودها ومستنداتها. الخطوط المتحركة للشرح فقط ولا تنشئ معاملات.</p>
 </div>
}
function CaseDetails({c}:{c:CaseItem|null}){
 const [opened,setOpened]=useState(false);
 if(!c)return <div className="jf-empty">اختاري معالجة من المربعات أو السجل لعرض تفاصيلها.</div>;
 return <section className="jf-detail" key={c.id}><div className="jf-section-heading"><span className="jf-accent">تفاصيل المعالجة</span><h3>{c.title}</h3></div>
  <p>{c.explain}</p><dl className="jf-details"><div><dt>متى تحدث؟</dt><dd>{c.when}</dd></div><div><dt>مستند الإثبات</dt><dd>{c.source}</dd></div><div><dt>من حـ/ مدين</dt><dd>{c.debit}</dd></div><div><dt>إلى حـ/ دائن</dt><dd>{c.credit}</dd></div><div><dt>شروط التحقق</dt><dd>{c.checks}</dd></div><div><dt>الأثر على القوائم</dt><dd>{c.report}</dd></div></dl>
  <button className="jf-toggle" type="button" onClick={()=>setOpened(x=>!x)} aria-expanded={opened}>{opened?'إخفاء مسار الترحيل':'إظهار مسار المستند إلى القوائم'} <span>{opened?'⌃':'⌄'}</span></button>
  {opened&&<div className="jf-stage-list">{steps.map((s,i)=><div key={s}><span className="jf-stage-num">{i+1}</span><b>{s}</b><p>{i===0?c.source:i===1?c.checks:i===2?`مدين: ${c.debit} | دائن: ${c.credit}`:i===3?'ترحيل الحركة إلى الحسابات المعنية في الأستاذ العام':i===4?'إظهار الأرصدة بعد الترحيل، دون تسجيل قيد آخر':c.report}</p></div>)}</div>}
 </section>
}
export default function JawaherFinancialFlows({view,companyName,userName}:{view:string;companyName:string;userName:string}){
 const [search,setSearch]=useState('');const [selectedId,setSelectedId]=useState<string>('service-invoice');const [chosenGroup,setChosenGroup]=useState('all');
 const [gross,setGross]=useState('1150'),[vat,setVat]=useState('15');const [approval,setApproval]=useState([false,false,false,false]);
 const chosen=cases.find(c=>c.id===selectedId)||cases[0];
 const currentGroup=groups.find(g=>g.id===view);
 const selection=view==='cycles'||view==='map'||view==='registry'||view==='review'||view==='lab'||view==='overview'||view==='atlas'?(chosenGroup==='all'?cases:cases.filter(c=>c.group===chosenGroup)):cases.filter(c=>c.group===view);
 const matching=useMemo(()=>selection.filter(c=>[c.title,c.when,c.explain,c.debit,c.credit].some(t=>t.includes(search.trim()))),[selection,search]);
 const n=Number(gross),v=Number(vat),valid=Number.isFinite(n)&&n>=0&&Number.isFinite(v)&&v>=0&&v<=100;const base=valid?n/(1+v/100):0;const tax=valid?n-base:0;
 return <div className="jf-workspace" dir="rtl">
  <div className="jf-identity"><div><small>ميزان جواهر | مركز المخططات والمعالجات المحاسبية</small><h2>{currentGroup?.title||FLOW_VIEWS.find(v=>v.id===view)?.title||'مركز المعالجات المالية'}</h2><p>ميزان جواهر • منشأة: {companyName} • المستخدم: {userName}</p></div><span className="jf-brand-icon" aria-hidden="true">◈</span></div>
  <p className="jf-note">محتوى توضيحي لمراجعة المعالجات المحاسبية. لا يطّلع على قيود المنشأة الفعلية ولا ينشئ أو يعتمد قيودًا. لا يحل محل المحاسب المختص.</p>
  {(view==='overview'||view==='cycles')&&<div className="jf-stats"><div><b>29</b><small>معالجة تعليمية</small></div><div><b>8</b><small>مجموعات تشغيلية</small></div><div><b>6</b><small>مراحل للأثر المحاسبي</small></div><div><b>0</b><small>معاملات مالية منفذة</small></div></div>}
  {view==='overview'&&<><div className="jf-title-row"><h3>رحلة العملية من العرض إلى الأثر المحاسبي</h3><small>اختاري أي جزء لاستكشافه من قائمة الموقع</small></div><div className="jf-steps">{stages.map((s,i)=><div key={s}><span>{i+1}</span><b>{s}</b></div>)}</div><div className="jf-grid">{groups.map(g=><button type="button" key={g.id} className="jf-group" onClick={()=>{setChosenGroup(g.id);setSelectedId(cases.find(c=>c.group===g.id)!.id)}}><b><span className="jf-group-icon" aria-hidden="true">{g.icon}</span> {g.title}</b><small>{cases.filter(c=>c.group===g.id).length} معالجة — اضغطي لعرض التفاصيل أدناه</small></button>)}</div><CaseDetails c={chosen}/></>}
  {(view==='map'||view==='cycles'||view==='atlas')&&<><div className="jf-toolbar"><label>مجموعة المعالجات <select value={chosenGroup} onChange={e=>{setChosenGroup(e.target.value);setSelectedId((cases.find(c=>e.target.value==='all'||c.group===e.target.value)||cases[0]).id)}}><option value="all">كل المجموعات</option>{groups.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select></label></div><div className="jf-two"><Diagram selected={chosen} onChoose={c=>setSelectedId(c.id)} group={chosenGroup} dark={view==='atlas'}/><CaseDetails c={chosen}/></div></>}
  {(view==='registry'||!!currentGroup)&&<><div className="jf-toolbar"><label>بحث المعالجات <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحثي بعنوان القيد أو الحساب..."/></label>{view==='registry'&&<label>المجموعة <select value={chosenGroup} onChange={e=>{setChosenGroup(e.target.value);setSelectedId((cases.find(c=>e.target.value==='all'||c.group===e.target.value)||cases[0]).id)}}><option value="all">جميع المجموعات</option>{groups.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select></label>}</div><div className="jf-two"><div className="jf-list">{matching.length?matching.map(c=><Card key={c.id} c={c} active={c.id===selectedId} onClick={()=>setSelectedId(c.id)}/>):<p>لا توجد نتائج مطابقة.</p>}</div><CaseDetails c={matching.find(c=>c.id===selectedId)||matching[0]||null}/></div></>}
  {view==='review'&&<><div className="jf-section-heading"><h3>قائمة مراجعة المعالجة قبل الترحيل</h3><p>تُستخدم للمراجعة البشرية والتدريب فقط؛ لا تغيّر موافقات النظام الفعلية.</p></div><div className="jf-review">{['وجود المستند الأصلي ومطابقة البيانات','التحقق من الحسابات المدينة والدائنة وتوازن القيد','مراجعة الضريبة والتاريخ والفترة المالية','التأكد من صلاحية المعتمد وعدم تكرار المعالجة'].map((s,i)=><label key={s}><input type="checkbox" checked={approval[i]} onChange={e=>setApproval(a=>a.map((v,j)=>i===j?e.target.checked:v))}/>{s}</label>)}<p>تمت مراجعة {approval.filter(Boolean).length} من 4 بنود. هذه قائمة تدريبية وليست موافقة محاسبية فعلية.</p></div><CaseDetails c={chosen}/></>}
  {view==='lab'&&<><div className="jf-section-heading"><h3>مختبر التسوية والحسابات</h3><p>حسابات تجريبية دون تسجيل في قاعدة البيانات.</p></div><div className="jf-lab"><label>إجمالي فاتورة افتراضية شامل الضريبة (ريال) <input inputMode="decimal" value={gross} onChange={e=>setGross(e.target.value)}/></label><label>نسبة ضريبة افتراضية (%) <input inputMode="decimal" value={vat} onChange={e=>setVat(e.target.value)}/></label></div>{valid?<div className="jf-stats"><div><b>{fmt(base)}</b><small>أساس الفاتورة</small></div><div><b>{fmt(tax)}</b><small>الضريبة المفترضة</small></div><div><b>{fmt(n)}</b><small>المدين = الدائن</small></div></div>:<p className="jf-error">أدخلي مبلغًا صحيحًا غير سالب ونسبة بين 0 و100.</p>}<p className="jf-note">الاحتساب للتوضيح فقط؛ لا يُعد تحديدًا للمعالجة الضريبية أو ترحيلًا آليًا.</p></>}
 </div>
}
