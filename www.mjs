// Puts the web app (branch gh-pages, checked out in WEB) into www/, without what only a website needs
import fs from'fs';import path from'path';
const from=process.env.WEB||'../out3/web',to='www',skip=new Set(['.git','sw.js','README.md','.nojekyll','manifest.webmanifest']);
fs.rmSync(to,{recursive:true,force:true});fs.mkdirSync(to);
for(const f of fs.readdirSync(from))if(!skip.has(f))fs.cpSync(path.join(from,f),path.join(to,f),{recursive:true,filter:x=>!/data[\\/](ed|tr)$/.test(x)});   // the other editions and languages come from the site when they are opened
let s=fs.readFileSync('www/index.html','utf8');s=s.replace('<link rel="manifest" href="manifest.webmanifest">','');fs.writeFileSync('www/index.html',s);
console.log('www ready',fs.readdirSync(to).length);
