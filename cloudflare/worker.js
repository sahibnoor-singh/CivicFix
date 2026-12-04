import { scrypt, timingSafeEqual } from 'node:crypto';
const allowedOrigin='https://sahibnoor-singh.github.io';
const workers=new Set(['Wasim','Geeta','Arun']);
const departments=new Set(['Roads','Water Supply','Electricity','Sanitation']);
const enc=new TextEncoder();
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
const bytes=s=>Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
async function derive(password,salt){return await new Promise((resolve,reject)=>scrypt(password,Buffer.from(salt,'hex'),32,{N:32768,r:8,p:3,maxmem:67108864},(err,key)=>err?reject(err):resolve(key.toString('hex'))));}
const rand=(n=32)=>hex(crypto.getRandomValues(new Uint8Array(n)));
const equalHash=(a,b)=>a.length===b.length && timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
const valid=(s,max)=>typeof s==='string'&&s.trim()&&s.trim().length<=max?s.trim():null;
function json(data,status=200){return Response.json(data,{status,headers:{'Access-Control-Allow-Origin':allowedOrigin,'Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
async function limit(db,key,max,seconds){const now=Math.floor(Date.now()/1000);await db.prepare('INSERT INTO auth_limits(key,attempts,window_start) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN ?-window_start>=? THEN 1 ELSE attempts+1 END, window_start=CASE WHEN ?-window_start>=? THEN ? ELSE window_start END').bind(key,now,now,seconds,now,seconds,now).run();const r=await db.prepare('SELECT attempts FROM auth_limits WHERE key=?').bind(key).first();return r.attempts<=max;}
async function session(db,req){const t=req.headers.get('Authorization')||'';if(!/^Bearer [a-f0-9]{64}$/.test(t))return null;return db.prepare('SELECT a.id,a.username,a.role,a.display_name FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>?').bind(await digest(t.slice(7)),Math.floor(Date.now()/1000)).first();}
export default {async fetch(req,env){const origin=req.headers.get('Origin');if(origin&&origin!==allowedOrigin)return json({error:'Origin not allowed'},403);if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':allowedOrigin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Vary':'Origin'}});const url=new URL(req.url),db=env.DB;
try {
 if(req.method==='POST' && (!origin || origin!==allowedOrigin))return json({error:'Origin required'},403);
 let data={};if(req.method==='POST'){if(!req.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'JSON required'},415);if(Number(req.headers.get('Content-Length')||0)>8192)return json({error:'Request too large'},413);const raw=await req.text();if(raw.length>8192)return json({error:'Request too large'},413);try{data=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}}
 if(req.method==='POST' && ['/api/register','/api/login'].includes(url.pathname)) {
  const ip=req.headers.get('CF-Connecting-IP')||'unknown';if(!await limit(db,'auth:'+await digest(ip),12,900))return json({error:'Too many attempts. Try again later.'},429);
  const username=typeof data.username==='string'?data.username.trim().toLowerCase():'';const password=data.password;
  if(!/^[a-z0-9_]{3,32}$/.test(username)||typeof password!=='string'||password.length<10||password.length>128)return json({error:'Username must be 3–32 letters, numbers or underscores, and password must have 10–128 characters.'},400);
  if(url.pathname==='/api/register'){const salt=rand(16), hash=await derive(password,salt);try{await db.prepare("INSERT INTO accounts(id,username,role,display_name,salt,password_hash) VALUES(?,?,'citizen',?,?,?)").bind(crypto.randomUUID(),username,username,salt,hash).run()}catch{return json({error:'Username is unavailable.'},409)}}
  const account=await db.prepare('SELECT * FROM accounts WHERE username=?').bind(username).first();const candidate=await derive(password,account?.salt||'00000000000000000000000000000000');if(!account||!equalHash(candidate,account.password_hash))return json({error:'Incorrect username or password.'},401);
  const token=rand();await db.prepare('INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)').bind(await digest(token),account.id,Math.floor(Date.now()/1000)+43200).run();return json({token,user:{username:account.username,role:account.role,displayName:account.display_name}},200);
 }
 const user=await session(db,req);if(!user)return json({error:'Please sign in.'},401);
 if(url.pathname==='/api/me'&&req.method==='GET')return json({user:{username:user.username,role:user.role,displayName:user.display_name}});
 if(url.pathname==='/api/logout'&&req.method==='POST'){await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(req.headers.get('Authorization').slice(7))).run();return json({ok:true})}
 if(url.pathname==='/api/reports'&&req.method==='GET'){
  let query='SELECT r.* FROM reports r';let args=[];
  if(user.role==='citizen'){query+=' LEFT JOIN report_owners own ON own.report_id=r.id WHERE r.sample=1 OR own.account_id=?';args=[user.id]}
  if(user.role==='worker'){query+=' JOIN report_workers rw ON rw.report_id=r.id WHERE rw.worker=?';args=[user.display_name]}
  query+=' ORDER BY r.created_at DESC LIMIT 200'; const rows=(await db.prepare(query).bind(...args).all()).results;
  const reports=[];for(const r of rows){const [w,h]=await db.batch([db.prepare('SELECT worker FROM report_workers WHERE report_id=? ORDER BY worker').bind(r.id),db.prepare('SELECT message,created_at FROM report_events WHERE report_id=? ORDER BY id').bind(r.id)]);reports.push({...r,sample:!!r.sample,workers:w.results.map(v=>v.worker),history:h.results.map(v=>({text:v.message,at:v.created_at}))})}return json({reports});
 }
 if(req.method!=='POST')return json({error:'Not found'},404);
 if(url.pathname==='/api/reports'){
  if(user.role!=='citizen')return json({error:'Citizen account required'},403);const title=valid(data.title,100),location=valid(data.location,150),description=valid(data.description,1000);if(!title||!location||!description||!departments.has(data.department))return json({error:'Please complete all report fields.'},400);if(!await limit(db,'report:'+user.id,10,3600))return json({error:'Report limit reached. Try again later.'},429);
  const id='CF-'+crypto.randomUUID();await db.batch([db.prepare("INSERT INTO reports(id,title,department,location,description,status,officer,citizen,sample) VALUES(?,?,?,?,?,'Submitted','Rohan Mehta',?,0)").bind(id,title,data.department,location,description,user.display_name),db.prepare('INSERT INTO report_owners(report_id,account_id) VALUES(?,?)').bind(id,user.id),db.prepare('INSERT INTO report_events(report_id,message) VALUES(?,?)').bind(id,'Report submitted'),db.prepare('INSERT INTO report_events(report_id,message) VALUES(?,?)').bind(id,'Assigned to officer Rohan Mehta')]);return json({id},201);
 }
 const match=url.pathname.match(/^\/api\/reports\/([A-Za-z0-9-]+)\/(assign|reply|start)$/);if(!match)return json({error:'Not found'},404);const [,id,action]=match;const report=await db.prepare('SELECT id,status,officer FROM reports WHERE id=?').bind(id).first();if(!report)return json({error:'Report not found'},404);if(report.status==='Completed')return json({error:'Report is completed'},409);
 if(action==='assign'){if(user.role!=='officer')return json({error:'Officer account required'},403);if(!Array.isArray(data.workers)||data.workers.length<1||data.workers.length>3||new Set(data.workers).size!==data.workers.length||!data.workers.every(x=>workers.has(x)))return json({error:'Select valid workers'},400);await db.batch([db.prepare('DELETE FROM report_workers WHERE report_id=?').bind(id),...data.workers.map(w=>db.prepare('INSERT INTO report_workers(report_id,worker) VALUES(?,?)').bind(id,w)),db.prepare("UPDATE reports SET status=CASE WHEN status='Submitted' THEN 'Assigned' ELSE status END WHERE id=?").bind(id),db.prepare('INSERT INTO report_events(report_id,message) VALUES(?,?)').bind(id,`${user.display_name} assigned ${data.workers.join(', ')}`)]);
 }else if(action==='reply'){if(user.role!=='officer')return json({error:'Officer account required'},403);const m=valid(data.message,500);if(!m)return json({error:'Reply required'},400);await db.prepare('INSERT INTO report_events(report_id,message) VALUES(?,?)').bind(id,`Officer reply: ${m}`).run();
 }else{if(user.role!=='worker')return json({error:'Worker account required'},403);const a=await db.prepare('SELECT worker FROM report_workers WHERE report_id=? AND worker=?').bind(id,user.display_name).first();if(!a||report.status!=='Assigned')return json({error:'Report is not assigned or already started'},409);await db.batch([db.prepare("UPDATE reports SET status='In progress' WHERE id=? AND status='Assigned'").bind(id),db.prepare('INSERT INTO report_events(report_id,message) VALUES(?,?)').bind(id,`${user.display_name} started work`)]);}
 return json({ok:true});
}catch(e){console.error(JSON.stringify({message:'CivicFix API error',error:String(e)}));return json({error:'Service temporarily unavailable'},500)} }};
