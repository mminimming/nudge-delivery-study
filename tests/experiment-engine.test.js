const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../experiment-engine.js');
const config = {baseFees:{express:500,flexible:400},monetaryDiscount:100,alternativeOfferFee:400};
function study() {return engine.createStudy('participant','test',()=>.37,()=> 'session');}
function task(initial='default',followup='none') {const s=study();s.active=engine.newTask(s);s.active.condition={initial,followup};return s;}
test('each participant receives every initial/follow-up combination exactly once',()=>{
 const s=study();assert.equal(s.sequence.length,12);assert.equal(new Set(s.sequence.map(c=>c.id)).size,12);
 for(const i of engine.initials)assert.equal(s.sequence.filter(c=>c.initial===i).length,3);
 for(const f of engine.followups)assert.equal(s.sequence.filter(c=>c.followup===f).length,4);
});
test('saved sequence survives serialization; task confirmation advances once',()=>{
 const s=study();const sequence=JSON.stringify(s.sequence);
 for(let n=1;n<=12;n++){
  s.active=engine.newTask(s);assert.equal(s.active.task_number,n);
  engine.recordInitial(s.active,'flexible_3d',null);
  assert.equal(s.active.followup_shown,false);assert.equal(s.active.pending_followup,false);
  assert.equal(engine.completeTask(s),true);assert.equal(s.active,null);
  assert.equal(JSON.stringify(JSON.parse(JSON.stringify(s)).sequence),sequence);
 }
 assert.equal(s.tasks.length,12);assert.equal(engine.newTask(s),null);
 assert.throws(()=>engine.completeTask(s));
});
test('default state is not a committed initial choice',()=>{
 const s=task();s.active.selection='flexible_3d';assert.equal(s.active.initial_choice,null);
 assert.throws(()=>engine.completeTask(s),/Finish/);assert.equal(s.tasks.length,0);
});
test('Express requires a window and cannot be recommitted',()=>{
 const s=task();assert.throws(()=>engine.recordInitial(s.active,'express',null),/window/);
 engine.recordInitial(s.active,'express','slot_10');assert.equal(s.active.final_choice,'express');
 assert.throws(()=>engine.recordInitial(s.active,'flexible_3d',null),/already/);
});
test('only Express triggers follow-up, with acceptance and rejection recorded separately',()=>{
 for(const f of ['reconfirmation','alternative_offer'])for(const accept of [false,true]){
  const s=task('environmental',f);engine.recordInitial(s.active,'express','slot_12');
  assert.equal(s.active.pending_followup,true);assert.equal(s.active.final_choice,null);
  assert.throws(()=>engine.completeTask(s),/Finish/);
  s.active.followup_shown=true;engine.respond(s.active,accept,400);
  assert.equal(s.active.initial_choice,'express');
  assert.equal(s.active.final_choice,accept?(f==='reconfirmation'?'flexible_3d':'flexible_2d'):'express');
  engine.completeTask(s);assert.equal(s.tasks[0].followup_response,accept?'accept':'keep_express');
 }
});
test('prices distinguish base difference, additional incentive, and undecided offer fee',()=>{
 assert.deepEqual(engine.fees({initial:'environmental'},config),{express:500,flexible:400,flexible_2d:400});
 assert.equal(engine.fees({initial:'monetary'},config).flexible,300);
 assert.equal(engine.fees({initial:'default'},{...config,alternativeOfferFee:null}).flexible_2d,null);
 const s=task('default','alternative_offer');engine.recordInitial(s.active,'express','slot_10');
 assert.throws(()=>engine.respond(s.active,true,null),/not configured/);
 assert.equal(s.active.pending_followup,true);
});
test('the 2-day offer inherits the Flexible fee, including the monetary discount',()=>{
 const inherited={...config,alternativeOfferFee:null,alternativeOfferPricing:'same_as_flexible'};
 assert.equal(engine.fees({initial:'environmental'},inherited).flexible_2d,400);
 assert.equal(engine.fees({initial:'monetary'},inherited).flexible_2d,300);
 assert.equal(engine.fees({initial:'monetary'},{...inherited,alternativeOfferFee:450}).flexible_2d,450);
 const s=task('monetary','alternative_offer');engine.recordInitial(s.active,'express','slot_10');
 engine.respond(s.active,true,engine.fees(s.active.condition,inherited).flexible_2d);
 assert.equal(s.active.final_choice,'flexible_2d');
});
test('order dates follow the current Japan day across UTC midnight boundaries',()=>{
 assert.equal(engine.orderDay('2026-12-04T14:59:59Z'),'2026-12-04');
 assert.equal(engine.orderDay('2026-12-04T15:00:00Z'),'2026-12-05');
 assert.equal(engine.deliveryDateLabel('2026-12-31',1),'Fri 1 Jan');
 assert.equal(engine.deliveryDateLabel('2028-02-28',1),'Tue 29 Feb');
 assert.match(engine.deliveryDateLabel('2026-12-04',1,'ja'),/12[\/月]5/);
});
