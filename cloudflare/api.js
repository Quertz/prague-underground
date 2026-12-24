/** Pages/D1 port of the isolated Python demo API. No real NFC. */
export const VERSION = '0.1.0-alpha.2';
export const COOKIE = '__Host-pu_demo_session';
const LOCAL_COOKIE = 'pu_demo_session';
const MAX_AGE = 15552000;
const idPattern = /^[a-z0-9-]{1,60}$/;
const fragPattern = /^[a-z0-9-]{1,40}$/;
const encoder = new TextEncoder();
const digest = async value => new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value)));
const hex = bytes => Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const random = length => hex(crypto.getRandomValues(new Uint8Array(length)));
export async function equalSecret(a,b) {
  if(typeof a !== 'string' || typeof b !== 'string' || a.length > 1024 || b.length > 1024) return false;
  const [x,y] = await Promise.all([digest(a),digest(b)]);
  let mismatch=0; for(let i=0;i<x.length;i++) mismatch |= x[i]^y[i];
  return mismatch===0;
}
class HttpError extends Error {constructor(status,message){super(message);this.status=status;}}
const fail=(status,message)=>{throw new HttpError(status,message);};
const valid=(condition,message='Neplatná data.')=>{if(!condition)fail(422,message);};
const text=(v,max,min=1)=>{valid(typeof v==='string');const s=v.trim();valid(s.length>=min&&s.length<=max);return s;};
const keys=(o,allowed)=>{valid(o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>allowed.includes(k)));};
const list=(v,min,max)=>{valid(Array.isArray(v)&&v.length>=min&&v.length<=max);return v;};
const slug=(v,pattern)=>{valid(typeof v==='string'&&pattern.test(v),'Neplatný identifikátor.');return v;};
const integer=v=>{valid(Number.isSafeInteger(v));return v;};

export function validateStory(o){
  keys(o,['title','briefing','fragments','questions','epilogue']);
  const fragments=list(o.fragments,1,20).map(f=>{
    keys(f,['id','title','story','evidence','hint']);
    return {id:slug(f.id,fragPattern),title:text(f.title,100),story:text(f.story,5000),evidence:text(f.evidence,1000),hint:text(f.hint??'',1000,0)};
  });
  const ids=new Set(fragments.map(f=>f.id));
  valid(ids.size===fragments.length,'Identifikátory fragmentů se musí lišit.');
  const questions=list(o.questions,1,20).map(q=>{
    keys(q,['prompt','options','correct','evidence_id']);
    const options=list(q.options,2,6).map(v=>text(v,400));
    const correct=integer(q.correct);
    valid(correct>=0&&correct<options.length&&new Set(options).size===options.length,'Neplatné možnosti nebo správná odpověď.');
    valid(ids.has(q.evidence_id),'Každá otázka musí odkazovat na existující důkaz.');
    return {prompt:text(q.prompt,500),options,correct,evidence_id:q.evidence_id};
  });
  return {title:text(o.title,120),briefing:text(o.briefing,5000),fragments,questions,epilogue:text(o.epilogue,5000)};
}
async function body(request){
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))fail(415,'Očekáváno JSON.');
  const max=512*1024;
  if(Number(request.headers.get('content-length'))>max)fail(413,'Příliš velká data.');
  const reader=request.body?.getReader();
  if(!reader)fail(422,'Chybí data.');
  let count=0; const decoder=new TextDecoder(); let value='';
  while(true){const {done,value:chunk}=await reader.read();if(done)break;count+=chunk.byteLength;if(count>max){await reader.cancel();fail(413,'Příliš velká data.');}value+=decoder.decode(chunk,{stream:true});}
  try{return JSON.parse(value+decoder.decode());}catch{fail(422,'Neplatný JSON.');}
}
export const json=(value,status=200,headers={})=>Response.json(value,{status,headers});
const secureHeaders={
  'Cache-Control':'no-store, private',
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'X-Robots-Tag':'noindex, nofollow',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};
export function protect(response){
  const headers=new Headers(response.headers);
  for(const [k,v] of Object.entries(secureHeaders))headers.set(k,v);
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export function errorResponse(err){
  if(err instanceof HttpError)return json({detail:err.message},err.status);
  // Never send or log SQL, secrets, request headers, or hidden story details.
  return json({detail:'Chyba demo služby. Zkontroluj konfiguraci D1 a migrace.'},500);
}
export const isLocal=url=>['localhost','127.0.0.1','[::1]'].includes(url.hostname);
export function checkMutation(request){
  if(['GET','HEAD','OPTIONS'].includes(request.method))return;
  const origin=request.headers.get('origin'),site=request.headers.get('sec-fetch-site');
  if((origin&&origin!==new URL(request.url).origin)||site==='cross-site'||site==='same-site')fail(403,'Cizí web není povolen.');
}
const rankQuery=`WITH ranked AS (
 SELECT p.id,p.nickname,r.completed_at-r.started_at AS elapsed,r.completed_at,
 RANK() OVER(ORDER BY r.completed_at-r.started_at) AS rank
 FROM runs r JOIN players p ON p.id=r.player_id
 WHERE r.campaign_id=? AND r.completed_at IS NOT NULL AND r.opt_in=1 AND p.nickname IS NOT NULL)
 `;
const rankRow=r=>r?{rank:r.rank,nickname:r.nickname,elapsed_seconds:r.elapsed}:null;

export async function api(request, env, clock=()=>Math.floor(Date.now()/1000)){
  const url=new URL(request.url),path=url.pathname,method=request.method;
  if(path==='/n'||path.startsWith('/n/'))return json({detail:'Reálné NFC není v této demo verzi povoleno.'},503);
  const db=env.DB;
  if(!db)fail(503,'Chybí izolovaná D1 databáze DB.');
  const stmt=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql);
  const first=(sql,...args)=>stmt(sql,...args).first();
  const all=async(sql,...args)=>(await stmt(sql,...args).all()).results;
  const run=(sql,...args)=>stmt(sql,...args).run();
  const now=()=>Math.floor(clock());
  if(path==='/healthz'&&method==='GET'){
    const seeded=await first("SELECT id FROM campaigns WHERE id='fragment-42-demo' AND published IS NOT NULL");
    if(!seeded)fail(503,'D1 není inicializovaná.');
    return json({status:'ok',mode:'demo',version:VERSION,real_nfc:false,storage:'D1'});
  }
  async function campaign(cid,published=true){
    const row=await first('SELECT * FROM campaigns WHERE id=?',cid);
    if(!row||(published&&!row.published))fail(404,'Případ není dostupný.');
    return row;
  }
  const story=async cid=>JSON.parse((await campaign(cid)).published);
  const cookieName=isLocal(url)&&url.protocol==='http:'?LOCAL_COOKIE:COOKIE;
  const rawCookie=()=>request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  async function player(required=true){
    const raw=rawCookie();
    const p=raw&&/^[0-9a-f]{64}$/.test(raw)?await first('SELECT * FROM players WHERE session_hash=? AND expires_at>?',hex(await digest(raw)),now()):null;
    if(!p&&required)fail(401,'Herní relace vypršela. Otevři briefing znovu.');
    return p;
  }
  async function getRun(pid,cid){
    const row=await first('SELECT * FROM runs WHERE player_id=? AND campaign_id=?',pid,cid);
    if(!row)fail(409,'Nejprve otevři herní briefing.');
    return row;
  }
  const claimed=async(pid,cid)=>new Set((await all('SELECT fragment_id FROM claims WHERE player_id=? AND campaign_id=?',pid,cid)).map(r=>r.fragment_id));
  async function state(p,cid){
    const [s,r,c]=await Promise.all([story(cid),getRun(p.id,cid),claimed(p.id,cid)]);
    const eligible=s.fragments.every(f=>c.has(f.id)),finished=r.completed_at!==null;
    return {campaign_id:cid,title:s.title,briefing:s.briefing,nickname:p.nickname,leaderboard_opt_in:!!r.opt_in,
      started_at:r.started_at,completed_at:r.completed_at,elapsed_seconds:Math.max(0,(finished?r.completed_at:now())-r.started_at),
      fragments:s.fragments.map(f=>({id:f.id,title:f.title,claimed:c.has(f.id),...(c.has(f.id)?{story:f.story,evidence:f.evidence,hint:f.hint}:{})})),
      deduction_ready:eligible,questions:eligible?s.questions.map(q=>({prompt:q.prompt,options:q.options})):[],
      epilogue:finished?s.epilogue:null,demo:true};
  }
  async function requireAdmin(){
    if(!await equalSecret(request.headers.get('x-admin-token'),env.PU_DEMO_ADMIN_TOKEN))fail(401,'Nesprávný přístupový klíč Studia.');
  }
  if(path==='/api/demo/campaigns'&&method==='GET'){
    return json((await all('SELECT id,published FROM campaigns WHERE published IS NOT NULL ORDER BY published_at,id')).map(r=>({id:r.id,title:JSON.parse(r.published).title})));
  }
  const admin=path.match(/^\/api\/demo\/admin\/campaigns(?:\/([a-z0-9-]{1,60})(?:\/(publish|analytics))?)?$/);
  if(admin){
    await requireAdmin(); const [,cid,action]=admin;
    if(!cid&&method==='GET')return json((await all('SELECT id,draft,published IS NOT NULL AS published FROM campaigns ORDER BY id')).map(r=>({id:r.id,title:JSON.parse(r.draft).title,published:!!r.published})));
    if(!cid&&method==='POST'){
      const d=await body(request);keys(d,['id','story']);const id=slug(d.id,idPattern),s=validateStory(d.story);
      const result=await run('INSERT OR IGNORE INTO campaigns(id,draft) VALUES (?,?)',id,JSON.stringify(s));
      if(!result.meta.changes)fail(409,'ID případu již existuje.');
      return json({id});
    }
    if(cid&&!action&&method==='GET'){
      const row=await campaign(cid,false);return json({id:cid,story:JSON.parse(row.draft),published:row.published!==null});
    }
    if(cid&&!action&&method==='PUT'){
      const s=validateStory(await body(request));await campaign(cid,false);
      const result=await run('UPDATE campaigns SET draft=? WHERE id=? AND published IS NULL',JSON.stringify(s),cid);
      if(!result.meta.changes)fail(409,'Publikovaná verze je neměnná; vytvoř nový případ.');
      return json({id:cid});
    }
    if(action==='publish'&&method==='POST'){
      const row=await campaign(cid,false);
      if(!row.published){
        validateStory(JSON.parse(row.draft)); // A parallel edit is also validated before committing.
        await run('UPDATE campaigns SET published=draft,published_at=? WHERE id=? AND published IS NULL',now(),cid);
      }
      return json({id:cid,published:true});
    }
    if(action==='analytics'&&method==='GET'){
      await campaign(cid,false);
      const [r,events,fragments]=await Promise.all([
        first('SELECT COUNT(*) AS started,COUNT(completed_at) AS completed FROM runs WHERE campaign_id=?',cid),
        all('SELECT kind,COUNT(*) AS n FROM events WHERE campaign_id=? GROUP BY kind',cid),
        all('SELECT fragment_id,COUNT(*) AS n FROM claims WHERE campaign_id=? GROUP BY fragment_id',cid)]);
      return json({...r,events:Object.fromEntries(events.map(x=>[x.kind,x.n])),fragments:Object.fromEntries(fragments.map(x=>[x.fragment_id,x.n])),demo:true});
    }
    fail(404,'Neznámý endpoint.');
  }
  const match=path.match(/^\/api\/demo\/campaigns\/([a-z0-9-]{1,60})\/(start|state|profile|simulate|deduction|leaderboard)(?:\/([a-z0-9-]{1,40}))?$/);
  if(!match)fail(404,'Neznámý endpoint.');
  const [,cid,action,fid]=match;
  if(fid&&action!=='simulate')fail(404,'Neznámý endpoint.');
  await campaign(cid);
  if(action==='start'&&method==='POST'){
    let p=await player(false),headers={};
    if(!p){
      const secret=random(32),pid=random(16),ts=now(),hashed=hex(await digest(secret));
      await db.batch([stmt('INSERT INTO players(id,session_hash,expires_at) VALUES (?,?,?)',pid,hashed,ts+MAX_AGE),
        stmt('INSERT INTO runs(player_id,campaign_id,started_at) VALUES (?,?,?)',pid,cid,ts)]);
      p={id:pid,nickname:null};
      headers['Set-Cookie']=`${cookieName}=${secret}; Max-Age=${MAX_AGE}; Path=/; HttpOnly; SameSite=Lax${url.protocol==='https:'?'; Secure':''}`;
    }else{
      await run('INSERT OR IGNORE INTO runs(player_id,campaign_id,started_at) VALUES (?,?,?)',p.id,cid,now());
    }
    return json(await state(p,cid),200,headers);
  }
  if(action==='leaderboard'&&method==='GET'){
    const l=url.searchParams.get('limit')??'10',o=url.searchParams.get('offset')??'0';
    if(!/^\d+$/.test(l)||!/^\d+$/.test(o))fail(400,'Neplatné stránkování.');
    const limit=Number(l),offset=Number(o);
    if(!Number.isSafeInteger(limit)||!Number.isSafeInteger(offset)||limit<1||limit>100||offset<0)fail(400,'Neplatné stránkování.');
    const p=await player(false);
    const queries=[stmt(rankQuery+'SELECT * FROM ranked ORDER BY elapsed,completed_at,id LIMIT ? OFFSET ?',cid,limit,offset),stmt(rankQuery+'SELECT COUNT(*) AS total FROM ranked',cid)];
    if(p)queries.push(stmt(rankQuery+'SELECT * FROM ranked WHERE id=?',cid,p.id));
    const results=await db.batch(queries);
    return json({entries:results[0].results.map(rankRow),total:results[1].results[0].total,me:rankRow(results[2]?.results[0]),demo:true});
  }
  const p=await player();
  if(action==='state'&&method==='GET')return json(await state(p,cid));
  if(action==='profile'&&method==='POST'){
    const d=await body(request);keys(d,['nickname','leaderboard_opt_in']);
    const nickname=text(d.nickname,40),opt=d.leaderboard_opt_in??false;valid(typeof opt==='boolean');
    await getRun(p.id,cid);
    await db.batch([stmt('UPDATE players SET nickname=? WHERE id=?',nickname,p.id),stmt('UPDATE runs SET opt_in=? WHERE player_id=? AND campaign_id=?',Number(opt),p.id,cid)]);
    return json({nickname,leaderboard_opt_in:opt});
  }
  if(action==='simulate'&&method==='POST'&&fid){
    await getRun(p.id,cid);if(!p.nickname)fail(409,'Zadej nejprve přezdívku.');
    const s=await story(cid);if(!s.fragments.some(f=>f.id===fid))fail(404,'Neznámý fragment.');
    await run('INSERT OR IGNORE INTO claims(player_id,campaign_id,fragment_id,claimed_at) VALUES (?,?,?,?)',p.id,cid,fid,now());
    return json(await state(p,cid));
  }
  if(action==='deduction'&&method==='POST'){
    const d=await body(request);keys(d,['answers','evidence']);
    const answers=list(d.answers,0,20).map(integer),evidence=list(d.evidence,0,20).map(x=>text(x,60));
    const r=await getRun(p.id,cid);
    if(r.completed_at!==null)return json(await state(p,cid));
    if(!p.nickname)fail(409,'Zadej nejprve přezdívku.');
    const [s,c]=await Promise.all([story(cid),claimed(p.id,cid)]);
    if(!s.fragments.every(f=>c.has(f.id)))fail(409,'Nejdříve získej všechny důkazy testovacího případu.');
    const correct=answers.length===s.questions.length&&evidence.length===s.questions.length&&s.questions.every((q,i)=>q.correct===answers[i]&&q.evidence_id===evidence[i]);
    const ts=Math.max(now(),r.started_at);
    const writes=[stmt(`INSERT INTO events(player_id,campaign_id,kind,detail,created_at)
      SELECT player_id,campaign_id,'deduction_attempted',?,? FROM runs WHERE player_id=? AND campaign_id=? AND completed_at IS NULL`,correct?'correct':'incorrect',ts,p.id,cid)];
    if(correct)writes.push(stmt('UPDATE runs SET completed_at=? WHERE player_id=? AND campaign_id=? AND completed_at IS NULL',ts,p.id,cid));
    await db.batch(writes);
    const result=await state(p,cid);
    return json({...result,deduction_correct:correct||result.completed_at!==null});
  }
  fail(404,'Neznámý endpoint.');
}
