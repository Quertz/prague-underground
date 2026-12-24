import { onRequest } from '../functions/_middleware.js';

// Direct Workers deployment, same API/authentication as Pages Functions.
// The deployment MUST set assets.run_worker_first=true (including static files).
export default {
  fetch(request,env){
    return onRequest({request,env,next:()=>env.ASSETS.fetch(request)});
  }
};
