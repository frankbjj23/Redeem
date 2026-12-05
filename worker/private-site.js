const PUBLIC_ASSETS='https://frankbjj23.github.io/Redeem/';
const MAX_BODY=1000000;
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function privateSiteFetch(request,env,fetcher=fetch){
  const url=new URL(request.url);
  if(url.pathname==='/api/ai-status'||url.pathname==='/api/ai-review'){
    const service=env.REDEEM_BACKEND_TOKEN&&(request.headers.get('x-redeem-service-authorization')||request.headers.get('authorization'))==='Bearer '+env.REDEEM_BACKEND_TOKEN;
    if(!request.headers.get('oai-authenticated-user-id')&&!service)return json({error:'Sign in to your private REDEEM workspace to use AI review.'},401);
    if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return json({error:'Use AI review from this workspace.'},403);
    const method=url.pathname.endsWith('status')?'GET':'POST';
    if(request.method!==method)return json({error:'Method not allowed.'},405);
    if(env.AI_CONNECTION_PENDING==='true')return json(method==='GET'?{available:false,setupRequired:true,message:'AI review is prepared. Vercel account setup is needed to complete the private service connection.'}:{error:'AI review needs Vercel account setup to complete the private service connection.'},method==='GET'?200:503);
    if(!env.AI_BACKEND_URL||!env.REDEEM_BACKEND_TOKEN)return json({error:'The owner needs to finish AI service setup.'},503);
    let body;
    if(method==='POST'){
      if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Use a JSON review request.'},415);
      if(Number(request.headers.get('content-length')||0)>MAX_BODY)return json({error:'The review request is too large.'},413);
      body=await request.arrayBuffer();if(body.byteLength>MAX_BODY)return json({error:'The review request is too large.'},413);
    }
    try{
      const target=new URL('/api/review',env.AI_BACKEND_URL);
      if(target.protocol!=='https:'||!target.hostname.endsWith('.vercel.app'))return json({error:'AI service configuration is invalid.'},503);
      const upstream=await fetcher(target.href,{method,headers:{Authorization:'Bearer '+env.REDEEM_BACKEND_TOKEN,...(env.AI_DEPLOYMENT_BYPASS?{'x-vercel-protection-bypass':env.AI_DEPLOYMENT_BYPASS}:{}),...(method==='POST'?{'Content-Type':'application/json'}:{})},body,redirect:'manual',signal:request.signal});
      const contentType=upstream.headers.get('content-type')||'';
      if(!contentType.includes('json'))return json({error:'The AI service is not ready. The owner needs to check its deployment.'},503);
      return new Response(upstream.body,{status:upstream.status,headers:{'Content-Type':contentType,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    }catch{return json({error:'The AI service could not be reached. Your documents remain in this tab.'},503);}
  }
  if(!['GET','HEAD'].includes(request.method))return json({error:'Not found.'},404);
  const path=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(path.includes('..')||!(/^[\w/.-]+\.(?:html|m?js|css|jpg|jpeg|png|svg|ttf|woff2?)$/.test(path)||/^vendor\/[A-Z-]+$/.test(path)))return json({error:'Not found.'},404);
  try{
    // Public assets only: never forward browser identity, cookies, authorization, or queries.
    const response=await fetcher(PUBLIC_ASSETS+path,{method:request.method,redirect:'manual',headers:{Accept:'*/*'}});
    if(response.status>=300&&response.status<400)return json({error:'The REDEEM interface could not load. Try again shortly.'},503);
    return new Response(response.body,{status:response.status,headers:{'Content-Type':response.headers.get('content-type')||'application/octet-stream','Cache-Control':'private, max-age=120','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
  }catch(error){console.error('REDEEM public asset fetch failed:',error.name,error.message);return json({error:'The REDEEM interface could not load. Try again shortly.'},503);}
}
// Cloudflare supplies an ExecutionContext as the third argument; it is not a fetch function.
export default {fetch(request,env){return privateSiteFetch(request,env);}};
