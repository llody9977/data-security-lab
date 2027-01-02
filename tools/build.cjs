'use strict';
const fs=require('node:fs'), path=require('node:path'), {execFileSync}=require('node:child_process');
const cwd=path.resolve(__dirname,'..');
const env={...process.env,GOOS:'js',GOARCH:'wasm',CGO_ENABLED:'0'};
const goroot=execFileSync('go',['env','GOROOT'],{cwd,env,encoding:'utf8'}).trim();
execFileSync('go',['build','-trimpath','-buildvcs=false','-ldflags=-s -w','-o','dist/lab.wasm','.'],{cwd,env,stdio:'inherit'});
for(const [src,out] of [['lib/wasm/wasm_exec.js','wasm_exec.js'],['LICENSE','go-LICENSE.txt']]){
 fs.copyFileSync(path.join(goroot,src),path.join(cwd,'dist',out));
}
// Both URLs use the same reader so switching between catalogues preserves answers.
const reader=fs.readFileSync(path.join(cwd,'dist/cisa/index.html'),'utf8');
fs.mkdirSync(path.join(cwd,'dist/doj'),{recursive:true});
fs.writeFileSync(path.join(cwd,'dist/doj/index.html'),reader.replaceAll('CISA requirements','DOJ requirements').replace('data-page="cisa"','data-page="doj"'));
