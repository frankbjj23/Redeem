import {createHash} from 'node:crypto';
import {searchableText} from '../dist/screening-rules.js';

export const AI_LIMITS=Object.freeze({maxCharacters:120000,maxDocuments:30,maxPages:300,maxIssues:10,maxRequestBytes:1000000});
export class ReviewError extends Error{constructor(message,status=400){super(message);this.name='ReviewError';this.status=status;}}
const string=(value,max,label)=>{if(typeof value!=='string'||value.length>max)throw new ReviewError(`${label} is invalid.`);return value;};
export function validateReviewRequest(input){
  if(!input||typeof input!=='object'||input.consent!==true)throw new ReviewError('Confirm consent to send the selected extracted text for AI review.');
  const jurisdiction=string(input.jurisdiction??'',120,'Jurisdiction').trim(),stage=string(input.stage??'',120,'Case stage').trim();
  if(!Array.isArray(input.documents)||!input.documents.length||input.documents.length>AI_LIMITS.maxDocuments)throw new ReviewError('Select between 1 and 30 readable documents.');
  let characters=0,pageCount=0;const ids=new Set();
  const documents=input.documents.map(doc=>{
    const id=string(doc.id,100,'Document ID'),name=string(doc.name,200,'Document name');
    if(!id||ids.has(id))throw new ReviewError('Each selected document needs a unique ID.');ids.add(id);
    if(!Array.isArray(doc.pages)||!doc.pages.length)throw new ReviewError('Selected documents must contain extracted text.');
    const numbers=new Set(),pages=doc.pages.map(page=>{
      if(!Number.isInteger(page.number)||page.number<1||numbers.has(page.number))throw new ReviewError('Page or section references are invalid.');numbers.add(page.number);
      const text=string(page.text,AI_LIMITS.maxCharacters,'Extracted text');characters+=text.length;pageCount++;
      if(characters>AI_LIMITS.maxCharacters||pageCount>AI_LIMITS.maxPages)throw new ReviewError('This review supports up to 120,000 extracted characters and 300 pages or sections. Select fewer documents; nothing will be silently omitted.',413);
      return {number:page.number,text};
    });
    if(!pages.some(p=>p.text.trim().length>=30))throw new ReviewError(`${name} has no sufficient readable text. Use a searchable copy.`);
    return {id,name,locationType:doc.locationType==='section'?'section':'page',sample:doc.sample===true,pages};
  });
  const request={jurisdiction,stage,documents};
  return {...request,characters,pageCount,inputHash:createHash('sha256').update(JSON.stringify(request)).digest('hex')};
}

const text={type:'string'},strings={type:'array',items:text};
const object=properties=>({type:'object',additionalProperties:false,properties,required:Object.keys(properties)});
export const ANALYSIS_SCHEMA=object({
  summary:text,
  issues:{type:'array',items:object({title:text,category:{type:'string',enum:['Disclosure','Procedure','Representation','Witness evidence','Prosecution','Search & questioning','Jury selection','Plea','Trial timing','Sentence','Other']},basis:{type:'string',enum:['record_concern','claim_discussed','missing_context']},explanation:text,legalQuestion:text,missingRecords:strings,alternativeExplanations:strings,authorityIds:strings,evidence:{type:'array',items:object({docId:text,page:{type:'integer'},quote:text})}})},
  missingRecords:strings,
  limitations:strings,
});
export function validateModelOutput(value){
  try{
    if(!value||typeof value!=='object'||Array.isArray(value))throw new Error();
    const keys=Object.keys(value);if(keys.some(k=>!['summary','issues','missingRecords','limitations'].includes(k)))throw new Error();
    string(value.summary,3000,'Summary');
    if(/(?:\b\d{1,3}(?:\.\d+)?\s*%\s*(?:chance|likelihood|probability)|(?:chance|likelihood|probability)[^.!?]{0,40}\d\s*%|guarantee[ds]?\s+(?:release|exoneration|compensation))/i.test(JSON.stringify(value)))throw new Error();
    for(const k of ['missingRecords','limitations'])if(!Array.isArray(value[k])||value[k].length>20||value[k].some(s=>typeof s!=='string'||s.length>1500))throw new Error();
    if(!Array.isArray(value.issues)||value.issues.length>AI_LIMITS.maxIssues)throw new Error();
    for(const issue of value.issues){
      if(Object.keys(issue).some(k=>!['title','category','basis','explanation','legalQuestion','missingRecords','alternativeExplanations','authorityIds','evidence'].includes(k)))throw new Error();
      for(const k of ['title','category','basis','explanation','legalQuestion'])string(issue[k],k==='title'?250:2500,k);
      if(!ANALYSIS_SCHEMA.properties.issues.items.properties.category.enum.includes(issue.category)||!['record_concern','claim_discussed','missing_context'].includes(issue.basis))throw new Error();
      for(const k of ['missingRecords','alternativeExplanations','authorityIds'])if(!Array.isArray(issue[k])||issue[k].length>12||issue[k].some(s=>typeof s!=='string'||s.length>1500))throw new Error();
      if(!Array.isArray(issue.evidence)||issue.evidence.length<1||issue.evidence.length>4)throw new Error();
      for(const cite of issue.evidence){string(cite.docId,100,'Citation document');string(cite.quote,1200,'Quote');if(cite.quote.trim().length<15||!Number.isInteger(cite.page)||cite.page<1)throw new Error();}
    }
    return {success:true,value};
  }catch{return {success:false,error:new ReviewError('The AI response did not match the required review format. No incomplete result was saved.',502)};}
}

export function locateEvidence(cite,documents){
  const doc=documents.find(d=>d.id===cite.docId),page=doc?.pages.find(p=>p.number===cite.page);if(!page)return null;
  const source=searchableText(page.text),quote=searchableText(cite.quote).text.trim();
  if(quote.length<15)return null;const at=source.text.indexOf(quote);if(at<0)return null;
  const start=source.offsets[at],end=source.offsets[at+quote.length-1]+1;
  return {docId:doc.id,page:page.number,quote:page.text.slice(start,end),kind:'ai-review'};
}
export function groundAnalysis(output,request,sources){
  const checked=validateModelOutput(output);if(!checked.success)throw checked.error;
  const allowed=new Set(sources.filter(s=>s.status==='retrieved').map(s=>s.id));let excluded=0;
  const issues=output.issues.flatMap(issue=>{
    const evidence=issue.evidence.map(c=>locateEvidence(c,request.documents));
    if(evidence.some(c=>!c)){excluded++;return [];}
    return [{...issue,evidence,authorityIds:[...new Set(issue.authorityIds.filter(id=>allowed.has(id)))],reviewStatus:'Unreviewed'}];
  });
  return {...output,summary:excluded?`${issues.length} source-linked review items were accepted. ${excluded} suggestions were excluded because their quoted support could not be verified. Read the accepted items and have a qualified reviewer inspect the complete record.`:output.summary,issues,excludedSuggestions:excluded,coverage:{documents:request.documents.map(d=>({id:d.id,name:d.name,locationType:d.locationType,pages:d.pages.length,sample:d.sample})),characters:request.characters,pages:request.pageCount,jurisdiction:request.jurisdiction,stage:request.stage},inputHash:request.inputHash,sources:sources.map(({text,...metadata})=>metadata),completedAt:new Date().toISOString(),notice:'AI-generated review leads, not a court finding or a prediction of relief. A qualified lawyer must verify facts, governing law, procedural posture, and deadlines.'};
}
