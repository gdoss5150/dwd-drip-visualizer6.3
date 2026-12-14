'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const cwd=path.resolve(__dirname,'..');

test('single-file HTML builds byte for byte with both catalogs and no external scripts',()=>{
  execFileSync(process.execPath,['scripts/build.js'],{cwd});
  const read=name=>fs.readFileSync(path.join(cwd,name),'utf8');
  const html=read('dist/index.html');
  assert.equal(html,read('Drip-Visualizer.html'),'Refresh with node scripts/build.js --release');
  assert.doesNotMatch(html,/<script[^>]*\bsrc\s*=|<link[^>]*href=["']https?:|@import\s+|<iframe/i);
  const tags=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.equal(tags.length,2);
  const data=JSON.parse(tags[0][2]);
  assert.equal(data.CODEX.length,541);
  assert.equal(data.companion.length,281);
  new vm.Script(tags[1][2]);
  assert.doesNotMatch(tags[1][2],/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/i);
  const ids=[...html.split('<script')[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
});
