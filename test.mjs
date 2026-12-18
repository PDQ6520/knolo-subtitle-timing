import {readFileSync as read} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {diagnose} from './triage.mjs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const digest=createHash('sha256').update(read('skills.v5')).digest('hex');
assert.equal(digest,'835c218fd6fe00b516e7fdf9d968529d1f23b15416738ba6d35141e86a5c7145');
for (const name of ['uniform','drift','splice']){
 const text=read('skills/'+name+'/SKILL.md','utf8');
 const [ref,cand]=Array.from(text.matchAll(/\[[\d, ]+\]/g),m=>JSON.parse(m[0]));
 const diff=cand.map((x,i)=>x-ref[i]);
 if(name==='uniform')assert.deepEqual(cand.map(x=>x-240),ref);
 if(name==='drift')assert.deepEqual(cand.map(x=>Math.round(1000+(x-1000)/1.02)),ref);
 if(name==='splice')assert.deepEqual(diff,[0,0,550,550,550]);
 const file=JSON.parse(read(name+'.json'));
 assert(file.redacted && file.receipt.hitCount===1 && file.receipt.match==='all');
 for(const op of ['verify','cite']){
  const result=JSON.parse(execFileSync('knolo',['receipt',op,name+'.json','--pack','skills.v5']));
  assert.deepEqual(result,JSON.parse(read(name+'.'+op+'.json')));
  if(op==='verify')assert.equal(result.ok,true);
 }
 console.log(name,diff,'OK');
 assert.equal(diagnose(ref,cand).rule,name);
 const out=execFileSync(process.execPath,['triage.mjs'],{input:JSON.stringify([ref,cand])});
 assert.equal(JSON.parse(out).citation.pack.byteSha256,digest);
}
let seed=42;
const draw=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n);
for(let i=0;i<250;i++){
 let x=1000+draw(200);
 const ref=Array.from({length:8},()=>x+=1000+draw(500));
 const shift=(i%2?1:-1)*(40+draw(600));
 const rate=(i%2?1:-1)*(0.01+draw(30)/1000);
 const jitter=()=>draw(3)-1;
 const shifted=ref.map(t=>t+shift+jitter());
 assert(Math.abs(diagnose(ref,shifted).shiftMs+shift)<=1);
 const drift=ref.map(t=>Math.round(t+shift+rate*(t-ref[0]))+jitter());
 const d=diagnose(ref,drift);
 assert.equal(d.rule,'drift');
 assert(ref.every((t,k)=>Math.abs(d.to+(drift[k]-d.from)*d.scale-t)<=5));
 const cut=2+draw(5);
 const jump=ref.map((t,k)=>t+(k>=cut?200:0)+jitter());
 assert.equal(diagnose(ref,jump).afterCue,cut);
 const outlier=ref.map((t,k)=>t+(k===3?100:0));
 assert.equal(diagnose(ref,outlier).action,'hold');
}
const a=[100,2100,4100,6100,8100,10100];
for(const bad of [null,[],a.slice(1),[...a].reverse(),[...a.slice(0,-1),NaN],[...a.slice(0,-1),8100]])assert.equal(diagnose(a,bad).action,'hold');
assert.equal(diagnose(a,a).action,'keep');
console.log('1000 seeded comparisons and 7 input controls passed');
