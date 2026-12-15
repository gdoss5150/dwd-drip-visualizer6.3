'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../src');
const profiles=require('../src/profiles')(E.identities);
const person=E.compile({hair:'Random',seed:'test'}).person;

test('only the name and resolved character cross scene boundaries',()=>{
  const rows=profiles.add([], '  Stage  ', {...person,ref:'private',seed:'private',prompt:'private'});
  assert.deepEqual(rows,[{name:'Stage',traits:person}]);
  assert.doesNotMatch(JSON.stringify(rows),/private|Random/);
  for (const mode of Object.keys(E.modes)) {
    const next=E.compile({mode,seed:'different',hair:'Random'},{locked:rows[0].traits});
    assert.deepEqual(next.person,person);
  }
});
test('invalid names, duplicate profiles and unrolled choices do not overwrite records',()=>{
  const existing=profiles.add([],'A',person);
  for(const name of ['','  ',' a ','a'.repeat(41)]) assert.throws(()=>profiles.add(existing,name,person));
  assert.throws(()=>profiles.add(existing,'B',{...person,hair:'Random'}));
  assert.equal(existing.length,1);
});
test('recovery isolates damaged rows and enforces device limits',()=>{
  const row={name:'B',traits:person};
  assert.deepEqual(profiles.restore([null,{},row,row]),[row]);
  assert.deepEqual(profiles.restore({}),[]);
  const many=Array.from({length:30},(_,i)=>({...row,name:String(i)}));
  assert.equal(profiles.restore(many).length,24);
  assert.throws(()=>profiles.add(profiles.restore(many),'One more',person));
});
