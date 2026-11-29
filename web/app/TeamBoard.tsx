'use client';
import {useEffect,useState} from 'react';

const labels:Record<string,string>={task:'مهمة',news:'خبر',maintenance:'صيانة',update:'تحديث'};
type Item={id:string;kind:string;body:string;email:string;closed:boolean};
type Board={members?:{id:string;email:string;role:string}[];items:Item[];alerts:{review:number;late:number;recent:number}};
type Props={cid:string;role:string;dashboard:boolean;go:(tab:string)=>void;request:(path:string,init?:RequestInit)=>Promise<any>};
export default function TeamBoard({cid,role,dashboard,go,request}:Props){
 const path='/companies/'+cid+'/board';
 const [data,setData]=useState<Board|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const [kind,setKind]=useState('task'),[body,setBody]=useState(''),[email,setEmail]=useState(''),[memberRole,setMemberRole]=useState('accountant'),[message,setMessage]=useState('');
 const [group,setGroup]=useState(''),[entries,setEntries]=useState<{id:string;memo:string;date:string}[]|null>(null);
 useEffect(()=>{
   let active=true;setEntries(null);
   if(group&&dashboard)request(path+'/entries?group='+group).then(v=>{if(active)setEntries(v)}).catch(e=>{if(active)setError(e.message)});
   return ()=>{active=false};
 },[group,path,request,dashboard,data]);
 const [index,setIndex]=useState(0);
 const [filter,setFilter]=useState("all"),[search,setSearch]=useState("");
 useEffect(()=>{
   let alive=true;
   const load=()=>request(path).then(v=>{if(alive)setData(v)}).catch(e=>{if(alive)setError(e.message)});
   load();const timer=setInterval(load,30000);
   return ()=>{alive=false;clearInterval(timer)};
 },[path,request,dashboard]);
 async function save(payload:object){
   setBusy(true);setError('');setMessage('');
   try{await request(path,{method:'POST',body:JSON.stringify(payload)});setData(await request(path));setMessage('تم الحفظ');return true}
   catch(e){setError((e as Error).message);return false}finally{setBusy(false)}
 }
 const news=data?.items.filter(v=>v.kind!=='task'&&!v.closed)||[],tasks=data?.items.filter(v=>v.kind==='task')||[];
 const current=news[index%Math.max(1,news.length)];
 useEffect(()=>{if(news.length<2)return;const t=setInterval(()=>setIndex(i=>i+1),10000);return ()=>clearInterval(t)},[news.length]);
 const visible=tasks.filter(t=>(filter==='all'||(filter==='done')===t.closed)&&(`${t.body} ${t.email}`).toLowerCase().includes(search.toLowerCase()));
 return <div className="team-board upgraded-board">{error&&<p role="alert">{error}</p>}
 {current&&<aside className="news-strip"><strong>{labels[current.kind]}</strong><span>{current.body}</span>{news.length>1&&<button onClick={()=>setIndex(i=>i+1)}>الخبر التالي ←</button>}</aside>}
 {dashboard&&<>{data&&<section className="panel"><h3>تنبيهات القيود</h3><div className="alert-links">
 <button onClick={()=>setGroup('review')}>بانتظار المراجعة · {data.alerts.review}</button><button onClick={()=>setGroup('late')}>متأخرة عن نهاية الفترة · {data.alerts.late}</button><button onClick={()=>setGroup('recent')}>تم ترحيلها آخر ٧ أيام · {data.alerts.recent}</button></div>{group&&<div><h4>{{review:'قيود بانتظار المراجعة',late:'قيود متأخرة',recent:'قيود اكتمل ترحيلها'}[group as 'review'|'late'|'recent']} · أحدث ٣٠ قيدًا</h4>{entries===null?'جارٍ التحميل…':entries.length?entries.map(j=><div className="board-row" key={j.id}><b>{j.memo}</b><small>{j.date}</small></div>):'لا توجد قيود بهذه الحالة.'}<button className="text-action" onClick={()=>go('journals')}>فتح اليومية ←</button></div>}</section>}
 <section className="panel"><h3>مذكرة الفريق</h3><div className="board-metrics"><span>المهام {tasks.length}</span><span>مفتوحة {tasks.filter(t=>!t.closed).length}</span><span>مكتملة {tasks.filter(t=>t.closed).length}</span></div><div className="board-filters"><input aria-label="بحث المهام" placeholder="بحث في المهام…" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="حالة المهمة" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">كل المهام</option><option value="open">مفتوحة</option><option value="done">مكتملة</option></select></div>{!data?<p>جارٍ تحميل المهام…</p>:visible.length?visible.map(t=><div className="board-row" key={t.id}><div><strong>{t.body}</strong><small>{t.email} · {t.closed?'مكتملة':'مفتوحة'}</small></div>{role!=='viewer'&&<button disabled={busy} onClick={()=>save({action:'close',id:t.id,closed:!t.closed})}>{t.closed?'إعادة فتح':'إكمال'}</button>}</div>):<p>لا توجد مهام مشتركة بعد.</p>}
 {role!=='viewer'&&<form onSubmit={async e=>{e.preventDefault();if(await save({kind,body}))setBody('')}}>
 <label>نوع الإضافة<select value={kind} onChange={e=>setKind(e.target.value)}>{Object.entries(labels).filter(([k])=>k==='task'||role==='owner').map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <label>{kind==='task'?'نص المهمة':'نص الشريط الإخباري'}<textarea required maxLength={600} value={body} onChange={e=>setBody(e.target.value)}/></label><button className="primary" disabled={busy||!body.trim()}>{kind==='task'?'إضافة مهمة':'نشر في الشريط'}</button></form>}</section>
 {role==='owner'&&<section className="panel"><h3>إدارة الأخبار</h3>{news.map(n=><div className="board-row" key={n.id}><span>{n.body}</span><button disabled={busy} onClick={()=>save({action:'close',id:n.id,closed:true})}>إنهاء العرض</button></div>)}
 </section>}
 {role==='owner'&&<section className="panel"><h3>أعضاء الفريق والصلاحيات</h3>{data?.members?.map(m=><div className="board-row" key={m.id}><b>{m.email}</b>{m.role==='owner'?<span>مدير المنشأة</span>:<select aria-label="صلاحية العضو" disabled={busy} value={m.role} onChange={e=>save({action:'memberRole',id:m.id,role:e.target.value})}><option value="accounts_manager">مدير الحسابات</option><option value="accountant">محاسب</option><option value="viewer">اطلاع فقط</option></select>}</div>)}<form onSubmit={async e=>{e.preventDefault();if(await save({action:'member',email,role:memberRole}))setEmail('')}}><label>إضافة عضو ببريده المسجل<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>صلاحية العضو<select value={memberRole} onChange={e=>setMemberRole(e.target.value)}><option value="accounts_manager">مدير الحسابات</option><option value="accountant">المحاسب</option><option value="viewer">الاطلاع فقط</option></select></label><button className="primary" disabled={busy}>إضافة إلى المنشأة</button></form></section>}
 {message&&<span role="status">{message}</span>}</>}</div>
}
