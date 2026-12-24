/** Authorised, isolated Cloudflare demo provisioning/deploy.
 * Never run this script in CI automatically; --init/--deploy is explicit.
 * It never deletes resources and never prints credentials.
 */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, existsSync, readFileSync, writeFileSync, chmodSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT=resolve(import.meta.dirname,'..');process.chdir(ROOT);
const STATE='.cloudflare-demo/state.json',SECRETS='.cloudflare-demo/secrets.json',CONFIG='.cloudflare-demo.worker.toml';
const args=process.argv.slice(2);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const accountPattern=/^[0-9a-f]{32}$/i;
const namePattern=/^prague-underground-demo-[0-9a-f]{12}$/;
const secretPattern=/^[0-9a-f]{64}$/;
const fail=message=>{throw Error(message);};
const load=file=>JSON.parse(readFileSync(file,'utf8'));
const save=(file,value)=>{writeFileSync(file,JSON.stringify(value,null,2)+'\n',{mode:0o600});chmodSync(file,0o600);};
const rand=()=>randomBytes(32).toString('hex');
const help=()=>console.log(`Usage (run only with explicit permission for YOUR Cloudflare account):
  CLOUDFLARE_ACCOUNT_ID=<32-char account id> npm run deploy:cloudflare -- --init
  npm run deploy:cloudflare -- --deploy

Requires authorized Wrangler login (npx wrangler login / authorized API credentials).
--init creates a uniquely named private demo Worker + D1 and two random secrets.
--deploy reuses the saved account/worker/database/credentials. Never deletes data.
Local state/credentials: .cloudflare-demo/ (git-ignored). Keep this checkout private.
`);
const cfg=state=>{
  // Clone the reviewed config, replacing ONLY known placeholders/names and pinning the account.
  const template=readFileSync('wrangler.worker.example.toml','utf8');
  let config=template.replace('name = "prague-underground-demo"',`name = "${state.name}"\naccount_id = "${state.accountId}"`).replace('database_name = "prague-underground-demo"',`database_name = "${state.name}"`);
  if(state.dbId)config=config.replace('REPLACE_WITH_DEMO_D1_UUID',state.dbId);
  else config=config.split('[[d1_databases]]')[0]; // creation/list config has no D1 binding until verified
  if(!config.includes('run_worker_first = true')||!config.includes('PU_MODE = "demo"'))fail('Unsafe config: demo guard or Worker-first routing missing.');
  writeFileSync(CONFIG,config,{mode:0o600});chmodSync(CONFIG,0o600);
};
function cmd(command,argv,{capture=false,env=process.env}={}){
  const r=spawnSync(command,argv,{encoding:'utf8',env,stdio:capture?['ignore','pipe','pipe']:'inherit',maxBuffer:4*1024*1024});
  if(r.error||r.status!==0)fail(`Command failed: ${command} ${argv.join(' ')} (exit ${r.status??'unknown'}). Stop; do not repeat remote creation blindly.`);
  return capture?r.stdout:'';
}
function wrangler(argv,opts={}){
  return cmd(process.execPath,['node_modules/wrangler/bin/wrangler.js',...argv,'--config',CONFIG],opts);
}
function databases(){
  const raw=wrangler(['d1','list','--json'],{capture:true});
  let rows;try{rows=JSON.parse(raw);}catch{fail('Could not parse Wrangler D1 list JSON; no auto-adoption.');}
  if(!Array.isArray(rows))fail('Unexpected D1 listing; stop.');
  return rows;
}
const matches=state=>databases().filter(x=>x.name===state.name);
const dbId=row=>row?.uuid??row?.id??row?.database_id;
const allowedUrl=(value,name)=>{
  try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.startsWith(name+'.')&&u.hostname.endsWith('.workers.dev')&&u.pathname==='/'&&!u.username&&!u.password&&!u.search&&!u.hash?u.origin:null;}catch{return null;}
};
async function smoke(state,secrets){
  const base=allowedUrl(state.url,state.name);if(!base)fail('No verified workers.dev URL from Wrangler; inspect Worker in Cloudflare dashboard.');
  const auth='Basic '+Buffer.from('demo:'+secrets.PU_DEMO_ACCESS_TOKEN).toString('base64');
  const get=(path,headers={})=>fetch(base+path,{headers,redirect:'manual',signal:AbortSignal.timeout(10000),cache:'no-store'});
  // Allow the newly uploaded version to propagate, but never proceed if auth is bypassed.
  let health;
  for(let i=0;i<6;i++){
    try{
      const r=await get('/healthz',{Authorization:auth});
      if(r.ok){health=await r.json();break;}
    }catch{}
    await new Promise(resolve=>setTimeout(resolve,3000));
  }
  if(health?.storage!=='D1'||health?.mode!=='demo'||health?.real_nfc!==false)fail('Health check failed. Inspect deployment; do not publish/share.');
  for(const path of ['/','/studio','/assets/player/app.js','/api/demo/campaigns','/healthz']){
    const r=await get(path);
    if(r.status!==401)fail(`Access check failed on ${path} (status ${r.status}); DISABLE public route and investigate immediately.`);
  }
  for(const path of ['/','/studio','/assets/player/app.js','/api/demo/campaigns']){
    const r=await get(path,{Authorization:auth});
    if(!r.ok)fail(`Authenticated access check failed: ${path} status ${r.status}.`);
  }
  if((await get('/n/test',{Authorization:auth})).status!==503)fail('Real NFC must be disabled.');
  if((await get('/api/demo/admin/campaigns',{Authorization:auth})).status!==401)fail('Studio requires independent admin credential.');
  if(!(await get('/api/demo/admin/campaigns',{Authorization:auth,'X-Admin-Token':secrets.PU_DEMO_ADMIN_TOKEN})).ok)fail('Studio auth/API test failed.');
}
async function main(){
  if(args.includes('--help')||!args.length){help();return;}
  if(args.length!==1||!['--init','--deploy'].includes(args[0]))fail('Choose --init or --deploy. See --help.');
  const init=args[0]==='--init';
  if(init&&existsSync(STATE))fail('Provisioning state already exists. Use --deploy after verifying existing resource IDs; never create a second instance blindly.');
  if(!init&&!existsSync(STATE))fail('No prior deployment state; use --init once.');
  if(!existsSync('node_modules/wrangler/bin/wrangler.js'))fail('Run npm ci first.');
  let state;
  if(init){
    const accountId=process.env.CLOUDFLARE_ACCOUNT_ID;
    if(!accountPattern.test(accountId??''))fail('Specify your authorised CLOUDFLARE_ACCOUNT_ID (32 hex characters) before --init. Use Wrangler whoami or the Cloudflare dashboard.');
    state={accountId,name:'prague-underground-demo-'+randomBytes(6).toString('hex'),dbId:null,url:null};
  }else{
    state=load(STATE);
    if(process.env.CLOUDFLARE_ACCOUNT_ID&&process.env.CLOUDFLARE_ACCOUNT_ID!==state.accountId)fail('Account differs from saved instance.');
    if(!accountPattern.test(state.accountId??'')||!namePattern.test(state.name??'')||!uuid.test(state.dbId??''))fail('Invalid or incomplete state. Inspect resources manually; no auto-adoption or recreation.');
  }
  const npm=process.platform==='win32'?'npm.cmd':'npm';
  cmd(npm,['run','check']);cmd(npm,['test']); // build is pretest
  const secrets=init?{PU_DEMO_ACCESS_TOKEN:rand(),PU_DEMO_ADMIN_TOKEN:rand()}:load(SECRETS);
  if(!secretPattern.test(secrets.PU_DEMO_ACCESS_TOKEN??'')||!secretPattern.test(secrets.PU_DEMO_ADMIN_TOKEN??'')||secrets.PU_DEMO_ACCESS_TOKEN===secrets.PU_DEMO_ADMIN_TOKEN||Object.keys(secrets).length!==2)fail('Invalid local secret file.');
  process.env.CLOUDFLARE_ACCOUNT_ID=state.accountId;
  process.env.CLOUDFLARE_SEND_METRICS='false';
  // Prevent process env overriding JSON secret values during Wrangler deploy.
  delete process.env.PU_DEMO_ACCESS_TOKEN;delete process.env.PU_DEMO_ADMIN_TOKEN;
  cfg(state);
  if(init){
    if(matches(state).length)fail('Unexpected existing database with generated name; stop.');
    mkdirSync('.cloudflare-demo',{mode:0o700}); // refuses existing directory; auth verified by read-only list
    save(STATE,state);save(SECRETS,secrets);
    wrangler(['d1','create',state.name,'--update-config=false']);
    const found=matches(state);
    if(found.length!==1||!uuid.test(dbId(found[0])??''))fail('D1 creation outcome uncertain; inspect account, do not repeat.');
    state.dbId=dbId(found[0]);save(STATE,state);
  }
  const found=matches(state);
  if(found.length!==1||dbId(found[0])!==state.dbId)fail('Stored D1 identity does not match actual account. No migration or deploy.');
  cfg(state);
  wrangler(['d1','migrations','apply','DB','--remote']);
  wrangler(['deploy','--dry-run']);
  // JSON secret upload is atomic with the deployed version. Only these two keys.
  const out=wrangler(['deploy','--secrets-file',SECRETS],{capture:true});
  const urls=out.match(/https:\/\/[^\s"<>]+\.workers\.dev\/?/g)??[];
  state.url=urls.map(x=>allowedUrl(x,state.name)).find(Boolean)??state.url;
  if(!state.url)fail('Worker deploy finished but no matching workers.dev URL was reported. Inspect account; do not recreate.');
  save(STATE,state);
  await smoke(state,secrets);
  console.log(`Cloudflare private demo verified: ${state.url}\nPlayer: ${state.url}/\nStudio: ${state.url}/studio\nHealth: ${state.url}/healthz\nCredentials are saved in ${SECRETS} (mode 0600). Deliver privately to the authorised owner, never in log/chat/Git.`);
}
try{await main();}catch(e){console.error(e.message);process.exitCode=1;}
