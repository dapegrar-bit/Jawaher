import {useState} from 'react';

const reports=[
 {group:'الإدارة المالية',title:'ورقة عمل القوائم الموحدة',detail:'تجميع الشركات والتسويات اليدوية.',tab:'sector-group'},
 {group:'الإدارة المالية',title:'الحركة النقدية',detail:'صافي المقبوضات والمدفوعات.',tab:'sector-cash'},
 {group:'المحاسبة',title:'ميزان المراجعة',detail:'راجعي الأرصدة المدينة والدائنة في تاريخ محدد.',tab:'trial'},
 {group:'المحاسبة',title:'حركة حساب',detail:'تتبعي قيود حساب بين تاريخين من دفتر الأستاذ.',tab:'ledger'},
 {group:'المحاسبة',title:'دفتر اليومية',detail:'راجعي بيان القيد وحالته قبل الترحيل.',tab:'journals'},
 {group:'الإدارة المالية',title:'التقارير المالية',detail:'اعرضي التقارير المبنية على حسابات المنشأة.',tab:'financial'},
 {group:'الإدارة المالية',title:'أعمار الذمم',detail:'تابعي أرصدة العملاء والموردين حسب مدة الاستحقاق.',tab:'aging'},
 {group:'الرقابة',title:'سجل التدقيق',detail:'تتبعي من نفّذ العملية ومتى سُجلت.',tab:'audit'}
];
export function downloadTable(name:string,rows:string[][]){
 const cell=(value:string)=>'"'+(/^[\s]*[=+@-]/.test(value)&&!/^[-+]?\d+(\.\d+)?$/.test(value)?"'":"")+value.replace(/"/g,'""')+'"';
 const file=new Blob(['\uFEFF',rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(file),link=document.createElement('a');
 link.href=url;link.download=name+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function ReportsHub({go}:{go:(tab:string)=>void}){
 const [group,setGroup]=useState('الكل');
 return <section><div className="report-filters" aria-label="تصنيف التقارير">{['الكل','المحاسبة','الإدارة المالية','الرقابة'].map(g=><button key={g} aria-pressed={g===group} onClick={()=>setGroup(g)}>{g}</button>)}</div><div className="track-grid">{reports.filter(r=>group==='الكل'||r.group===group).map(r=><article className="track" key={r.tab}><small>{r.group}</small><h2>{r.title}</h2><p>{r.detail}</p><button className="text-action" onClick={()=>go(r.tab)}>فتح {r.title} ←</button></article>)}</div></section>;
}
