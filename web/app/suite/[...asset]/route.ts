import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {backend} from '../../../lib/upstream';
export const dynamic = 'force-dynamic';
const types:Record<string,string> = {
  'assets/directory.js':'text/javascript','assets/practice.js':'text/javascript','assets/readiness.js':'text/javascript','index.html':'text/html', 'management/index.html':'text/html', 'management/app.js':'text/javascript',
  'management/styles.css':'text/css','preview/index.html':'text/html',
  'preview/ZATCA_Readiness_Demo.html':'text/html','assets/ledger.png':'image/png',
  'assets/glass.css':'text/css','assets/session.js':'text/javascript'
};
export async function GET(req: Request, context:{params:Promise<{asset:string[]}>}){
  const key=(await context.params).asset.join('/');
  const headers = new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'});
  if(!Object.hasOwn(types,key)) return new Response(null,{status:404,headers});
  const cookie=req.headers.get('cookie') || '';
  try{
    const me=cookie && await fetch(backend()+'/auth/me',{headers:{cookie},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6000)});
    if(!me || me.status===401 || me.status===403){
      headers.set('Location','/');
      return new Response(null,{status:303,headers});
    }
    if(!me.ok) throw Error('Session unavailable');
    const bytes=await readFile(join(process.cwd(),'private-suite',key));
    headers.set('Content-Type',types[key]+(key.endsWith('.png')?'':'; charset=utf-8'));
    headers.set('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
    return new Response(new Uint8Array(bytes),{headers});
  }catch{return new Response(null,{status:503,headers});}
}
