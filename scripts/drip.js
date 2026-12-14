#!/usr/bin/env node
'use strict';
const studio = require('../src/index.js');
function run(argv) {
  if (argv.includes('--help')) {
    console.log('node scripts/drip.js [--clean | --json] [--no-car] [--key value]');
    console.log('Available keys:', Object.keys(studio.defaults).join(', '));
    console.log('Use --list to display model, effect, location and mode choices.');
    return;
  }
  if (argv.includes('--list')) {
    const {LOC,VEH,MODES,CODEX}=studio.bank;
    console.log(JSON.stringify({modes:MODES,cars:VEH,locations:LOC.map(({id,name})=>({id,name})),
      effects:CODEX.map(({id,name,min,modes})=>({id,name,min,modes})),choices:studio.choices},null,2));
    return;
  }
  const options={};
  let format='prompt';
  while (argv.length) {
    const arg=argv.shift();
    if (arg==='--clean'||arg==='--json') { format=arg.slice(2); continue; }
    if (arg==='--no-car') { options.vehicle=false; continue; }
    const key=arg.slice(2);
    if (!arg.startsWith('--')||!Object.hasOwn(studio.defaults,key)) throw Error('Unknown option '+arg);
    if (!argv.length||argv[0].startsWith('--')) throw Error('Missing value for '+arg);
    const value=argv.shift();
    if (key==='vehicle'&&!['true','false'].includes(value)) throw Error('Use --vehicle true or --no-car.');
    options[key]=key==='vehicle'?value==='true':value;
  }
  const result=studio.compile(options);
  console.log(format==='json'?JSON.stringify(result,null,2):result[format]);
}
try { run(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode=1; }
