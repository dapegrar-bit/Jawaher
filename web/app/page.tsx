'use client';
import AccountingTrace from './AccountingTrace';
import NativeAccountingAtlas from './NativeAccountingAtlas';
import JawaherFinancialFlows,{FLOW_VIEWS} from './JawaherFinancialFlows';
import WaemCompanion from './WaemCompanion';
import WaemFollowups from './WaemFollowups';
import WaemInnovations from './WaemInnovations';
import WaemScopeCatalog from './WaemScopeCatalog';
import WaemFinancialHub from './WaemFinancialHub';
import ProfessionalQuotes from './ProfessionalQuotes';
import WaemOperations from './WaemOperations';
import SectorFinance from './SectorFinance';
import {sectors} from './sector-core';
import {ReportsHub,downloadTable} from './ReportsHub';
import TeamBoard from './TeamBoard';
import Academy from './Academy';
import {AccountProfile,AgentAdmin,roles,Profile} from './Upgrade';
import {PlatformGuide} from './BridgeGuide';
import {Ledger,ServiceTracks,Assistant} from './FinanceDesk';
import Intelligence from './Intelligence';
import Devices from './Devices';
import Universe from './Universe';
import {CrystalDashboard,ThemePicker,NewsCenter,InvoiceStudio} from './Crystal';
import CommerceWorkspace from './commerce';
import {Appearance,InvoiceStudioPlus,VatCalc} from './Studio';
import AdvancePayments from './AdvancePayments';
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Company = {id:string;name:string;currency:string;role:string};
type Account = {id:string;code:string;name:string;kind:string;active:boolean;postable:boolean};
type Period = {id:string;title:string;starts_on:string;ends_on:string;status:string};
type Journal = {id:string;entry_date:string;memo:string;status:string;total:string;created_at:string};
type TrialRow = {id:string;code:string;name:string;kind:string;debitBalance:string;creditBalance:string};
type Trial = {asOf:string;rows:TrialRow[];totals:{debit:string;credit:string}};
type Audit = {event:string;created_at:string;email:string};
type Tab = 'invoice-templates' | 'invoice-archive' | 'vat-calc' | 'advances' | 'waem-diagrams' | 'jf-overview' | 'jf-cycles' | 'jf-map' | 'jf-registry' | 'jf-review' | 'jf-lab' | 'jf-sales' | 'jf-quotes' | 'jf-receipts' | 'jf-purchases' | 'jf-expenses' | 'jf-tax' | 'jf-subscriptions' | 'jf-closing' | 'waem-atlas' | 'waem-followups' | 'accounting-trace' | 'waem-innovations' | 'waem-scope' | 'waem-financial-hub' | 'waem-operations' | 'professional-quotes' | 'sector-settings' | 'sector-chart' | 'sector-projects' | 'sector-cash' | 'sector-group' | 'sector-treatments' | 'profile' | 'agent-admin' | 'guide' | 'news' | 'news-admin' | 'invoice-demo' | 'universe' | 'devices' | 'intelligence' | 'reports' | 'academy' | 'ledger' | 'services' | 'assistant' | 'dashboard' | 'accounts' | 'journals' | 'trial' | 'audit' | 'contacts' | 'catalog' | 'sales' | 'purchases' | 'financial' | 'aging' | 'bridge' | 'insights' | 'compliance' | 'settings';
type Line = {accountId:string;debit:string;credit:string};
const API = '/backend';
const money = (v:string|number|undefined) => new Intl.NumberFormat('ar-SA',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(v||0));
const today = () => new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Riyadh'});
const AR_KINDS:Record<string,string>={asset:'أصول',liability:'التزامات',equity:'حقوق ملكية',income:'إيرادات',expense:'مصروفات'};
const NAV:{key:Tab;icon:string;label:string;detail:string}[] = [
  {key:'invoice-templates',icon:'🧾',label:'نماذج الفواتير',detail:'أربعة أشكال للفاتورة مع الطباعة وحفظ PDF'},
  {key:'invoice-archive',icon:'🗄️',label:'أرشيف الفواتير',detail:'تخزين الفواتير وتصديرها واستعادتها'},
  {key:'vat-calc',icon:'🧮',label:'حاسبة ضريبة القيمة المضافة',detail:'احتساب الضريبة من مبلغ شامل أو غير شامل'},
  {key:'waem-diagrams',icon:'📘',label:'مركز المعالجات المالية',detail:'المخططات والمعالجات المحاسبية الأصلية داخل ميزان جواهر'},
  ...FLOW_VIEWS.filter(v=>v.id!=='overview').map(v=>({key:('jf-'+v.id) as Tab,icon:v.icon,label:v.title,detail:'الشرح التفاعلي للمعالجات ضمن ميزان جواهر'})),
  {key:'waem-atlas',icon:'🧭',label:'أطلس القيود التفاعلي',detail:'أطلس أصلي داخل الصفحة، يوضح التفرعات وأثر القيود والتقارير'},
  {key:'advances',icon:'💰',label:'الدفعات المقدمة والتسويات',detail:'إدارة دفعات العملاء والموردين وربط تسوياتها بالفواتير والقيود'},
  {key:'waem-followups',icon:'⇄',label:'مركز المتابعة العامة والموافقات والدفع',detail:'قائمة شاملة: عروض وعقود وفواتير البيع والشراء ومسار الدفع وموافقات العملاء'},
  {key:'accounting-trace',icon:'⇣',label:'رحلة المعالجات واليومية الأمريكية',detail:'مخطط القيود وتتبّعها إلى الأستاذ والميزان والقوائم'},
  {key:'waem-innovations',icon:'✨',label:'40 ابتكارًا',detail:'أفكار التطوير المالي وحالتها الفعلية'},
  {key:'waem-scope',icon:'🧩',label:'فهرس 158 عملية',detail:'المتطلبات ومخططات القسم 22'},
  {key:'waem-financial-hub',icon:'◈',label:'وائم | البوابة المالية',detail:'منتجات وباقات واشتراكات حقيقية'},
  {key:'waem-operations',icon:'🗂️',label:'خريطة 32 وحدة',detail:'الفهرس التشغيلي ونقاط الدخول وحالة التنفيذ'},
  {key:'professional-quotes',icon:'▤',label:'عروض وائم والعقود',detail:'عروض فنية ومالية بإصدارات معتمدة'},
  {key:'sector-settings',icon:'⚙',label:'القطاع والسياسات المحاسبية',detail:'إعداد نشاط المنشأة والمعايير'},
  {key:'sector-chart',icon:'▦',label:'أدلة الحسابات القطاعية',detail:'قوالب وتخصيص'},
  {key:'sector-projects',icon:'▤',label:'المشاريع والمستخلصات',detail:'العقود والمحتجزات والقيود'},
  {key:'sector-cash',icon:'▥',label:'الحركة النقدية',detail:'كشف المقبوضات والمدفوعات'},
  {key:'sector-group',icon:'◈',label:'القوائم الموحدة',detail:'ورقة عمل التجميع والاستبعادات'},
  {key:'sector-treatments',icon:'▤',label:'المعالجات المحاسبية',detail:'قوالب قيود الاستحقاق والنقد'},
  {key:'profile',icon:'♙',label:'ملفي الشخصي',detail:'الاسم والمسمى المهني'},
  {key:'agent-admin',icon:'✦',label:'لوحة التحكم الأم — بصيرة',detail:'تغذية الوكيل والأسئلة'},
  {key:'guide',icon:'⌘',label:'دليل المنصة والمطورين',detail:'هيكلة المنصة وأكواد الربط'},
  {key:'news',icon:'◉',label:'أخبار المنشأة',detail:'الإعلانات والتحديثات المنشورة'},
  {key:'news-admin',icon:'＋',label:'إدارة الأخبار والنشر',detail:'استوديو النشر · مدير المنشأة'},
  {key:'invoice-demo',icon:'▤',label:'استوديو الفواتير',detail:'معاينة فاتورة افتراضية وباركود'},
  {key:'universe',icon:'✦',label:'منظومة ميزان',detail:'مركز الابتكار وخريطة التطوير'},
  {key:'devices',icon:'⌘',label:'ربط الأجهزة',detail:'الطابعات والميزان الإلكتروني'},
  {key:'intelligence',icon:'◈',label:'مركز الذكاء المالي',detail:'37 أداة ومقترحًا للقرار والنمو'},
  {key:'dashboard',icon:'◫',label:'الرئيسية',detail:'ملخص المنشأة'},
  {key:'reports',icon:'▦',label:'مركز التقارير',detail:'التقارير المحاسبية والإدارية والرقابية'},
  {key:'academy',icon:'◈',label:'أكاديمية جواهر',detail:'دليل استخدام المنصة خطوة بخطوة'},
  {key:'services',icon:'⌘',label:'مسارات الخدمات',detail:'المحاسبة والامتثال والإدارة'},
  {key:'assistant',icon:'✦',label:'مساعد الذكاء الاصطناعي',detail:'بصيرة · الأسئلة المحاسبية'},
  {key:'ledger',icon:'▥',label:'دفتر الأستاذ',detail:'كشف حركة حساب خلال فترة'},
  {key:'accounts',icon:'▦',label:'دليل الحسابات',detail:'شجرة الحسابات'},
  {key:'journals',icon:'▤',label:'القيود اليومية',detail:'مسودات وترحيل'},
  {key:'trial',icon:'▥',label:'ميزان المراجعة',detail:'التقارير المالية'},
  {key:'audit',icon:'◷',label:'سجل التدقيق',detail:'الأحداث المحاسبية'},
  {key:'contacts',icon:'♙',label:'العملاء والموردون',detail:'جهات الاتصال'},
  {key:'catalog',icon:'▧',label:'المنتجات والخدمات',detail:'كتالوج الأسعار'},
  {key:'sales',icon:'↗',label:'فواتير المبيعات',detail:'المسودات والتحصيل'},
  {key:'purchases',icon:'↙',label:'فواتير المشتريات',detail:'الموردون والسداد'},
  {key:'financial',icon:'▥',label:'التقارير المالية',detail:'الأداء المالي'},
  {key:'aging',icon:'◴',label:'أعمار الذمم',detail:'الديون والاستحقاقات'},
  {key:'bridge',icon:'⇄',label:'جواهر جسر',detail:'التكاملات'},
  {key:'insights',icon:'✧',label:'جواهر بصيرة',detail:'مؤشرات وقواعد تحليلية'},
  {key:'compliance',icon:'◇',label:'الامتثال والضريبة',detail:'حالة ربط ZATCA'},
  {key:'settings',icon:'⚙',label:'الفترات المالية',detail:'الإعدادات المالية'}
];
const GROUPS:{title:string;keys:Tab[]}[]=[{title:'نظرة عامة',keys:['dashboard','news','universe','intelligence','assistant','services','academy']},{title:'استوديو الفواتير',keys:['invoice-templates','invoice-archive','vat-calc']},{title:'المبيعات والتشغيل',keys:['advances','waem-followups','waem-financial-hub','professional-quotes','sector-projects','sales','invoice-demo','purchases','contacts','catalog']},{title:'مركز المخططات والمعالجات المحاسبية',keys:['waem-diagrams','jf-cycles','jf-map','jf-registry','jf-review','jf-lab']},{title:'مرجع النظام — المعالجات',keys:['waem-innovations','waem-scope','waem-operations','jf-sales','jf-quotes','jf-receipts','jf-purchases','jf-expenses','jf-tax','jf-subscriptions','jf-closing']},{title:'المحاسبة',keys:['waem-atlas','accounting-trace','sector-chart','sector-treatments','accounts','journals','ledger','trial','aging']},{title:'التقارير والرقابة',keys:['sector-group','sector-cash','reports','financial','insights','audit','compliance']},{title:'التكامل والإعدادات',keys:['sector-settings','devices','bridge','guide','profile','agent-admin','settings','news-admin']}];
async function request<T=any>(path:string,init:RequestInit={}):Promise<T>{
  const response=await fetch(`${API}${path}`,{
    ...init, credentials:'include', cache:'no-store',
    headers:{'Content-Type':'application/json','X-Jawaher-Client':'web',...(init.headers||{})}
  });
  const json=await response.json().catch(()=>({message:'تعذر قراءة استجابة الخادم'}));
  if(response.status===401 && !path.startsWith('/auth/')) window.location.replace('/');
  if(!response.ok) throw new Error(Array.isArray(json.message)?json.message.join(' - '):json.message||`HTTP ${response.status}`);
  return json;
}
function SmallIcon({children}:{children:React.ReactNode}){return <span aria-hidden="true" className="nav-icon">{children}</span>}
function Field({label,children}:{label:string;children:React.ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
function Empty({title,description}:{title:string;description:string}){return <div className="empty"><div className="empty-graphic">▥</div><b>{title}</b><p>{description}</p></div>}

export default function Home(){
  const [loading,setLoading]=useState(true),[user,setUser]=useState<Profile|null>(null);
  const [authMode,setAuthMode]=useState<'register'|'login'>('login');
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[companyName,setCompanyName]=useState(''),[displayName,setDisplayName]=useState('');
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const [companies,setCompanies]=useState<Company[]>([]),[company,setCompany]=useState<Company|null>(null),[tab,setTab]=useState<Tab>('dashboard');
  const [sector,setSector]=useState('services');
  useEffect(()=>{let live=true;setSector('services');if(company)request(`/companies/${company.id}/sector-settings`).then(s=>{if(live)setSector(s.sector)}).catch(()=>{});return ()=>{live=false};},[company?.id]);
  const [registrationSector,setRegistrationSector]=useState('services');
  const [ledgerAccount,setLedgerAccount]=useState('');
  const go=(k:string)=>{if(NAV.some(n=>n.key===k)){setTab(k as Tab);setNotice('');}};
  useEffect(()=>{if(user){const follow=()=>{const k=location.hash.slice(1);if(NAV.some(n=>n.key===k))setTab(k as Tab);};follow();window.addEventListener('hashchange',follow);return ()=>window.removeEventListener('hashchange',follow);}},[user]);
  const [sideOff,setSideOff]=useState(false),[drawer,setDrawer]=useState(false),[folded,setFolded]=useState<string[]>([]);
  const [menu,setMenu]=useState<''|'add'|'alerts'|'account'>(''),[query,setQuery]=useState('');
  const searchRef=useRef<HTMLInputElement>(null),synced=useRef(false);
  useEffect(()=>{setSideOff(localStorage.getItem('mizan-side')==='off');
    const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchRef.current?.focus();}if(e.key==='Escape'){setMenu('');setDrawer(false);setQuery('');}};
    const outside=(e:MouseEvent)=>{if(!(e.target as Element).closest?.('.pop-wrap')){setMenu('');setQuery('');}};
    window.addEventListener('keydown',key);document.addEventListener('click',outside);
    return ()=>{window.removeEventListener('keydown',key);document.removeEventListener('click',outside);};},[]);
  useEffect(()=>{setMenu('');setQuery('');setDrawer(false);if(!user)return;
    const hash=location.hash.slice(1);
    if(!synced.current){synced.current=true;if(!NAV.some(n=>n.key===hash))history.replaceState(null,'','#'+tab);return;}
    if(hash!==tab)history.pushState(null,'','#'+tab);
    window.scrollTo({top:0});},[tab,user]);
  const toggleSide=()=>{if(window.matchMedia('(max-width:900px)').matches){setDrawer(v=>!v);return;}setSideOff(v=>{localStorage.setItem('mizan-side',v?'on':'off');return !v;});};
  const [accounts,setAccounts]=useState<Account[]>([]),[periods,setPeriods]=useState<Period[]>([]);
  const [journals,setJournals]=useState<Journal[]>([]),[trial,setTrial]=useState<Trial|null>(null),[audit,setAudit]=useState<Audit[]>([]);
  const [dashboard,setDashboard]=useState({accounts:0,posted_journals:0,draft_journals:0});
  const [showAccount,setShowAccount]=useState(false),[showJournal,setShowJournal]=useState(false);
  const [acctCode,setAcctCode]=useState(''),[acctName,setAcctName]=useState(''),[acctKind,setAcctKind]=useState('expense');
  const [journalMemo,setJournalMemo]=useState(''),[journalDate,setJournalDate]=useState(today());
  const [periodId,setPeriodId]=useState(''),[lines,setLines]=useState<Line[]>([{accountId:'',debit:'',credit:''},{accountId:'',debit:'',credit:''}]);
  const [asOf,setAsOf]=useState(today());
  const fetchCompanies=useCallback(async()=>{
    const c=await request<Company[]>('/companies');setCompanies(c);
    setCompany(old=>c.find(item=>item.id===(old?.id||sessionStorage.getItem("active-company")))||c[0]||null);return c;
  },[]);
  useEffect(()=>{
    (async()=>{try{const u=await request('/auth/me');setUser(u);await fetchCompanies();}catch{}finally{setLoading(false)}})();
  },[fetchCompanies]);
  const refresh=useCallback(async(cid:string)=>{
    const base=`/companies/${cid}`;
    try {
      const [a,p,j,t,d,au]=await Promise.all([
        request<Account[]>(`${base}/accounts`),request<Period[]>(`${base}/periods`),
        request<Journal[]>(`${base}/journals`),request<Trial>(`${base}/reports/trial-balance?asOf=${asOf}`),
        request<typeof dashboard>(`${base}/dashboard`),request<Audit[]>(`${base}/audit`)
      ]);
      setAccounts(a);setPeriods(p);setJournals(j);setTrial(t);setDashboard(d);setAudit(au);
      setPeriodId(old=>p.some(x=>x.id===old)?old:(p.find(x=>x.status==='open')?.id||''));
    }catch(e){setNotice((e as Error).message)}
  },[asOf]);
  useEffect(()=>{if(company)refresh(company.id);},[company,refresh]);
  async function authenticate(e:FormEvent){
    e.preventDefault();setBusy(true);setNotice('');
    try{
      const path=authMode==='register'?'/auth/register':'/auth/login';
      const result=await request(path,{method:'POST',body:JSON.stringify({email,password,...(authMode==='register'?{companyName,displayName,sector:registrationSector}:{})})});
      setUser(result.user);await fetchCompanies();setPassword('');setTab('dashboard');
    }catch(e){setNotice((e as Error).message)}finally{setBusy(false)}
  }
  async function signOut(){
    try{await request('/auth/logout',{method:'POST',body:'{}'})}catch{setNotice('تعذّر إنهاء الجلسة. تحققي من الاتصال وأعيدي المحاولة.');return;}
    window.location.replace('/');
    setUser(null);setCompany(null);setCompanies([]);setNotice('');setAuthMode('login');
  }
  async function createAccount(e:FormEvent){
    e.preventDefault();if(!company)return;
    setBusy(true);setNotice('');try{
      await request(`/companies/${company.id}/accounts`,{method:'POST',body:JSON.stringify({code:acctCode,name:acctName,kind:acctKind})});
      setAcctCode('');setAcctName('');setShowAccount(false);await refresh(company.id);
      setNotice('تم إنشاء الحساب بنجاح.');
    }catch(e){setNotice((e as Error).message)}finally{setBusy(false)}
  }
  async function createJournal(e:FormEvent){
    e.preventDefault();if(!company)return;
    const normalized=lines.map(l=>({...l,debit:l.debit||'0',credit:l.credit||'0'}));
    setBusy(true);setNotice('');try{
      const result=await request<{id:string}>(`/companies/${company.id}/journals`,{method:'POST',
        body:JSON.stringify({memo:journalMemo,entryDate:journalDate,periodId,
        lines:normalized,idempotencyKey:crypto.randomUUID()})});
      setShowJournal(false);setJournalMemo('');setLines([{accountId:'',debit:'',credit:''},{accountId:'',debit:'',credit:''}]);
      await refresh(company.id);setNotice(`تم حفظ مسودة القيد بنجاح (${result.id.slice(0,8)}).`);
    }catch(e){setNotice((e as Error).message)}finally{setBusy(false)}
  }
  async function postJournal(id:string){
    if(!company||!window.confirm('ترحيل القيد عملية نهائية في هذه النسخة. هل تريد المتابعة؟'))return;
    setBusy(true);setNotice('');try{
      await request(`/companies/${company.id}/journals/${id}/post`,{method:'POST',body:'{}'});
      await refresh(company.id);setNotice('تم ترحيل القيد بنجاح.');
    }catch(e){setNotice((e as Error).message)}finally{setBusy(false)}
  }
  useEffect(()=>{if(!user)return;const check=async()=>{try{const active=await request("/auth/me");if(active.id!==user.id)window.location.replace("/");}catch{window.location.replace("/");}};const focus=()=>{if(!document.hidden)void check();};const timer=setInterval(check,60000);document.addEventListener("visibilitychange",focus);return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",focus);};},[user]);
  const [journalSearch,setJournalSearch]=useState(''),[journalStatus,setJournalStatus]=useState('');
  const visibleJournals=journals.filter(j=>(!journalStatus||j.status===journalStatus)&&j.memo.includes(journalSearch.trim()));
  const canWrite=company?.role!=='viewer';
  const currentTitle=NAV.find(x=>x.key===tab)?.label;
  const activeAccounts=useMemo(()=>accounts.filter(a=>a.active&&a.postable),[accounts]);
  if(loading)return <div className="loading-screen">جارٍ تهيئة ميزان جواهر...</div>;
  if(!user)return <div className="auth-page">
    <div className="auth-side">
      <div className="brand mark"><span className="brand-symbol"><img src="/brand/jawaher-logo.svg" alt="شعار ميزان جواهر"/></span><span><b>ميزان جواهر</b><small>MIZAN JAWAHER</small></span></div>
      <div className="auth-message"><div className="art-orbit"><img src="/ledger.png" alt="مجسم لدفتر الحسابات والأعمدة المالية"/></div><h1>ميزان <em>جواهر</em></h1>
      <p>لا نكتفي بحساب أموالك… بل نساعدك على صناعة مستقبلها.</p>
      <div className="auth-features"><span>القيود اليومية</span><span>مذكرة الفريق</span><span>أكاديمية جواهر</span></div></div>
      
    </div>
    <div className="auth-panel"><Appearance/><form className="auth-form" onSubmit={authenticate}>
      <div className="mobile-brand"><b>ميزان جواهر</b></div>
      <div className="eyebrow">بوابة المنشأة</div><h2>{authMode==='register'?'أنشئي مساحة عملك':'مرحبًا بعودتك'}</h2>
      <p>{authMode==='register'?'أنشئي حسابك لفتح مساحة عمل للمنشأة.':'سجّلي الدخول للوصول إلى حسابات منشأتك ومهام الفريق.'}</p>
      {authMode==='register'&&<Field label="الاسم الكامل"><input required maxLength={120} value={displayName} onChange={e=>setDisplayName(e.target.value)}/></Field>}
      {authMode==='register'&&<Field label="اسم المنشأة"><input required placeholder="مثال: شركة جواهر للخدمات" value={companyName} maxLength={180} onChange={e=>setCompanyName(e.target.value)}/></Field>}
      {authMode==='register'&&<Field label="قطاع المنشأة — دليل الحسابات المبدئي"><select value={registrationSector} onChange={e=>setRegistrationSector(e.target.value)}>{Object.entries(sectors).map(([key,sector])=><option key={key} value={key}>{sector.label}</option>)}</select></Field>}
      <Field label="البريد الإلكتروني"><input dir="ltr" type="email" required placeholder="name@company.com" value={email} onChange={e=>setEmail(e.target.value)}/></Field>
      <Field label="كلمة المرور"><input dir="ltr" type="password" required minLength={authMode==='register'?12:1} placeholder={authMode==='register'?'12 حرفًا على الأقل':'كلمة المرور'} value={password} onChange={e=>setPassword(e.target.value)}/></Field>
      {notice&&<p className="notice error" role="alert">{notice}</p>}
      <button className="primary wide" disabled={busy}>{busy?'جارٍ المعالجة...':authMode==='register'?'إنشاء الحساب والمنشأة':'تسجيل الدخول'} <span>←</span></button>
      <div className="switch-auth">{authMode==='register'?'لديك حساب بالفعل؟':'ليس لديك حساب؟'} <button type="button" className="link-btn" onClick={()=>{setAuthMode(authMode==='register'?'login':'register');setNotice('')}}>{authMode==='register'?'تسجيل الدخول':'إنشاء حساب'}</button></div>
      
    </form></div><footer className="auth-credit">© ميزان جواهر · إصدار 1.0  · تنفيذ بأيدٍ سعودية - فكرة جواهر المالكي - تنفيذ وبرمجة يحيى حمدي</footer>
  </div>;
  const allowed=(k:Tab)=>(k!=='sector-projects'||['projects','realestate','other'].includes(sector))&&(k!=='news-admin'||company?.role==='owner')&&(k!=='agent-admin'||company?.role==='owner'||!!user.platformAdmin);
  const pages=GROUPS.flatMap(g=>g.keys.filter(allowed)).map(k=>NAV.find(n=>n.key===k)!);
  const at=pages.findIndex(p=>p.key===tab),prevPage=pages[at-1],nextPage=at>=0?pages[at+1]:undefined;
  const found=query.trim()?pages.filter(p=>(p.label+' '+p.detail).includes(query.trim())).slice(0,7):[];
  const open=(k:Tab)=>{setTab(k);setNotice('');setMenu('');setQuery('');setDrawer(false);};
  const flip=(m:'add'|'alerts'|'account')=>setMenu(v=>v===m?'':m);
  return <div className={`app-shell ${sideOff?'side-off':''} ${drawer?'drawer-open':''}`}>
    {drawer&&<button type="button" className="scrim" aria-label="إغلاق القائمة" onClick={()=>setDrawer(false)}/>}
    <aside className="sidebar" id="side-menu"><button type="button" className="side-close" aria-label="إغلاق القائمة" onClick={toggleSide}>✕</button><div className="brand sidebar-brand"><span className="brand-symbol"><img src="/brand/jawaher-logo.svg" alt="شعار ميزان جواهر"/></span><span><b>ميزان جواهر</b><small>MIZAN JAWAHER</small></span></div>
      <div className="sidebar-label">مساحة العمل</div>
      {companies.length>1&&<select aria-label="اختيار المنشأة" value={company?.id} onChange={e=>{sessionStorage.setItem("active-company",e.target.value);location.assign("/");}}>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}<div className="company-switch"><div className="company-logo"><img src="/brand/jawaher-logo.svg" alt="شعار ميزان جواهر"/></div><div className="company-text"><b>{company?.name||'المنشأة'}</b><small>{company?.role==='owner'?'مدير المنشأة':company?.role==='accounts_manager'?'مدير الحسابات':company?.role==='accountant'?'محاسب':'قراءة فقط'}</small></div></div>
      <a className="suite-entry" href="/suite/index.html">◈ &nbsp; دليل مساحات العمل ←</a>
      <nav aria-label="القائمة الرئيسية">{GROUPS.map(g=>{const keys=g.keys.filter(allowed);const shut=folded.includes(g.title);return <div className="nav-group" key={g.title}><button type="button" className="group-toggle" aria-expanded={!shut} onClick={()=>setFolded(f=>f.includes(g.title)?f.filter(t=>t!==g.title):[...f,g.title])}><span>{g.title}</span><i aria-hidden="true">⌄</i></button>{!shut&&keys.map(k=>NAV.find(n=>n.key===k)!).map(n=><button type="button" key={n.key} aria-current={tab===n.key?'page':undefined} className={`nav-link ${tab===n.key?'active':''}`} onClick={()=>open(n.key)}><SmallIcon>{n.icon}</SmallIcon>{n.label}</button>)}</div>})}</nav>
      <div className="sidebar-bottom"><button className="sidebar-support" onClick={()=>go('assistant')}><span>✦</span><b>جواهر بصيرة</b><small>اسألي المساعد</small></button><button className="logout" onClick={signOut}>⇥ تسجيل الخروج</button></div>
    </aside>
    <div className="content"><header className="topbar">
      <button type="button" className="icon-btn" aria-label="فتح أو إغلاق القائمة الجانبية" aria-controls="side-menu" onClick={toggleSide}>☰</button>
      <button type="button" className="icon-btn home-btn" aria-label="الرئيسية" title="الرئيسية" onClick={()=>open('dashboard')}>⌂</button>
      <div className="breadcrumb"><b>{currentTitle}</b></div>
      <div className="pop-wrap top-search"><input ref={searchRef} type="search" placeholder="ابحثي عن صفحة…  Ctrl+K" aria-label="البحث في الصفحات" value={query} onChange={e=>{setQuery(e.target.value);setMenu('')}} onKeyDown={e=>{if(e.key==='Enter'&&found[0])open(found[0].key)}}/>
        {query.trim()&&<div className="pop">{found.map(p=><button type="button" key={p.key} onClick={()=>open(p.key)}><span>{p.icon}</span>{p.label}</button>)}{!found.length&&<p>لا توجد صفحة بهذا الاسم</p>}</div>}</div>
      <div className="top-actions"><Appearance/>
        {canWrite&&<div className="pop-wrap"><button type="button" className="icon-btn add-btn" aria-expanded={menu==='add'} onClick={()=>flip('add')}>＋ جديد</button>{menu==='add'&&<div className="pop"><button type="button" onClick={()=>{open('journals');setShowJournal(true)}}>قيد يومية</button><button type="button" onClick={()=>{open('accounts');setShowAccount(true)}}>حساب في الدليل</button><button type="button" onClick={()=>open('sales')}>فاتورة مبيعات</button><button type="button" onClick={()=>open('purchases')}>مشتريات</button>{company?.role==='owner'&&<button type="button" onClick={()=>open('news-admin')}>خبر جديد</button>}</div>}</div>}
        <div className="pop-wrap"><button type="button" className="icon-btn" aria-label="التنبيهات" aria-expanded={menu==='alerts'} onClick={()=>flip('alerts')}>🔔{dashboard.draft_journals>0&&<em className="badge">{dashboard.draft_journals}</em>}</button>{menu==='alerts'&&<div className="pop"><button type="button" onClick={()=>open('journals')}>{dashboard.draft_journals>0?`قيود مسودة تنتظر الترحيل: ${dashboard.draft_journals}`:'لا توجد قيود مسودة'}</button><button type="button" onClick={()=>open('news')}>أخبار المنشأة</button></div>}</div>
        <div className="pop-wrap"><button type="button" className="account-identity" aria-expanded={menu==='account'} onClick={()=>flip('account')}><span className="account-pill">{user.display_name?.[0]||'♙'}</span><span><b>{user.display_name||'أكمل ملفك الشخصي'}</b><small>{user.job_title||roles[company?.role||'']||'عضو المنصة'}</small></span><span aria-hidden="true">⌄</span></button>{menu==='account'&&<div className="pop"><button type="button" onClick={()=>open('profile')}>ملفي الشخصي</button><button type="button" onClick={()=>open('devices')}>ربط الطابعات</button><a href="/suite/index.html">مساحات العمل</a><button type="button" onClick={signOut}>تسجيل الخروج</button></div>}</div>
      </div></header>
      <main className="main-content"><div className="page-intro"><div><div className="eyebrow">التحكم والإدارة</div><h1>{tab==='dashboard'?`أهلًا بك في ${company?.name||'جواهر'}`:currentTitle}</h1>
      <p>{NAV.find(x=>x.key===tab)?.detail} · البيانات في قاعدة المنشأة الخاصة بك.</p></div></div>
      
      {company&&tab.startsWith('sector-')&&<SectorFinance key={company.id+tab} mode={tab.slice(7)} cid={company.id} role={company.role} accounts={accounts} companies={companies} request={request} refresh={()=>refresh(company.id)} onCompanies={fetchCompanies} onSettings={s=>setSector(s.sector)} go={go}/>}
      {company&&(tab==='news'||tab==='news-admin')&&<NewsCenter key={company.id+tab} cid={company.id} owner={company.role==='owner'} admin={tab==='news-admin'&&company.role==='owner'} go={go} request={request}/>}
      {company&&(['sales','purchases','aging','waem-followups','accounting-trace'] as Tab[]).includes(tab)&&<div className="adv-link-banner"><span>الدفعات المقدمة والتسويات مرتبطة بالفواتير والقيود؛ تابعي رصيد العميل أو المورد والتخصيص من هنا.</span><button type="button" className="primary" onClick={()=>go('advances')}>فتح الدفعات المقدمة ←</button></div>}
      {company&&tab==='advances'&&<AdvancePayments key={company.id} cid={company.id} role={company.role} go={go}/>}
      {company&&tab==='waem-followups'&&<WaemFollowups key={company.id} cid={company.id} role={company.role} go={go}/>}
      {company&&tab.startsWith('jf-')&&tab!=='jf-map'&&tab!=='jf-overview'&&<JawaherFinancialFlows key={company.id+tab} view={tab.slice(3)} companyName={company.name} userName={user?.display_name||'مستخدم ميزان جواهر'}/>}
      {company&&['waem-diagrams','waem-atlas','jf-map'].includes(tab)&&<NativeAccountingAtlas companyName={company.name} userName={user?.display_name||'مستخدم ميزان جواهر'}/>}
      {company&&tab==='accounting-trace'&&<AccountingTrace cid={company.id} go={go}/>}
      {company&&tab==='waem-innovations'&&<WaemInnovations/>}
      {company&&tab==='waem-scope'&&<WaemScopeCatalog/>}
      {company&&tab==='waem-financial-hub'&&<WaemFinancialHub key={company.id} cid={company.id} role={company.role}/>}
      {company&&tab==='waem-operations'&&<WaemOperations go={go}/>}
      {company&&tab==='professional-quotes'&&<ProfessionalQuotes key={company.id} cid={company.id} role={company.role}/>}
      {company&&tab==='invoice-demo'&&<InvoiceStudio key={company.id} cid={company.id} go={go}/>}
      {tab==='dashboard'&&<div className="waem-home-banner"><div><strong>جديد: مركز نظام وائم المالي</strong><p>استعرضي جميع الوحدات الـ32 وحددي الوظائف المتاحة والناقصة، ثم انتقلي مباشرة إلى الشاشة الفعلية.</p></div><button type="button" className="primary" onClick={()=>go('waem-operations')}>افتحي خريطة وائم ←</button></div>}
      {tab==='dashboard'&&<div className="waem-home-banner"><div><strong>مركز المعالجات المالية</strong><p>مركز مرئي للمعالجات المحاسبية، وعرض مسارات القيود والمراجعة ومختبر التسوية.</p></div><button type="button" className="primary" onClick={()=>go('waem-diagrams')}>فتح مركز المعالجات المالية ←</button></div>}
      {tab==='dashboard'&&<div className="waem-home-banner"><div><strong>جديد: مركز المتابعة والموافقات والدفع</strong><p>متابعة عروض الأسعار والعقود والفواتير وطلبات الدفع مع سجل الخطوات وروابط رد العميل.</p></div><button type="button" className="primary" onClick={()=>go('waem-followups')}>فتح مركز المتابعة ←</button></div>}
      {tab==='dashboard'&&<CrystalDashboard journals={journals} stats={dashboard} go={go} owner={company?.role==='owner'}/>}
      {company&&tab==='dashboard'&&<TeamBoard key={company.id} cid={company.id} role={company.role} dashboard={tab==='dashboard'} request={request} go={go}/>}
      {company&&tab==='universe'&&<Universe go={go} cid={company.id}/>}
      {company&&tab==='devices'&&<Devices key={company.id} cid={company.id}/>}
      {company&&tab==='intelligence'&&<Intelligence key={company.id} journals={journals} trial={trial} go={go}/>}
      {tab==='reports'&&<><CrystalDashboard chartsOnly journals={journals} stats={dashboard} go={go} owner={company?.role==='owner'}/><ReportsHub go={go}/></>}
      {company&&tab==='academy'&&<Academy key={company.id+':'+user.id} go={go} cid={company.id} trainee={user.display_name||''}/>}
      {company&&tab==='profile'&&<AccountProfile key={user.id} user={user} role={company.role} company={company.name} companyId={company.id} onCompanyChange={name=>{setCompany(old=>old?{...old,name}:old);setCompanies(old=>old.map(c=>c.id===company.id?{...c,name}:c));}} save={setUser}/>}
      {tab==='guide'&&<PlatformGuide go={go}/>}
      {company&&tab==='agent-admin'&&(company.role==='owner'||user.platformAdmin? <AgentAdmin key={company.id} cid={company.id}/>:<p>هذه الصفحة للمالك أو مدير المنصة فقط.</p>)}
      {notice&&<div className={`notice ${notice.includes('تم ')?'success':'error'}`} role="status"><span>{notice}</span><button onClick={()=>setNotice('')}>×</button></div>}
      {company&&tab==='services'&&<ServiceTracks owner={company.role==='owner'} go={go} scope={company.id+':'+user.id}/>}
      {company&&tab==='assistant'&&<Assistant key={company.id} cid={company.id} go={go}/>}
      {company&&tab==='ledger'&&<Ledger key={company.id} cid={company.id} initial={ledgerAccount} accounts={accounts}/>}
      {tab==='dashboard'&&<><div className="sector-message">قطاع المنشأة: {sectors[sector]?.label||'غير محدد'} · <button className="text-action" onClick={()=>go('sector-settings')}>إعداد القطاع</button></div><div className="shortcuts">{NAV.filter(n=>['intelligence','reports','ledger','academy'].includes(n.key)).map(n=><button key={n.key} onClick={()=>go(n.key)}><b>{n.icon}</b>{n.label} ←</button>)}</div>
        <div className="stat-grid">
          <div className="stat-card"><div className="stat-header"><span>الحسابات المسجلة</span><span className="stat-icon">▦</span></div><div className="stat-value">{dashboard.accounts}</div><small>حسابًا في دليل المنشأة</small></div>
          <div className="stat-card"><div className="stat-header"><span>القيود المرحلة</span><span className="stat-icon">✓</span></div><div className="stat-value">{dashboard.posted_journals}</div><small>عمليات معتمدة</small></div>
          <div className="stat-card"><div className="stat-header"><span>قيود تنتظر الترحيل</span><span className="stat-icon">◷</span></div><div className="stat-value">{dashboard.draft_journals}</div><small>مسودات قيد المراجعة</small></div>
          <div className="stat-card featured"><div className="stat-header"><span>العملة الأساسية</span><span className="stat-icon">ر.س</span></div><div className="stat-value" style={{fontSize:29}}>ريال سعودي</div><small>الريال السعودي</small></div>
        </div>
        <div className="dashboard-panels"><section className="panel"><div className="panel-heading"><div><h3>آخر القيود</h3><p>آخر العمليات في دفتر اليومية</p></div><button className="text-action" onClick={()=>setTab('journals')}>عرض الكل ←</button></div>
          {journals.length?<div className="compact-list">{journals.slice(0,5).map(j=><div className="compact-item" key={j.id}><div className="round-icon">▤</div><div className="item-description"><b>{j.memo}</b><small>{j.entry_date}</small></div><span className={`status ${j.status==='posted'?'posted':'draft'}`}>{j.status==='posted'?'مرحّل':'مسودة'}</span><strong>{money(j.total)} <small>ر.س</small></strong></div>)}</div>:<Empty title="لا توجد قيود بعد" description="أنشئي قيدك الأول من صفحة القيود اليومية."/>}
        </section><section className="panel quick-panel"><div className="panel-heading"><div><h3>إجراءات سريعة</h3><p>ابدئي العمل بخطوة واحدة</p></div></div>
        <button className="quick-link" onClick={()=>{setTab('journals');setShowJournal(true)}}><span className="quick-icon">＋</span><span><b>إضافة قيد يومية</b><small>إنشاء قيد محاسبي متوازن</small></span><i>←</i></button>
        <button className="quick-link" onClick={()=>{setTab('accounts');setShowAccount(true)}}><span className="quick-icon">▦</span><span><b>حساب جديد</b><small>إضافة حساب إلى الدليل</small></span><i>←</i></button>
        <button className="quick-link" onClick={()=>setTab('trial')}><span className="quick-icon">▥</span><span><b>ميزان المراجعة</b><small>عرض أرصدة الحسابات المرحلة</small></span><i>←</i></button>
        </section></div>
      </>}
      {tab==='accounts'&&<section className="panel full-panel"><div className="panel-heading"><div><h3>دليل الحسابات</h3><p>حسابات المنشأة الأساسية والإضافية</p></div>{canWrite&&<button className="primary" onClick={()=>setShowAccount(x=>!x)}>{showAccount?'إغلاق':'＋ إضافة حساب'}</button>}</div>
      {showAccount&&<form onSubmit={createAccount} className="inline-form"><Field label="رقم الحساب"><input required value={acctCode} maxLength={24} onChange={e=>setAcctCode(e.target.value)} placeholder="مثال: 5300"/></Field><Field label="اسم الحساب"><input required value={acctName} maxLength={180} onChange={e=>setAcctName(e.target.value)} placeholder="مثال: مصروف صيانة"/></Field><Field label="التصنيف"><select value={acctKind} onChange={e=>setAcctKind(e.target.value)}>{Object.entries(AR_KINDS).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></Field><button disabled={busy} className="primary">حفظ الحساب</button></form>}
      <div className="table-wrap"><table><thead><tr><th>رمز الحساب</th><th>اسم الحساب</th><th>التصنيف</th><th>الحالة</th></tr></thead><tbody>{accounts.map(a=><tr key={a.id}><td><span className="code-pill">{a.code}</span></td><td><b>{a.name}</b></td><td>{AR_KINDS[a.kind]}</td><td><span className="status posted">نشط</span></td></tr>)}</tbody></table></div></section>}
      {tab==='journals'&&<section className="panel full-panel"><div className="panel-heading"><div><h3>دفتر القيود اليومية</h3><p>الترحيل يثبت القيد ولا يسمح بتعديله في هذه النسخة</p></div>{canWrite&&<button className="primary" onClick={()=>setShowJournal(x=>!x)}>{showJournal?'إغلاق':'＋ إنشاء قيد'}</button>}</div>
      {showJournal&&<form className="journal-form" onSubmit={createJournal}><div className="form-row"><Field label="بيان القيد"><input required value={journalMemo} maxLength={500} onChange={e=>setJournalMemo(e.target.value)} placeholder="مثال: إيداع رأس المال"/></Field><Field label="تاريخ القيد"><input type="date" required value={journalDate} onChange={e=>setJournalDate(e.target.value)}/></Field><Field label="الفترة المالية"><select required value={periodId} onChange={e=>setPeriodId(e.target.value)}>{periods.filter(p=>p.status==='open').map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></Field></div>
      <div className="journal-lines"><div className="journal-line heading"><span>الحساب</span><span>مدين (ر.س)</span><span>دائن (ر.س)</span><span></span></div>{lines.map((l,i)=><div key={i} className="journal-line"><select required aria-label={`الحساب للسطر ${i+1}`} value={l.accountId} onChange={e=>setLines(old=>old.map((x,j)=>j===i?{...x,accountId:e.target.value}:x))}><option value="">اختاري الحساب</option>{activeAccounts.map(a=><option value={a.id} key={a.id}>{a.code} — {a.name}</option>)}</select><input aria-label={`المدين للسطر ${i+1}`} inputMode="decimal" placeholder="0.00" value={l.debit} onChange={e=>setLines(old=>old.map((x,j)=>j===i?{...x,debit:e.target.value}:x))}/><input aria-label={`الدائن للسطر ${i+1}`} inputMode="decimal" placeholder="0.00" value={l.credit} onChange={e=>setLines(old=>old.map((x,j)=>j===i?{...x,credit:e.target.value}:x))}/><button type="button" aria-label="حذف السطر" disabled={lines.length<=2} onClick={()=>setLines(old=>old.filter((_,j)=>j!==i))} className="remove">×</button></div>)}</div>
      <div className="form-actions"><button type="button" className="secondary" onClick={()=>setLines(old=>[...old,{accountId:'',debit:'',credit:''}])}>＋ إضافة سطر</button><button type="submit" disabled={busy} className="primary">{busy?'جارٍ الحفظ...':'حفظ كمسودة'}</button></div>
      <small className="helptext">أدخلي مبلغًا في المدين أو الدائن بكل سطر، ويجب أن يكون مجموع الطرفين متساويًا. يعتمد الخادم الحساب الدقيق.</small></form>}
      <div className="report-filters"><label>البحث في آخر ١٠٠ قيد<input type="search" value={journalSearch} onChange={e=>setJournalSearch(e.target.value)} placeholder="اكتبي جزءًا من البيان"/></label><label>حالة القيد<select value={journalStatus} onChange={e=>setJournalStatus(e.target.value)}><option value="">جميع الحالات</option><option value="draft">مسودة</option><option value="posted">مرحّل</option></select></label><button disabled={!visibleJournals.length} onClick={()=>downloadTable('القيود اليومية',[['التاريخ','البيان','الإجمالي','الحالة'],...visibleJournals.map(j=>[j.entry_date.slice(0,10),j.memo,j.total,j.status==='posted'?'مرحّل':'مسودة'])])}>تصدير النتائج CSV</button></div>
      {visibleJournals.length?<div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>وصف القيد</th><th>الإجمالي</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody>{visibleJournals.map(j=><tr key={j.id}><td>{j.entry_date}</td><td><b>{j.memo}</b></td><td>{money(j.total)} ر.س</td><td><span className={`status ${j.status==='posted'?'posted':'draft'}`}>{j.status==='posted'?'مرحّل':'مسودة'}</span></td><td>{j.status==='draft'&&canWrite?<button className="small-primary" disabled={busy} onClick={()=>postJournal(j.id)}>ترحيل القيد</button>:<span className="muted">—</span>}</td></tr>)}</tbody></table></div>:<Empty title="لا توجد قيود مطابقة" description="راجعي حالة القيد أو عبارة البحث."/>}</section>}
      {tab==='trial'&&<section className="panel full-panel"><div className="panel-heading"><div><h3>ميزان المراجعة</h3><p>أرصدة القيود المرحلة حتى التاريخ المحدد</p></div><div className="date-filter"><button className="text-action" disabled={!trial||trial.asOf!==asOf} onClick={()=>trial&&downloadTable('ميزان المراجعة '+trial.asOf,[['رقم الحساب','اسم الحساب','مدين','دائن'],...trial.rows.map(r=>[r.code,r.name,r.debitBalance,r.creditBalance]),['','الإجمالي',trial.totals.debit,trial.totals.credit]])}>تصدير الميزان CSV</button><label htmlFor="as-of">حتى تاريخ</label><input id="as-of" type="date" value={asOf} onChange={e=>setAsOf(e.target.value)}/></div></div>
      <div className="table-wrap"><table><thead><tr><th>الحساب</th><th>اسم الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>{trial?.rows.map(r=><tr key={r.id}><td className="code-col">{r.code}</td><td><button className="text-action" onClick={()=>{setLedgerAccount(r.id);go('ledger');}}>{r.name} ↗</button></td><td>{money(r.debitBalance)}</td><td>{money(r.creditBalance)}</td></tr>)}</tbody><tfoot><tr><td colSpan={2}>الإجمالي</td><td>{money(trial?.totals.debit)}</td><td>{money(trial?.totals.credit)}</td></tr></tfoot></table></div>
      </section>}
      {tab==='audit'&&<section className="panel full-panel"><div className="panel-heading"><div><h3>سجل التدقيق</h3><p>تاريخ إنشاء الحسابات والقيود والترحيل</p></div><span className="env-label">آخر 50 حدثًا</span></div>
      {audit.length?<div className="audit-list">{audit.map((a,i)=><div key={i} className="audit-row"><span className="audit-bullet">●</span><div><b>{a.event==='journal.posted'?'ترحيل قيد يومية':a.event==='journal.drafted'?'إنشاء مسودة قيد':a.event==='account.created'?'إضافة حساب':a.event==='company.created'?'إنشاء منشأة':a.event}</b><small>{a.email}</small></div><time>{new Date(a.created_at).toLocaleString('ar-SA')}</time></div>)}</div>:<Empty title="لا توجد أحداث" description="ستظهر العمليات المالية المسجلة هنا."/>}</section>}
      {company&&(['contacts','catalog','sales','purchases','financial','aging','bridge','insights','compliance','settings'] as Tab[]).includes(tab)&&<CommerceWorkspace key={company.id+':'+tab} companyId={company.id} canWrite={canWrite} tab={tab as any} isOwner={company?.role==='owner'} notify={setNotice}/>}
      {(tab==='invoice-templates'||tab==='invoice-archive')&&company&&<InvoiceStudioPlus key={company.id+tab} cid={company.id} view={tab==='invoice-archive'?'archive':'design'} go={go}/>}
      {tab==='vat-calc'&&<VatCalc/>}
      <nav className="page-links" aria-label="التنقل بين الصفحات">{prevPage?<button type="button" onClick={()=>open(prevPage.key)}><small>الصفحة السابقة</small><b>{prevPage.label}</b></button>:<span/>}{nextPage&&<button type="button" className="next" onClick={()=>open(nextPage.key)}><small>الصفحة التالية</small><b>{nextPage.label}</b></button>}</nav>
      <footer className="app-footer">© ميزان جواهر · إصدار 1.0  · تنفيذ بأيدٍ سعودية - فكرة جواهر المالكي - تنفيذ وبرمجة يحيى حمدي</footer>
      </main></div>
      {company&&<WaemCompanion companyId={company.id} companyName={company.name} displayName={user.display_name||''} draftJournals={dashboard.draft_journals} go={go}/>}
  </div>;
}
