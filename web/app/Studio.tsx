'use client';
import {useEffect,useState} from 'react';

const ACCENTS=[['violet','بنفسجي'],['cyan','سماوي'],['emerald','زمردي'],['amber','ذهبي'],['rose','وردي']];
export function Appearance(){
  const [mode,setMode]=useState('light'),[accent,setAccent]=useState('violet');
  const apply=(m:string,a:string)=>{setMode(m);setAccent(a);document.documentElement.dataset.mode=m;document.documentElement.dataset.accent=a;try{localStorage.setItem('mizan-look',m+' '+a)}catch{}};
  useEffect(()=>{let v='';try{v=localStorage.getItem('mizan-look')||''}catch{}const [m,a]=v.split(' ');apply(m||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),a||'violet');},[]);
  return <div className="look"><button type="button" className="mode" aria-label={mode==='dark'?'الوضع النهاري':'الوضع الليلي'} onClick={()=>apply(mode==='dark'?'light':'dark',accent)}>{mode==='dark'?'☀️':'🌙'}</button>{ACCENTS.map(([k,n])=><button type="button" key={k} className={'dot '+k} title={n} aria-label={'اللون '+n} aria-pressed={accent===k} onClick={()=>apply(mode,k)}/>)}</div>;
}

type Item={d:string;q:number;p:number};
type Inv={id:string;no:string;date:string;seller:string;vatNo:string;customer:string;rate:number;template:string;items:Item[]};
const TEMPLATES=[['modern','عصري'],['classic','رسمي'],['minimal','بسيط'],['receipt','إيصال حراري']];
const round=(n:number)=>Math.round((n+Number.EPSILON)*100)/100;
const fmt=(n:number)=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const totals=(v:Inv)=>{const net=round(v.items.reduce((s,i)=>s+round(i.q*i.p),0)),tax=round(net*v.rate/100);return {net,tax,total:round(net+tax)}};
const today=()=>new Date().toLocaleDateString('en-CA');
const blank=(n:number):Inv=>({id:String(Date.now()),no:'INV-'+String(n).padStart(4,'0'),date:today(),seller:'',vatNo:'',customer:'',rate:15,template:'modern',items:[{d:'',q:1,p:0}]});
const valid=(v:any):v is Inv=>v&&typeof v.id==='string'&&typeof v.no==='string'&&typeof v.rate==='number'&&Array.isArray(v.items)&&v.items.every((i:any)=>i&&typeof i.q==='number'&&typeof i.p==='number');
function save(name:string,text:string,type:string){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const cell=(x:unknown)=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};

export function InvoiceStudioPlus({cid,view,go}:{cid:string;view:'design'|'archive';go:(k:string)=>void}){
  const key='mizan-inv-'+cid,draftKey=key+'-draft';
  const [list,setList]=useState<Inv[]>([]),[inv,setInv]=useState<Inv>(()=>blank(1)),[msg,setMsg]=useState(''),[q,setQ]=useState(''),[ready,setReady]=useState(false);
  useEffect(()=>{let l:Inv[]=[],d:unknown=null;try{l=JSON.parse(localStorage.getItem(key)||'[]').filter(valid);d=JSON.parse(sessionStorage.getItem(draftKey)||'null')}catch{}setList(l);setInv(valid(d)?d:blank(l.length+1));setReady(true)},[key]);
  useEffect(()=>{if(ready)try{sessionStorage.setItem(draftKey,JSON.stringify(inv))}catch{}},[inv,ready]);
  const store=(l:Inv[],ok:string)=>{try{localStorage.setItem(key,JSON.stringify(l));setList(l);setMsg(ok)}catch{setMsg('تعذّر الحفظ: مساحة المتصفح ممتلئة أو محظورة')}};
  const set=(p:Partial<Inv>)=>setInv(v=>({...v,...p}));
  const item=(n:number,p:Partial<Item>)=>set({items:inv.items.map((x,i)=>i===n?{...x,...p}:x)});
  const t=totals(inv);

  if(view==='archive'){
    const rows=list.filter(v=>(v.no+v.customer+v.date).includes(q));
    return <section className="panel studio">
      <div className="bar"><input placeholder="بحث بالرقم أو العميل أو التاريخ" value={q} onChange={e=>setQ(e.target.value)}/>
        <button onClick={()=>save('invoices.csv','\ufeff'+[['الرقم','التاريخ','العميل','قبل الضريبة','الضريبة','الإجمالي'],...rows.map(v=>{const s=totals(v);return [v.no,v.date,v.customer,s.net,s.tax,s.total]})].map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv')}>تصدير Excel (CSV)</button>
        <button onClick={()=>save('invoices-backup.json',JSON.stringify(list,null,2),'application/json')}>نسخة احتياطية</button>
        <label className="file">استعادة نسخة<input type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const data=JSON.parse(await f.text()).filter(valid) as Inv[];const ids=new Set(list.map(v=>v.id));const add=data.filter(v=>!ids.has(v.id));store([...list,...add],`أُضيفت ${add.length} فاتورة`)}catch{setMsg('الملف ليس نسخة احتياطية صالحة')}}}/></label></div>
      <p role="status">{msg}</p>
      <div className="table-wrap"><table><thead><tr><th>الرقم</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th><th/></tr></thead><tbody>{rows.map(v=><tr key={v.id}><td>{v.no}</td><td>{v.date}</td><td>{v.customer}</td><td>{fmt(totals(v).total)}</td><td><button onClick={()=>{try{sessionStorage.setItem(draftKey,JSON.stringify(v))}catch{}go('invoice-templates')}}>فتح</button> <button onClick={()=>{if(confirm('حذف الفاتورة '+v.no+'؟'))store(list.filter(x=>x.id!==v.id),'حُذفت')}}>حذف</button></td></tr>)}</tbody></table></div>
      {!rows.length&&<p>لا توجد فواتير محفوظة. <button onClick={()=>go('invoice-templates')}>أنشئي فاتورة</button></p>}
    </section>;
  }
  return <div className="studio studio-grid">
    <section className="panel">
      <div className="bar">{TEMPLATES.map(([k,n])=><button key={k} aria-pressed={inv.template===k} onClick={()=>set({template:k})}>{n}</button>)}</div>
      {([['seller','اسم المنشأة'],['vatNo','الرقم الضريبي'],['customer','العميل'],['no','رقم الفاتورة'],['date','التاريخ']] as const).map(([k,n])=><label key={k}>{n}<input type={k==='date'?'date':'text'} value={inv[k]} onChange={e=>set({[k]:e.target.value})}/></label>)}
      <label>الضريبة<select value={inv.rate} onChange={e=>set({rate:+e.target.value})}><option value={15}>15%</option><option value={0}>0%</option></select></label>
      {inv.items.map((x,i)=><div className="item" key={i}><input aria-label="الوصف" placeholder="الوصف" value={x.d} onChange={e=>item(i,{d:e.target.value})}/><input aria-label="الكمية" type="number" min="0" value={x.q} onChange={e=>item(i,{q:Math.max(0,+e.target.value)})}/><input aria-label="السعر" type="number" min="0" value={x.p} onChange={e=>item(i,{p:Math.max(0,+e.target.value)})}/><button aria-label="حذف البند" disabled={inv.items.length<2} onClick={()=>set({items:inv.items.filter((_,n)=>n!==i)})}>✕</button></div>)}
      <div className="bar"><button onClick={()=>set({items:[...inv.items,{d:'',q:1,p:0}]})}>＋ بند</button>
        <button className="main" onClick={()=>{if(!inv.customer.trim()||t.total<=0){setMsg('أدخلي اسم العميل وبندًا بقيمة أكبر من صفر');return}if(list.some(v=>v.no===inv.no&&v.id!==inv.id)){setMsg('رقم الفاتورة مستخدم');return}store([inv,...list.filter(v=>v.id!==inv.id)],'حُفظت في الأرشيف')}}>حفظ</button>
        <button onClick={()=>window.print()}>طباعة / PDF</button><button onClick={()=>setInv(blank(list.length+1))}>جديدة</button></div>
      <p role="status">{msg}</p>
    </section>
    <article className={'inv-paper '+inv.template}>
      <header><h2>{inv.seller||'اسم المنشأة'}</h2><div>فاتورة {inv.no}<br/>{inv.date}</div></header>
      <p>العميل: {inv.customer||'—'}{inv.vatNo&&<><br/>الرقم الضريبي: {inv.vatNo}</>}</p>
      <table><thead><tr><th>الوصف</th><th>الكمية</th><th>السعر</th><th>المبلغ</th></tr></thead><tbody>{inv.items.map((x,i)=><tr key={i}><td>{x.d||'—'}</td><td>{x.q}</td><td>{fmt(x.p)}</td><td>{fmt(round(x.q*x.p))}</td></tr>)}</tbody></table>
      <p>قبل الضريبة: {fmt(t.net)}<br/>الضريبة {inv.rate}%: {fmt(t.tax)}</p><h3>الإجمالي: {fmt(t.total)} ر.س</h3>
      <small>نموذج داخلي، وليس فاتورة إلكترونية معتمدة من الهيئة.</small>
    </article>
  </div>;
}

export function VatCalc(){
  const [amount,setAmount]=useState(1000),[inc,setInc]=useState(false);
  const net=round(inc?amount/1.15:amount),total=round(inc?amount:amount*1.15);
  return <section className="panel studio"><label>المبلغ<input type="number" min="0" value={amount} onChange={e=>setAmount(Math.max(0,+e.target.value))}/></label>
    <div className="bar"><button aria-pressed={!inc} onClick={()=>setInc(false)}>غير شامل الضريبة</button><button aria-pressed={inc} onClick={()=>setInc(true)}>شامل الضريبة</button></div>
    <div className="vat">{[['قبل الضريبة',net],['الضريبة 15%',round(total-net)],['الإجمالي',total]].map(([n,v])=><div key={String(n)}><span>{n}</span><b>{fmt(Number(v))}</b></div>)}</div></section>;
}
