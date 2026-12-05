import {timingSafeEqual} from 'node:crypto';
import {AI_LIMITS,ReviewError,validateReviewRequest} from '../server/analysis-contract.js';
import {runAIReview} from '../server/ai-review.js';

export const maxDuration=180;
export function authorized(value,secret){if(!secret||typeof value!=='string')return false;const a=Buffer.from(value),b=Buffer.from('Bearer '+secret);return a.length===b.length&&timingSafeEqual(a,b);}
export function publicAIError(error){
  const status=error.status||error.statusCode||error.cause?.statusCode;
  const data=JSON.stringify(error.data||error.cause?.data||{});
  if(/customer_verification_required/.test(data)||status===402||status===403)return {message:'AI provider activation or credits need attention in the owner’s Vercel AI Gateway account. No review was completed.',code:'provider_setup_required'};
  if(status===429)return {message:'The AI service is busy or rate limited. Try again later; your documents remain in this tab.',code:'rate_limited'};
  if(error.name==='AbortError'||error.name==='TimeoutError')return {message:'The AI review was cancelled or reached its time limit. Try a smaller selection.',code:'timeout'};
  if(error instanceof ReviewError)return {message:error.message,code:'invalid_review'};
  return {message:'The AI review could not finish. Your documents and previous notes remain in this tab. Try again later.',code:'review_failed'};
}
export default async function handler(req,res){
  res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  if(!authorized(req.headers.authorization,process.env.REDEEM_BACKEND_TOKEN)){res.statusCode=401;res.end(JSON.stringify({error:'AI review is available through the private REDEEM workspace.'}));return;}
  if(req.method==='GET'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({available:!!(process.env.AI_GATEWAY_MODEL&&(process.env.VERCEL_OIDC_TOKEN||process.env.AI_GATEWAY_API_KEY)),model:process.env.AI_GATEWAY_MODEL||null,limits:AI_LIMITS}));return;}
  if(req.method!=='POST'){res.statusCode=405;res.setHeader('Allow','GET, POST');res.end();return;}
  if(!String(req.headers['content-type']||'').startsWith('application/json')){res.statusCode=415;res.end(JSON.stringify({error:'Use a JSON review request.'}));return;}
  let input;
  try{
    if(Number(req.headers['content-length']||0)>AI_LIMITS.maxRequestBytes)throw new ReviewError('The review request is too large.',413);
    if(req.body!==undefined){const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(Buffer.byteLength(raw)>AI_LIMITS.maxRequestBytes)throw new ReviewError('The review request is too large.',413);input=validateReviewRequest(typeof req.body==='string'?JSON.parse(req.body):req.body);}
    else{let bytes=0,parts=[];for await(const chunk of req){bytes+=Buffer.byteLength(chunk);if(bytes>AI_LIMITS.maxRequestBytes)throw new ReviewError('The review request is too large.',413);parts.push(Buffer.from(chunk));}input=validateReviewRequest(JSON.parse(Buffer.concat(parts).toString('utf8'))); }
  }catch(error){res.statusCode=error.status||400;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:error instanceof ReviewError?error.message:'The review request is invalid.'}));return;}
  if(!process.env.AI_GATEWAY_MODEL){res.statusCode=503;res.end(JSON.stringify({error:'The AI model is not configured yet.'}));return;}
  res.setHeader('Content-Type','application/x-ndjson; charset=utf-8');res.flushHeaders?.();
  const controller=new AbortController(),send=value=>{if(!res.destroyed&&!res.writableEnded)res.write(JSON.stringify(value)+'\n');};
  const onClose=()=>{if(!res.writableEnded)controller.abort();};res.on('close',onClose);
  const timer=setTimeout(()=>controller.abort(),150000),heartbeat=setInterval(()=>send({type:'status',message:'AI review is still running…'}),12000);
  try{const result=await runAIReview(input,{model:process.env.AI_GATEWAY_MODEL,signal:controller.signal,onStatus:message=>send({type:'status',message})});send({type:'result',result});}
  catch(error){send({type:'error',...publicAIError(error)});}
  finally{clearTimeout(timer);clearInterval(heartbeat);res.off('close',onClose);res.end();}
}
