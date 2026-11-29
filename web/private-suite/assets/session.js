// Serialize writes so that two tabs cannot silently overwrite each other's work.
(() => {
  let version = 0, pending = Promise.resolve(), frozen = false, writes = 0;
  const area = location.pathname.includes('/management/') ? 'management' : 'practice';
  const endpoint = '/backend/workspaces/' + area;
  const options = {credentials:'same-origin',cache:'no-store'};
  function lock(message) {
    frozen = true;
    document.body.replaceChildren();
    const dialog = document.createElement('main'), label = document.createElement('p'), link = document.createElement('a');
    dialog.className = 'locked'; label.textContent = message; link.href = '/'; link.textContent = 'العودة إلى تسجيل الدخول';
    dialog.append(label,link); document.body.append(dialog);
  }
  async function check(){
    try {
      const res=await fetch('/backend/auth/me',options);
      if(!res.ok) lock('تعذّر التحقق من جلستك. أعيدي تسجيل الدخول للمتابعة.');
      else {
        const user=await res.json();
        if(window.workspaceOwner && window.workspaceOwner!==user.id) lock('تغيّر الحساب. افتحي مساحة العمل من جديد.');
        window.workspaceOwner=user.id;
      }
    } catch {lock('انقطع الاتصال بالخادم. أعيدي فتح مساحة العمل.');}
  }
  window.loadWorkspace=async function(start){
    try{
      const res=await fetch(endpoint,options);
      if(!res.ok) throw Error();
      const state=await res.json(); version=state.version; window.workspaceOwner=state.owner;
      if(!frozen) start(state.payload);
    }catch{lock('تعذّر تحميل مساحة العمل. تحققي من الاتصال والجلسة.');}
  };
  window.persistWorkspace=function(payload){
    if(frozen) return;
    const snapshot=JSON.stringify(payload); writes++;
    pending=pending.then(async()=>{
      if(frozen)return;
      const res=await fetch(endpoint,{...options,method:'POST',headers:{'Content-Type':'application/json'},
        body:'{"owner":'+JSON.stringify(window.workspaceOwner)+',"version":'+version+',"payload":'+snapshot+'}'});
      if(!res.ok) throw Error();
      version=(await res.json()).version;
    }).catch(()=>lock('لم يُحفظ التغيير الأخير. تحققي من الاتصال ثم أعيدي فتح أحدث نسخة محفوظة.')).finally(()=>writes--);
  };
  addEventListener('beforeunload',e=>{if(writes){e.preventDefault();e.returnValue='';}});
  addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
  check(); setInterval(check,60000);
})();
