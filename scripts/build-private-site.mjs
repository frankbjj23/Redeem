import {mkdir,readFile,writeFile} from 'node:fs/promises';
// Run only in the retained private Site checkout. GitHub Pages uses the regular build.
const manifest=JSON.parse(await readFile('.openai/hosting.json','utf8'));
if(!manifest.project_id)throw new Error('Missing retained Site identity.');
delete manifest.static;
await writeFile('.openai/hosting.json',JSON.stringify(manifest,null,2)+'\n');
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',await readFile('worker/private-site.js','utf8'));
console.log('Private Site worker prepared; existing identity and audience are retained.');
