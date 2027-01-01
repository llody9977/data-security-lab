'use strict';

// CISA/DOJ supply the requirements. NIST SP 800-53A supplies the two findings.
// Our choices, follow-up routing, priorities and drafts are local review guidance.
const answers={met:'Evidence confirms it',gap:'Confirmed gap',limited:'Insufficient evidence'};
const followUps={records:'Supporting records',testing:'Proof the control works'};
function createReview(control){
 const items=Object.fromEntries(control.checks.map((item,i)=>[item.key||'q'+(i+1),item]));
 const keys=Object.keys(items);
 const choices=control.id==='I.A.1'?{...answers,met:'Records confirm it'}:answers;
 const reasons=followUps;
 const kev=control.id==='I.A.3';
 const provider=Boolean(control.saas)||control.id==='I.A.6';
 const exposureOptions={yes:'Yes',no:'No',unknown:'Insufficient evidence'};
 const initial=()=>({...Object.fromEntries(keys.map(key=>[key,'pending'])),...(kev?{exposure:''}:{})});
 const isDuty=control.id.startsWith('202.');
 const actions={
  pending:'Continue the review',met:'Retain the evidence',gap:'Open a remediation issue',
  limited:'Identify the missing evidence',records:'Request additional evidence',testing:'Request technical testing',
  excluded:'Document why this condition does not apply'
 };
 const statuses={pending:'Pending',met:'Satisfied (S)',gap:'Other than satisfied (O)',limited:'Other than satisfied (O)',excluded:'Not applicable'};
 // Each check stores just its current answer. A different branch cannot inherit a prior follow-up.
 function finding(value,key=keys[0]){
  const item=items[key];
  if(kev&&key==='q1'&&value==='noCases')return {
   code:value,main:value,status:'No cases to verify',action:'Keep the records showing no applicable KEVs.'
  };
  if(kev&&key==='q2'&&value==='excluded')return {
   code:value,main:value,status:'Not applicable',action:'Only I.A.3.a is excluded. I.A.3.b still applies.'
  };
  let code=Object.hasOwn(actions,value)||value==='absent'?value:'pending';
  if(code==='excluded'&&!item.condition)code='pending';
  if(code==='absent'&&!item.absent)code='gap';
  if(!item.testing&&(code==='limited'||code==='testing'))code='records';
  const main=code==='absent'?'gap':Object.hasOwn(reasons,code)?'limited':code;
  return {code,main,status:statuses[main],action:actions[code==='absent'?'gap':code]};
 }
 function decide(previous,choice,key=keys[0]){
  if(Object.hasOwn(choices,choice)||choice==='pending'||(kev&&key==='q1'&&choice==='noCases'))return finding(choice,key).code;
  const {main}=finding(previous,key);
  if(choice==='excluded'&&items[key].condition)return 'excluded';
  if(main==='limited'&&Object.hasOwn(reasons,choice)&&items[key].testing)return choice;
  if(main==='gap'&&choice==='absent'&&items[key].absent)return choice;
  return previous;
 }
 function assess(review){
  const state=Object.fromEntries(keys.map(key=>[key,finding(review[key],key)]));
  // Exposure determines scope. KEV history determines whether timing can be verified.
  const exposure=kev&&Object.hasOwn(exposureOptions,review.exposure)?review.exposure:'';
  const scopeOnly=kev&&exposure!=='yes';
  const noCases=kev&&!scopeOnly&&state.q1.code==='noCases';
  if(scopeOnly){
   for(const key of keys)state[key]=exposure==='no'
    ?{code:'excluded',main:'excluded',status:'Not applicable'}:finding('pending',key);
  }else if(noCases){
   state.q2=finding('excluded','q2');
  }
  const withCode=code=>keys.filter(key=>state[key].code===code);
  const failures=keys.filter(key=>state[key].main==='gap');
  const excluded=withCode('excluded');
  const count=keys.length-withCode('pending').length;
  const code=exposure==='unknown'?'records':failures.length?'gap':['testing','records','limited','pending'].find(c=>withCode(c).length)||
    (excluded.length===keys.length?'excluded':noCases?'noCases':'met');
  const title={
   pending:'Review in progress',met:keys.length===1?'Check satisfied':'All applicable checks satisfied',
   gap:'Remediation required',testing:'Technical testing needed',records:'Additional evidence needed',
   limited:'Evidence follow-up needed',excluded:kev?'I.A.3, I.A.3.a and I.A.3.b do not apply':'No applicable checks',
   noCases:'Process confirmed · No remediation cases to verify'
  }[code];
  return {state,failures,excluded,count,code,title,scopeOnly,exposure,noCases};
 }
 function issueDraft(failures,state){
  const affected=failures.map(key=>{
   const item=items[key],absent=state[key].code==='absent';
   return `<li><strong>${esc(item.ref)} · ${esc(item.title)}</strong> — ${esc(absent?item.absent+' '+item.establish:item.gap)}</li>`;
  }).join('');
  return `<details class="inv-issue"><summary>Remediation issue draft</summary>
   <ul>${affected}</ul>
   <p>Record the affected transaction or system, dates, evidence and any containment. Ask Legal and Compliance to review potential reporting obligations.</p>
   <p>Assign an owner and due date. Document the correction and verify it before closure.</p>
   ${provider?'<p>For a provider-managed gap, agree on corrective action with the provider and obtain evidence of the fix.</p>':''}
   <p>Local draft only. No ticket has been submitted.</p></details>`;
 }
 function result(review){
  const {state,failures,excluded,count,code,title,exposure,noCases}=assess(review);
  if(!count&&exposure!=='unknown')return '';
  const rows=[];
  if(failures.length)rows.push(isDuty?
   'Escalate to Legal and Compliance to assess the impact on authorization, outstanding duties and any missed deadlines. A corrective action plan does not waive a legal duty.':
   'Escalate to Legal and Compliance. Unless separately authorized, do not start or continue the affected restricted activity while a mandatory requirement is unmet. Risk acceptance cannot waive it.');
  if(code==='met')rows.push('Keep the evidence, scope and rationale. Monitor changes and refer any residual risk to the authorized risk owner.');
  if(exposure==='unknown')rows.push('Confirm exposure using deployment records, network diagrams or a provider assessment for the period. Applicability stays open for all three checks.');
  else if(exposure==='no')rows.push('Document the period and evidence that the covered system remained internal. A KEV confined to an internal component does not trigger these checks. Handle it through your vulnerability management process. No finding is issued.');
  else if(noCases)rows.push('I.A.3 applies. The period had no KEVs affecting internet-facing components, so the 45-day deadline could not be tested. I.A.3.a had no trigger. I.A.3.b still applies.');
  else if(kev&&excluded.includes('q2'))rows.push('Only I.A.3.a is excluded. Record why patching was feasible for every applicable KEV. This gives no finding on compensating safeguards. The deadline and I.A.3.b still apply.');
  else if(excluded.length)rows.push('Document why the condition does not apply for '+excluded.map(key=>esc(items[key].title)).join(', ')+'. These checks have no finding.');
  if(provider&&keys.some(key=>state[key].main==='limited')){
   rows.push('For provider-managed components, use relevant assessment results or a supported summary for the service and period. If evidence remains incomplete, keep Insufficient evidence. Only test within your authorized scope.');
  }
  for(const key of keys){
   const item=items[key],entry=state[key];
   if(entry.main==='limited'){
    const instruction=entry.code==='limited'?'Choose what is missing to determine the next action.':item[entry.code];
    rows.push(`<strong>${esc(item.ref)}</strong> — ${esc(instruction)}`);
   }
  }
  const remaining=keys.filter(key=>state[key].code==='pending');
  if(remaining.length&&exposure!=='unknown')rows.push('Still to review — '+remaining.map(key=>esc(items[key].title)).join(', ')+'.');
  return `<div class="inv-result inv-${code}"><strong class="inv-status">${title}</strong>
    ${rows.map(row=>`<p>${row}</p>`).join('')}
    ${failures.length?issueDraft(failures,state):''}
   </div>`;
 }
 function decision(value,key=keys[0]){
  const {main,status,action}=finding(value,key);
  if(main==='pending')return '';
  return `<div class="inv-decision inv-decision-${main}"><strong>${status}</strong><span>${action}</span></div>`;
 }
 function radios(id,group,list,selected){
  return Object.entries(list).map(([value,label])=>
   `<label class="inv-option"><input id="${id}-${value}" type="radio" name="${id}-${group}" value="${value}"${value===selected?' checked':''}><span>${label}</span></label>`
  ).join('');
 }
 function render(review){
  const {state,count,scopeOnly,exposure,noCases}=assess(review);
  const scope=kev?`<fieldset class="inv-scope" aria-describedby="review-scope-help">
    <legend>Was any part of the covered system internet-facing during the review period?</legend>
    <p class="inv-evidence" id="review-scope-help">Include gateways, temporary public endpoints and hosted components within the covered system. Choose <strong>No</strong> only if all components remained internal. This excludes I.A.3, I.A.3.a and I.A.3.b even if an internal app had a KEV.</p>
    <div class="inv-options">${radios('review-scope','exposure',exposureOptions,exposure)}</div>
   </fieldset>`:'';
  const rows=keys.map(key=>{
   const item=items[key],id='review-'+key,{code,main}=state[key];
   if(scopeOnly&&exposure!=='no')return '';
   if(scopeOnly||(noCases&&key==='q2'))return `<div class="inv-decision inv-decision-excluded" id="${id}-finding">
    <strong>${esc(item.ref)} · ${esc(item.title)}</strong><span>Does not apply · ${noCases?'No in-scope KEVs':'No internet exposure'}</span>
   </div>`;
   const timing=kev&&key==='q1';
   const options=timing?{...choices,noCases:'No in-scope KEVs in period'}:item.condition?{...choices,excluded:kev?'Patching was feasible in every case':'Does not apply'}:choices;
   const condition=item.condition?`<p class="inv-condition" id="${id}-condition"><strong>Applies if</strong> ${esc(item.condition.charAt(0).toLowerCase()+item.condition.slice(1))}</p>`:'';
   return `<section class="inv-check" aria-labelledby="${id}-question">
    <div class="inv-row"><span class="inv-ref">${esc(item.ref)}</span><h4 id="${id}-question">${esc(item.question)}</h4>
     <button type="button" class="inv-undo" id="${id}-clear" aria-label="Clear answer for ${esc(item.ref)} ${esc(item.title)}"${main==='pending'?' hidden':''}>Clear</button></div>
    ${condition}
    <p class="inv-evidence" id="${id}-guide"><strong>Examine</strong> ${esc(item.examine)}</p>
    ${timing?'<p class="inv-condition" id="review-q1-condition">Choose <strong>No in-scope KEVs in period</strong> only if evidence covers the whole period and shows no KEVs on internet-facing components. If history is incomplete, choose <strong>Insufficient evidence</strong>.</p>':''}
    <fieldset aria-labelledby="${id}-question" aria-describedby="${id}-guide${condition||timing?' '+id+'-condition':''}">
     <div class="inv-options${condition||timing?' inv-conditional':''}">${radios(id,'answer',options,main)}</div>
    </fieldset>
    ${item.testing?`<fieldset class="inv-followup" id="${id}-followup"${main==='limited'?'':' hidden'}>
     <legend>What’s missing?</legend>
     <div class="inv-options">${radios(id,'reason',reasons,code)}</div>
     <p>${provider?'Review records or existing test results first. For a hosted component, ask the provider for relevant results. Limit new tests to authorized systems.':'Request missing records first. Ask the authorized technical team to check effectiveness if the evidence remains inconclusive.'}</p>
    </fieldset>`:''}
    ${item.absent?`<label class="inv-absence" id="${id}-absence"${main==='gap'?'':' hidden'}>
     <input id="${id}-absent" type="checkbox" value="absent"${code==='absent'?' checked':''}>${esc(item.absent)}
    </label>`:''}
    <div id="${id}-finding" role="status" aria-atomic="true">${decision(code,key)}</div>
   </section>`;
  }).join('');
  return `<div class="inv-progress"><span id="review-count" role="status">${exposure==='no'?'All 3 out of scope':count+' of '+keys.length+' reviewed'}</span>
    <progress id="review-meter" value="${count}" max="${keys.length}" aria-label="Checks reviewed"></progress>
    <button class="plain" type="button" id="review-clear"${count||exposure?'':' disabled'}>Reset review</button></div>
   ${scope}${rows}
   <div id="review-outcome" role="status" aria-atomic="true">${result(review)}</div>`;
 }
 function bind(state){
  $('#control-review').innerHTML=render(state);
  const {scopeOnly,noCases}=assess(state);
  function sync(key){
   const id='#review-'+key,item=items[key];
   const {code,main}=finding(state[key],key);
   for(const value of Object.keys(choices))$(id+'-'+value).checked=value===main;
   if(item.condition)$(id+'-excluded').checked=code==='excluded';
   if(item.testing){
    for(const value of Object.keys(reasons))$(id+'-'+value).checked=value===code;
    $(id+'-followup').hidden=main!=='limited';
   }
   if(item.absent){
    $(id+'-absent').checked=code==='absent';
    $(id+'-absence').hidden=main!=='gap';
   }
   $(id+'-clear').hidden=main==='pending';
   $(id+'-finding').innerHTML=decision(code,key);
  }
  function update(){
   const {count}=assess(state);
   $('#review-count').textContent=count+' of '+keys.length+' reviewed';
   $('#review-meter').value=count;
   $('#review-clear').disabled=!count&&!kev;
   $('#review-outcome').innerHTML=result(state);
  }
  function set(key,choice){
   state[key]=decide(state[key],choice,key);
   if(kev&&key==='q1'&&noCases!==(state.q1==='noCases')){
    state.q2='pending';
    bind(state);
    $('#review-q1-'+(choice==='pending'?'met':choice)).focus({preventScroll:true});
    return;
   }
   sync(key);
   update();
  }
  if(kev)for(const value of Object.keys(exposureOptions)){
   $('#review-scope-'+value).onchange=e=>{
    if(!e.target.checked)return;
    Object.assign(state,initial(),{exposure:value});
    bind(state);
    $('#review-scope-'+value).focus({preventScroll:true});
   };
  }
  for(const key of keys){
   if(scopeOnly||(noCases&&key==='q2'))continue;
   const id='#review-'+key,item=items[key];
   const options=Object.keys(choices);
   if(kev&&key==='q1')options.push('noCases');
   if(item.condition)options.push('excluded');
   if(item.testing)options.push(...Object.keys(reasons));
   for(const value of options)$(id+'-'+value).onchange=e=>{if(e.target.checked)set(key,value)};
   if(item.absent)$(id+'-absent').onchange=e=>set(key,e.target.checked?'absent':'gap');
   $(id+'-clear').onclick=()=>{
    set(key,'pending');
    $(id+'-met').focus();
   };
  }
  $('#review-clear').onclick=()=>{
   Object.assign(state,initial());
   if(kev)bind(state);
   else {keys.forEach(sync);update();}
   $(kev?'#review-scope-yes':'#review-'+keys[0]+'-met').focus();
  };
 }
 return {keys,choices,reasons,initial,finding,decide,assess,result,decision,render,bind};
}
