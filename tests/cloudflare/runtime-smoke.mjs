/** Smoke test of the actual Wrangler-compiled Pages Worker in local workerd/D1.
 * Creates and migrates an isolated in-memory D1 database.
 * Assets are supplied by a test service, not Cloudflare's edge.
 */
import assert from 'node:assert/strict';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { readFile } from 'node:fs/promises';
const ACCESS='only_smoke_test_access_12345678901234567';
const ADMIN='only_smoke_test_admin_123456789012345678';
const direct=process.argv.includes('--worker');
const mf=new Miniflare(convertV4MiniflareOptions({
  modules:true,scriptPath:direct?'.wrangler/worker-test/worker.js':'.wrangler/pages-test/index.js',compatibilityDate:'2026-12-01',
  d1Databases:{DB:'00000000-0000-4000-8000-000000000001'},
  bindings:{PU_MODE:'demo',PU_DEMO_ACCESS_TOKEN:ACCESS,PU_DEMO_ADMIN_TOKEN:ADMIN},
  serviceBindings:{ASSETS:async req=>{
    const p=new URL(req.url).pathname;
    const files={'/':'index.html','/studio':'studio.html','/assets/player/app.js':'assets/player/app.js'};
    return files[p]?new Response(await readFile('dist/'+files[p],'utf8')):new Response('not found',{status:404});
  }}
}));
let cookie='';
async function request(path,{auth=true,admin=false,method='GET',data}={}){
  const res=await mf.dispatchFetch('http://localhost'+path,{method,headers:{...(auth?{Authorization:'Basic '+btoa('demo:'+ACCESS)}:{}),...(admin?{'X-Admin-Token':ADMIN}:{}),...(cookie?{Cookie:cookie}:{}),...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});
  const set=res.headers.get('Set-Cookie');if(set)cookie=set.split(';')[0];
  return {status:res.status,body:res.headers.get('content-type')?.includes('json')?await res.json():await res.text()};
}
const path='/api/demo/campaigns/fragment-42-demo';
try{
  const db=await mf.getD1Database('DB');
  const sql=await readFile('migrations/0001_demo.sql','utf8');
  // Migration contains single-line statements plus multi-line CREATE TRIGGER blocks.
  const statements=[];let pending='',trigger=false;
  for(const line of sql.split('\n')){
    if(!line.trim()||line.trim().startsWith('--'))continue;
    if(!pending)trigger=line.startsWith('CREATE TRIGGER');
    pending+=line+'\n';
    if(trigger?line.trim()==='END;':line.trim().endsWith(';')){statements.push(pending.trim());pending='';}
  }
  assert.equal(pending,'');
  await db.batch(statements.map(s=>db.prepare(s)));
  assert.equal((await request('/',{auth:false})).status,401);
  assert.match((await request('/')).body,/PRAGUE/);
  assert.match((await request('/studio')).body,/Story Studio/);
  assert.equal((await request('/assets/player/app.js',{auth:false})).status,401);
  assert.equal((await request('/n/abc')).status,503);
  const health=await request('/healthz');assert.equal(health.body.storage,'D1',JSON.stringify(health));
  const start=await request(path+'/start',{method:'POST'});assert.equal(start.status,200,JSON.stringify(start.body));
  assert.equal((await request(path+'/profile',{method:'POST',data:{nickname:'Smoke test',leaderboard_opt_in:true}})).status,200);
  for(const id of ['a1','b1','c1'])assert.equal((await request(path+'/simulate/'+id,{method:'POST'})).status,200);
  const completed=await request(path+'/deduction',{method:'POST',data:{answers:[1,2,0],evidence:['a1','b1','c1']}});
  assert.equal(completed.status,200,JSON.stringify(completed.body));assert.equal(completed.body.deduction_correct,true);
  assert.equal((await request(path+'/leaderboard')).body.me.nickname,'Smoke test');
  const a=await request('/api/demo/admin/campaigns/fragment-42-demo/analytics',{admin:true});assert.equal(a.status,200);assert.ok(a.body.completed>=1);
  console.log((direct?'Direct Worker':'Compiled Pages Worker')+' / local workerd + D1 smoke passed: gate, static fallback, health, full game, analytics.');
}finally{await mf.dispose();}
