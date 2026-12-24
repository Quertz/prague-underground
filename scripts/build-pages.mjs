import { mkdir, copyFile, writeFile, rm, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
const out = resolve('dist');
await rm(out,{recursive:true,force:true});
// Allowlist only public frontend files; never ship docs, DB, seeds or server code.
const files = {
  'frontend/player/index.html':'index.html',
  'frontend/story-studio/index.html':'studio.html',
  'frontend/player/app.js':'assets/player/app.js',
  'frontend/player/style.css':'assets/player/style.css',
  'frontend/story-studio/app.js':'assets/studio/app.js',
  'frontend/story-studio/style.css':'assets/studio/style.css'
};
for (const [source,dest] of Object.entries(files)) {
  if ((await stat(source)).size > 25*1024*1024) throw Error(`Pages asset too large: ${source}`);
  const target=resolve(out,dest); await mkdir(resolve(target,'..'),{recursive:true}); await copyFile(source,target);
}
await writeFile(resolve(out,'_routes.json'),JSON.stringify({version:1,include:['/*'],exclude:[]},null,2)+'\n');
await writeFile(resolve(out,'404.html'),'<!doctype html><html lang="cs"><meta charset="utf-8"><title>Nenalezeno</title><h1>Stránka nenalezena</h1><p><a href="/">Zpět do případu</a></p></html>');
console.log('Pages build: dist/ (only public assets; all routes protected by Functions)');
