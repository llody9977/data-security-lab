'use strict';

// This suite exercises the review models and markup. tests/review.cjs covers
// the page handlers and switching between reviews.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../dist/cisa',name),'utf8');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const {controls,createReview}=vm.runInNewContext(
  [read('content.js'),read('verification.js'),';({controls,createReview})'].join('\n'), {esc});
const inventory=controls.find(control=>control.id==='I.A.1');
const {initial,keys,choices,reasons,finding,decide,assess,decision,render,result} =
  createReview(inventory);

const clauses = {coverage:'I.A.1', addresses:'I.A.1.a', updates:'I.A.1.b'};
const primary = ['met','gap','limited'];
const missing = ['records','testing'];
const other = 'Other than satisfied (O)';
const expected = {
  pending: ['pending','Pending',/continue/i],
  met:     ['met','Satisfied (S)',/retain/i],
  gap:     ['gap',other,/remediat/i],
  absent:  ['gap',other,/remediat/i],
  limited: ['limited',other,/missing/i],
  records: ['limited',other,/additional evidence/i],
  testing: ['limited',other,/technical testing/i]
};
const states = Object.keys(expected);
const failures = ['gap','absent'];
const absentDescription = {
  coverage:/inventory does not exist/i,
  addresses:/address records do not exist/i,
  updates:/no recurring update process/i
};
assert.deepEqual([...keys],Object.keys(clauses));
assert.deepEqual(Object.keys(choices).sort(),[...primary].sort());
assert.deepEqual(Object.keys(reasons).sort(),[...missing].sort());
assert.deepEqual({...initial()},{coverage:'pending',addresses:'pending',updates:'pending'});
assert.equal(result(initial()),'');
for(const stale of ['sampleTest','verified','__proto__','toString',undefined,null]){
  assert.equal(finding(stale).code,'pending');
}

// Only the active branch accepts follow-ups. Undo, answer changes and changing
// the reason for insufficient evidence must discard any earlier sub-selection.
for(const code of states){
  const [main,status,action] = expected[code];
  const f = finding(code);
  assert.equal(f.code,code);
  assert.equal(f.main,main);
  assert.equal(f.status,status);
  assert.match(f.action,action);
  const field = decision(code);
  if(code==='pending')assert.equal(field,'');
  else {
    assert.ok(field.includes(status));
    assert.match(field,action);
  }
  for(const answer of [...primary,'pending'])assert.equal(decide(code,answer),answer);
  for(const reason of missing)assert.equal(decide(code,reason),main==='limited'?reason:code);
  assert.equal(decide(code,'absent'),main==='gap'?'absent':code);
  assert.equal(decide(code,'unknown'),code);
}
const first=initial(),second=initial();
first.coverage=decide(first.coverage,'limited');
first.coverage=decide(first.coverage,'testing');
second.updates=decide(second.updates,'gap');
assert.equal(assess(first).code,'testing');
assert.equal(assess(second).code,'gap');
Object.assign(first,initial());
assert.equal(assess(first).count,0);
assert.equal(assess(second).code,'gap');

// All combinations must retain every individual instruction. Only confirmed
// gaps belong in the issue draft, even when other clauses also have O findings.
let mixes=0;
for(const coverage of states)for(const addresses of states)for(const updates of states){
  const review={coverage,addresses,updates};
  const codes=Object.values(review);
  const failed=keys.filter(key=>failures.includes(review[key]));
  const priority=failed.length?'gap':['testing','records','limited','pending'].find(code=>codes.includes(code))||'met';
  const r=assess(review), summary=result(review);
  assert.equal(r.code,priority);
  assert.equal(r.count,codes.filter(c=>c!=='pending').length);
  assert.deepEqual([...r.failures],[...failed]);
  assert.equal(summary==='',r.count===0);
  assert.doesNotMatch(summary,/undefined|\[object Object\]/);
  if(r.count)assert.ok(summary.includes(r.title));
  const draft=summary.match(/<details\b[^>]*>[\s\S]*?<\/details>/)?.[0]||'';
  assert.equal(Boolean(draft),Boolean(failed.length));
  if(draft){
    assert.match(draft,/no ticket/i);
    assert.match(summary,/risk acceptance cannot/i);
  }
  for(const key of keys){
    const code=review[key],ref=clauses[key];
    assert.equal(r.state[key].code,code);
    assert.equal(r.state[key].status,expected[code][1]);
    assert.equal(draft.includes('<strong>'+ref+' · '),failed.includes(key));
    assert.equal(absentDescription[key].test(draft),code==='absent');
    const instruction=summary.split('<strong>'+ref+'</strong>')[1]?.split('</p>')[0];
    if(code==='testing')assert.match(instruction,/technical team/i);
    else if(code==='records')assert.match(instruction,/request/i);
    else if(code==='limited')assert.match(instruction,/missing/i);
    else assert.equal(instruction,undefined);
  }
  mixes++;
}
assert.equal(mixes,343);

// Verify native grouped controls, labels, progress, per-clause reset and
// conditional fields when the view is rebuilt from stored answers.
function attribute(tag,name){
  return tag.match(new RegExp('\\s'+name+'="([^"]*)"'))?.[1];
}
function byId(html,id){
  const tag=html.match(new RegExp('<[^>]+\\bid="'+id+'"[^>]*>'))?.[0];
  assert.ok(tag,id);
  return tag;
}
function group(html,name,answers,selected){
  const inputs=[...html.matchAll(/<input\b[^>]*>/g)].map(m=>m[0]).filter(t=>attribute(t,'name')===name);
  assert.deepEqual(inputs.map(t=>attribute(t,'value')).sort(),[...answers].sort());
  assert.ok(inputs.every(t=>attribute(t,'type')==='radio'));
  const chosen=inputs.filter(t=>/\bchecked\b/.test(t)).map(t=>attribute(t,'value'));
  assert.deepEqual(chosen,answers.includes(selected)?[selected]:[]);
}
let cases=0;
for(const key of keys)for(const code of states){
  const review={...initial(),[key]:code};
  const html=render(review), count=code==='pending'?0:1;
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  assert.doesNotMatch(html,/<select\b|undefined|\[object Object\]/);
  assert.match(html,/deployment records/i);
  assert.doesNotMatch(html,/data-mode=/);
  for(const [,refs] of html.matchAll(/(?:for|aria-describedby|aria-labelledby)="([^"]+)"/g)){
    for(const ref of refs.split(' '))assert.ok(ids.includes(ref),ref);
  }
  const meter=byId(html,'review-meter');
  assert.equal(attribute(meter,'value'),String(count));
  assert.equal(attribute(meter,'max'),'3');
  assert.ok(attribute(meter,'aria-label'));
  assert.equal(/\bdisabled\b/.test(byId(html,'review-clear')),count===0);
  for(const k of keys){
    const id='review-'+k, value=review[k], main=expected[value][0];
    const clear=byId(html,id+'-clear');
    assert.ok(attribute(clear,'aria-label').includes(clauses[k]));
    assert.equal(/\bhidden\b/.test(clear),main==='pending');
    assert.equal(attribute(byId(html,id+'-finding'),'role'),'status');
    const fieldset=[...html.matchAll(/<fieldset\b[^>]*>/g)].find(m=>attribute(m[0],'aria-labelledby')===id+'-question');
    assert.ok(fieldset);
    assert.equal(attribute(fieldset[0],'aria-describedby'),id+'-guide');
    group(html,id+'-answer',primary,main);
    group(html,id+'-reason',missing,value);
    const follow=byId(html,id+'-followup');
    assert.equal(/\bhidden\b/.test(follow),main!=='limited');
    assert.match(html.split(follow)[1].split('</fieldset>')[0],/<legend>[^<]+<\/legend>/);
    assert.equal(/\bhidden\b/.test(byId(html,id+'-absence')),main!=='gap');
    const absence=byId(html,id+'-absent');
    assert.equal(attribute(absence,'type'),'checkbox');
    assert.equal(/\bchecked\b/.test(absence),value==='absent');
    for(const option of [...primary,...missing,'absent']){
      const tag=byId(html,id+'-'+option);
      const label=[...html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/g)].find(m=>m[1].includes(tag));
      const caption=option==='absent'
        ? esc(inventory.checks.find(check=>check.key===k).absent)
        : choices[option]??reasons[option];
      assert.ok(caption.trim(),id+'-'+option);
      const expectedLabel=option==='absent'?caption:'<span>'+caption+'</span>';
      assert.equal(label?.[1].trim(),tag+expectedLabel,id+'-'+option);
    }
  }
  if(count)assert.ok(html.includes(decision(code)));
  cases++;
}
console.log(`Passed ${states.length} inventory states, ${mixes} mixed reviews and ${cases} clause views.`);

// Exercise the actual content. A conditional exclusion never produces a pass,
// and a records-only check never prompts the reviewer to run a technical test.
assert.equal(controls.length,21);
assert.equal(new Set(controls.map(c=>c.id)).size,controls.length);
const models=controls.map(createReview);
const saved=models.map(model=>model.initial());
let total=0,conditional=0,recordsOnly=0;
for(const [i,control] of controls.entries()){
  const model=models[i], review=saved[i];
  if(control.id==='I.A.3')review.exposure='yes';
  const form=model.render(review);
  if('saas' in control)assert.ok(control.saas.trim(),control.id);
  assert.equal(model.keys.length,control.checks.length,control.id);
  assert.equal(model.assess(review).count,0,control.id);
  assert.doesNotMatch(form,/data-mode=|undefined|\[object Object\]/);
  const complete={...review}, mixed={...review};
  for(const [index,item] of control.checks.entries()){
    const key=model.keys[index], id='review-'+key;
    const row=form.split(`aria-labelledby="${id}-question">`)[1].split('</section>')[0];
    const options=item.ref==='I.A.3'?[...primary,'noCases']:item.condition?[...primary,'excluded']:primary;
    group(row,id+'-answer',options,'pending');
    assert.ok(row.includes(esc(item.question))&&row.includes(esc(item.examine)),item.ref);
    const exclusionLabel=item.ref==='I.A.3.a'?'Patching was feasible in every case':'Does not apply';
    assert.equal(row.includes(exclusionLabel),Boolean(item.condition));
    assert.equal(row.includes('What’s missing?'),Boolean(item.testing));
    for(const choice of primary){
      const code=model.decide('pending',choice,key);
      assert.equal(model.finding(code,key).status,expected[choice][1]);
      assert.equal(model.decide(code,'pending',key),'pending');
    }
    const excluded=model.decide('pending','excluded',key);
    assert.equal(excluded,item.condition?'excluded':'pending');
    assert.equal(model.finding('excluded',key).code,excluded);
    complete[key]=item.condition?'excluded':'met';
    if(item.condition){
      conditional++;
      assert.ok(row.includes(`id="${id}-condition"`));
      assert.equal(model.finding(excluded,key).status,'Not applicable');
      assert.equal(model.decide(excluded,'met',key),'met');
    }
    const insufficient=model.decide('pending','limited',key);
    const follow=model.decide(insufficient,'testing',key);
    assert.equal(follow,item.testing?'testing':'records');
    if(item.testing)group(row,id+'-reason',missing,'pending');
    else {
      recordsOnly++;
      assert.doesNotMatch(row,/inv-followup|technical test|Proof the control works/i);
      assert.equal(model.finding('testing',key).code,'records');
    }
    const followUp=model.result({...review,[key]:follow});
    assert.ok(followUp.includes(esc(item[follow])),item.ref);
    assert.doesNotMatch(followUp,/Remediation issue draft/);
    mixed[key]=index%2?follow:'gap';
    total++;
  }
  const applicable=control.checks.some(check=>!check.condition);
  assert.equal(model.assess(complete).code,applicable?'met':'excluded');
  if(control.checks.some(check=>check.condition))assert.match(model.result(complete),/no finding/i);
  Object.assign(review,mixed);
  const summary=model.result(review);
  assert.equal(model.assess(review).code,'gap');
  assert.match(summary,/Remediation issue draft/);
  assert.doesNotMatch(summary,/undefined|\[object Object\]/);
  const draft=summary.split('<details class="inv-issue">')[1];
  for(const [index,item] of control.checks.entries()){
    const code=mixed[model.keys[index]];
    assert.equal(draft.includes(esc(item.gap)),code==='gap');
    if(code!=='gap')assert.ok(summary.includes(esc(item[code])));
  }
}
assert.ok(conditional&&recordsOnly&&total>recordsOnly);
// A current scan and a period with no applicable KEVs support different conclusions.
const kev=models[controls.findIndex(c=>c.id==='I.A.3')];
const history={exposure:'yes',q1:'noCases',q2:'gap',q3:'pending'};
assert.equal(kev.decide('pending','noCases','q1'),'noCases');
assert.equal(kev.decide('pending','noCases','q2'),'pending');
assert.equal(kev.finding('excluded','q1').code,'pending');
assert.equal(kev.assess(history).code,'pending');
assert.deepEqual([...kev.assess(history).excluded],['q2']);
assert.equal(kev.assess({...history,q3:'met'}).code,'noCases');
assert.equal(kev.assess({...history,q3:'gap'}).code,'gap');
assert.equal(kev.assess({...history,q3:'records'}).code,'records');
assert.match(kev.result(history),/45-day deadline could not be tested/);
assert.doesNotMatch(kev.result(history),/Remediation issue draft|All applicable checks satisfied/);
// The first question only sets scope. An unknown or stale answer leaves it open.
assert.equal(kev.assess({...history,exposure:'unknown'}).code,'pending');
assert.equal(kev.result({...history,exposure:'unknown'}),'');
group(kev.render(kev.initial()),'review-scope-exposure',['yes','no'],'');
assert.equal(kev.assess({...history,exposure:'no'}).excluded.length,3);
assert.equal(kev.assess({...history,exposure:''}).count,0);
assert.equal(kev.assess({...history,q1:'records',q2:'excluded',q3:'met'}).code,'records');
// An internal-only KEV never triggers the parent or either child. The second
// check can be excluded independently only when the system had exposure.
let kevCases=0;
for(const exposure of ['','unknown','no','yes'])
 for(const q1 of ['pending','met','gap','records','noCases'])
  for(const q2 of ['pending','met','gap','limited','records','testing','excluded'])
   for(const q3 of ['pending','met','gap','records']){
    const input={exposure,q1,q2,q3}, decision=kev.assess(input);
    const html=kev.render(input),outcome=kev.result(input);
    if(exposure==='yes'){
      assert.equal(decision.state.q3.code,q3);
      assert.equal(decision.state.q2.code,q1==='noCases'?'excluded':q2);
      assert.equal(decision.state.q1.code,q1);
      assert.ok(html.includes('id="review-q3-met"'));
      assert.equal(html.includes('id="review-q2-excluded"'),q1!=='noCases');
      if(q1==='noCases'||q2==='excluded')assert.match(outcome,/I\.A\.3\.b still appl/);
      if(q3==='gap')assert.equal(decision.code,'gap');
    }else{
      assert.equal(decision.code,exposure==='no'?'excluded':'pending');
      assert.deepEqual([...decision.excluded],exposure==='no'?['q1','q2','q3']:[]);
      assert.doesNotMatch(html,/review-q[123]-met|Remediation issue draft|Satisfied \(S\)|Other than satisfied/);
      if(exposure==='no')assert.match(outcome,/KEV confined to an internal component/);
    }
    kevCases++;
   }
assert.equal(kevCases,560);
console.log(`Passed ${kevCases} I.A.3 exposure, timing, compensating safeguard and process combinations.`);
// Resetting one entry cannot reset another, even when both use the same key.
for(const [i,model] of models.entries()){
  assert.equal(model.assess(saved[i]).code,'gap');
  Object.assign(saved[i],model.initial());
  assert.equal(model.assess(saved[i]).count,0);
}
console.log(`Passed ${controls.length} reviews and ${total} checks, including ${conditional} conditional and ${recordsOnly} records-only checks.`);
