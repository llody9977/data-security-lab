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
 const initial=()=>Object.fromEntries(keys.map(key=>[key,'pending']));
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
  let code=Object.hasOwn(actions,value)||value==='absent'?value:'pending';
  if(code==='excluded'&&!item.condition)code='pending';
  if(code==='absent'&&!item.absent)code='gap';
  if(!item.testing&&(code==='limited'||code==='testing'))code='records';
  const main=code==='absent'?'gap':Object.hasOwn(reasons,code)?'limited':code;
  return {code,main,status:statuses[main],action:actions[code==='absent'?'gap':code]};
 }
 function decide(previous,choice,key=keys[0]){
  if(Object.hasOwn(choices,choice)||choice==='pending')return finding(choice,key).code;
  const {main}=finding(previous,key);
  if(choice==='excluded'&&items[key].condition)return 'excluded';
  if(main==='limited'&&Object.hasOwn(reasons,choice)&&items[key].testing)return choice;
  if(main==='gap'&&choice==='absent'&&items[key].absent)return choice;
  return previous;
 }
 function assess(review){
  const state=Object.fromEntries(keys.map(key=>[key,finding(review[key],key)]));
  const withCode=code=>keys.filter(key=>state[key].code===code);
  const failures=keys.filter(key=>state[key].main==='gap');
  const excluded=withCode('excluded');
  const count=keys.length-withCode('pending').length;
  const code=failures.length?'gap':['testing','records','limited','pending'].find(c=>withCode(c).length)||
    (excluded.length===keys.length?'excluded':'met');
  const title={
   pending:'Review in progress',met:keys.length===1?'Check satisfied':'All applicable checks satisfied',
   gap:'Remediation required',testing:'Technical testing needed',records:'Additional evidence needed',
   limited:'Evidence follow-up needed',excluded:'No applicable checks'
  }[code];
  return {state,failures,excluded,count,code,title};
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
   <p>Local draft only. No ticket has been submitted.</p></details>`;
 }
 function result(review){
  const {state,failures,excluded,count,code,title}=assess(review);
  if(!count)return '';
  const rows=[];
  if(failures.length)rows.push(isDuty?
   'Escalate to Legal and Compliance to assess the impact on authorization, outstanding duties and any missed deadlines. A corrective action plan does not waive a legal duty.':
   'Escalate to Legal and Compliance. Unless separately authorized, do not start or continue the affected restricted activity while a mandatory requirement is unmet. Risk acceptance cannot waive it.');
  if(code==='met')rows.push('Keep the evidence, scope and rationale. Monitor changes and refer any residual risk to the authorized risk owner.');
  if(excluded.length)rows.push('Document why the condition does not apply for '+excluded.map(key=>esc(items[key].title)).join(', ')+'. These checks have no finding.');
  for(const key of keys){
   const item=items[key],entry=state[key];
   if(entry.main==='limited'){
    const instruction=entry.code==='limited'?'Choose what is missing to determine the next action.':item[entry.code];
    rows.push(`<strong>${esc(item.ref)}</strong> — ${esc(instruction)}`);
   }
  }
  const remaining=keys.filter(key=>state[key].code==='pending');
  if(remaining.length)rows.push('Still to review — '+remaining.map(key=>esc(items[key].title)).join(', ')+'.');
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
  const {state,count}=assess(review);
  const rows=keys.map(key=>{
   const item=items[key],id='review-'+key,{code,main}=state[key];
   const options=item.condition?{...choices,excluded:'Does not apply'}:choices;
   const condition=item.condition?`<p class="inv-condition" id="${id}-condition"><strong>Applies if</strong> ${esc(item.condition.charAt(0).toLowerCase()+item.condition.slice(1))}</p>`:'';
   return `<section class="inv-check" aria-labelledby="${id}-question">
    <div class="inv-row"><span class="inv-ref">${esc(item.ref)}</span><h4 id="${id}-question">${esc(item.question)}</h4>
     <button type="button" class="inv-undo" id="${id}-clear" aria-label="Clear answer for ${esc(item.ref)} ${esc(item.title)}"${main==='pending'?' hidden':''}>Clear</button></div>
    ${condition}
    <p class="inv-evidence" id="${id}-guide"><strong>Examine</strong> ${esc(item.examine)}</p>
    <fieldset aria-labelledby="${id}-question" aria-describedby="${id}-guide${condition?' '+id+'-condition':''}">
     <div class="inv-options${condition?' inv-conditional':''}">${radios(id,'answer',options,main)}</div>
    </fieldset>
    ${item.testing?`<fieldset class="inv-followup" id="${id}-followup"${main==='limited'?'':' hidden'}>
     <legend>What’s missing?</legend>
     <div class="inv-options">${radios(id,'reason',reasons,code)}</div>
     <p>Request records for incomplete documentation. Request a technical check if existing evidence cannot establish whether the control works.</p>
    </fieldset>`:''}
    ${item.absent?`<label class="inv-absence" id="${id}-absence"${main==='gap'?'':' hidden'}>
     <input id="${id}-absent" type="checkbox" value="absent"${code==='absent'?' checked':''}>${esc(item.absent)}
    </label>`:''}
    <div id="${id}-finding" role="status" aria-atomic="true">${decision(code,key)}</div>
   </section>`;
  }).join('');
  return `<div class="inv-progress"><span id="review-count" role="status">${count} of ${keys.length} reviewed</span>
    <progress id="review-meter" value="${count}" max="${keys.length}" aria-label="Checks reviewed"></progress>
    <button class="plain" type="button" id="review-clear"${count?'':' disabled'}>Reset review</button></div>
   ${rows}
   <div id="review-outcome" role="status" aria-atomic="true">${result(review)}</div>`;
 }
 function bind(state){
  $('#control-review').innerHTML=render(state);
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
   $('#review-clear').disabled=!count;
   $('#review-outcome').innerHTML=result(state);
  }
  function set(key,choice){
   state[key]=decide(state[key],choice,key);
   sync(key);
   update();
  }
  for(const key of keys){
   const id='#review-'+key,item=items[key];
   const options=Object.keys(choices);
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
   keys.forEach(sync);
   update();
   $('#review-'+keys[0]+'-met').focus();
  };
 }
 return {keys,choices,reasons,initial,finding,decide,assess,result,decision,render,bind};
}
