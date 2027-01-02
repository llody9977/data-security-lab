'use strict';
const $ = (query, root = document) => root.querySelector(query);
const $$ = (query, root = document) => [...root.querySelectorAll(query)];
const page = document.body.dataset.page;
const base = page === 'explorer' ? './' : '../';
const labPath=tab=>window.offlineDSP?'#'+tab:base+(tab==='explorer'?'':tab+'/');
function markTab(tab){
 for(const a of $$('nav a')){
  if(a.dataset.tab===tab)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
}
const paths = {
 vendor:'M3 21V5l11-2v18M14 8h7v13M1 21h22M7 8h3M7 12h3M7 16h3M17 12h1M17 16h1',
 employment:'M15.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a6 6 0 0 1 6-5h3a6 6 0 0 1 6 5v2',
 investment:'M3 19h18M5 16v-3m6 3V9m6 7v-6M4 9l6-5 4 2 6-4',
 brokerage:'M3 7h17l-4-4M21 17H4l4 4M20 7l-4 4M4 17l4-4',
 book:'M12 6C9 4 5 4 2 5v14q5-2 10 0 5-2 10 0V5c-3-1-7-1-10 1v13',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.1',
 down:'m6 9 6 6 6-6',
 shield:'M12 2 3.5 5.5v6q0 6.4 8.5 10.5 8.5-4.1 8.5-10.5v-6ZM8.5 12l2.5 2.5 4.5-5',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 warn:'m12 2 10 19H2ZM12 9v4m0 4v.15',
 cloud:'M7 19a5 5 0 0 1-1-9.9 6.5 6.5 0 0 1 12.7 1A4.5 4.5 0 0 1 18 19z',
 list:'M9 6h12M9 12h12M9 18h12M3 5l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3',
 library:'M4 3h13q2 0 2 2v16H6a3 3 0 0 1-3-3V5q0-2 1-2ZM4 17h15M8 8h7m-7 4h4',
 folder:'M3 20V5h7l2 3h9v12zM4 11h16',
 layers:'m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',
 x:'M5 5l14 14M5 19 19 5',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 clipboard:'M9 5H5v16h14V5h-4M9 3h6v4H9ZM8 13l3 3 5-5',
 monitor:'M2 4h20v13H2ZM8 21h8m-4-4v4',
 stop:'m8 3 8 0 5 5v8l-5 5H8l-5-5V8ZM8 12h8',
 filter:'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7Zm6 12h4v4h-4Z',
 check:'m4 12 5 5L20 6',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5Z'
};
function icon(n){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[n]+'"/></svg>'}
const cfr='https://www.ecfr.gov/current/title-28/chapter-I/part-202';
const cisaPdf='https://www.cisa.gov/sites/default/files/2025-01/Security_Requirements_for_Restricted_Transaction-EO_14117_Implementation508.pdf';
const notice='https://www.govinfo.gov/content/pkg/FR-2025-01-08/html/2024-31479.htm';
const faq='https://www.justice.gov/nsd/media/1415006/dl';
function link(url,text){return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'}
function clause(num,text){
 const id=parseInt(num);
 const part=id<300?'B':id<400?'C':id<500?'D':id<600?'E':id<800?'F':id<900?'H':id<1100?'J':id<1200?'K':'M';
 return link(cfr+'/subpart-'+part+'/section-202.'+num,text||'28 CFR 202.'+num);
}
const sourceList=[
 ['DOJ Data Security Program','Rules, guidance and the list of covered persons designated by DOJ.','https://www.justice.gov/nsd/data-security'],
 ['28 CFR Part 202','The binding definitions, prohibitions, restricted transactions, exemptions, licenses and compliance obligations.',cfr],
 ['CISA security requirements','January 2025 edition incorporated by 28 CFR 202.248. Definitions on p. 2, requirements on pp. 3–6.',cisaPdf+'#page=2'],
 ['CISA’s final notice','Official examples, rationale and changes from the proposal. See 90 FR 1528–1535.',notice],
 ['DOJ frequently asked questions','Interpretive guidance on access, mitigation, audits and reporting.',faq],
 ['Countries of concern','Use the current DOJ list in 28 CFR 202.601.',cfr+'/subpart-F/section-202.601']
];
const help={
 access:['What counts as access?',`<p>Check what the arrangement could let the party do with the data. This includes physical or logical access. Someone can copy, change, divert or release records even if they cannot read them on screen.</p>
 <h3>If only non-covered data is visible</h3>
 <p><strong>Security controls block access.</strong> For example, the employee can see job status. Role permissions keep them from opening patient records that the support tools could otherwise retrieve. The controls do not remove the agreement from scope.</p>
 <p><strong>The work itself gives no access.</strong> For example, an employee receives only equipment model numbers in a separate process. The work gives them no means to obtain or affect the patient records, even without relying on CISA safeguards.</p>
 <p><strong>Access is unclear.</strong> Check administrative tools, logs, exports, backups and who can direct a release. A login alone cannot settle the question. Review the design and permissions without disabling live controls.</p>
 <p>${clause(201)} · ${clause(210)} · ${link(notice+'#:~:text=Example%205%3A%20Same%20as%20Example%203','CISA example 5, 90 FR 1533')} · ${link(faq+'#page=26','DOJ FAQ 68')}</p>`],
 party:['Who is the other party?',`<p>Identify the party in this particular arrangement. Assess any access in the separate access question. For an employee, check the individual’s status. A person’s citizenship alone does not make them a country of concern.</p>
 <p><strong>Covered person.</strong> Consider designation, formation, ownership, principal place of business, employment or contracting relationships and primary residence as applicable. Citizenship alone does not establish covered status. A U.S. person can also be designated.</p>
 <p><strong>Other foreign person.</strong> A foreign person that is neither a covered person nor a country of concern. Separate rules apply to data brokerage.</p>
 <p>Screen each relationship separately. For example, a U.S. provider’s customer contract and its employment of a covered person can have different outcomes. Select “Party status is unclear” if you have not verified the person or organization.</p>
 <p>${clause(201)} · ${clause(211)} · ${clause(230)} · ${clause(601)}</p>`],
 data:['Which data is covered?',`<p><strong>Government-related data</strong> has no bulk minimum. Examples include precise location data for DOJ-listed areas and qualifying sensitive data marketed as linked to listed government personnel.</p>
 <p><strong>Bulk U.S. sensitive personal data</strong> uses the preceding 12 months. Aggregate transactions involving the same U.S. person and same foreign or covered person. For one category, count the people or devices, rather than rows.</p>
 <table><thead><tr><th>Data category</th><th>More than</th></tr></thead><tbody>${[['Human genomic','100 people'],['Other covered human ’omic','1,000 people'],['Biometric identifiers','1,000 people'],['Precise geolocation','1,000 devices'],['Personal health or financial','10,000 people'],['Covered personal identifiers','100,000 people']].map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')}</tbody></table>
 <p>Counts refer to U.S. persons or devices. For a mixed dataset, apply the combined-data test in 202.205(g). If a transaction includes bulk human ’omic data or specimens that can yield it, use the special option. Do not assume encryption or removing names takes data outside the rule.</p>
 <p>${clause(205)} · ${clause(206)} · ${clause(222)} · ${clause(303)}</p>`],
 authority:['Exemptions and licenses',`<p><strong>Exempt activity.</strong> Only the part that satisfies a specific provision of Subpart E qualifies. A financial institution can have both qualifying payment processing and unrelated services. Review each separately.</p><p>Exemptions address personal communications, informational materials, travel, U.S. government business, financial services, certain corporate group transactions, federal law or international agreements, certain investment reviews, telecommunications and specified health product or clinical activities.</p>
 <p><strong>License.</strong> A general or specific DOJ license covers only the activities and conditions it describes. A pending application gives no permission.</p><p>Choose a confirmed option only after reviewing the exact terms. If coverage is partial, isolate the remainder and screen it separately.</p>
 <p>${link(cfr+'/subpart-E','Subpart E · Exemptions')} · ${link(cfr+'/subpart-H','Subpart H · Licenses')}</p>`],
 arrangement:['How the four arrangements differ',`<p><strong>Vendor agreement.</strong> Goods or services provided for consideration. Cloud hosting and paid SaaS can qualify. ${clause(258)}</p>
 <p><strong>Employment agreement.</strong> Employment or a role on a board or committee can qualify. ${clause(217)}</p>
 <p><strong>Investment agreement.</strong> Acquiring interests or rights in a U.S. entity or real estate can qualify. An excluded passive investment must meet all applicable conditions. ${clause(228)}</p>
 <p><strong>Data brokerage.</strong> Selling or licensing data or a similar commercial transfer where the recipient did not collect or process it directly from the linked people. Vendor, employment and investment agreements are excluded from this definition. ${clause(214)}</p>`],
 sources:['Official sources',sourceList.map(([a,b,c])=>'<div class="source">'+link(c,a)+'<p>'+b+'</p></div>').join('')]
};
function header(){
 const home=labPath('explorer');
 const tabs=[['explorer','Transaction explorer'],['cisa','CISA requirements'],['doj','DOJ requirements']];
 const logo=window.markURL||base+'mark.svg';
 $('header').innerHTML=`<div class="wrap bar"><a class="brand" href="${home}"><img src="${logo}" alt="" width="34" height="36">Data Security Lab</a>
 <nav aria-label="Lab">${tabs.map(([id,label])=>`<a data-tab="${id}" href="${labPath(id)}">${label}</a>`).join('')}</nav>
 <button class="sources" data-help="sources">${icon('book')} Sources</button></div>`;
 markTab(page);
 $('footer').innerHTML=`<div class="wrap foot"><p>For education only. Ask your legal team to assess actual transactions. Use hypothetical facts only.</p><button data-help="sources">Official sources</button></div>`;
 const modal=document.createElement('dialog');
 modal.setAttribute('aria-labelledby','dialog-title');
 modal.innerHTML='<div class="modal-top"><h2 id="dialog-title"></h2><button aria-label="Close">'+icon('x')+'</button></div><div class="modal-body"></div>';
 document.body.append(modal);
 modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.modal-top button')) modal.close()});
 document.addEventListener('click',e=>{const t=e.target.closest('[data-help]');if(!t)return; const [title,content]=help[t.dataset.help];$('h2',modal).textContent=title;$('.modal-body',modal).innerHTML=content;modal.showModal();$('.modal-body',modal).scrollTop=0});
 $$('[data-ico]').forEach(t=>t.innerHTML=icon(t.dataset.ico));
}
header();
