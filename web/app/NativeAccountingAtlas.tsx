'use client';
import {useMemo,useRef,useState,type PointerEvent,type WheelEvent} from 'react';
import source from './jawaher-financial-cases.json';

type Entry={id:string;group:string;title:string;when:string;debit:string;credit:string;explain:string;source:string;checks:string;report:string;sample:number};
type Group={id:string;label:string;icon:string;tone:string};
type Node={id:string;title:string;subtitle:string;x:number;y:number;width:number;height:number;stroke:string;kind:'root'|'group'|'entry'|'phase'};
type Edge={from:string;to:string;color:string};
const groups:Group[]=(source.groups as string[][]).map(([id,label,icon,tone])=>({id,label,icon,tone}));
const entries=source.cases as Entry[];
const colors:Record<string,string>={cyan:'#5ed7d3',amber:'#e5c179',purple:'#afc9a9',green:'#69d2a8',pink:'#e5b6b6',gold:'#e9c978',blue:'#7cc6dd',teal:'#75cebf'};
const steps=[{id:'source',title:'المستند المصدر'},{id:'review',title:'المراجعة والاعتماد'},{id:'journal',title:'القيد في اليومية'},{id:'ledger',title:'دفتر الأستاذ'},{id:'trial',title:'ميزان المراجعة'},{id:'statements',title:'القوائم المالية'}];
function splitLabel(s:string,max=24){const w=s.split(/\s+/),out:string[]=[];let row='';for(const v of w){if(row&&(row+' '+v).length>max){out.push(row);row=v}else row+=(row?' ':'')+v}if(row)out.push(row);return out.slice(0,3)}
function pathBetween(a:Node,b:Node){const sy=a.y+a.height/2,ey=b.y-b.height/2,mid=(sy+ey)/2;return `M ${a.x} ${sy} C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${ey}`}
function casePhaseDescription(c:Entry,id:string){if(c.debit.startsWith('لا يوجد')&&['journal','ledger','trial','statements'].includes(id))return 'لا ينشأ قيد محاسبي لمجرد هذا المستند، ولا يحدث أثر مالي مباشر.';switch(id){case 'source':return c.source;case 'review':return c.checks;case 'journal':return `مدين: ${c.debit} | دائن: ${c.credit}`;case 'ledger':return 'يُرحّل القيد الواحد إلى الحسابات المدينة والدائنة في دفتر الأستاذ.';case 'trial':return 'تُحتسب الأرصدة من الأستاذ العام دون تكرار القيد في ميزان المراجعة.';default:return c.report}}
export default function NativeAccountingAtlas({companyName,userName}:{companyName:string;userName:string}){
 const [openGroup,setOpenGroup]=useState('');const [selectedId,setSelectedId]=useState('');const [phase,setPhase]=useState('');const [search,setSearch]=useState('');
 const [zoom,Z]=useState(1),[offset,O]=useState({x:0,y:0}),[moving,Moving]=useState(true);
 const drag=useRef<{x:number;y:number;px:number;py:number}|null>(null);
 const chosen=entries.find(c=>c.id===selectedId)||null;
 const selectedGroup=groups.find(g=>g.id===openGroup)||null;
 const graph=useMemo(()=>{
   const nodes:Node[]=[{id:'root',title:'ميزان جواهر | نظام الفوترة والمعالجة المحاسبية',subtitle:'انقري لعرض دورات العمل',x:650,y:100,width:405,height:88,stroke:colors.cyan,kind:'root'}];const edges:Edge[]=[];
   groups.forEach((g,i)=>{const n:Node={id:g.id,title:`${g.icon} ${g.label}`,subtitle:g.id===openGroup?'فرع مفتوح • انقري للإغلاق':'انقري لفتح القيود',x:185+(i%4)*310,y:280+Math.floor(i/4)*190,width:250,height:78,stroke:colors[g.tone]||colors.teal,kind:'group'};nodes.push(n);edges.push({from:'root',to:g.id,color:n.stroke})});
   if(openGroup){const related=entries.filter(c=>c.group===openGroup);related.forEach((c,i)=>{const n:Node={id:c.id,title:c.title,subtitle:c.id===selectedId?'عرض مراحل القيد':'انقري لفتح المعالجة',x:185+(i%4)*310,y:680+Math.floor(i/4)*138,width:265,height:86,stroke:colors[selectedGroup?.tone||'teal']||colors.teal,kind:'entry'};nodes.push(n);edges.push({from:openGroup,to:c.id,color:n.stroke})});
     if(chosen){const y0=810+Math.ceil(related.length/4)*138;steps.forEach((st,i)=>{const n:Node={id:'stage:'+st.id,title:st.title,subtitle:phase===st.id?'التفاصيل معروضة':'افتحي شرح المرحلة',x:185+(i%3)*465,y:y0+Math.floor(i/3)*170,width:300,height:84,stroke:colors.teal,kind:'phase'};nodes.push(n);edges.push({from:i?'stage:'+steps[i-1].id:chosen.id,to:n.id,color:colors.teal})})}
   }
   return {nodes,edges};
 },[openGroup,selectedId,phase,chosen,selectedGroup]);
 const height=selectedId?1540:openGroup?1160:720;
 function pick(id:string){if(id==='root'){setOpenGroup('');setSelectedId('');setPhase('');reset();return}const g=groups.find(x=>x.id===id);if(g){setOpenGroup(old=>old===g.id?'':g.id);setSelectedId('');setPhase('');reset();return}const c=entries.find(x=>x.id===id);if(c){setOpenGroup(c.group);setSelectedId(c.id);setPhase('');reset();return}if(id.startsWith('stage:'))setPhase(id.slice(6));}
 function reset(){Z(1);O({x:0,y:0})}
 function onPointerDown(e:PointerEvent<SVGSVGElement>){if((e.target as Element).closest('[data-atlas-node]'))return;drag.current={x:e.clientX,y:e.clientY,px:offset.x,py:offset.y};e.currentTarget.setPointerCapture(e.pointerId)}
 function onPointerMove(e:PointerEvent<SVGSVGElement>){if(!drag.current)return;O({x:drag.current.px+(e.clientX-drag.current.x)*1300/e.currentTarget.clientWidth,y:drag.current.py+(e.clientY-drag.current.y)*height/e.currentTarget.clientHeight})}
 function onWheel(e:WheelEvent<SVGSVGElement>){Z(x=>Math.max(.45,Math.min(2.5,x*(e.deltaY<0?1.08:.92))))}
 function searchFor(q:string){setSearch(q);if(!q.trim())return;const found=entries.find(c=>(c.title+' '+c.explain+' '+c.when+' '+c.debit+' '+c.credit).includes(q.trim()));if(found){setOpenGroup(found.group);setSelectedId(found.id);setPhase('')}else{const g=groups.find(g=>g.label.includes(q.trim()));if(g){setOpenGroup(g.id);setSelectedId('');setPhase('')}}}
 const nodeMap=Object.fromEntries(graph.nodes.map(n=>[n.id,n]));
 return <section className="jawaher-atlas" dir="rtl" aria-label="أطلس المعالجات المحاسبية التفاعلي">
  <header className="ja-header"><div className="ja-brand"><div className="ja-symbol">◈</div><div><strong>ميزان جواهر | أطلس المعالجات المحاسبية</strong><small>انقري المربع لفتح التفرعات، ثم القيد لعرض المدين والدائن وأثره المالي</small></div></div><span className="ja-tag">توضيح وتعليم — لا يرحّل قيودًا فعلية</span></header>
  <div className="ja-toolbar"><label className="ja-search">⌕ <input type="search" value={search} onChange={e=>searchFor(e.target.value)} placeholder="ابحثي: فاتورة، تحصيل، دفعة مقدمة، ضرائب..." aria-label="البحث في المعالجات"/></label>
   <button type="button" onClick={()=>{setSearch('');pick('root')}}>⟲ إعادة الرسم</button><button type="button" onClick={()=>{setOpenGroup('sales');setSelectedId('service-invoice');setPhase('');reset()}}>⊞ فتح مثال كامل</button><button type="button" onClick={()=>pick('root')}>⊟ إغلاق الفروع</button><button type="button" onClick={()=>Z(z=>Math.min(2.5,z*1.2))} aria-label="تكبير">＋</button><button type="button" onClick={()=>Z(z=>Math.max(.45,z/1.2))} aria-label="تصغير">－</button><button type="button" onClick={reset}>◎ ملاءمة</button><button type="button" onClick={()=>Moving(v=>!v)} aria-pressed={moving}>{moving?'⏸ إيقاف الحركة':'▶ تشغيل الحركة'}</button>
  </div>
  <div className="ja-body">
   <div className="ja-graph"><div className="ja-watermark">خريطة ارتباط العمليات والقيود</div>
    <svg viewBox={`0 0 1300 ${height}`} role="img" aria-label="مخطط تفاعلي قابل للفتح والتحريك" className={!moving?'ja-paused':''} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={e=>{drag.current=null;try{e.currentTarget.releasePointerCapture(e.pointerId)}catch{}}} onPointerCancel={()=>drag.current=null} onWheel={onWheel}>
     <g transform={`translate(${offset.x},${offset.y}) translate(650,0) scale(${zoom}) translate(-650,0)`}>
      {graph.edges.map((edge,i)=>{const from=nodeMap[edge.from],to=nodeMap[edge.to];return from&&to?<path key={edge.from+'-'+edge.to+'-'+i} d={pathBetween(from,to)} stroke={edge.color} className="ja-edge" fill="none"/>:null})}
      {graph.nodes.map(n=>{const lines=splitLabel(n.title,n.width>350?42:25);const cy=n.y-(lines.length-1)*10-(n.subtitle?8:0);return <g key={n.id} data-atlas-node="true" role="button" tabIndex={0} aria-label={'فتح '+n.title} className={'ja-node '+((n.id===openGroup||n.id===selectedId||n.id==='stage:'+phase)?'ja-selected':'')} style={{color:n.stroke,cursor:'pointer'}} onClick={()=>pick(n.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(n.id)}}}>
        <rect x={n.x-n.width/2} y={n.y-n.height/2} width={n.width} height={n.height} rx={14} fill="var(--ja-node-bg)" stroke={n.stroke}/>
        <text x={n.x} y={cy} textAnchor="middle" fill="#f8fff9" fontSize={n.kind==='root'?18:15} fontWeight={700}>{lines.map((line,i)=><tspan key={i} x={n.x} dy={i?21:0}>{line}</tspan>)}</text>
        <text x={n.x} y={n.y+27} textAnchor="middle" fill="#d0e8db" fontSize="11">{n.subtitle}</text>
       </g>})}
     </g>
    </svg>
    <p className="ja-hint">اسحبي الخريطة لتحريكها • استخدمي زري التكبير والتصغير • انقري المربع لفتح فرعه</p>
   </div>
   <aside className="ja-details" aria-live="polite">
    {chosen?<><div className="ja-eyebrow">{groups.find(g=>g.id===chosen.group)?.label} / {chosen.id}</div><h2>{chosen.title}</h2><p>{chosen.explain}</p><div className="ja-detailstep"><b>متى تتم المعالجة؟</b><p>{chosen.when}</p></div><table><thead><tr><th>الجانب</th><th>الحسابات (مثال)</th></tr></thead><tbody><tr><td>مدين</td><td>{chosen.debit}</td></tr><tr><td>دائن</td><td>{chosen.credit}</td></tr></tbody></table><div className="ja-detailstep"><b>مستند الإثبات</b><p>{chosen.source}</p></div><div className="ja-detailstep"><b>الرقابة قبل الترحيل</b><p>{chosen.checks}</p></div><div className="ja-detailstep"><b>الأثر على القوائم</b><p>{chosen.report}</p></div>{phase&&<div className="ja-detailstep ja-phase"><b>مرحلة: {steps.find(s=>s.id===phase)?.title}</b><p>{casePhaseDescription(chosen,phase)}</p></div>}<div className="ja-trail">المصدر ← الاعتماد ← اليومية ← الأستاذ ← الميزان ← القوائم</div><button type="button" onClick={()=>{const str=`${chosen.title}\nمتى: ${chosen.when}\nمدين: ${chosen.debit}\nدائن: ${chosen.credit}\nالمستند: ${chosen.source}\nالأثر: ${chosen.report}`;void navigator.clipboard?.writeText(str)}}>نسخ شرح هذه المعالجة</button></>:
     <><div className="ja-eyebrow">مدخل المخطط</div><h2>{selectedGroup?.label||'خريطة الإجراءات والقيود'}</h2><p>{selectedGroup?`عدد المعالجات التعليمية: ${entries.filter(c=>c.group===selectedGroup.id).length}. اختاري إحدى العقد التي ظهرت تحت المجموعة، ثم انقري مراحل القيد.`:'اضغطي إحدى مجموعات العمليات داخل الخريطة لتظهر القيود التابعة لها، ثم افتحي القيد لعرض المستند والمدين والدائن ومسار الترحيل.'}</p><div className="ja-info">لا ينشئ هذا الأطلس قيودًا فعلية، ولا يتصل ببيانات المنشأة المالية.</div><div className="ja-detailstep"><b>الترتيب الصحيح</b><p>المستند المعتمد ← اليومية العامة ← الأستاذ العام ← ميزان المراجعة ← القوائم المالية. اليومية الأمريكية عرض تبويبي وليست دفتر ترحيل ثانٍ.</p></div></>}
    <div className="ja-meta">المنشأة: {companyName}<br/>المستخدم: {userName}</div>
   </aside>
  </div>
  <footer className="ja-footer">ميزان جواهر • بيانات تعليمية لا تصلح لإقرار ضريبي أو اعتماد قيد إنتاجي.</footer>
 </section>;
}
