import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('backend-public',{recursive:true});
await writeFile('backend-public/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>REDEEM AI service</title><body style="font:18px/1.8 system-ui;max-width:620px;margin:12vh auto;padding:24px;color:#354b3d"><h1>REDEEM AI service</h1><p>Use your private REDEEM workspace to run an authenticated, source-linked review.</p><a href="https://redeem-frankbjj23.frankbjj233.chatgpt.site/#ai">Open private workspace</a></body></html>');
console.log('Authenticated AI backend prepared. Public app assets remain on GitHub Pages.');
