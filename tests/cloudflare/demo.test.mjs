import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { onRequest } from '../../functions/_middleware.js';
import { COOKIE } from '../../cloudflare/api.js';

const SEED=JSON.parse(readFileSync(new URL('../../cloudflare/seed.json',import.meta.url),'utf8'));
const migration=readFileSync(new URL('../../migrations/0001_demo.sql',import.meta.url),'utf8');
const ACCESS='demo_access_test_only_12345678901234567';
const ADMIN='demo_admin_test_only_123456789012345678';
const HOST='https://demo.example';
const PATH='/api/demo/campaigns/fragment-42-demo';
const API='/api/demo/admin/campaigns';
const answers={answers:SEED.questions.map(q=>q.correct),evidence:SEED.questions.map(q=>q.evidence_id)};
// Contract double for D1; real SQL runs in Node SQLite including foreign keys,
// unique keys, triggers, window functions, rollback. Real Wrangler tested separately.
class D1 {
  constructor(){this.sqlite=new DatabaseSync(':memory:');this.sqlite.exec('PRAGMA foreign_keys=ON;');this.sqlite.exec(migration);}
  prepare(sql){
    const engine=this.sqlite;
    function bind(...args){
      return {bind,
        async first(){return engine.prepare(sql).get(...args)??null;},
        async all(){return {results:engine.prepare(sql).all(...args),success:true};},
        async run(){const r=engine.prepare(sql).run(...args);return {success:true,results:[],meta:{changes:Number(r.changes)}};},
        execute(){return /^\s*(SELECT|WITH)\b/i.test(sql)?{success:true,results:engine.prepare(sql).all(...args)}:{success:true,results:[],meta:{changes:Number(engine.prepare(sql).run(...args).changes)}};}
      };
    }
    return bind();
  }
  async batch(statements){
    this.sqlite.exec('BEGIN');try{const results=statements.map(x=>x.execute());this.sqlite.exec('COMMIT');return results;}catch(e){this.sqlite.exec('ROLLBACK');throw e;}
  }
}
function setup(t){
  const DB=new D1();let clock=1750000000;
  t.mock.method(Date,'now',()=>clock*1000);
  t.after(()=>DB.sqlite.close());
  const env={PU_MODE:'demo',PU_DEMO_ACCESS_TOKEN:ACCESS,PU_DEMO_ADMIN_TOKEN:ADMIN,DB};
  const client=()=>{
    let cookie='';
    const call=async(path,{method='GET',data,admin=false,auth=true,headers={},envOverride={}}={})=>{
      const reqHeaders={...(auth?{Authorization:'Basic '+btoa('demo:'+ACCESS)}:{}),...(admin?{'X-Admin-Token':ADMIN}:{}),...(cookie?{Cookie:cookie}:{}),...(data!==undefined?{'Content-Type':'application/json'}:{}),...headers};
      const response=await onRequest({request:new Request(HOST+path,{method,headers:reqHeaders,...(data!==undefined?{body:JSON.stringify(data)}:{})}),env:{...env,...envOverride},next:()=>new Response('static demo')});
      const set=response.headers.get('set-cookie');if(set)cookie=set.split(';')[0];
      return {status:response.status,headers:response.headers,data:response.headers.get('content-type')?.includes('json')?await response.json():await response.text()};
    };
    const start=async(opt=true,path=PATH)=>{
      const r=await call(path+'/start',{method:'POST'});assert.equal(r.status,200,JSON.stringify(r.data));
      const p=await call(path+'/profile',{method:'POST',data:{nickname:'Archivář',leaderboard_opt_in:opt}});assert.equal(p.status,200);
      return r.data;
    };
    const finish=async(correct=true,path=PATH)=>{
      for(const f of [...SEED.fragments].reverse())assert.equal((await call(path+'/simulate/'+f.id,{method:'POST'})).status,200);
      const r=await call(path+'/deduction',{method:'POST',data:correct?answers:{answers:[0,0,0],evidence:answers.evidence}});assert.equal(r.status,200,JSON.stringify(r.data));return r.data;
    };
    return {call,start,finish,get cookie(){return cookie},set cookie(v){cookie=v}};
  };
  return {client,env,DB,advance:s=>clock+=s};
}
test('all paths fail closed without separate strong secrets; site gate and real NFC',async t=>{
  const {client}=setup(t),c=client();
  for(const path of ['/','/studio','/assets/player/app.js','/api/demo/campaigns','/healthz','/n/test']){
    assert.equal((await c.call(path,{auth:false})).status,401);
    assert.equal((await c.call(path,{envOverride:{PU_MODE:'production'}})).status,503);
    assert.equal((await c.call(path,{envOverride:{PU_DEMO_ACCESS_TOKEN:ADMIN}})).status,503);
    assert.equal((await c.call(path,{envOverride:{PU_DEMO_ADMIN_TOKEN:''}})).status,503);
  }
  assert.equal((await c.call('/')).data,'static demo');
  assert.equal((await c.call('/n/test?cmac=bogus')).status,503);
  assert.equal((await c.call('/healthz')).data.storage,'D1');
  assert.equal((await c.call('/healthz',{envOverride:{DB:null}})).status,503);
  assert.equal((await c.call(PATH+'/state')).status,401);
  assert.equal((await c.call(API+'/fragment-42-demo/analytics',{admin:true})).data.started,0);
  assert.equal((await c.call('/api/demo/nope')).status,404);
});
test('timer, incorrect deduction, duplicate and concurrent claims/completions, analytics',async t=>{
  const {client,advance}=setup(t),c=client();
  const first=await c.start();advance(26*3600+5);
  assert.equal((await c.call(PATH+'/start',{method:'POST'})).data.started_at,first.started_at);
  assert.equal((await c.call(PATH+'/deduction',{method:'POST',data:answers})).status,409);
  await Promise.all([c.call(PATH+'/simulate/a1',{method:'POST'}),c.call(PATH+'/simulate/a1',{method:'POST'})]);
  assert.equal((await c.finish(false)).deduction_correct,false);
  assert.equal((await c.call(PATH+'/state')).data.completed_at,null);
  const completed=await Promise.all([c.call(PATH+'/deduction',{method:'POST',data:answers}),c.call(PATH+'/deduction',{method:'POST',data:answers})]);
  for(const r of completed){assert.equal(r.status,200);assert.equal(r.data.elapsed_seconds,26*3600+5);assert.match(r.data.epilogue,/Případ uzavřen/);}
  advance(3600);assert.equal((await c.finish()).elapsed_seconds,26*3600+5);
  const a=(await c.call(API+'/fragment-42-demo/analytics',{admin:true})).data;
  assert.equal(a.events.simulated_claim,3);assert.equal(a.events.case_completed,1);assert.equal(a.events.case_started,1);assert.equal(a.events.deduction_attempted,2);
});
test('no hidden story/answers in player API; admin and private state protected',async t=>{
  const {client}=setup(t),c=client();const state=await c.start();
  assert.equal(state.deduction_ready,false);assert.deepEqual(state.questions,[]);assert.equal(state.epilogue,null);assert.equal('evidence' in state.fragments[0],false);
  assert.equal((await c.call(API)).status,401);
  await c.finish();const d=(await c.call(PATH+'/state')).data;
  assert.equal('correct' in d.questions[0],false);assert.equal('evidence_id' in d.questions[0],false);
});
test('create draft, edit, publish, and prevent edits after publication',async t=>{
  const {client}=setup(t),c=client();
  const s=structuredClone(SEED);s.title='ECHO';
  assert.equal((await c.call(API,{admin:true,method:'POST',data:{id:'echo',story:s}})).status,200);
  assert.equal((await c.call(API,{admin:true,method:'POST',data:{id:'echo',story:s}})).status,409);
  assert.equal((await c.call('/api/demo/campaigns/echo/start',{method:'POST'})).status,404);
  s.title='ECHO 2';assert.equal((await c.call(API+'/echo',{admin:true,method:'PUT',data:s})).status,200);
  assert.equal((await c.call(API+'/echo/publish',{admin:true,method:'POST'})).status,200);
  assert.equal((await c.call(API+'/echo',{admin:true,method:'PUT',data:s})).status,409);
  assert.equal((await c.call('/api/demo/campaigns/echo/start',{method:'POST'})).data.title,'ECHO 2');
  const bad=structuredClone(s);bad.questions[0].evidence_id='missing';
  assert.equal((await c.call(API,{admin:true,method:'POST',data:{id:'bad',story:bad}})).status,422);
});
test('rank ties, 12 entries, pagination, opt-out, current position',async t=>{
  const {client,advance}=setup(t),clients=[];
  for(let i=0;i<13;i++){const c=client();clients.push(c);await c.start(i!==12);advance(Math.floor(i/2)+1);await c.finish();}
  let d=(await clients[11].call(PATH+'/leaderboard?limit=10')).data;
  assert.equal(d.total,12);assert.equal(d.entries.length,10);assert.equal(d.entries[0].rank,1);assert.equal(d.entries[1].rank,1);assert.equal(d.me.rank,11);
  assert.equal((await clients[11].call(PATH+'/leaderboard?limit=10&offset=10')).data.entries.length,2);
  assert.equal((await clients[12].call(PATH+'/leaderboard')).data.me,null);
  await client().start();assert.equal((await client().call(PATH+'/leaderboard')).data.total,12);
});
test('session hashing, secure cookies, persistence and season isolation',async t=>{
  const {client,DB,advance}=setup(t),c=client();
  const r=await c.call(PATH+'/start',{method:'POST'});const raw=r.headers.get('set-cookie');
  assert.match(raw,new RegExp('^'+COOKIE+'=[0-9a-f]{64};'));assert.match(raw,/Secure/);assert.match(raw,/HttpOnly/);
  const secret=c.cookie.split('=')[1];assert.notEqual(DB.sqlite.prepare('SELECT session_hash FROM players').get().session_hash,secret);
  await c.call(PATH+'/profile',{method:'POST',data:{nickname:'Archivář',leaderboard_opt_in:true}});
  advance(100);const d=client();d.cookie=c.cookie;assert.equal((await d.call(PATH+'/start',{method:'POST'})).data.started_at,r.data.started_at);
  assert.equal((await d.call(PATH+'/state')).data.nickname,'Archivář');
  await c.call(API,{admin:true,method:'POST',data:{id:'echo',story:SEED}});await c.call(API+'/echo/publish',{admin:true,method:'POST'});
  assert.equal((await d.call('/api/demo/campaigns/echo/start',{method:'POST'})).data.leaderboard_opt_in,false);
});
test('request integrity and invalid payloads',async t=>{
  const {client}=setup(t),c=client();
  assert.equal((await c.call(PATH+'/start',{method:'POST',headers:{Origin:'https://other.invalid'}})).status,403);
  assert.equal((await c.call(PATH+'/start',{method:'POST',headers:{'Sec-Fetch-Site':'same-site'}})).status,403);
  await c.start();
  assert.equal((await c.call(PATH+'/profile',{method:'POST',data:{nickname:'',leaderboard_opt_in:true}})).status,422);
  assert.equal((await c.call(PATH+'/profile',{method:'POST',data:{nickname:'ok',leaderboard_opt_in:'false'}})).status,422);
  assert.equal((await c.call(PATH+'/simulate/missing',{method:'POST'})).status,404);
  assert.equal((await c.call(PATH+'/leaderboard?offset=-1')).status,400);
});
test('D1 batch rollback preserves consistency on foreign key error',async t=>{
  const {DB}=setup(t);
  await assert.rejects(DB.batch([DB.prepare('INSERT INTO players(id,session_hash,expires_at) VALUES (?,?,?)').bind('bad','hash',1),DB.prepare('INSERT INTO runs(player_id,campaign_id,started_at) VALUES (?,?,?)').bind('bad','missing',2)]));
  assert.equal(DB.sqlite.prepare('SELECT COUNT(*) AS n FROM players').get().n,0);
});
test('build includes only public assets and protects all routes',()=>{
  const dir=new URL('../../dist/',import.meta.url);
  assert.deepEqual(readdirSync(dir).sort(),['404.html','_routes.json','assets','index.html','studio.html']);
  const routes=JSON.parse(readFileSync(new URL('_routes.json',dir),'utf8'));
  assert.deepEqual(routes,{version:1,include:['/*'],exclude:[]});
  for(const file of ['index.html','studio.html','assets/player/app.js','assets/studio/app.js']){
    const s=readFileSync(new URL(file,dir),'utf8');assert.equal(s.includes('Vondrův zákaz'),false);
  }
});
