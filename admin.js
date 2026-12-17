const crypto=require('node:crypto');
const {reply,db,dbPage,body}=require('../lib/db');
const hash=s=>crypto.createHash('sha256').update(s).digest();
module.exports=async(req,res)=>{
  const secret=process.env.WEDDING_ADMIN_PASSWORD;
  if(!secret||secret.length<24)return reply(res,503,{error:'Admin is not configured. Set a strong server-side password of at least 24 characters.'});
  const auth=String(req.headers.authorization||'');
  if(!auth.startsWith('Bearer ')||!crypto.timingSafeEqual(hash(auth.slice(7)),hash(secret)))return reply(res,401,{error:'Incorrect admin password.'});
  try{
    if(req.method==='GET'){
      const offset=Number(req.query?.offset||0);if(!Number.isSafeInteger(offset)||offset<0||offset%100!==0)return reply(res,400,{error:'Invalid page.'});
      const [blessTotal,rsvpTotal,visible]=await Promise.all([
        dbPage('wedding_blessings?select=id&limit=1'),
        dbPage('wedding_rsvps?select=id&limit=1'),
        dbPage('wedding_blessings?select=id&visible=eq.true&limit=1')
      ]);
      const [bless,rsvp]=await Promise.all([
        offset<blessTotal.count?db('wedding_blessings?select=id,name,message,visible,created_at&order=created_at.desc,id.desc&limit=100&offset='+offset):[],
        offset<rsvpTotal.count?db('wedding_rsvps?select=id,name,contact,attending,guests,note,created_at&order=created_at.desc,id.desc&limit=100&offset='+offset):[]
      ]);
      return reply(res,200,{blessings:bless,rsvps:rsvp,totalBlessings:blessTotal.count,visibleBlessings:visible.count,totalRsvps:rsvpTotal.count});
    }
    if(req.method==='POST'){
      const {type,id,action}=body(req);const ident=String(id??'');
      if(!/^[1-9][0-9]{0,18}$/.test(ident)||!['blessing','rsvp'].includes(type)||!['hide','show','delete'].includes(action)||(type==='rsvp'&&action!=='delete'))return reply(res,400,{error:'Invalid admin action.'});
      const table=type==='blessing'?'wedding_blessings':'wedding_rsvps';
      if(action==='delete')await db(table+'?id=eq.'+ident,{method:'DELETE'});
      else await db(table+'?id=eq.'+ident,{method:'PATCH',body:JSON.stringify({visible:action==='show'})});
      return reply(res,200,{ok:true});
    }
    res.setHeader('Allow','GET, POST');return reply(res,405,{error:'Method not allowed'});
  }catch{return reply(res,503,{error:'Admin data is temporarily unavailable. Check the database configuration.'});}
};
