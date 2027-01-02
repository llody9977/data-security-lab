'use strict';
// Bundle all three tabs with the Go decision table. No server, fetch, or
// WebAssembly support is needed to review the file locally.
const fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const cwd=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(cwd,'dist',file),'utf8').replaceAll('\r\n','\n');
const svg=file=>'data:image/svg+xml;base64,'+Buffer.from(read(file)).toString('base64');
const digest=src=>"'sha256-"+createHash('sha256').update(src).digest('base64')+"'";
const facts=execFileSync('go',['run','.'],{cwd,encoding:'utf8'}).trim();
assert.equal(Object.keys(JSON.parse(facts)).length,5000);
const css=read('style.css');
const bodies=['','cisa/'].map(dir=>'<main id="'+(dir?'cisa':'explorer')+'" '+(dir?'hidden ':'')+'class="wrap">'+
 read(dir+'index.html').split('<main id="main" class="wrap">')[1].split('</main>')[0].replaceAll('href="../"','href="#explorer"')+'</main>');
const src=[
 "'use strict';",
 'const results='+facts+';',
 'window.offlineDSP=(...values)=>{if(values.length!==6||values.some(v=>typeof v!=="string"||v.includes("/")))return "incomplete";const key=values.join("/");return Object.hasOwn(results,key)?results[key]:"incomplete"};',
 'window.diagramURL="'+svg('diagram.svg')+'";window.markURL="'+svg('mark.svg')+'";',
 read('base.js'),
 '(()=>{',read('explorer.js'), '})();',
 '(()=>{',read('cisa/content.js'),read('cisa/verification.js'),read('cisa/controls.js'),
 fs.readFileSync(path.join(__dirname,'review.js'),'utf8'), '})();'
].join('\n').replaceAll('\r\n','\n');
assert.ok(!src.includes('</script'));
new (require('node:vm').Script)(src);
const policy="default-src 'none'; script-src "+digest(src)+"; style-src "+digest(css)+"; img-src data:; base-uri 'none'; form-action 'none'";
const html=[
 '<!doctype html><html lang="en"><head><meta charset="utf-8">',
 '<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1">',
 '<meta http-equiv="Content-Security-Policy" content="'+policy+'">',
 '<title>Data Security Lab</title><link rel="icon" href="'+svg('mark.svg')+'">',
 '<style>'+css+'</style></head><body data-page="explorer">',
 '<a class="skip" href="#explorer">Skip to content</a><header></header>',
 '<noscript>Open the local file with JavaScript enabled.</noscript>',
 ...bodies,'<footer></footer><script>'+src+'</script></body></html>'
].join('\n');
fs.mkdirSync(path.join(cwd,'review'),{recursive:true});
fs.writeFileSync(path.join(cwd,'review','data-security-lab.html'),html);
console.log('Built review/data-security-lab.html');
// Direct entry points use the same application, including the review state logic.
for(const [file,route] of [['cisa-requirements.html','introduction'],['asset-inventory.html','I.A.1'],['doj-requirements.html','doj']]){
 fs.writeFileSync(path.join(cwd,'review',file),
  html.replace('<body data-page="explorer">','<body data-page="explorer" data-start="'+route+'">'));
 console.log('Built review/'+file);
}
