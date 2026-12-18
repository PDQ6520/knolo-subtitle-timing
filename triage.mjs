import {readFileSync} from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const hold=reason=>({action:'hold',reason});
export function diagnose(ref,seen) {
 if (![ref,seen].every(xs=>Array.isArray(xs)&&xs.length>=5&&xs.length<=5000&&
    xs.every((v,i)=>Number.isSafeInteger(v)&&v>=0&&v<86400000&&(!i||v>xs[i-1])))) return hold('invalid or insufficient anchors');
 if(ref.length!==seen.length)return hold('unpaired anchors');
 const diff=seen.map((v,i)=>v-ref[i]);
 const n=ref.length;
 const span=ref[n-1]-ref[0];
 const growth=diff[n-1]-diff[0];
 if(span<4000)return hold('short baseline');
 if(Math.max(...diff)-Math.min(...diff)<=4){
    const median=[...diff].sort((a,b)=>a-b)[Math.floor(n/2)];
    if(Math.abs(median)<=4)return {action:'keep'};
    if(seen[0]-median<0)return hold('negative start');
    return {action:'preview shift',rule:'uniform',shiftMs:-median};
 }
 const split=diff.findIndex(v=>Math.abs(v-diff[0])>4);
 if(split>=2&&split<=n-2&&Math.abs(growth)>=40&&diff.slice(split).every(v=>Math.abs(v-diff[n-1])<=4))
    return {action:'hold',rule:'splice',afterCue:split};
 if(Math.abs(growth)<40||Math.abs(growth)>span*0.05)return hold('uncertain rate');
 if(ref.some((t,i)=>Math.abs(diff[i]-diff[0]-growth*(t-ref[0])/span)>4))return hold('inconsistent residuals');
 return {action:'preview rate',rule:'drift',from:seen[0],to:ref[0],scale:span/(span+growth)};
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
 const [ref,seen]=JSON.parse(readFileSync(0,'utf8'));
 const decision=diagnose(ref,seen);
 if(decision.rule){
  process.chdir(fileURLToPath(new URL('.',import.meta.url)));
  const r=decision.rule;
  const expected={uniform:'uniform offset',drift:'linear drift',splice:'abrupt splice'};
  const b=JSON.parse(readFileSync(r+'.json'));
  if(b.receipt.query!==expected[r]||!b.redacted)throw Error('Unexpected evidence');
  const pin=createHash('sha256').update(readFileSync('skills.v5')).digest('hex');
  if(pin!=='835c218fd6fe00b516e7fdf9d968529d1f23b15416738ba6d35141e86a5c7145')throw Error('Unknown pack');
  const op=verb=>JSON.parse(execFileSync('knolo',['receipt',verb,r+'.json','--pack','skills.v5']));
  if(!op('verify').ok)throw Error('Verification failed');
  decision.citation=op('cite');
 }
 console.log(JSON.stringify(decision,null,2));
}
