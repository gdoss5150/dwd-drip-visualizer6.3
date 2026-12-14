'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {execFileSync,spawnSync}=require('node:child_process');
const studio=require('..');
const {bank:b,compile,heroes}=studio;
const companion=require('../assets/companion.v23.json');

test('v23 catalogs retain their sizes, IDs, mode separation and reviewed links',()=>{
  assert.equal(b.CODEX.length,541);
  assert.equal(new Set(b.CODEX.map(t=>t.id)).size,541);
  assert.equal(companion.length,281);
  assert.equal(new Set(companion.map(t=>t.id)).size,281);
  assert.equal(companion.filter(t=>t.v23_exact_name_matches.length).length,171);
  assert.equal(b.LOC.length,42);
  assert.equal(new Set(b.GAR.map(g=>g.name)).size,113);
  assert.equal(new Set(Object.values(b.VEH).flat()).size,77);
  const ids=new Set(b.CODEX.map(t=>t.id));
  for (const t of companion) for (const hit of t.v23_exact_name_matches) assert.ok(ids.has(hit.id));
  assert.equal(b.CODEX.filter(t=>t.id.startsWith('ax_')).length,342);
  for (const t of b.CODEX) {
    assert.ok(t.id && t.name && t.visual && Number.isInteger(t.min) && t.min>=1 && t.min<=7);
    if (t.id.startsWith('ax_')) assert.equal(t.modes,'a');
  }
});

function verify(x) {
  const {s,l,car,pose,cam,selected,w,person}=x;
  assert.equal(x.prompt.split(' | ').length,15);
  x.slots.forEach((slot,i)=>assert.ok(slot.startsWith('['+(i+1)+' ')));
  assert.doesNotMatch(x.prompt,/\b(undefined|null|NaN)\b/);
  assert.ok(!x.clean.includes('[1 HEADER]'));
  for (const text of [x.prompt,x.clean]) {
    if (s.engine==='Midjourney') assert.ok(text.endsWith('--ar '+s.ratio+' --style raw'));
    else assert.ok(!text.includes('--ar '));
  }
  assert.equal(new Set(selected.map(t=>t.family)).size,selected.length);
  assert.ok(selected.length<=studio.budget(s.mode,s.intensity));
  assert.ok(selected.filter(t=>heroes.has(t.family)).length<=1);
  assert.ok(selected.filter(t=>['mono','film','analog'].includes(t.family)).length<=1);
  assert.ok(b.MODES[s.mode].cameras.includes(cam));
  for (const t of selected) {
    assert.ok(t.modes.includes(studio.modes[s.mode])&&t.min<=s.intensity);
    if (s.mode!=='abstract') assert.ok(!t.id.startsWith('ax_'));
    if (s.treatment==='Black & White') assert.ok(!['film','material','nature'].includes(t.family));
    if (/iPhone/.test(cam)) assert.ok(!['analog','signal','film','mono'].includes(t.family));
  }
  if (s.mode==='abstract' && s.intensity>=4 && !s.effect) assert.equal(selected.filter(t=>heroes.has(t.family)).length,1);
  assert.ok(w.outfit ? !w.top&&!w.bottom&&!w.undershirt : w.top&&w.bottom);
  for (const g of [w.outfit,w.top,w.outer,w.bottom].filter(Boolean)) {
    assert.ok(g.sex==='both'||g.sex===person.sex.toLowerCase());
    assert.equal(g.family==='formal',l.tier==='redcarpet');
    if (['hot','warm'].includes(l.temp)) assert.notEqual(g.warmth,'warm');
    if (l.tier==='nightclub') assert.ok(!['work','camo','athletic','sport'].includes(g.family));
    if (l.tier==='studio') assert.doesNotMatch(g.name,/leather jacket/i);
  }
  if (w.top?.type==='hoodie') assert.doesNotMatch(w.outer?.name||'',/hoodie|fleece/i);
  if (!s.vehicle) { assert.equal(car,null); assert.ok(!b.POSES.car.includes(pose)); }
  else {
    assert.ok(l.access&&b.TIER[l.tier].includes(car.pool)&&b.VEH[car.pool].includes(car.name));
    if (car.pool==='slab_candy') assert.match(car.description,/candy.*swangas/i);
  }
}

test('1,792 deterministic combinations cover every mode, level, sex, treatment, car, lock and target',()=>{
  let n=0;
  for (const mode of Object.keys(b.MODES))
  for (let intensity=1;intensity<=7;intensity++)
  for (const sex of ['Male','Female'])
  for (const treatment of ['Color','Black & White'])
  for (const vehicle of [true,false])
  for (const lock of [false,true])
  for (const engine of studio.targets) {
    const s={mode,intensity,sex,treatment,vehicle,engine,seed:'case'+(++n),hair:'Random',body:'Random'};
    const locked=lock?{sex,hair:'Braids',body:'Average',skin:'Caramel'}:null;
    const x=compile(s,{locked});
    verify(x);
    const y=compile(s,{locked,anchor:9,recent:[x.l.id]});
    assert.equal(x.clean,y.clean);
    assert.deepEqual(x.slots.slice(1),y.slots.slice(1));
    if (locked) assert.deepEqual(x.person,locked);
    assert.ok(!Object.values(x.person).includes('Random'));
  }
  assert.equal(n,1792);
});

test('every location respects access, tier and explicit vehicle pools',()=>{
  for (const l of b.LOC) for (const sex of ['Male','Female']) {
    const s={location:l.id,seed:'loop'+l.id,sex};
    verify(compile({...s,vehicle:false}));
    for (const pool of Object.keys(b.VEH)) {
      if (l.access && b.TIER[l.tier].includes(pool)) verify(compile({...s,pool}));
      else assert.throws(()=>compile({...s,pool}),/location/);
    }
  }
});

test('pin a specific car and select compatible camera or report a conflict',()=>{
  const model='1996 Chevrolet Impala SS';
  assert.equal(compile({model}).car.name,model);
  assert.throws(()=>compile({model,pool:'luxury'}),/model/);
  assert.throws(()=>compile({mode:'candid',camera:'iPhone 17 Pro Max',substyle:'Leica Street'}),/camera/);
  assert.equal(compile({mode:'candid',substyle:'Smartphone Candid'}).cam,'iPhone 17 Pro Max');
  assert.throws(()=>compile({vehicle:false,substyle:'Automotive Editorial',mode:'vogue'}),/vehicle/);
});

test('abstract override uses one hero and enforces mode, framing, time and treatment',()=>{
  const base={mode:'abstract',effect:'ax_inverted_rainfall',intensity:7,seed:'rain'};
  const x=compile(base);
  assert.equal(x.l.weather,'rain');
  assert.equal(x.selected[0].id,base.effect);
  verify(x);
  for (const change of [{location:0},{intensity:2},{mode:'candid'}])
    assert.throws(()=>compile({...base,...change}),/conflicts/);
  assert.throws(()=>compile({...base,effect:'ax_green_flash',time:'night'}),/conflicts/);
  assert.throws(()=>compile({...base,effect:'ax_rgb_channel_swapping',treatment:'Black & White'}),/conflicts/);
  assert.throws(()=>compile({effect:'cur_ceiling_corner_cctv'}),/catalog/);
  assert.throws(()=>compile({effect:'anamorphic_mumps',intensity:7}),/conflicts/);
  for (const substyle of b.MODES.abstract.styles) {
    const out=compile({substyle,mode:'abstract',intensity:7,seed:substyle});
    verify(out);
  }
});

test('unseeded history avoids three locations and explicit overrides win',()=>{
  const recent=[0,1,4];
  for (let i=0;i<100;i++) assert.ok(!recent.includes(compile({},{recent,roll:String(i)}).l.id));
  assert.equal(compile({location:'0'},{recent}).l.id,0);
  const s=compile({ref:'Keep this | facial detail\\n --ar 1:1',time:'night',crop:'full body',height:'low-angle'});
  assert.equal(s.slots.length,15);
  assert.equal(s.prompt.split(' | ').length,15);
  assert.doesNotMatch(s.prompt,/--ar/);
  assert.equal(s.time,'night');
  assert.equal(s.height,'low-angle');
  assert.equal(s.crop,'full body');
  assert.equal(s.s.ratio,'9:16');
});

test('CLI supports clean prose and fails clearly on unknown input',()=>{
  const cli=require.resolve('../scripts/drip.js');
  const args=['--mode','abstract','--seed','club','--intensity','6','--clean'];
  assert.equal(execFileSync(process.execPath,[cli,...args],{encoding:'utf8'}).trim(),
    compile({mode:'abstract',seed:'club',intensity:6}).clean);
  assert.notEqual(spawnSync(process.execPath,[cli,'--fake']).status,0);
});

test('photo sets keep the subject, lighting, outfit, location and vehicle across three different frames',()=>{
  for (const mode of Object.keys(b.MODES)) for (const vehicle of [true,false]) {
    const take=compile({mode,vehicle,seed:'studio',engine:'Midjourney'});
    const shots=studio.photoSet(take);
    assert.equal(new Set(shots.map(s=>s.crop)).size,3);
    assert.equal(new Set(shots.map(s=>s.pose)).size,3);
    for (const shot of shots) {
      for (const item of [take.l.name,take.cam,take.person.skin,(take.w.top||take.w.outfit).name,take.car?.name].filter(Boolean)) {
        assert.ok(shot.text.includes(item),item);
      }
      assert.ok(shot.text.endsWith('--ar 9:16 --style raw'));
    }
  }
});

test('catalog filters distinguish monochrome, surfaces and deliberate exclusions',()=>{
  const blocked=[];
  for (const t of b.CODEX) {
    let result;
    search: for (const treatment of ['Color','Black & White']) {
      for (const vehicle of [false,true]) {
        for (const time of ['','sunset','night','afternoon']) {
          const s={...studio.defaults,mode:'abstract',time,vehicle,intensity:7,treatment};
          if (!studio.scenes(s).some(l=>studio.eligible(t,s,l,'Hasselblad medium format'))) continue;
          result=compile({...s,effect:t.id,seed:'catalog-check'});
          break search;
        }
      }
    }
    if (result) {
      assert.ok(result.selected.some(e=>e.id===t.id),t.id);
      verify(result);
    } else blocked.push(t.id);
  }
  assert.deepEqual(blocked.sort(),['anamorphic_mumps','ax_anamorphosis','ax_day_night_paradox',
    'selenium_toning','spaghettification']);
});
