// Run with node tools/qa-campaign-rules.cjs. No payment provider is involved.
const assert = require('node:assert/strict');
const data = new Map();
global.window = {};
global.document = {currentScript:{src:'http://localhost/prototype/features/campaign/store.js'}};
global.localStorage = {
  getItem:key => data.get(key),
  setItem:(key,value) => data.set(key,value),
  removeItem:key => data.delete(key)
};
require('../prototype/features/campaign/store.js');
const C = window.Campaign350;
assert.equal(C.design,'douglas');
const backup = C.forDesign('jade');
assert.notEqual(C.key,backup.key);
backup.update(state=>{ state.prefs.cny.title = 'Backup only'; });
const {cny,ram} = C.read().prefs;
assert.equal(cny.prize,88888);
assert.equal(ram.prize,100000);
assert.notEqual(C.artwork('cny'),C.artwork('ram'));
assert.equal(C.schedule(cny).status,'open');
assert.equal(C.schedule({...cny,immediate:false,open:cny.start}).status,'soon');
assert.equal(C.schedule({...cny,immediate:false,open:cny.start},'d1').status,'open');
assert.equal(C.schedule({...cny,close:cny.start},'mid').status,'closed');
assert.equal(C.schedule({...cny,disabled:true}).show,false);
assert.equal(C.schedule({...cny,frequency:'Once at opening'},'d1').show,false);
assert.equal(C.schedule({...ram,frequency:'Opening and day one'},'mid').show,false);
assert.equal(C.schedule(ram,'mid').today,14);
assert.equal(C.schedule(cny,'mid').today,11);

const user = {kyc:true,opt:-8,who:'early',m:'pre'};
C.register('cny',cny,user,'Discover');
C.update(state=>{
  state.prefs.cny.termsHTML = 'Updated terms';
  state.prefs.cny.version = '2.0';
});
C.register('cny',C.read().prefs.cny,user,'You page');
C.register('ram',ram,{...user,kyc:false},'You page');
const {records,members} = C.read();
assert.equal(records.cny.length,1);
assert.equal(records.cny[0].source,'Discover');
assert.equal(records.cny[0].version,'1.0');
assert.equal(records.cny[0].terms,C.originalTerms);
assert.equal(records.ram[0].source,'You page');
assert.equal(members.ram.kyc,false);
assert.equal(members.cny.kyc,true);
C.reset();
assert.deepEqual(C.read().members,{});
assert.equal(backup.read().prefs.cny.title,'Backup only');
assert.equal(C.read().prefs.cny.version,'1.0');
console.log('PASS festival defaults, dates, frequency, consent snapshots, independent opt-ins and reset');
