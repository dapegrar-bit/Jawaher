'use client';
import {useMemo,useState} from 'react';
import innovations from './waem-innovations.json';
export default function WaemInnovations(){
 const [search,setSearch]=useState('');
 const rows=useMemo(()=>innovations.filter(item=>[item.name,item.english,String(item.id)].some(v=>v.toLowerCase().includes(search.trim().toLowerCase()))),[search]);
 return <section className="panel full-panel" dir="rtl" id="waem-innovations">
  <div className="panel-heading"><div><h2>وائم | مركز الابتكارات المالية الأربعين</h2><p>فهرس مقترحات التطوير المالي من الملف المرجعي الأصلي. لا تعني البطاقات أن هذه الابتكارات مبرمجة.</p></div></div>
  <p className="helptext">جميع العناصر المعروضة أدناه <strong>مقترحات غير منفذة</strong>، وقد خُصصت هذه الصفحة لتوثيقها وتتبعها دون تقديم نتائج أو أرصدة مالية وهمية.</p>
  <label className="field"><span>البحث في الابتكارات برقمها أو اسمها</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="مثلاً: إنصاف أو Invoice DNA" /></label>
  <p>عدد النتائج: {rows.length} من أصل 40</p>
  <div className="waem-cards">{rows.map(item=><article className="waem-unit" key={item.id}><h3>{String(item.id).padStart(2,'0')} | {item.name}</h3><p lang="en" dir="ltr">{item.english}</p><small>حالة التنفيذ: {item.status}</small></article>)}</div>
 </section>
}
