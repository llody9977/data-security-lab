'use strict';
const arrangements={vendor:'Vendor',employment:'Employment',investment:'Investment',brokerage:'Data brokerage'};
// Facts use the same argument order as Screen in Go. The last three
// fields describe the scenario and link its legal basis.
const cisaExample5=notice+'#:~:text=Example%205%3A%20Same%20as%20Example%203';
const examples=[
 ['Cloud backup','vendor','covered','bulk','none','encrypted','na','A U.S. business uses a covered cloud provider to store encrypted backups. The company controls the keys. Assess access before counting encryption.','CISA example 1',notice],
 ['Medical IT support','vendor','covered','bulk','none','direct','na','A medical facility gives a covered IT vendor potential access to bulk U.S. patient data. The service contract is a vendor agreement.','DOJ 202.258(b)(2)',258],
 ['Board appointment','employment','covered','bulk','none','direct','na','A covered director could use board powers to obtain customers’ bulk financial data. Appointing a director can count as employment.','DOJ 202.217(b)(5)',217],
 ['Investor data rights','investment','covered','bulk','none','direct','na','A designated investor takes a minority stake and receives access rights to an app’s bulk U.S. user data. The passive investment exclusion does not apply.','DOJ 202.228(c)(2)',228],
 ['Licensing customer data','brokerage','covered','bulk','none','direct','na','A U.S. business licenses access to bulk U.S. data to a covered buyer that did not collect it directly. Assume this is a sale of data, outside the other three agreements.','Teaching example · 202.214',214],
 ['Genomic data hosting','vendor','covered','omic','none','direct','na','A covered provider could access bulk U.S. genomic data for a hosting service. The special prohibition takes priority over the usual restricted vendor path.','Teaching example · 202.303',303],
 ['International payments','vendor','covered','bulk','exempt','direct','na','Processing in a country of concern is ordinarily incident to and part of making payments to U.S. persons there. Only the qualifying activity is exempt. Compare domestic payments.','DOJ 202.505(b)(3)',505],
 ['Domestic payments','vendor','covered','bulk','none','direct','na','The same covered provider processes payments between U.S. persons in the U.S. with no relevant country involvement in those payments. This use falls outside the financial services exemption.','DOJ 202.505(b)(4)',505],
 ['Overseas ad exchange','brokerage','foreign','bulk','none','direct','na','A U.S. app provides bulk precise geolocation and advertising data to a foreign exchange that is not a covered person. A contractual restriction on onward brokerage is required.','DOJ 202.302(c)(2)',302],
 ['Office cleaning','vendor','covered','bulk','none','none','na','A service provider cleans a branch office. It has no logical or physical access to the covered data, even before applying security safeguards.','DOJ 202.258(b)(5)',258],
 ['U.S. SaaS provider','vendor','us','bulk','none','direct','na','The U.S. customer subscribes to a U.S. provider. If the provider separately grants its covered employee access to the data, assess that employment agreement separately.','Adapted from DOJ 202.230(b)(4)',230],
 ['Unknown support access','vendor','unknown','bulk','none','unknown','na','A software subscription includes support. The customer has not established which organizations or people could access bulk records. Identify the parties before classifying.','Teaching example · 202.201',201],
 ['IT support engineer','employment','covered','bulk','none','noncovered','controls','A U.S. clinic employs a covered person to support a system holding bulk patient data. The engineer sees job status only. Role permissions block patient records the support tools could otherwise retrieve.','Adapted from CISA example 5',cisaExample5],
 ['Encrypted backups','employment','covered','bulk','none','encrypted','na','A database administrator who is a covered person can copy encrypted backups of bulk U.S. financial records. A separate team controls the keys. The administrator cannot decrypt the backups.','Teaching example · 202.206',206],
 ['Synthetic test data','employment','covered','other','none','none','na','A developer works exclusively with invented test records unrelated to real people. The test workflow has no production connection, government-related data or qualifying specimens.','Teaching example · 202.249(b)(1)',249],
 ['SaaS production support','vendor','covered','bulk','none','direct','na','A U.S. customer uses a covered SaaS provider. Its support team can open identifiable patient records in production across a bulk dataset. Assess the provider agreement before granting that access.','Adapted from DOJ 202.258(b)(2)',258],
 ['Security log analysis','employment','covered','bulk','none','direct','na','A security analyst who is a covered person can read logs linking names and email addresses to IP addresses for 120,000 U.S. persons. The combined identifiers exceed the bulk threshold.','Teaching example · 202.212(c)(4)',212],
 ['Infrastructure engineer','employment','covered','bulk','none','unknown','na','An infrastructure engineer can sign in to a server holding bulk U.S. financial data but has no database permissions. It is unclear whether the engineer can copy disks, change records or restore backups.','Teaching example · 202.201',201]
];
const statuses={
 restricted:['Restricted','blue','lock'],brokerage:['Prohibited','red','stop'],omic:['Prohibited','red','stop'],
 onward:['Onward limits','amber','brokerage'],exempt:['Exempt','green','shield'],license:['Licensed','green','clipboard'],
 outside:['Outside scope','slate','compass'],review:['Needs review','amber','search']
};
const screenHelp={
 noAccess:'The work itself gives the party no way to obtain or affect covered data, even without relying on CISA safeguards.',
 noData:'The workflow has no qualifying data. If the system holds covered data hidden by permissions, change the data type and assess access separately.',
 domestic:'The direct recipient is a U.S. person who has not been designated. A different relationship in the same service can still be restricted.',
 otherParty:'The foreign recipient is neither a covered person nor a country of concern. This agreement does not involve data brokerage.'
};
function explain(key,agreement,party,data,authority,access,reason){
 const recipient=party==='covered'?'A covered person':'A country of concern';
 const what={bulk:'bulk U.S. sensitive personal data',government:'government-related data at any volume',omic:'bulk human ’omic data or qualifying specimens'}[data];
 const checkOther=['Check related arrangements','Review subcontractors, staff access, onward transfers and any knowing direction or evasion separately.'];
 const verify=['Verify the facts','Confirm the parties, access rights, data types, volumes and purpose.'];
 const hold=['Pause the affected activity','Do not grant access or rely on a pending application. Resolve the uncertainty first.'];
 const rejected=['Check the rejection deadline','If a U.S. person receives and affirmatively rejects a prohibited brokerage offer, report within 14 days of rejection unless federal law bars it.'];
 const law=clause;
 if(key==='restricted'){
  const blocked=access==='blocked'||reason==='controls';
  const accessWhy=blocked?recipient+' could otherwise access '+what+'. Blocking that access leaves the agreement in scope.':
    access==='encrypted'?recipient+' can handle encrypted copies of '+what+'. Encryption alone does not remove coverage.':
    access==='admin'?recipient+' can alter '+what+'. That counts as access even without reading the records.':
    recipient+' could access '+what+' under this agreement. The activity must meet the conditions below.';
  const test=blocked?'Check that the permitted work still succeeds while attempts to retrieve covered records fail, including through exports and APIs.':
    access==='encrypted'?'Check key custody. Verify that the party cannot request decryption or restore readable copies.':
    access==='admin'?'Test whether the role can alter, delete or redirect records through administrative tools.':
    'Test ordinary and administrative access with synthetic records. Record the results.';
  const refs=[law(201),law(401),law(1001),law(1002),law(1101)];
  if(blocked) refs.push(link(cisaExample5,'CISA example 5'),link(faq+'#page=26','DOJ FAQ 68'));
  if(access==='encrypted') refs.push(law(206));
  return ['restricted',accessWhy,[
    ['Map the data flow','Identify covered systems, parties and access paths.'+(agreement==='vendor'?' Verify the vendor’s identity.':'')],
    ['Apply CISA Section I','Meet organizational and system requirements. Assess the risk to the data.'],
    ['Protect the data under Section II','Prevent access to identifiable, linkable or unencrypted records, including data the party can decrypt with commonly available technology.'],
    ['Verify the safeguards',test],
    ['Meet DOJ obligations','Document due diligence, certify policies and records, arrange an independent annual audit and check reporting duties.']
  ],refs,window.offlineDSP?'#cisa':'cisa/','Explore CISA requirements'];
 }
 if(key==='brokerage'||key==='omic'){
 const om=key==='omic';
 return [key,om?'The special rule for bulk human ’omic data and qualifying specimens applies even to a service, job or investment.':'A U.S. person is brokering '+what+' to '+recipient.toLowerCase()+'.',[
 ['Stop the transfer','Security measures alone cannot authorize this transaction.'],
 ['Check legal authority','Only proceed within the terms of a valid exemption, license or other authorization.'],
 agreement==='brokerage'?rejected:['Check other duties','Keep the decision record and check applicable reporting obligations. The rejected-offer rule is specific to data brokerage.']
 ],[law(om?303:301),...(om&&agreement==='brokerage'?[law(301)]:[]),law(1104)],'#compare','Compare outcomes'];
 }
 if(key==='onward')return ['onward','The recipient is another foreign person. Brokerage is prohibited unless the onward-transfer and reporting conditions are met.',[
 ['Require a contract first','Prohibit onward brokerage of the same data to a country of concern or covered person.'],
 ['Report known or suspected breaches','Notify DOJ within 14 days of becoming aware of a known or suspected violation of that contract term.'],
 ['Check separate triggers','Keep the agreement and supporting records. Review any affirmative rejection of a prohibited brokerage offer under 202.1104.']
 ],[law(302),law(1104)],'#compare','Compare outcomes'];
 if(key==='exempt')return ['exempt','You indicated that a specific exemption covers this activity. The exemption extends only as far as its actual terms.',[
 ['Identify the provision','Document which exemption applies, its conditions and the qualifying purpose.'],
 ['Separate other uses','The qualifying activity alone does not trigger the restricted-transaction safeguards. Screen any secondary use separately.'],
 ['Check surviving duties','Some exemptions preserve reporting or other obligations. Read the exact provision before relying on it.']
 ],[link(cfr+'/subpart-E','28 CFR Part 202, Subpart E')],'#compare','Compare outcomes'];
 if(key==='license')return ['license','This assessment assumes a valid DOJ license covers the specific activity and parties. The license controls what may proceed.',[
 ['Read the authorization','Check the scope, duration, approved parties and terms for this activity.'],
 ['Follow each condition','Apply any required safeguards, recordkeeping and reporting conditions. A license does not waive unrelated duties.'],
 ['Review changes','Screen activity outside the license separately. Stop relying on an expired or revoked license.']
 ],[law(801),law(802),law(803)],'#compare','Compare outcomes'];
 if(screenHelp[key])return ['outside',screenHelp[key],[
 ['Document the boundary','Record what places this specific arrangement outside the direct transaction rules.'],
 checkOther,['Reassess changes','A different recipient, new permission or increase in data volume can change the result. Other applicable laws still apply.']
 ],[law(201),law(210),law(230)],'#compare','Compare outcomes'];
 const missing=[];
 if(party==='unknown') missing.push('who the other party is');
 if(data==='unknown') missing.push('which data and volumes are involved');
 if(access==='unknown') missing.push('whether the role can obtain or affect records');
 if(access==='noncovered'&&reason!=='controls') missing.push('why only non-covered data is available');
 if(authority==='unknown') missing.push('whether an exemption or license applies');
 const message=reason==='na'&&access==='noncovered'?'Choose what prevents access to the covered records. Seeing only non-covered data does not settle the question.':
   missing.length?'Confirm '+missing.join(' and ')+'.':'Confirm all selections before relying on this result.';
 return ['review',message,[
  hold,verify,['Check access paths','Review the job duties, administrative rights, logs, backups and exports. Ask counsel to resolve unclear coverage.']
 ],[law(201),law(205),law(211),link(faq+'#page=26','DOJ FAQ 68')],'#scope','Read the assumptions'];
}

// Classifying an arrangement and verifying compliance are separate tasks.
// Never treat the user's description of a safeguard as proof it works.
function assessment(kind,agreement,access,reason){
 const title=arrangements[agreement]+(agreement==='brokerage'?'':' agreement');
 const decision={
  restricted:['Conditional','Only as needed, with safeguards','Deny access or protect the data','Required','Due diligence, audit and records'],
  brokerage:['Stop','No access for this transfer','Do not transfer','Cannot authorize it','Check rejection reporting'],
  omic:['Stop','No access for this transfer','Do not transfer','Cannot authorize it','Check applicable reporting'],
  onward:['Conditional','Subject to the agreement','Limit onward brokerage','Not required under § 202.401','Contract and breach reporting'],
  exempt:['Within the exemption','Check the conditions','Only for the exempt activity','Check exemption terms','Check surviving duties'],
  license:['Within the license','Check license terms','Only as authorized','Check license terms','Duties apply unless waived'],
  outside:['Outside this rule','Check other obligations','Assess other uses separately','Not required for this activity','Check related arrangements'],
  review:['On hold','Confirm scope first','Do not grant new access','Undetermined','Undetermined']
 }[kind];
 const [permission,system,records,cisa,doj]=decision;
 const observed={direct:'Direct access',blocked:'Controls block access',encrypted:'Encrypted copies only',
  admin:'Can alter records',none:'No underlying access',unknown:'Unknown',
  noncovered:reason==='controls'?'Controls block access':reason==='inherent'?'No underlying access':'Reason unresolved'};
 const rows=[
  [title,permission],['System access',system],['Data access',records],
  ['CISA requirements',cisa],['DOJ obligations',doj],['Compliance','Not verified']
 ];
 const caution=kind==='restricted'&&access==='direct'?
   '<p class="pending">Do not allow access to unprotected covered records. The agreement can proceed only when all applicable conditions are met.</p>':'';
 const heading=kind==='restricted'?'<p class="access-basis">'+icon('shield')+'<span>'+observed[access]+' · Conditions still apply</span></p>':'';
 return heading+'<dl class="assessment">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+caution;
}

const accessNotes={
 direct:'The work can involve viewing, copying, receiving or releasing covered records.',
 blocked:'For example, role-based permissions prevent access that would otherwise be possible.',
 encrypted:'The party can handle encrypted copies but cannot decrypt them. Check keys and restore rights.',
 admin:'Changing, deleting or diverting records can count as access even without viewing them.',
 noncovered:'For example, the person sees job status but no customer records. Explain why below.',
 none:'Use only when the work gives no means of reaching or affecting the records, even without CISA safeguards.',
 unknown:'A login alone does not establish access. Check administrative tools, exports and backups.'
};
const reasonNotes={
 na:'Choose whether controls block access or the work itself provides no access.',
 controls:'The party could otherwise reach covered records. Role permissions or access control lists prevent it.',
 inherent:'The work gives no way to obtain or affect covered records, even without relying on security controls.',
 unknown:'Review what the role can do through the application, logs, exports and administrative tools.'
};
const sample=$('#sample');
examples.forEach(([name],i)=>sample.add(new Option(name,i)));
sample.add(new Option('Custom scenario','custom'));
sample.lastElementChild.disabled=true;
$('#agreements').innerHTML=Object.entries(arrangements).map(([v,s])=>'<label class="choice"><input type="radio" name="agreement" value="'+v+'"><span>'+icon(v)+s+'<b>'+icon('check')+'</b></span></label>').join('');
const fields=['party','data','authority','access','reason'].map(id=>$('#'+id));
const [,dataField,authorityField,accessField,reasonField]=fields;
let current=12,engine=null;

function apply(i){
 current=i;
 const ex=examples[i];
 $('input[value="'+ex[1]+'"]').checked=true;
 accessField.disabled=false;
 fields.forEach((field,n)=>{field.value=ex[n+2]});
 update();
}
function syncQuestions(){
 const noData=dataField.value==='other';
 $('#access-field').hidden=noData;
 if(noData) accessField.value='none';
 else if(accessField.disabled) accessField.value='unknown';
 accessField.disabled=noData;
 $('#data-note').textContent=noData?
  'This means the workflow contains no covered records. If permissions hide records, select their data type above.':
  'Include covered records even if permissions hide them from the other party.';
 $('#access-note').textContent=accessNotes[accessField.value]||'';
 const follow=!noData&&accessField.value==='noncovered';
 $('#reason-field').hidden=!follow;
 reasonField.disabled=!follow;
 if(!follow) reasonField.value='na';
 $('#reason-field').dataset.pending=String(follow&&reasonField.value==='na');
 $('#reason-note').textContent=follow?reasonNotes[reasonField.value]:'';
}
function update(){
 syncQuestions();
 const args=[$('#facts input:checked').value,...fields.map(f=>f.value)];
 const example=examples[current];
 const original=args.every((v,i)=>v===example[i+1]);
 sample.value=original?String(current):'custom';
 const reference=typeof example[9]==='number'?clause(example[9],example[8]):link(example[9],example[8]);
 const context=original?example[7]+' '+reference:
   'The result follows your selections. Reset to return to the '+example[0]+' example.';
 $('#case').innerHTML=icon('book')+'<div><h3>'+(original?example[0]:'Custom scenario')+'</h3><p>'+context+'</p></div>';
 if(!engine)return;
 const code=engine(...args);
 const [kind,reason,actions,refs,href,label]=explain(code,...args);
 const [name,tone,symbol]=statuses[kind];
 const result=$('#result');
 result.dataset.tone=tone;
 const panel=assessment(kind,args[0],args[4],args[5]);
 const pending=args[3]==='pending'?'<p class="pending">A pending application gives no permission. The underlying rules still apply.</p>':'';
 const steps=actions.map(([a,b])=>'<li><div><strong>'+a+'</strong><p>'+b+'</p></div></li>').join('');
 result.innerHTML=`<div class="outcome"><div class="outcome-copy" role="status" aria-atomic="true">
 <div class="eyebrow">Transaction classification</div><h2>${icon(symbol)} ${name}</h2><p>${reason}</p></div>
 <img src="${window.diagramURL||'diagram.svg'}" alt="" width="192" height="156"></div>
 <div class="next">${panel}${pending}
 <h3>What to do next</h3><ol>${steps}</ol>
 <a class="cta" href="${href}">${icon(kind==='restricted'?'shield':'list')}${label}</a>
 <div class="cites">${refs.join(' <span>·</span> ')}</div></div>`;
 $('#jump').textContent='View result · '+name;
 $('.mobile-result').hidden=false;
}
$('#reset').addEventListener('click',()=>apply(current));
sample.addEventListener('change',()=>{if(sample.value!=='custom') apply(Number(sample.value))});
$('#facts').addEventListener('change',ev=>{
 // A reason belongs only to the particular role, system and party being assessed.
 if(ev.target!==reasonField&&ev.target!==authorityField) reasonField.value='na';
 update();
});
window.addEventListener('pageshow',()=>update());
$('#comparison').innerHTML=[
 ['restricted','Vendor, employment or investment with covered access','Meet CISA requirements and all other applicable DOJ conditions.',0],
 ['brokerage','Brokerage to a covered person or country of concern, or the special ’omic rule','Stop unless a valid authorization or exemption applies.',4],
 ['onward','Brokerage providing access to another foreign person','Require the onward restriction and report suspected or known breaches.',8],
 ['exempt','An exemption covers the activity','Limit reliance to the qualifying use and check remaining duties.',6],
 ['license','An effective license covers the activity','Follow its scope, conditions and reporting terms.'],
 ['outside','A necessary element is absent','Confirm the facts and assess separate activities.',9],
 ['review','Material facts remain uncertain','Pause and establish the missing facts.',11]
].map(([k,t,a,i])=>'<div class="compare-row" data-tone="'+statuses[k][1]+'"><strong>'+statuses[k][0]+'</strong><span>'+t+'</span><span>'+a+'</span>'+(i===undefined?'<button data-help="authority">Details</button>':'<button data-example="'+i+'">Try example</button>')+'</div>').join('');
$$('[data-example]').forEach(b=>b.addEventListener('click',()=>{apply(+b.dataset.example);sample.focus();$('main').scrollIntoView()}));
function reveal(){const target=['#scope','#compare'].includes(location.hash)&&$(location.hash);if(target){target.open=true;target.scrollIntoView()}}
window.addEventListener('hashchange',reveal);
$('#result').addEventListener('click',ev=>{const a=ev.target.closest('a');if(a&&a.hash&&a.hash===location.hash)reveal()});
apply(current);
reveal();
async function loadLab(){
 if(window.offlineDSP){engine=window.offlineDSP;update();return}
 try{
 const go=new Go();
 const resp=await fetch('lab.wasm');if(!resp.ok)throw Error('Network');
 const {instance}=await WebAssembly.instantiate(await resp.arrayBuffer(),go.importObject);
 window.addEventListener('dspready',()=>{engine=window.screenDSP;update()},{once:true});
 await go.run(instance);
 }catch{engine=null;$('#result').innerHTML='<div class="loading"><h2>Could not load the rules</h2><p>Check your connection and reload the page in a browser that supports WebAssembly. The outcome comparison below is still available.</p></div>';}
}
loadLab();
