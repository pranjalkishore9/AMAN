const crypto=require('node:crypto');
function reply(res,code,body){res.setHeader('Cache-Control','no-store');return res.status(code).json(body);}
function clean(x,max){return typeof x==='string'?x.trim().slice(0,max+1):'';}
async function dbResponse(path,opts={}){
  const base=(process.env.SUPABASE_URL||'').trim(),key=(process.env.SUPABASE_SERVICE_ROLE_KEY||'').trim();
  if(!base||!key){console.error('Wedding DB: missing environment variable:',!base?'SUPABASE_URL':'SUPABASE_SERVICE_ROLE_KEY');throw Error('Database not configured');}
  let url;
  try{url=new URL(base);if(url.protocol!=='https:'||url.pathname!=='/'||url.search||url.hash||url.username||url.password)throw Error('Invalid project URL');}
  catch{console.error('Wedding DB: SUPABASE_URL must be the HTTPS project URL without a path');throw Error('Invalid database URL');}
  let r;
  try{r=await fetch(url.origin+'/rest/v1/'+path,{...opts,headers:{apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json',...opts.headers}});}
  catch(e){console.error('Wedding DB: network request failed',String(e.cause?.code||e.name||'unknown').replace(/[^a-zA-Z0-9_-]/g,''));throw Error('Database network error');}
  if(!r.ok){let code='unknown';try{const data=await r.json();if(typeof data.code==='string'&&/^[a-zA-Z0-9_-]{1,40}$/.test(data.code))code=data.code;}catch{}console.error('Wedding DB: HTTP '+r.status+'; Supabase code '+code);throw Error('Database request failed');}
  return r;
}
async function db(path,opts={}){const r=await dbResponse(path,opts);return r.status===204?null:r.json();}
async function dbPage(path){const r=await dbResponse(path,{headers:{Prefer:'count=exact'}});const total=Number((r.headers.get('content-range')||'').split('/')[1]);if(!Number.isSafeInteger(total)||total<0){console.error('Wedding DB: missing or invalid count header');throw Error('Count unavailable');}return {items:await r.json(),count:total};}
function clientHash(req){const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();return crypto.createHmac('sha256',process.env.SUPABASE_SERVICE_ROLE_KEY||'unconfigured').update(ip).digest('hex');}
async function submit(table,req,data){const result=await db('rpc/submit_wedding_entry',{method:'POST',body:JSON.stringify({entry_type:table,client_hash:clientHash(req),payload:data})});return result===true;}
function body(req){if(typeof req.body==='string'){try{return JSON.parse(req.body)}catch{return {}}}return req.body&&typeof req.body==='object'?req.body:{}}
module.exports={reply,clean,db,dbPage,submit,body};
