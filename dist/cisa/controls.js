'use strict';
const groups=[
 ['Organization','I.A.','Section I · Required for covered systems'],
 ['System access & logs','I.B.','Section I · Required for covered systems'],
 ['Data risk assessment','I.C','Section I · Required assessment'],
 ['Data safeguards','II.','Section II · Select an effective combination'],
 ['28 CFR Part 202','202.','DOJ compliance requirements']
];
const groupOf=c=>groups.find(g=>c.id.startsWith(g[1]));
const introduction={id:'introduction',title:'Introduction'};
const dojOverview={id:'doj',title:'Overview'};
const isDOJ=c=>c===dojOverview||c.id.startsWith('202.');
const tabOf=c=>isDOJ(c)?'doj':'cisa';
const isOverview=c=>c===introduction||c===dojOverview;
const findControl=id=>id==='doj'?dojOverview:['cisa','introduction','verification'].includes(id)?introduction:
 controls.find(c=>c.id===(['I.A.1.a','I.A.1.b'].includes(id)?'I.A.1':id));
const routeTab=()=>/\/doj\/(?:index\.html)?$/.test(location.pathname)?'doj':'cisa';
const routeId=()=>location.hash.slice(1)||(window.offlineDSP?document.body.dataset.start:routeTab());
const reviewPath=c=>window.offlineDSP?'#'+c.id:labPath(tabOf(c))+(isOverview(c)?'':'#'+c.id);
let current=findControl(routeId()) || (page==='doj'?dojOverview:introduction);
let example='subscription';
const reviews=new Map(controls.map(c=>{
 const review=createReview(c);
 return [c.id,{review,state:review.initial()}];
}));
const nistPages={"PM-2":231,"PM-29":246,"SI-2":360,"SI-4":363,"SA-4":279,"SA-9":298,"PL-2":222,"CM-3":125,"CM-7(5)":133,"IR-8":185,"IA-2":159,"IA-5":165,"PS-4":251,"PS-5":252,"AU-5":95,"AU-11":104,"SC-7(5)":325,"IA-4":163,"AC-3":50,"RA-3":267,"RA-7":273,"SI-12":378,"SI-19":385,"SC-12":334,"SC-13":335,"SI-19(6)":387,"AC-6":63,"CA-2(3)":113,"CM-8":134};
function nistLink(id,label=id){
 return link('https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53r5.pdf#page='+nistPages[id],label);
}
const cases={
 subscription:['Hosted app','Check that the service and tenant integrations are approved for their intended use. For provider-managed hardware and software, use assessment results covering pre-deployment approvals and approved lists. The U.S. person remains responsible for maintaining the risk-informed allowlist.'],
 approvals:['Procurement and vendor review','An approved vendor may offer several products with different risks. Check whether your records identify which hardware or software is allowed on covered systems, for what use and on what risk basis. Trace a deployment back to its prior approval.'],
 connector:['New connector','A new connector will run on your covered server. Review its permissions and destinations, record approval and add it to the permitted list before deployment.'],
 update:['Routine update','CISA removed the proposed requirement to approve specific versions. A routine update does not automatically need separate version approval under I.A.6. Check for new software components and apply your own change policy.'],
 unrelated:['Unrelated tool','A staff lunch planner is separate from every covered system and supports no restricted transaction. This provision alone does not put the planner on a CISA allowlist. Check other company policies.']
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const openGroups=new Set(isOverview(current)?[]:[groupOf(current)[1]]);
function match(c,q){
 if(c===introduction)return introText.includes(q);
 if(c===dojOverview)return 'overview annual duties and retention periods doj compliance 28 cfr part 202'.includes(q);
 const terms=c.id==='I.A.1'?'manual risk-based sampling verification coverage automation omissions walkthrough attestation records confirm it':
  c.id==='I.A.3'?'KEV history No in-scope KEVs in period internet exposure internal-only 45-day deadline':
  c.id==='I.A.6'?'procurement third-party risk management TPRM hosted app':
  c.id==='I.C'?'PRAM Privacy Risk Assessment Methodology data map ID.RA-P1 ID.RA-P3 ID.RA-P4 ID.RA-P5':'';
 return JSON.stringify([c,groupOf(c)[0],terms,answers,c.checks.some(k=>k.testing)?'technical testing':'']).toLowerCase().includes(q);
}
function menu(){
 const q=$('#query').value.toLowerCase().trim();
 const doj=isDOJ(current),start=doj?dojOverview:introduction;
 const shown=controls.filter(c=>isDOJ(c)===doj&&match(c,q));
 const first=match(start,q)?`<a class="intro-item" href="#${start.id}" ${current===start?'aria-current="true"':''}>${icon('book')}${start.title}</a>`:'';
 const item=c=>'<a href="#'+c.id+'" '+(c===current?'aria-current="true"':'')+'><span>'+c.id+'</span>'+esc(c.title)+'</a>';
 const entries=doj?shown.map(item).join(''):groups.map(([title,id])=>{
 const options=shown.filter(c=>c.id.startsWith(id));if(!options.length)return '';
 return `<details data-id="${id}" ${openGroups.has(id)||q?'open':''}><summary>${title}<span class="count">${options.length}</span>${icon('down')}</summary>
 ${options.map(item).join('')}</details>`;
 }).join('');
 $('#catalogue').innerHTML=first+entries||`<p class="empty">No matching requirement. Try “${doj?'audit':'access'}” or a section number.</p>`;
 $$('#catalogue details').forEach(t=>t.addEventListener('toggle',()=>{if(!q&&t.isConnected){if(t.open)openGroups.add(t.dataset.id);else openGroups.delete(t.dataset.id)}}));
}
function source(c){
 if(isDOJ(c))return link(c.source,'28 CFR '+c.id);
 const pages=c.id==='II.B'?'pp. 5–6':'p. '+c.source;
 return link(cisaPdf+'#page='+c.source,'CISA '+c.id+' · '+pages);
}
const methods=[
 ['Examine','Review records, earlier test results or records shown during a live walkthrough. Check the system, scope and dates.'],
 ['Interview','Ask the application owner or vendor how the control works and clarify exceptions. Use the discussion to clarify the evidence. A statement alone cannot establish that a required record exists or a safeguard operates.'],
 ['Test','If records leave effectiveness unclear, ask an authorized team to compare actual and expected behavior. For provider-managed systems, seek relevant test results from the provider.']
];
const responses=[
 [answers.met,'Evidence supports the check. Keep the evidence for Satisfied (S). Asset inventory calls this “Records confirm it”.'],
 [answers.gap,'Evidence shows a required element is missing or deficient. Record Other than satisfied (O) and open a remediation issue. Mark a confirmed absence if relevant.'],
 [answers.limited,'The evidence cannot support a conclusion. Record Other than satisfied (O) and identify what is missing. This finding alone does not prove a deficiency.']
];
const applicability=[
 ['Mandatory','Escalate a confirmed gap to Legal and Compliance. Unless separately authorized, do not begin or continue the affected restricted activity while an applicable requirement is unmet.'],
 ['Conditional','Check the condition first. If it applies, assess the requirement as mandatory. Otherwise document why it does not apply.'],
 ['Choice of safeguards','CISA Section II permits a combination of safeguards. Assess their combined effectiveness. An unused option alone does not indicate a gap.'],
 ['Optional recommendation','Check for other obligations. If the measure is genuinely optional, review the risk and document the decision to improve the control or accept the risk.']
];
const saasScope='When does a SaaS arrangement fall in scope?';
const annualGuide='Annual reviews and log retention';
const introText=JSON.stringify([methods,responses,applicability,saasScope,annualGuide,'January 2025 software as a service provider evidence attestations external systems § 3.2.3.6 Introduction Security verification methodology CISA NIST SP 800-53A Rev. 5 § 3.2.4 organization-specific controls SP 800-37 verification coverage technical testing walkthrough risk-based sampling risk acceptance issue management does not exist pending full population']).toLowerCase();
const assessmentGuide='https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-53Ar5.pdf#page=';
function introductionPanel(){
 const nist=assessmentGuide;
 const rmf='https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-37r2.pdf';
 const dojGuide='https://www.justice.gov/opa/media/1396356/dl#page=';
 const rows=list=>list.map(([title,meaning])=>`<div><dt>${esc(title)}</dt><dd>${esc(meaning)}</dd></div>`).join('');
 return `<article class="card reader methodology">
  <div class="reader-top"><div class="eyebrow">Introduction</div>
   <h2>Security verification methodology</h2>
   <p><strong>CISA’s security requirements define what to verify.</strong> This lab adapts the assessment methods and findings from <strong>NIST SP 800-53A Rev. 5</strong>. Neither DOJ nor CISA requires this particular methodology.</p>
   <p class="small">${link(nist+'40','§ 3.2.4')} explains how to develop assessment procedures for organization-specific controls outside SP 800-53. The lab tailors its questions and suggested evidence to each applicable requirement.</p>
   <div class="refline"><a href="#I.A.1">Go to I.A.1 · Asset inventory</a> · <a href="#I.C">How to perform the data risk assessment</a></div>
  </div>
  <div class="reader-main">
   <h3>How to gather evidence</h3>
   <p>Choose the NIST methods that will give you enough evidence for each check. This lab suggests starting with examination.</p>
   <dl>${rows(methods)}</dl>
   <p class="method-tip"><strong>During a walkthrough</strong>, listening to an explanation is an interview. Inspecting entries or update history on a shared screen is examination. Reviewing a test report also counts as examination.</p>
   <h3>What to select</h3>
   <p>The form maps assessed checks to two NIST findings. Leave unfinished checks blank. Use <strong>Clear</strong> to reopen a check. Where a condition is stated, select <strong>Does not apply</strong> only if it is absent and document why. This gives no finding.</p>
   <dl>${rows(responses)}</dl>
   <p>For a record or policy check, missing evidence prompts a request for records. If a technical check is possible, the form asks <strong>What’s missing?</strong> Choose <strong>${followUps.records}</strong> to request missing documentation. Choose <strong>${followUps.testing}</strong> to request a technical check when existing records cannot establish effectiveness.</p>
   <a class="cta" href="#I.A.1">Open I.A.1 · Asset inventory</a>
   <h3>How CISA and DOJ fit together</h3>
   <p>${clause(401,'28 CFR § 202.401')} requires both the CISA security requirements and other applicable DOJ duties for restricted transactions. ${clause(248,'§ 202.248')} incorporates the January 2025 CISA edition. DOJ’s ${link(dojGuide+'17','Compliance Guide')} recommends regular testing and remediation.</p>
   <p>DOJ does not prescribe this form or a NIST rating scale. The answer labels, division of work and follow-up actions are local guidance. See <a href="${labPath('doj')}" data-tab="doj">DOJ requirements</a> for the independent audit, certifications, records and reporting.</p>
   <details><summary>${annualGuide}${icon('down')}</summary>
    <p><strong>CISA reviews.</strong> CISA recommends reviewing the <a href="#I.A.7">incident response plan</a> and <a href="#I.C">internal data risk assessment</a> annually. When using <a href="#II.A">minimization and masking</a>, review the written retention and deletion policy annually as required by II.A.1.</p>
    <p><strong>CISA logs.</strong> <a href="#I.B.3">I.B.3.a</a> requires secure central storage of collected logs for at least 12 months.</p>
   </details>
   <details><summary>${saasScope}${icon('down')}</summary>
    <p><strong>Check the arrangement.</strong> A paid software as a service (SaaS) subscription can be a vendor agreement. Assess the subscription separately from any employment or support arrangement. Identify the parties, the data and who could access it without security safeguards. Check exemptions and licenses in the <a href="${window.offlineDSP?'#explorer':'../'}">transaction explorer</a>.</p>
    <p><strong>Identify covered systems.</strong> If a transaction is restricted, identify which systems interact with covered data as part of that transaction, even when the data is encrypted. A hosted application can be in scope through a separate employment agreement even if the subscription itself is unrestricted.</p>
    <div class="refline">${clause(201,'§ 202.201 · Access')} · ${clause(210,'§ 202.210 · Covered transactions')} · ${clause(258,'§ 202.258 · Vendor agreements')} · ${link(cisaPdf+'#page=2','CISA · Covered systems')}</div>
   </details>
   <details><summary>How do I verify provider-managed controls?${icon('down')}</summary>
    <p><strong>Identify who operates each safeguard.</strong> Use contracts and service commitments to identify responsibilities. Check your own tenant settings, integrations and records directly. The U.S. person remains responsible for meeting the applicable requirements.</p>
    <p><strong>Use evidence the provider can share.</strong> Consider independent assessment results, a redacted report or an attestation explaining what was checked, how and with what results. Check reliability, service coverage, dates, exceptions and later changes. A contractual promise or certificate alone cannot prove performance.</p>
    <p><strong>Record what remains unknown.</strong> If the evidence does not answer the check, choose <strong>Insufficient evidence</strong> and request the missing information. Reserve <strong>Confirmed gap</strong> for a demonstrated failure. A provider’s refusal to share internal records does not make a requirement inapplicable.</p>
    <p>This lab adapts NIST SP 800-53A guidance on external systems. The evidence examples are practical options. DOJ’s independent audit duty remains separate.</p>
    <div class="refline">${link(nist+'39','§ 3.2.3.6 · External systems')} · ${link(nist+'38','§ 3.2.3.5 · Reusing results')} · ${clause(401,'§ 202.401(a)')}</div>
   </details>
   <details><summary>Coverage and sampling${icon('down')}</summary>
    <p>CISA I.A.1 covers all assets of the covered system. It does not prescribe a sample size or require manual testing of every asset. Reconcile complete records where practical. Review representative and higher-risk items in detail. Investigate exceptions and expand the review when needed.</p>
    <p>Record the method, system, dates, evidence, scope, sample rationale, exceptions and limitations in your review record. Check whether earlier reports still apply after changes.</p>
    <p>For <a href="#I.A.3">I.A.3</a>, an entirely internal covered system is outside all three checks, even if it has a KEV. If any component was internet-facing, review the exposed components. Where records show no applicable KEVs during the period, the lab records <strong>No cases to verify</strong> for timing and skips I.A.3.a. Still assess the process in I.A.3.b.</p>
   </details>
   <details><summary>Mandatory and optional measures${icon('down')}</summary>
    <dl>${rows(applicability)}</dl>
   </details>
   <details><summary>Issue management and risk acceptance${icon('down')}</summary>
    <p><strong>Risk acceptance cannot waive a mandatory requirement.</strong> In ${clause(401,'§ 202.401(c)(2), Example 2')}, the company’s belief that different safeguards were adequate did not authorize the transaction.</p>
    <p><strong>Confirmed gap.</strong> Contain the exposure, record the evidence and involve Legal and Compliance to assess any reporting duties. Assign an owner and due date, correct the gap and retest before closure.</p>
    <p><strong>Insufficient evidence.</strong> Assign an owner and due date to request records or technical testing. Reassess when the evidence arrives.</p>
    <p><strong>Discretionary or residual risk.</strong> Where obligations are met, an authorized decision-maker may document acceptance of remaining risk. Record the rationale, owner, monitoring and review date. Preserve the finding.</p>
   </details>
   <details><summary>Sources and scope${icon('down')}</summary>
    <p><strong>DOJ and CISA.</strong> The rule sets the conditions for authorization. DOJ provides compliance guidance. CISA Section I sets requirements for covered systems and Section II allows a choice of effective safeguards.</p>
    <div class="refline">${clause(401,'28 CFR § 202.401(a), (c)(2)')} · ${clause(1002,'§ 202.1002')} · ${link(dojGuide+'17','DOJ guide, IV.D, p. 17')} · ${link(dojGuide+'15','DOJ audit guidance, p. 15')} · ${link('https://www.govinfo.gov/content/pkg/FR-2025-01-08/html/2024-31486.htm','DOJ final rule, 90 FR 1697')} · ${link(cisaPdf+'#page=3','CISA I.A.1')} · ${link(cisaPdf+'#page=5','CISA Section II')}</div>
    <p><strong>NIST SP 800-53 Rev. 5.</strong> The SaaS notes draw on provider oversight and reuse of qualifying external assessments. The links on each requirement are related guidance. NIST references do not add DOJ or CISA obligations.</p>
    <div class="refline">${nistLink('SA-9','SA-9 · External services')} · ${nistLink('CA-2(3)','CA-2(3) · External assessments')}</div>
    <p><strong>NIST SP 800-53A Rev. 5.</strong> Section 3.2.4 directs assessors to use Chapter 2 when developing procedures for controls outside SP 800-53. CM-08 informs the inventory checks. NIST describes depth and coverage as basic, focused or comprehensive. These describe assessment effort, separate from the finding.</p>
    <div class="refline">${link(nist+'22','§ 2.4.2 · Methods')} · ${link(nist+'36','§ 3.2.3.1 · Choosing methods')} · ${link(nist+'38','§ 3.2.3.5 · Reusing results')} · ${link(nist+'40','§ 3.2.4 · Organization-specific controls')} · ${link(nist+'42','§ 3.3 · Findings')} · ${link(nist+'213','CM-08 · Inventory')} · ${link(nist+'725','Appendix C · Coverage')}</div>
    <p><strong>NIST SP 800-37 Rev. 2.</strong> The issue and risk guidance draws on remediation, action planning and risk response. The draft and follow-up process are local implementation choices.</p>
    <div class="refline">${link(rmf+'#page=85','Tasks A-5 and A-6 · Corrective action')} · ${link(rmf+'#page=91','Task R-3 · Risk response')}</div>
   </details>
  </div></article>`;
}
function frameworkLink(c){
 if(!c.framework)return '';
 const {type,codes,page}=c.framework;
 const privacy=type==='privacy';
 const url='https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.'+(privacy?'01162020':'29')+'.pdf#page='+page;
 const label=privacy?'NIST Privacy Framework 1.0':'NIST CSF 2.0';
 return '<p>CISA cites '+link(url,label)+' · '+esc(codes)+'</p>';
}
function referenceNotes(c){
 const refs=[];
 const id=c.id;
 if(!isDOJ(c))refs.push(clause(248,'DOJ § 202.248'),clause(401,'DOJ § 202.401(a)'));
 if(id==='I.A.1')refs.push(link(cisaPdf+'#page=3','CISA footnote 6'));
 if(id==='I.A.3')refs.push(link(notice+'#:~:text=Vulnerability%20Management%20(I.A.3)','CISA · Vulnerability management'));
 if(id==='I.A.6')refs.push(link(notice,'CISA final notice, I.A.6'),'<a href="#I.B.4">Network rules</a>');
 if(id==='I.B.5')refs.push(link(cisaPdf+'#page=3','CISA I.B · Physical and logical access'));
 if(id==='I.C')refs.push(link(notice+'#:~:text=documenting%20the%20assessment%20is%20not','CISA clarification · 90 FR 1534'));
 if(id==='II.A')refs.push(clause(205,'DOJ bulk thresholds'));
 if(id.startsWith('II.'))refs.push(link(cisaPdf+'#page=5','Section II · Combined protection'));
 if(id==='202.1002')refs.push(link(faq+'#page=32','DOJ FAQs 84–85'));
 if(id==='202.1101')refs.push(link(faq+'#page=34','DOJ FAQ 92'));
 if(id==='202.1103')refs.push(link(faq+'#page=33','DOJ FAQ 88'),link(cfr+'/subpart-L/section-202.1201','DOJ submission procedures'));
 const controls=(c.nist||[]).map(id=>nistLink(id,id==='SI-19(6)'?'SI-19(6) · Differential privacy':id));
 return `<details class="inv-guide"><summary>Sources and related guidance${icon('down')}</summary>
  <div class="refline">${[source(c),...refs].join(' · ')}</div>
  ${frameworkLink(c)}
  ${controls.length?`<p>Related NIST SP 800-53 Rev. 5 controls provide context. The CISA text determines the requirement.</p><div class="refline">${controls.join(' · ')}</div>`:''}
  ${c.saas||id==='I.A.6'?`<p>Provider guidance draws on NIST recommendations for external systems and reuse of reliable assessment results.</p>
  <div class="refline">${nistLink('SA-9','SA-9 · External services')} · ${nistLink('CA-2(3)','CA-2(3) · External assessments')} · ${link(assessmentGuide+'38','SP 800-53A § 3.2.3.5 · Evidence reuse')} · ${link(assessmentGuide+'39','SP 800-53A § 3.2.3.6 · External systems')}</div>`:''}
 </details>`;
}
function dojPanel(){
 return `<article class="card reader methodology">
  <div class="reader-top"><div class="eyebrow">28 CFR Part 202</div>
   <h2>Annual duties and retention periods</h2>
   <p>Review four obligations under the DOJ Data Security Program. Check which apply to the transaction and the U.S. person involved. Other duties may apply under ${link(cfr,'Part 202')}.</p>
  </div>
  <div class="reader-main">
   <h3>What to check and when</h3>
   <dl class="duties">
    <div><dt><a href="#202.1001">Due diligence</a><small>§ 202.1001</small></dt><dd>For restricted transactions, verify data flows and vendors. Each year, have the person responsible for compliance certify the written policies covering the compliance program and implementation of security requirements.</dd></div>
    <div><dt><a href="#202.1002">Independent audit</a><small>§ 202.1002</small></dt><dd>Arrange an audit for each calendar year with restricted transactions. It covers the preceding 12 months. The auditor delivers the report within 60 days of completion. Keep it for at least 10 years.</dd></div>
    <div><dt><a href="#202.1101">Transaction records</a><small>§ 202.1101</small></dt><dd>Generally keep records available for at least 10 years after each transaction subject to Part 202. For restricted transactions, also certify the completeness and accuracy of due diligence records annually.</dd></div>
    <div><dt><a href="#202.1103">Cloud reporting</a><small>§ 202.1103</small></dt><dd>For restricted cloud transactions, check whether a country of concern or covered person owns at least 25% of the U.S. person’s equity, directly or indirectly. Unless federal law prohibits filing, report qualifying transactions as of December 31 by the following March 1.</dd></div>
   </dl>
   <p class="method-tip"><strong>How the reviews connect.</strong> The independent audit examines restricted transactions, the compliance program and its implementation, relevant records and the CISA security requirements. The <a href="${reviewPath(findControl('I.C'))}">internal data risk assessment</a> is part of CISA I.C.</p>
   <h3>Using this review</h3>
   <p>Choose the conclusion supported by the records. Missing evidence calls for follow-up. A confirmed gap requires remediation. The lab’s findings do not certify compliance or replace an independent audit. The auditor must use a reliable methodology under ${clause(1002,'§ 202.1002(e)(5)')}.</p>
   <a class="cta" href="#202.1001">Review due diligence and certification</a>
  </div></article>`;
}
function riskGuide(){
 return `<details class="inv-guide risk-guide" open><summary>How to perform the data risk assessment${icon('down')}</summary>
   <p>CISA I.C defines what to assess. These steps adapt the NIST Privacy Framework and NIST’s optional Privacy Risk Assessment Methodology (PRAM). DOJ’s Compliance Guide addresses broader program risk.</p>
   <ol>
    <li><strong>Map the transaction</strong><p>Start with the parties and data flows identified during due diligence. Trace the covered data from collection to deletion. Include support tools, exports, backups and recovery. Identify who can access each copy.</p></li>
    <li><strong>Assess disclosure and harm</strong><p>For each access path, consider how likely disclosure is and how the data could be misused. Separately assess how likely harm is, who could be affected and how serious the consequences could be.</p></li>
    <li><strong>Evaluate the safeguards together</strong><p>Use permissions, data flows or provider assessments to determine whether covered persons or countries of concern could still access identifiable, linkable or unencrypted data, or decrypt it using commonly available technology. Check whether combining datasets could identify someone.</p></li>
    <li><strong>Explain the mitigation strategy</strong><p>Connect each access path to the safeguards that prevent exposure. For any gap, identify what must change and verify the fix. A low risk rating cannot justify prohibited access.</p></li>
   </ol>
   <p><strong>Practical review record.</strong> A short entry per access path can capture the disclosure and harm judgments, safeguards, evidence, unresolved questions and follow-up owner. I.C does not prescribe a template or scoring scale.</p>
   <div class="refline">${link(cisaPdf+'#page=4','CISA I.C')} · ${link(cisaPdf+'#page=5','CISA II')} · ${link('https://www.justice.gov/opa/media/1396356/dl#page=11','DOJ guide IV.B.1.i, pp. 11–12')} · ${link(faq+'#page=25','DOJ FAQs 65–66')} · ${link('https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.01162020.pdf#page=25','NIST ID.RA-P1, P3, P4 and P5')} · ${link('https://www.nist.gov/itl/applied-cybersecurity/privacy-engineering/collaboration-space/privacy-risk-assessment/tools','NIST PRAM worksheets')}</div>
  </details>`;
}
function detail(){
 if(isOverview(current)){
  $('#explanation').innerHTML=isDOJ(current)?dojPanel():introductionPanel();
  return;
 }
 const c=current, id=c.id,asset=id==='I.A.1',doj=isDOJ(c),allow=id==='I.A.6';
 const {review,state}=reviews.get(id);
 const scope=id.startsWith('II.')?`<p class="notice">Review this safeguard only if your organization uses it. Check the combined effectiveness of the selected safeguards under <a href="#I.C">I.C</a>. Leave unused safeguards unanswered and document your rationale.</p>`:
  id==='202.1103'?'<p class="notice">Check the cloud, ownership and federal-law conditions first. If the filing duty does not apply, document why and leave these questions unanswered.</p>':'';
 const guidance=asset?`<p class="inv-instruction">Review inventory records or relevant assessment results. For an interview or statement alone, or if you only know that the inventory exists, choose <strong>Insufficient evidence</strong>.</p>`:'';
 const terms=asset?`<details class="inv-guide inv-terms"><summary>What counts as an asset?${icon('down')}</summary>
  <p>CISA’s definition covers data, personnel, devices, systems and facilities that enable business operations. I.A.1 applies to assets of the covered system.</p>
  <p>Footnote 6 allows automated tracking of changes and separate inventories for different subsystems.</p>
  <div class="refline">${link(cisaPdf+'#page=2','CISA definitions, p. 2')} · ${link(cisaPdf+'#page=3','CISA footnote 6, p. 3')}</div>
 </details>`:'';
 const worked=allow?`<details class="inv-guide"><summary>When does the allowlist apply?${icon('down')}</summary><div class="try"><div class="row"><label for="apply-case">Situation</label><div class="pick"><select id="apply-case">${Object.entries(cases).map(([k,[title]])=>'<option value="'+k+'" '+(k===example?'selected':'')+'>'+title+'</option>').join('')}</select>${icon('down')}</div></div><p id="case-meaning" aria-live="polite">${esc(cases[example][1])}</p></div></details>`:'';
 $('#explanation').innerHTML=`<article class="card reader security-reader">
  <div class="reader-top"><div class="eyebrow">${doj?'DOJ':'CISA'} ${id} <span>·</span> ${groupOf(c)[0]}</div><h2>${esc(c.title)}</h2>
  <p>${esc(c.meaning)}</p><div class="refline"><strong>${doj?'DOJ duty':'Requirement'}</strong> ${source(c)}</div></div>
  <div class="reader-main">
   ${scope}
   ${id==='I.C'?riskGuide():''}
   ${id==='202.1101'?'<p class="inv-instruction">The <a href="#202.1002">annual independent audit</a> examines relevant transaction records and the CISA security requirements separately under § 202.1002(e)(3)–(4).</p>':''}
   <h3>${doj?'Compliance verification':'Security verification'}</h3>
   ${guidance}
   ${c.saas?`<aside class="service-note" aria-label="SaaS guidance">
    <h4>${icon('cloud')}For SaaS services</h4>
    <p>${esc(c.saas)}</p>
   </aside>`:''}
   <div id="control-review"></div>
   <p class="small">Answers stay in this tab until reload. This review does not certify compliance, send requests or file reports.</p>
   ${terms}${worked}${referenceNotes(c)}
   ${doj?'<button class="text-link" id="more-verify">Due diligence and audit explained</button><a class="text-link" href="#doj">Overview · Annual duties and retention</a>':'<a class="text-link" href="#introduction">Introduction · Verification methodology</a>'}
  </div></article>`;
 review.bind(state);
 if(doj)$('#more-verify').onclick=()=>{const el=$('#separate-duties');el.open=true;$('summary',el).focus();el.scrollIntoView({block:'start'})};
 if(allow)$('#apply-case').onchange=e=>{example=e.target.value;$('#case-meaning').textContent=cases[example][1]};
}

function renderCatalogue(){
 const doj=isDOJ(current), title=doj?'DOJ requirements':'CISA requirements';
 $('#requirements-title').textContent=title;
 $('#requirements-summary').textContent=doj?'Review due diligence, audits, transaction records and conditional reporting.':'See what CISA requires and how to check each safeguard in practice.';
 $('#separate-duties').hidden=!doj;
 $('#control-scope').hidden=doj;
 $('#query').placeholder=doj?'Find a DOJ requirement':'Find a CISA requirement';
 document.title=title+' · Data Security Lab';
 markTab(tabOf(current));
 menu();detail();
}
function selectControl(c){
 const switching=tabOf(c)!==tabOf(current);
 if(switching||!match(c,$('#query').value.toLowerCase().trim()))$('#query').value='';
 current=c;openGroups.clear();if(!isOverview(c))openGroups.add(groupOf(c)[1]);
 renderCatalogue();
 if(switching){
  $('#requirements-title').tabIndex=-1;
  $('#requirements-title').focus({preventScroll:true});
  window.scrollTo(0,0);
 }else{
  $('#explanation').focus({preventScroll:true});
  if(matchMedia('(max-width: 800px)').matches)$('#explanation').scrollIntoView();else if($('main:not([hidden])').getBoundingClientRect().top<0)$('main:not([hidden])').scrollIntoView();
 }
}
function syncReviewRoute(){
 const c=findControl(routeId());
 if(!c)return;
 // Preserve bookmarks from before the DOJ catalogue moved to its own URL.
 if(routeTab()!==tabOf(c))history.replaceState(null,'',reviewPath(c));
 if(current!==c)selectControl(c);
}
$('#query').addEventListener('input',menu);
$('#query').addEventListener('keydown',e=>{if(e.key==='Enter')$('#catalogue a')?.click()});
if(!window.offlineDSP){
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  const a=e.target.closest('a');
  if(!a||a.target||a.origin!==location.origin)return;
  const c=findControl(a.dataset.tab||a.hash.slice(1));if(!c)return;
  e.preventDefault();
  if(c!==current)history.pushState(null,'',reviewPath(c));
  selectControl(c);
 });
 window.addEventListener('popstate',syncReviewRoute);
 window.addEventListener('hashchange',syncReviewRoute);
 syncReviewRoute();
 renderCatalogue();
}
