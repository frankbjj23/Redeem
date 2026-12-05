import {readFile,mkdir,writeFile} from 'node:fs/promises';
const root=JSON.parse(await readFile('package.json','utf8'));
const names=['api/review.js','server/analysis-contract.js','server/ai-review.js','server/legal-retrieval.js','dist/engine.js','dist/screening-rules.js','dist/legal-sources.js','scripts/build-backend.mjs','vercel.json'];
const files=await Promise.all(names.map(async file=>({file,data:await readFile(file,'utf8'),encoding:'utf-8'})));
files.push({file:'package.json',data:JSON.stringify({name:'redeem-ai-service',version:root.version,private:true,type:'module',engines:{node:'24.x'},dependencies:{ai:root.dependencies.ai}},null,2)+'\n',encoding:'utf-8'});
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/vercel-ai-files.json',JSON.stringify(files));
console.log(`Packaged ${files.length} backend source files. No browser assets, case records, or credentials are included.`);
