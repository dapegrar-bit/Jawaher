'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {makeWaemAlerts,type AgingSource,type FollowupSource,type BoardSource,type BotAlert} from './waem-bot-alerts';

type Props={companyId:string;companyName:string;displayName:string;draftJournals:number;go:(tab:string)=>void};
const categoryIcon:Record<BotAlert['category'],string>={overdue:'!',due:'◷',approval:'✉',payment:'◈',update:'✦',welcome:'♡',review:'▤'};
async function read<T>(path:string,signal:AbortSignal):Promise<T>{
  const r=await fetch(path,{credentials:'include',cache:'no-store',signal,headers:{'X-Jawaher-Client':'web'}});
  if(!r.ok)throw Error('المصدر غير متاح');
  return r.json();
}
export default function WaemCompanion({companyId,companyName,displayName,draftJournals,go}:Props){
  const [open,setOpen]=useState(false),[hidden,setHidden]=useState(false),[alerts,setAlerts]=useState<BotAlert[]>([]);
  const [unavailable,setUnavailable]=useState(0),[selected,setSelected]=useState(0),[firstLoad,setFirstLoad]=useState(true),[preview,setPreview]=useState(true);
  const seen=useRef('');
  useEffect(()=>{setOpen(false);setHidden(false);setSelected(0);setAlerts([]);setFirstLoad(true);setPreview(true);seen.current=''},[companyId]);
  useEffect(()=>{
    const ctrl=new AbortController();let alive=true;
    async function load(){
      const base=`/backend/companies/${encodeURIComponent(companyId)}`;
      const result=await Promise.allSettled([
        read<AgingSource[]>(`${base}/reports/aging`,ctrl.signal),
        read<{items:FollowupSource[]}>(`${base}/waem-followups`,ctrl.signal),
        read<{items:BoardSource[]}>(`${base}/board`,ctrl.signal)
      ]);
      if(!alive)return;
      const data=result.map(x=>x.status==='fulfilled'?x.value:null);
      setAlerts(makeWaemAlerts({aging:(data[0] as AgingSource[]|null)||[],followups:(data[1] as {items:FollowupSource[]}|null)?.items||[],board:(data[2] as {items:BoardSource[]}|null)?.items||[],draftJournals}));
      setUnavailable(result.filter(x=>x.status==='rejected').length);setFirstLoad(false);
    }
    void load();const timer=setInterval(()=>{if(!document.hidden)void load()},60000);
    const refresh=()=>{if(!document.hidden)void load()};document.addEventListener('visibilitychange',refresh);
    return ()=>{alive=false;ctrl.abort();clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
  },[companyId,draftJournals]);
  const messages=useMemo(()=>[{id:`welcome:${companyId}`,category:'welcome' as const,title:`مرحبًا ${displayName.trim().split(/\s+/)[0]||'بك'} 👋`,description:`أنا جواهر، مساعدتك اللطيفة في ${companyName}. أساعدك في العثور على التنبيهات والإعلانات المسجلة في منشأتك.`,target:'dashboard',priority:0},...alerts],[companyId,companyName,displayName,alerts]);
  const current=messages[Math.min(selected,messages.length-1)];
  const alertSignature=alerts.map(a=>a.id).join('|');
  useEffect(()=>{if(!firstLoad&&alertSignature!==seen.current){seen.current=alertSignature;setPreview(true);const timer=setTimeout(()=>setPreview(false),10000);return ()=>clearTimeout(timer)}},[alertSignature,firstLoad]);
  useEffect(()=>{const timer=setTimeout(()=>setPreview(false),12000);return ()=>clearTimeout(timer)},[companyId]);
  if(hidden)return <button type="button" className="waem-bot-restore" onClick={()=>setHidden(false)} aria-label="إظهار جواهر">◈ إظهار المرافق</button>;
  return <div className="waem-bot" dir="rtl" aria-label="جواهر والتنبيهات">
    {open&&<section className="waem-bot-panel" aria-label="تنبيهات جواهر" aria-live="off">
      <header><div><b>جواهر</b><small>التنبيهات الحقيقية للمنشأة</small></div><button type="button" onClick={()=>setOpen(false)} aria-label="إغلاق لوحة التنبيهات">×</button></header>
      <div className="waem-bot-message"><span className={`waem-bot-message-icon ${current.category}`}>{categoryIcon[current.category]}</span><div><strong>{current.title}</strong><p>{current.description}</p></div></div>
      <div className="waem-bot-pager"><button type="button" onClick={()=>setSelected(i=>(i+messages.length-1)%messages.length)} aria-label="التنبيه السابق">السابق</button><span>{Math.min(selected,messages.length-1)+1} / {messages.length}</span><button type="button" onClick={()=>setSelected(i=>(i+1)%messages.length)} aria-label="التنبيه التالي">التالي</button></div>
      {firstLoad?<p className="waem-bot-note">جارٍ فحص الإشعارات…</p>:<p className="waem-bot-note">{alerts.length?`${alerts.length} تنبيه/إعلان من السجلات المتاحة`:'لا توجد تنبيهات مستحقة في البيانات التي أمكن فحصها.'}{unavailable?` تعذر تحميل ${unavailable} من مصادر التنبيه.`:''}</p>}
      <div className="waem-bot-buttons"><button type="button" className="waem-bot-go" onClick={()=>{go(current.target);setOpen(false)}}>فتح القسم المرتبط ←</button><button type="button" onClick={()=>{setHidden(true);setOpen(false)}}>إخفاء المرافق</button></div>
    </section>}
    {!open&&preview&&<button type="button" className="waem-bot-preview" onClick={()=>{setPreview(false);setOpen(true)}} aria-label="فتح رسالة جواهر"><b>{alerts.length?`لديك ${alerts.length} إشعار/متابعة`:'مرحبًا بك في ميزان جواهر!'}</b><span>{alerts.length?alerts[0].title:'أنا جواهر! اضغطي عليّ لأعرض لك التنبيهات والمتابعات.'}</span></button>}
    <button type="button" className="waem-bot-character" onClick={()=>{setPreview(false);setOpen(o=>!o)}} aria-expanded={open} aria-label={`جواهر: ${alerts.length} تنبيه متاح`} title="جواهر · افتحي التنبيهات">
      <span className="waem-bot-ear left"/><span className="waem-bot-ear right"/><span className="jawaher-bot-bow" aria-hidden="true"><i/><b>◆</b><i/></span><span className="jawaher-bot-sparkle" aria-hidden="true">✦</span>
      <span className="waem-bot-face"><span className="waem-bot-eyes"><i/><i/></span><span className="jawaher-bot-cheek left"/><span className="jawaher-bot-cheek right"/><span className="waem-bot-smile">⌣</span></span>
      <span className="waem-bot-caption">جواهر</span>
      {alerts.length>0&&<span className="waem-bot-count">{alerts.length>9?'9+':alerts.length}</span>}
    </button>
  </div>;
}
