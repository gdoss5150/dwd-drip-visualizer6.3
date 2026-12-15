'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {bank}=require('../src');
const companion=JSON.parse(read('assets/companion.v23.json'));
const payload=JSON.stringify({...bank,companion}).replaceAll('<','\\u003c');
const script=['engine','art','profiles','ui'].map(name=>read('src/'+name+'.js')).join('\n');
const shell=read('src/page.html')
  .replace('/*CSS*/',()=>read('src/style.css'));
const runtime=script.replace("/*STATIC_SHELL*/''",()=>JSON.stringify(shell).replaceAll('<','\\u003c'));
const html=shell
  .replace('/*BANK*/',()=>payload)
  .replace('/*SCRIPT*/',()=>runtime);
const output=path.join(root,'dist');
fs.mkdirSync(output,{recursive:true});
fs.writeFileSync(path.join(output,'index.html'),html);
console.log('Built dist/index.html ('+Buffer.byteLength(html)+' bytes)');
if (process.argv.includes('--release')) {
  fs.writeFileSync(path.join(root,'Drip-Visualizer.html'),html);
  console.log('Updated Drip-Visualizer.html');
}
