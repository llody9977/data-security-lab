'use strict';

// Run after tools/build.cjs and tools/offline.cjs. This uses no browser,
// network or third-party packages. It checks behavior, not visual layout.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const read = file => fs.readFileSync(path.join(__dirname, '..', file));
const html = read('review/data-security-lab.html').toString().replaceAll('\r\n', '\n');
const preview = read('review/asset-inventory.html').toString().replaceAll('\r\n', '\n');
assert.match(preview, /<body data-page="explorer" data-start="I\.A\.1">/);
assert.equal(preview.replace(' data-start="I.A.1"', ''), html, 'Inventory preview uses the same application');
const cisaPreview=read('review/cisa-requirements.html').toString().replaceAll('\r\n','\n');
assert.match(cisaPreview,/<body data-page="explorer" data-start="introduction">/);
assert.equal(cisaPreview.replace(' data-start="introduction"',''),html,'Introduction uses the same application');
const dojPreview=read('review/doj-requirements.html').toString().replaceAll('\r\n','\n');
assert.equal(dojPreview.replace(' data-start="doj"',''),html,'DOJ preview uses the same application');
assert.ok(dojPreview.includes('data-start="doj"'));
const blocks = [...html.matchAll(/<(style|script)>([\s\S]*?)<\/\1>/g)];
assert.deepEqual(blocks.map(m => m[1]), ['style', 'script']);
for (const [, tag, content] of blocks) {
  const hash = createHash('sha256').update(content).digest('base64');
  assert.ok(html.includes(tag + "-src 'sha256-" + hash + "'"), tag + ' blocked by policy');
}
const script = blocks[1][2];
const markup = html.slice(0, html.indexOf('<script>'));
assert.doesNotMatch(markup,/Does SaaS qualify|data-help="saas"/);
const agreements = ['vendor','employment','investment','brokerage'];
const options = {
  party:['covered','country','foreign','us','unknown'],
  data:['bulk','government','omic','other','unknown'],
  authority:['none','exempt','license','pending','unknown'],
  access:['direct','blocked','encrypted','admin','noncovered','none','unknown'],
  reason:['na','controls','inherent','unknown']
};
for (const [field,values] of Object.entries(options)) {
  const select = markup.split('<select id="'+field+'"')[1].split('</select>')[0];
  const choices = [...select.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(choices, values, 'Check the available choices for ' + field);
}
assert.match(markup, /value="noncovered">Access to non-covered data only/);
assert.match(markup, /<label for="reason">What prevents access to covered data\?/);
assert.doesNotMatch(markup, /<script\b|\bsrc="(?!data:)|href="\.\.?\//);
assert.equal(blocks[0][2], read('dist/style.css').toString().replaceAll('\r\n', '\n'));
for (const file of ['base.js', 'explorer.js', 'cisa/controls.js', 'cisa/verification.js', 'cisa/content.js']) {
  assert.ok(script.includes(read('dist/' + file).toString().replaceAll('\r\n', '\n')), 'Stale ' + file);
}

// Supply only the controls read by the views and their event handlers.
function review(start,web=false) {
  const nodes = new Map();
  function element() {
    const handlers = {};
    return {
      dataset: {}, value: '', children: [], hidden:false, disabled:false,
      addEventListener(type, cb) { (handlers[type] ??= []).push(cb); },
      dispatch(type,event) { for(const f of handlers[type] || []) f(event); },
      fire(type, target=this) { this.dispatch(type,{target,currentTarget:this}); },
      add(option) { this.children.push(option); this.lastElementChild = option; },
      setAttribute(key,val) {this[key]=val;}, removeAttribute(key) {delete this[key];}, append() {}, focus() {}, close() {},
      scrollIntoView() {}, getBoundingClientRect() { return {top:0}; }
    };
  }
  const node = key => {
    assert.ok(nodes.has(key), 'Missing element ' + key);
    return nodes.get(key);
  };
  for (const [tag,id] of markup.matchAll(/<[^>]*?\bid="([^"]+)"[^>]*>/g)) {
    assert.ok(!nodes.has('#' + id), 'Duplicate id ' + id);
    const field = Object.assign(element(), {id,hidden:/\shidden\b/.test(tag),disabled:/\sdisabled\b/.test(tag)});
    nodes.set('#' + id, field);
  }
  for (const sel of ['header','footer','.skip','dialog','.mobile-result','#explorer h1','#cisa h1',
    'main:not([hidden])','summary']) nodes.set(sel, element());
  let selected;
  for (const key of agreements) {
    nodes.set('input[value="' + key + '"]', {set checked(on) { if (on) selected = {value:key}; }});
  }
  function trackMarkup(parent) {
   Object.defineProperty(parent, 'innerHTML', {
    set(value) {
      this.text = value;
      for (const [,id] of value.matchAll(/\bid="([^"]+)"/g)) {
        const child=element();
        nodes.set('#'+id, child);
        if(id==='control-review')trackMarkup(child);
      }
    }
   });
  }
  trackMarkup(node('#explanation'));
  const tabs=['explorer','cisa','doj'].map(tab=>Object.assign(element(),{dataset:{tab}}));
  const doc = Object.assign(element(), {
    body: Object.assign(element(), {dataset:{page:web?'cisa':'explorer',start}}),
    createElement:element,
    querySelector:sel => ['#facts input:checked','input:checked'].includes(sel) ? selected : node(sel),
    querySelectorAll(sel) {
      if(sel==='nav a')return tabs;
      return [];
    }
  });
  node('#separate-duties').querySelector = node;
  const location=new URL('https://example.org/data-security-lab/cisa/'+(web?'#202.1101':''));
  const go=(_state,_name,path)=>{location.href=new URL(path,location.href).href;};
  const scope = Object.assign(element(), {
    document:doc,location,history:{pushState:go,replaceState:go},scrollTo() {},matchMedia:()=>({matches:false}),
    Option:class { constructor(text, value) { this.text = text; this.value = value; } }
  });
  scope.window = scope;
  const source=web?['base.js','cisa/content.js','cisa/verification.js','cisa/controls.js'].map(file=>read('dist/'+file).toString()).join('\n'):script;
  vm.runInNewContext(source, scope, {codeGeneration:{strings:false, wasm:false}, timeout:3000});
  const navigate = hash => {scope.location.hash = hash; scope.fire('hashchange');};
  const active=()=>tabs.filter(t=>t['aria-current']==='page').map(t=>t.dataset.tab);
  const menuIds=()=>[...node('#catalogue').innerHTML.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
  const dojIds=['202.1001','202.1002','202.1101','202.1103'];
  function checkDoj(){
    const panel=node('#explanation').text;
    assert.deepEqual(active(),['doj']);
    assert.equal(node('#requirements-title').textContent,'DOJ requirements');
    assert.equal(node('#separate-duties').hidden,false);
    assert.equal(node('#control-scope').hidden,true);
    assert.deepEqual(menuIds(),['doj',...dojIds]);
    for(const id of dojIds)assert.ok(panel.includes('href="#'+id+'"'));
    for(const text of ['Annual duties and retention periods','10 years after each transaction','preceding 12 months','March 1','§ 202.1002(e)(5)'])assert.ok(panel.includes(text),text);
  }
  if(web){
    assert.equal(location.pathname,'/data-security-lab/doj/');
    assert.equal(location.hash,'#202.1101');
    assert.deepEqual(active(),['doj']);
    assert.match(node('#explanation').text,/Transaction records/);
    function follow(tab,hash=''){
      const a={origin:location.origin,dataset:{tab},hash};
      const event={button:0,target:{closest:sel=>sel==='a'?a:null},preventDefault(){this.defaultPrevented=true;}};
      doc.dispatch('click',event);
      assert.ok(event.defaultPrevented);
    }
    node('#review-q1-met').onchange({target:{checked:true}});
    follow('cisa');
    checkIntro();
    follow(undefined,'#I.C');
    assert.equal(location.hash,'#I.C');
    assert.match(node('#explanation').text,/risk-guide" open/);
    follow('doj');
    checkDoj();
    assert.equal(location.pathname,'/data-security-lab/doj/');
    go(null,'','../cisa/#I.C');scope.fire('popstate');
    assert.deepEqual(active(),['cisa']);
    follow(undefined,'#202.1101');
    assert.equal(location.pathname,'/data-security-lab/doj/');
    assert.match(node('#control-review').text,/value="met" checked/);
    console.log('Passed live route simulation, legacy bookmarks, cross-tab state and history.');
    return;
  }
  if(start==='doj'){
    checkDoj();
    navigate('#explorer');
    assert.deepEqual(active(),['explorer']);
    navigate('');
    checkDoj();
    return;
  }
  function checkIntro(){
    const page=node('#explanation').text;
    assert.deepEqual(active(),['cisa']);
    assert.equal(node('#separate-duties').hidden,true);
    assert.equal(node('#control-scope').hidden,false);
    if(!web){
      assert.equal(node('#explorer').hidden,true);
      assert.equal(node('#cisa').hidden,false);
    }
    assert.match(page,/<h2>Security verification methodology<\/h2>/);
    const intro=page.split('<h3>How to gather evidence</h3>')[0];
    assert.ok(intro.includes('CISA’s security requirements define what to verify'));
    assert.ok(intro.includes('Neither DOJ nor CISA requires this particular methodology'));
    assert.ok(intro.includes('organization-specific controls outside SP 800-53'));
    assert.match(page,/When does a SaaS arrangement fall in scope\?/);
    assert.match(page,/January 2025 CISA edition/);
    assert.match(page,/Annual reviews and log retention/);
    assert.doesNotMatch(page,/href="#202\./);
    for(const id of ['I.A.7','I.C','II.A','I.B.3']){
      assert.ok(page.includes('href="#'+id+'"'),id);
    }
    assert.match(page,/How do I verify provider-managed controls\?/);
    assert.match(page,/§ 3\.2\.3\.6 · External systems/);
    assert.match(page,/contractual promise or certificate alone cannot prove performance/);
    if(!web)assert.match(page,/href="#explorer">transaction explorer/);
    assert.match(intro,/href="https:\/\/nvlpubs\.nist\.gov\/nistpubs\/SpecialPublications\/NIST\.SP\.800-53Ar5\.pdf#page=40"[^>]*>§ 3\.2\.4<\/a>/);
    for(const phrase of ['How to gather evidence','What to select','Records confirm it','Insufficient evidence',
      'Examine','Interview','Test','Satisfied (S)','Other than satisfied (O)','shared screen','walkthrough',
      'What’s missing?','Supporting records','Proof the control works','does not prescribe a sample size',
      'NIST SP 800-53A Rev. 5','NIST SP 800-37 Rev. 2','§ 3.2.3.1','§ 3.2.3.5','DOJ guide, IV.D',
      'Mandatory','Conditional','Optional recommendation','Choice of safeguards','Issue management and risk acceptance',
      'does not prescribe this form','Risk acceptance cannot waive','local guidance','independent audit',
      '§ 3.2.4 · Organization-specific controls','§ 202.401(c)(2)'])assert.ok(page.includes(phrase),phrase);
    assert.doesNotMatch(page,/Not required|Choose coverage|What remains unresolved|Test results reviewed|Review incomplete/);
    assert.match(page,/href="#I\.A\.1"/);
    assert.doesNotMatch(page,/id="control-review"|data-mode=/);
    assert.match(node('#catalogue').innerHTML,/href="#introduction" aria-current="true"/);
  }
  if(start==='introduction'){
    checkIntro();
    navigate('#I.A.1');
    assert.match(node('#explanation').text,/id="control-review"/);
    navigate('');
    checkIntro();
    navigate('#verification');
    checkIntro();
    navigate('#explorer');
    assert.equal(node('#explorer').hidden,false);
    navigate('#cisa');
    checkIntro();
    for(const query of ['methodology','3.2.4','organization-specific controls']){
      node('#query').value=query;
      node('#query').fire('input');
      assert.match(node('#catalogue').innerHTML,/href="#introduction"/);
      assert.doesNotMatch(node('#catalogue').innerHTML,/href="#I\.A\.1"/);
    }
    console.log('Passed direct introduction, CISA entry, legacy link and methodology search.');
    return;
  }
  if(start){
    const view=()=>node('#control-review').text;
    const outcome=()=>node('#review-outcome').innerHTML;
    const el=(name,key='coverage')=>node('#review-'+key+'-'+name);
    const pick=(name,key='coverage',checked=true)=>el(name,key).onchange({target:{checked}});
    const finding=(key='coverage')=>el('finding',key).innerHTML;
    const progress=n=>{
      assert.equal(node('#review-count').textContent,n+' of 3 reviewed');
      assert.equal(node('#review-meter').value,n);
      assert.equal(node('#review-clear').disabled,n===0);
    };
    assert.equal(node('#explorer').hidden,true);
    assert.equal(node('#cisa').hidden,false);
    assert.match(node('#explanation').text,/Security verification/);
    assert.match(node('#explanation').text,/href="#introduction"/);
    assert.match(node('#explanation').text,/interview or statement alone/i);
    assert.doesNotMatch(node('#explanation').text,/How to gather evidence|NIST SP 800-53A|DOJ guide, IV.D|audit scope|Try an example/i);
    assert.doesNotMatch(view(),/<select|scenario|example|Verification coverage|What remains unresolved|Sample tested|Full population tested/i);
    assert.match(view(),/independent deployment records/);
    assert.match(view(),/0 of 3 reviewed/);
    assert.doesNotMatch(node('#explanation').text,/data-mode=|Self-managed/);
    assert.match(node('#explanation').text,/For SaaS services/);
    assert.match(node('#explanation').text,/tenant and active integrations/);
    assert.match(node('#explanation').text,/login URL or certificate alone/);
    for(const text of ['Records confirm it','Confirmed gap','Insufficient evidence'])assert.equal(view().split(text).length,4);
    assert.equal(view().match(/id="review-\w+-followup" hidden/g).length,3);
    pick('limited');
    progress(1);
    assert.equal(el('followup').hidden,false);
    assert.equal(el('absence').hidden,true);
    assert.match(finding(),/Other than satisfied \(O\)/);
    assert.match(outcome(),/Evidence follow-up needed/);
    assert.doesNotMatch(outcome(),/Remediation issue draft|Technical testing needed/);
    pick('records');
    assert.match(finding(),/Request additional evidence/);
    assert.match(outcome(),/Additional evidence needed/);
    pick('testing');
    assert.match(finding(),/Request technical testing/);
    assert.equal(el('records').checked,false);
    assert.equal(el('limited').checked,true);
    assert.match(outcome(),/Technical testing needed/);
    assert.doesNotMatch(outcome(),/Remediation issue draft/);
    pick('met');
    assert.match(finding(),/Satisfied \(S\)/);
    assert.equal(el('followup').hidden,true);
    assert.equal(el('testing').checked,false);
    assert.doesNotMatch(outcome(),/Technical testing needed/);
    assert.match(outcome(),/Review in progress/);
    pick('gap');
    assert.equal(el('absence').hidden,false);
    assert.match(finding(),/Open a remediation issue/);
    pick('absent');
    assert.match(outcome(),/The asset inventory does not exist/);
    assert.match(outcome(),/No ticket has been submitted/);
    pick('absent','coverage',false);
    assert.doesNotMatch(outcome(),/The asset inventory does not exist/);
    assert.match(outcome(),/Remediation issue draft/);
    el('clear').onclick();
    progress(0);
    assert.equal(finding(),'');
    assert.equal(outcome(),'');
    assert.ok(el('clear').hidden&&el('absence').hidden);
    pick('limited');
    pick('testing');
    pick('limited','addresses');
    pick('records','addresses');
    pick('gap','updates');
    pick('absent','updates');
    progress(3);
    assert.match(outcome(),/Remediation required/);
    assert.match(outcome(),/I\.A\.1\.b/);
    assert.match(outcome(),/I\.A\.1\.a/);
    assert.match(outcome(),/technical team/);
    assert.match(outcome(),/Request current address/);
    assert.match(outcome(),/Remediation issue draft/);
    navigate('#I.A.2');
    assert.doesNotMatch(node('#explanation').text,/data-mode=/);
    assert.match(view(),/0 of 1 reviewed/);
    pick('limited','q1');
    assert.match(finding('q1'),/Request additional evidence/);
    assert.doesNotMatch(view(),/technical testing|What’s missing/i);
    navigate('#I.A.1');
    assert.match(view(),/Remediation required/);
    assert.match(view(),/value="testing" checked/);
    assert.match(view(),/value="absent" checked/);
    node('#review-clear').onclick();
    progress(0);
    assert.equal(outcome(),'');
    for(const key of ['coverage','addresses','updates']){
      for(const name of ['met','gap','limited','records','testing','absent'])assert.equal(el(name,key).checked,false);
      for(const name of ['followup','absence','clear'])assert.equal(el(name,key).hidden,true);
      assert.equal(finding(key),'');
    }
    for(const key of ['coverage','addresses','updates'])pick('met',key);
    progress(3);
    assert.match(outcome(),/All applicable checks satisfied/);
    assert.match(outcome(),/residual risk/);
    assert.doesNotMatch(outcome(),/Remediation issue draft/);
    navigate('#I.A.2');
    assert.match(view(),/Request additional evidence/);
    navigate('#I.A.1.b');
    assert.match(view(),/All applicable checks satisfied/);
    navigate('#introduction');
    checkIntro();
    navigate('#I.A.1');
    assert.match(view(),/All applicable checks satisfied/);
    assert.equal(view().split('value="met" checked').length,4);
    for(const q of ['risk-based sampling','I.A.1.a','I.A.1.b','records confirm it','insufficient evidence','technical testing']){
      node('#query').value=q;
      node('#query').fire('input');
      assert.match(node('#catalogue').innerHTML,/href="#I\.A\.1"/);
    }
    navigate('#explorer');
    assert.equal(node('#cisa').hidden,true);
    navigate('');
    assert.equal(node('#cisa').hidden,false);
    console.log('Passed direct inventory preview, clause outcomes, clearing, search and independent requirement state.');
    return;
  }
  const expected = ['Restricted','Restricted','Restricted','Restricted','Prohibited','Prohibited',
    'Exempt','Restricted','Onward limits','Outside scope','Outside scope','Needs review',
    'Restricted','Restricted','Outside scope','Restricted','Restricted','Needs review'];
  const sample = node('#sample');
  const result = () => node('#result').innerHTML;
  function checkOutcome(outcome, label) {
    assert.ok(result().includes(' ' + outcome + '</h2>'), label + ' should show ' + outcome);
    assert.match(result(), /<dl class="assessment"[^>]*>[\s\S]*?<\/dl>/);
    assert.match(result(), /unverified|not verified/i);
    assert.doesNotMatch(result(), /undefined|\[object Object\]/);
    if (outcome === 'Restricted') assert.match(result(), /href="#cisa"/);
    assert.ok(node('#jump').textContent.includes(outcome), 'Mobile result for '+label);
  }
  function setSample(index) {
    sample.value = String(index);
    sample.fire('change');
    assert.equal(sample.value, String(index), 'The sample should retain its original selections');
    checkOutcome(expected[index], sample.children[index].text);
  }
  function change(id,value) {
    const field = node('#' + id);
    assert.ok(options[id].includes(value), 'Unknown choice ' + value);
    assert.ok(!field.disabled, 'Cannot change disabled ' + id);
    field.value = value;
    node('#facts').fire('change', field);
  }
  function checkReason(reason) {
    const active = reason !== null;
    assert.equal(node('#reason-field').hidden, !active);
    assert.equal(node('#reason').disabled, !active);
    assert.equal(node('#reason').value, reason ?? 'na');
  }
  assert.equal(sample.children.length, expected.length + 1);
  assert.equal(sample.value, '12');
  assert.equal(selected.value, 'employment');
  assert.equal(node('#party').value, 'covered');
  assert.equal(node('#data').value, 'bulk');
  assert.equal(node('#access').value, 'noncovered');
  checkReason('controls');
  checkOutcome('Restricted','Initial example');
  expected.forEach((_, i) => setSample(i));
  setSample(13);
  assert.equal(node('#access').value, 'encrypted');
  checkReason(null);
  setSample(14);
  assert.equal(node('#data').value, 'other');
  assert.equal(node('#access-field').hidden, true);
  checkReason(null);
  setSample(12);
  assert.equal(node('#access-field').hidden, false);
  checkReason('controls');
  change('access','direct');
  checkReason(null);
  change('access','noncovered');
  checkReason('na');
  checkOutcome('Needs review', 'Unanswered follow-up');
  for (const [why,outcome] of [['controls','Restricted'],['inherent','Outside scope'],['unknown','Needs review']]) {
    change('reason',why);
    checkReason(why);
    checkOutcome(outcome, 'Non-covered records only, reason '+why);
  }
  change('reason','inherent');
  change('party','country');
  checkReason('na');
  checkOutcome('Needs review','Party change must clear the previous reason');
  change('party','covered');
  change('reason','controls');
  change('authority','pending');
  checkReason('controls');
  checkOutcome('Restricted','Pending license cannot remove coverage');
  change('authority','none');
  change('data','government');
  checkReason('na');
  checkOutcome('Needs review','A different dataset needs a fresh reason');
  change('data','bulk');
  change('reason','inherent');
  change('access','admin');
  checkReason(null);
  checkOutcome('Restricted','Admin after inherent exclusion');
  change('access','noncovered');
  checkReason('na');
  checkOutcome('Needs review','No reuse of earlier reason');
  change('reason','controls');
  change('data','other');
  checkOutcome('Outside scope','System has no covered data');
  assert.equal(node('#access-field').hidden, true);
  checkReason(null);
  change('data','bulk');
  assert.equal(node('#access-field').hidden, false);
  if (node('#access').value === 'noncovered') checkReason('na');
  change('access','unknown');
  checkOutcome('Needs review','Uncertain access');
  change('access','none');
  checkOutcome('Outside scope','No role-based access before safeguards');
  change('access','blocked');
  checkOutcome('Restricted','Security safeguards block access');
  change('data','omic');
  checkOutcome('Prohibited','Safeguards cannot override the special prohibition');
  change('data','bulk');
  checkOutcome('Restricted','Return to ordinary covered data');
  assert.equal(sample.value, 'custom');
  navigate('#cisa');
  assert.equal(node('#explorer').hidden, true);
  assert.equal(node('#cisa').hidden, false);
  checkIntro();
  const [first,...ids] = [...node('#catalogue').innerHTML.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
  assert.equal(first,'introduction');
  assert.equal(new Set(ids).size,17);
  assert.ok(ids.every(id=>!id.startsWith('202.')));
  navigate('#doj');
  checkDoj();
  node('#query').value='202.1101';
  node('#query').fire('input');
  assert.deepEqual(menuIds(),['202.1101']);
  navigate('#cisa');
  assert.equal(node('#query').value,'');
  checkIntro();
  ids.push(...dojIds);
  navigate('#I.A.6');
  assert.match(node('#explanation').text,/Hardware &amp; software allowlist/);
  assert.match(node('#explanation').text,/assessment results covering pre-deployment approvals/);
  node('#apply-case').onchange({target:{value:'approvals'}});
  assert.match(node('#case-meaning').textContent,/approved vendor.*prior approval/);
  node('#apply-case').onchange({target:{value:'update'}});
  assert.match(node('#case-meaning').textContent,/version approval/);
  const mark=(name)=>node('#review-'+name).onchange({target:{checked:true}});
  mark('q1-met');
  navigate('#I.A.3');
  const kevView=()=>node('#control-review').text;
  assert.match(kevView(),/internet-facing during the review period/);
  assert.match(kevView(),/even if an internal app had a KEV/);
  assert.doesNotMatch(kevView(),/review-q1-met/);
  assert.match(kevView(),/If you’re unsure, leave this unanswered/);
  assert.deepEqual([...kevView().matchAll(/id="review-scope-(\w+)" type="radio"/g)].map(m=>m[1]),['yes','no']);
  assert.doesNotMatch(kevView(),/Insufficient evidence|Additional evidence needed|Does not apply|All applicable checks satisfied/);
  mark('scope-no');
  assert.equal((kevView().match(/Does not apply · No internet exposure/g)||[]).length,3);
  assert.match(kevView(),/I\.A\.3, I\.A\.3\.a and I\.A\.3\.b do not apply/);
  assert.match(kevView(),/All 3 out of scope/);
  assert.doesNotMatch(kevView(),/Satisfied \(S\)|review-q[123]-met/);
  mark('scope-yes');
  assert.match(kevView(),/0 of 3 reviewed/);
  assert.match(kevView(),/Insufficient evidence/);
  assert.doesNotMatch(kevView(),/review-q1-excluded/);
  assert.match(kevView(),/Patching was feasible in every case/);
  mark('q2-excluded');
  assert.match(node('#review-q2-finding').innerHTML,/Only I\.A\.3\.a is excluded\. I\.A\.3\.b still applies/);
  assert.match(node('#review-outcome').innerHTML,/The deadline and I\.A\.3\.b still apply/);
  assert.match(kevView(),/review-q3-met/);
  mark('q1-limited');
  assert.match(node('#review-outcome').innerHTML,/Request historical exposure and KEV records/);
  assert.match(node('#review-outcome').innerHTML,/service-specific summary/);
  assert.match(node('#review-outcome').innerHTML,/keep Insufficient evidence/);
  mark('q2-gap');
  mark('q1-noCases');
  assert.match(kevView(),/Does not apply · No in-scope KEVs/);
  assert.match(kevView(),/2 of 3 reviewed/);
  assert.match(kevView(),/review-q3-met/);
  assert.doesNotMatch(kevView(),/review-q2-met|Remediation issue draft/);
  mark('q3-met');
  assert.match(node('#review-outcome').innerHTML,/Process confirmed · No remediation cases to verify/);
  assert.doesNotMatch(node('#review-outcome').innerHTML,/All applicable checks satisfied/);
  navigate('#I.A.6');
  assert.match(node('#control-review').text,/value="met" checked/);
  node('#review-clear').onclick();
  navigate('#I.A.3');
  assert.match(kevView(),/value="noCases" checked/);
  assert.match(kevView(),/value="yes" checked/);
  mark('q1-gap');
  assert.match(kevView(),/Remediation issue draft/);
  assert.match(kevView(),/review-q2-met/);
  assert.doesNotMatch(kevView(),/value="gap" checked[\s\S]*value="gap" checked/);
  mark('scope-no');
  mark('scope-yes');
  assert.match(kevView(),/0 of 3 reviewed/);
  assert.doesNotMatch(kevView(),/Remediation issue draft|value="met" checked/);
  node('#review-clear').onclick();
  assert.doesNotMatch(kevView(),/review-q1-met|value="yes" checked/);
  navigate('#I.B.5');
  assert.doesNotMatch(node('#control-review').text,/Section II/);
  assert.match(node('#control-review').text,/identifiable, linkable, unencrypted or decryptable using commonly available technology/);
  node('#query').value='PRAM';
  node('#query').fire('input');
  assert.match(node('#catalogue').innerHTML,/href="#I\.C"/);
  navigate('#I.C');
  const risk=node('#explanation').text;
  for(const phrase of ['Map the transaction','Assess disclosure and harm','Evaluate the safeguards together','Explain the mitigation strategy','DOJ guide IV.B.1.i','NIST PRAM worksheets','ID.RA-P1, P3, P4 and P5','does not require a written report'])assert.ok(risk.includes(phrase),phrase);
  node('#query').value='allowlist';
  node('#query').fire('input');
  assert.match(node('#catalogue').innerHTML,/href="#I\.A\.6"/);
  const notes=new Set();
  const saasIds=['I.A.1','I.A.3','I.A.5','I.B.1','I.B.2','I.B.3','I.B.4','I.B.5','II.A','II.B','II.D'];
  node('#query').value='SaaS';
  node('#query').fire('input');
  const matches=[...node('#catalogue').innerHTML.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(matches,['introduction',...saasIds]);
  let total=0;
  for (const id of ids) {
    navigate('#' + id);
    if(id==='I.A.3')mark('scope-yes');
    const detail=node('#explanation').text,form=node('#control-review').text;
    assert.ok(detail.includes(id + ' <span>'),id);
    assert.doesNotMatch(detail+form,/undefined|data-mode=|Self-managed|id="tasks"|#page=NaN/);
    assert.equal((detail.match(/class="service-note"/g)||[]).length,saasIds.includes(id)?1:0,id);
    if(saasIds.includes(id)){
      const note=detail.split('<aside class="service-note"')[1].split('</aside>')[0];
      assert.match(note,/For SaaS services/);
      notes.add(note);
      assert.match(detail,/SA-9 · External services/);
      assert.match(detail,/CA-2\(3\) · External assessments/);
    }else assert.doesNotMatch(detail,/SaaS guidance|SaaS note|For SaaS services/);
    const hosted=saasIds.includes(id)||id==='I.A.6';
    assert.equal(detail.includes('CA-2(3) · External assessments'),hosted,id);
    assert.equal(detail.includes('§ 3.2.3.6 · External systems'),hosted,id);
    assert.match(detail,/id="control-review"/);
    if(id.startsWith('202.')){
      assert.match(detail,/Compliance verification/);
      assert.match(detail,/href="#doj"/);
      assert.deepEqual(active(),['doj']);
      if(id==='202.1101')assert.match(detail,/§ 202\.1002\(e\)\(3\)–\(4\)/);
      assert.ok(detail.includes('section-'+id));
      assert.doesNotMatch(form,/technical testing|What’s missing/i);
    }else{
      assert.match(detail,/href="#introduction"/);
      assert.deepEqual(active(),['cisa']);
      assert.match(detail,/Security verification/);
      assert.match(detail,/Related NIST SP 800-53 Rev. 5/);
      assert.match(detail,/CISA cites/);
      assert.match(detail,/NIST (CSF 2.0|Privacy Framework 1.0)/);
      assert.match(detail,/DOJ § 202.248/);
      assert.match(detail,/CISA [I.].*p/);
      if(id.startsWith('II.'))assert.match(detail,/only if your organization uses it/);
    }
    const names=[...form.matchAll(/name="review-(\w+)-answer" value="met"/g)].map(m=>m[1]);
    assert.ok(names.length,id);
    total+=names.length;
    for(const key of names){
      const prefix='#review-'+key;
      mark(key+'-limited');
      if(hosted)assert.match(node('#review-outcome').innerHTML,/Only test within your authorized scope/);
      if(form.includes('id="review-'+key+'-followup"')){
        assert.equal(node(prefix+'-followup').hidden,false);
        mark(key+'-testing');
        assert.match(node(prefix+'-finding').innerHTML,/Request technical testing/);
      }else assert.match(node(prefix+'-finding').innerHTML,/Request additional evidence/);
      mark(key+'-gap');
      assert.match(node('#review-outcome').innerHTML,/Remediation issue draft/);
      mark(key+'-met');
      assert.match(node(prefix+'-finding').innerHTML,/Satisfied \(S\)/);
    }
    assert.equal(node('#review-count').textContent,names.length+' of '+names.length+' reviewed');
    assert.match(node('#review-outcome').innerHTML,/satisfied/i);
    assert.doesNotMatch(node('#review-outcome').innerHTML,/Remediation issue draft|undefined/);
    node('#review-clear').onclick();
    if(id==='I.A.3')assert.match(kevView(),/id="review-outcome"[^>]*><\/div>/);
    else assert.equal(node('#review-outcome').innerHTML,'');
  }
  assert.equal(notes.size,saasIds.length);
  assert.equal(total,53);
  navigate('#202.1101');
  node('#more-verify').onclick();
  assert.equal(node('#separate-duties').open, true);
  navigate('#explorer');
  assert.equal(node('#explorer').hidden, false);
  assert.equal(node('#cisa').hidden, true);
  assert.equal(sample.value, 'custom');
  assert.equal(node('#access').value, 'blocked');
  checkOutcome('Restricted', 'After reading CISA guidance');
  node('#reset').fire('click');
  assert.equal(sample.value, '12');
  assert.equal(node('#access').value, 'noncovered');
  checkReason('controls');
  checkOutcome('Restricted','Reset to support engineer');
  console.log('Passed offline package, 18 examples, access follow-ups, navigation, search, targeted SaaS notes, I.A.3 scoping and 53 interactive checks.');
  return scope.offlineDSP;
}

async function compare() {
  review(undefined,true);
  review('doj');
  review('introduction');
  review('I.A.1');
  const offline = review();
  const grid = JSON.parse(script.match(/const results=(\{.*?\});/)[1]);
  assert.equal(Object.keys(grid).length, 5000);
  require('../dist/wasm_exec.js');
  const go = new Go();
  const {instance} = await WebAssembly.instantiate(read('dist/lab.wasm'), go.importObject);
  const ready = new EventTarget();
  globalThis.dispatchEvent = evt => ready.dispatchEvent(evt);
  const started = new Promise(resolve => ready.addEventListener('dspready', resolve, {once:true}));
  const timer = setTimeout(() => {throw Error('Wasm startup failed');}, 5000);
  go.run(instance).catch(err => {throw err;});
  await started;
  clearTimeout(timer);
  function reject(args) {
    assert.equal(globalThis.screenDSP(...args), 'incomplete', 'Wasm rejected '+args.join('/'));
    assert.equal(offline(...args), 'incomplete', 'Offline rejected '+args.join('/'));
  }
  let valid = 0, stale = 0;
  for (const a of agreements) for (const p of options.party) for (const d of options.data)
    for (const h of options.authority) for (const access of options.access) for (const reason of options.reason) {
      const args = [a,p,d,h,access,reason];
      const key = args.join('/');
      if (access !== 'noncovered' && reason !== 'na') {
        assert.equal(Object.hasOwn(grid,key),false);
        reject(args);
        stale++;
      } else {
        assert.ok(Object.hasOwn(grid,key), 'Missing decision '+key);
        assert.equal(offline(...args), globalThis.screenDSP(...args), key);
        valid++;
      }
    }
  assert.equal(valid, 5000);
  assert.equal(stale, 9000);
  const facts = ['employment','covered','bulk','none','noncovered','controls'];
  reject([]);
  reject(facts.slice(0, 4));
  reject(facts.slice(0, 5));
  reject([...facts,'extra']);
  reject(['employment/covered',...facts.slice(2)]);
  reject(['toString']);
  reject(['__proto__']);
  for (const i of facts.keys()) reject(facts.with(i,'invalid'));
  console.log('Matched all 5,000 offline and WebAssembly results. Rejected 9,000 stale answers and invalid or missing inputs.');
}
compare().catch(err => {console.error(err); process.exitCode = 1;});
