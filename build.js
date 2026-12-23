const fs=require('fs');
const tpl=fs.readFileSync('index.tpl.html','utf8');
const out=tpl
  .replace('/*__CSS__*/',()=>fs.readFileSync('style.css','utf8').trim())
  .replace('/*__CORE__*/',()=>fs.readFileSync('core.js','utf8').trim())
  .replace('/*__APP__*/',()=>fs.readFileSync('app.js','utf8').trim());
if(out.includes('__CSS__')||out.includes('__CORE__')||out.includes('__APP__'))throw new Error('placeholder não substituído');
fs.writeFileSync('index.html',out);
console.log('index.html gerado:',Math.round(Buffer.byteLength(out)/1024),'KB');
