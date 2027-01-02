'use strict';

// Check the local HTTP build and leave it running only when explicitly requested.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const root = path.join(__dirname, '..');
const server = spawn(process.execPath,['tools/preview.cjs'], {
  cwd:root, windowsHide:true, stdio:['ignore','pipe','inherit']
});
const serving = process.argv.includes('--serve');
const deadline = setTimeout(() => {
  console.error('Local preview server did not respond in time.');
  server.kill();
  process.exitCode=1;
}, 20000);
async function test() {
  const first = await Promise.race([
    once(server.stdout,'data'),
    once(server,'exit').then(()=>{throw Error('Preview process stopped before startup');})
  ]);
  const url = first[0].toString().trim().split(' ').pop();
  assert.equal(url, 'http://127.0.0.1:'+(process.env.PORT||4197)+'/data-security-lab/');
  const assets = ['', 'cisa/', 'doj/', 'lab.wasm', 'wasm_exec.js', 'go-LICENSE.txt', 'mark.svg',
    'diagram.svg','base.js','style.css','explorer.js','cisa/content.js','cisa/verification.js','cisa/controls.js'];
  for (const asset of assets) {
    const r = await fetch(url+asset, {signal:AbortSignal.timeout(3000)});
    assert.equal(r.status, 200, asset);
    const filename = asset===''||asset.endsWith('/')?asset+'index.html':asset;
    const bytes = Buffer.from(await r.arrayBuffer());
    assert.ok(bytes.equals(fs.readFileSync(path.join(root,'dist',filename))),filename);
    if (asset==='lab.wasm') {
      assert.equal(r.headers.get('content-type'), 'application/wasm');
      assert.equal(WebAssembly.validate(bytes),true);
    }
    if (!asset) assert.match(bytes.toString(),/Access to non-covered data only/);
    if(asset==='doj/'||asset==='cisa/'){
      assert.ok(bytes.toString().includes('data-page="'+asset.slice(0,-1)+'"'));
      assert.match(bytes.toString(),/src="\.\.\/cisa\/controls\.js"/);
    }
  }
  assert.equal((await fetch(url+'engine.go')).status,404);
  assert.equal((await fetch(url,{method:'POST'})).status,405);
  console.log('All three pages and '+(assets.length-3)+' assets match the local build.');
  if (serving) console.log('Serving '+url);
}
test().catch(error=>{
  console.error(error);
  process.exitCode=1;
}).finally(()=>{
  clearTimeout(deadline);
  if(!serving||process.exitCode) server.kill();
});
