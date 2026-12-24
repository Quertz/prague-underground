import { api, checkMutation, equalSecret, errorResponse, isLocal, json, protect } from '../cloudflare/api.js';

// This is a private laboratory deployment, never an actual public game.
// Every request, including HTML/CSS/JS, runs this gate. Set Pages to FAIL CLOSED.
const configured=token=>typeof token==='string'&&/^[A-Za-z0-9_-]{32,128}$/.test(token)&&!token.startsWith('REPLACE_');
export async function onRequest(context){
  const {request,env}=context,url=new URL(request.url);
  try{
    if(env.PU_MODE!=='demo'||!configured(env.PU_DEMO_ACCESS_TOKEN)||!configured(env.PU_DEMO_ADMIN_TOKEN)||await equalSecret(env.PU_DEMO_ACCESS_TOKEN,env.PU_DEMO_ADMIN_TOKEN)){
      return protect(json({detail:'Soukromé demo není bezpečně nakonfigurováno.'},503));
    }
    if(url.protocol!=='https:'&&!isLocal(url))return protect(json({detail:'Vyžadováno HTTPS.'},403));
    const auth=request.headers.get('authorization')||'';
    let provided='';try{if(auth.length<1024&&auth.startsWith('Basic ')){const decoded=atob(auth.slice(6));if(decoded.startsWith('demo:'))provided=decoded.slice(5);}}catch{}
    if(!await equalSecret(provided,env.PU_DEMO_ACCESS_TOKEN)){
      return protect(json({detail:'Soukromá testovací instance.'},401,{'WWW-Authenticate':'Basic realm="Prague Underground Demo", charset="UTF-8"'}));
    }
    checkMutation(request);
    if(url.pathname==='/api'||url.pathname.startsWith('/api/')||url.pathname==='/n'||url.pathname.startsWith('/n/')||url.pathname==='/healthz'){
      return protect(await api(request,env));
    }
    if(!['GET','HEAD'].includes(request.method))return protect(json({detail:'Metoda není povolena.'},405));
    return protect(await context.next());
  }catch(err){return protect(errorResponse(err));}
}
