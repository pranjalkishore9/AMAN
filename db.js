const crypto=require('node:crypto');
function reply(res,code,body){res.setHeader('Cache-Control','no-store');return res.status(code).json(body);}
function clean(x,max){return typeof x==='string'?x.trim().slice(0,max+1):'';}
async function dbResponse(path,opts={}){const base=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!base||!key)throw Error('Database not configured');const r=await fetch(base.replace(/\/$/,'')+'/rest/v1/'+path,{...opts,headers:{apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json',...opts.headers}});if(!r.ok)throw Error('Database request failed');return r;}
async function db(path,opts={}){const r=await dbResponse(path,opts);return r.status===204?null:r.json();}
async function dbPage(path){const r=await dbResponse(path,{headers:{Prefer:'count=exact'}});const total=Number((r.headers.get('content-range')||'').split('/')[1]);if(!Number.isSafeInteger(total)||total<0)throw Error('Count unavailable');return {items:await r.json(),count:total};}
function clientHash(req){const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();return crypto.createHmac('sha256',process.env.SUPABASE_SERVICE_ROLE_KEY||'unconfigured').update(ip).digest('hex');}
async function submit(table,req,data){const result=await db('rpc/submit_wedding_entry',{method:'POST',body:JSON.stringify({entry_type:table,client_hash:clientHash(req),payload:data})});return result===true;}
function body(req){if(typeof req.body==='string'){try{return JSON.parse(req.body)}catch{return {}}}return req.body&&typeof req.body==='object'?req.body:{}}
module.exports={reply,clean,db,dbPage,submit,body};
