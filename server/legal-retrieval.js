import {PUBLIC_LAW,lawForFinding} from '../dist/legal-sources.js';
import {screenDocuments} from '../dist/engine.js';

const cache=new Map();
function plainText(html){return html.replace(/<(script|style|nav|footer|header)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>{const c=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n);return c>0&&c<=0x10ffff?String.fromCodePoint(c):' ';}).replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(_,e)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[e]).replace(/\s+/g,' ').trim();}
export function selectSourceIds(request){
  const flags=screenDocuments(request.documents.map(d=>({...d,sample:false,status:'ready'})));
  const chosen=[];
  for(const flag of flags)for(const law of lawForFinding(flag,request.jurisdiction).sources){const id=Object.keys(PUBLIC_LAW).find(id=>PUBLIC_LAW[id]===law);if(id&&!chosen.includes(id))chosen.push(id);}
  if(!chosen.length)chosen.push('sixth');
  return chosen.slice(0,4);
}
export async function retrieveLegalSources(request,{fetcher=fetch,now=Date.now()}={}){
  return Promise.all(selectSourceIds(request).map(async id=>{
    const source=PUBLIC_LAW[id],previous=cache.get(id);
    if(fetcher===fetch&&previous&&now-previous.timestamp<3600000)return previous.value;
    try{
      const response=await fetcher(source.url,{signal:AbortSignal.timeout(10000),headers:{Accept:'text/html'}});
      if(!response.ok||response.url&&!['www.law.cornell.edu','law.cornell.edu'].includes(new URL(response.url).hostname))throw new Error('Source unavailable');
      const html=await response.text();if(html.length>1500000)throw new Error('Source too large');
      const text=plainText(html);if(text.length<150)throw new Error('No source text');
      const citation=source.citation.match(/^(\d+) U\.S\. (\d+)/);
      if(citation&&!new RegExp(citation[1]+'\\s+U\\.?\\s*S\\.?\\s*'+citation[2]+'\\b').test(text))throw new Error('The expected case citation was not present.');
      if(!citation&&!text.toLowerCase().includes(source.title.toLowerCase()))throw new Error('The expected source title was not present.');
      const value={id,title:source.title,citation:source.citation,url:source.url,status:'retrieved',retrievedAt:new Date(now).toISOString(),text:text.slice(0,16000),excerptLimited:text.length>16000};
      if(fetcher===fetch)cache.set(id,{timestamp:now,value});return value;
    }catch{return {id,title:source.title,citation:source.citation,url:source.url,status:'unavailable',retrievedAt:null,text:'',excerptLimited:false};}
  }));
}
