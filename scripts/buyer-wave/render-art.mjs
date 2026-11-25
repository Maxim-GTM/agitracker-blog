import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const root=path.resolve(import.meta.dirname,'../..');
const meta=JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'metadata.json'),'utf8'));
const details={
AG02:[['Task registry','Business task + run IDs'],['Bifrost records','Models, usage and attempts'],['Cost ledger','Provenance + reconciliation'],['Verified outcome','Accepted-task denominator']],
AG03:[['Caller identity','Reader / editor fixtures'],['Upstream account','Own credential + session'],['Bifrost discovery','Catalog + permitted scope'],['Execution check','Allowed and denied probes']],
AG04:[['OpenAPI source','Version + chosen operations'],['Generated tools','Schema + auth + base URL'],['Bifrost MCP','Approved caller tool surface'],['Task verifier','HTTP mapping + true result']],
AG05:[['Frozen task set','Inputs, tools and rubric'],['Bifrost candidates','Versioned model routes'],['Paired executions','Same start state + repeats'],['Release scorecard','Outcome + cost + time']],
AG06:[['Approved catalog','Actual serialized definitions'],['Scope candidate','Broad or task-relevant'],['Interface candidate','Ordinary calls / Code Mode'],['Complete task','Context + work + result']],
AG07:[['Task fixtures','Fixed inputs + task rubric'],['Bifrost routes','Fixed baselines + router'],['Retained evidence','Actual path + all task cost'],['Release decision','Quality + policy + latency']],
AG08:[['Known checkpoint','State + approval + task ID'],['Controlled failure','Verified trigger + request'],['Bifrost recovery','Observed alternate path'],['Independent check','Action effect + task result']],
AG09:[['Tool-heavy fixture','Lookup / join / aggregation'],['Matched authority','Same allowed operations'],['Two interfaces','Direct calls / Code Mode'],['Task evidence','Full context + true output']],
AG10:[['Task registry','task_id + run_id'],['Bifrost export','request_ref + raw scope'],['Versioned adapter','Join + dedupe + reconcile'],['Evaluation table','Outcome + cost provenance']],
AG11:[['Fixed candidate','One declared model path'],['Router candidate','Classifier + target models'],['Paired task set','Same fixtures + authority'],['Policy decision','Success + total economics']],
AG12:[['Identity + policy','Approved business authority'],['Tool scope','Broad approved / subset'],['Orchestration','Direct tools / Code Mode'],['Verified work','Same outcome contract']],
AG13:[['Agent harness','Task + checkpoint owner'],['Bifrost boundary','Caller scope + discovery'],['MCP services','Upstream tool contracts'],['Business system','Independent action truth']],
AG14:[['All task work','Requests + tools + repeats'],['Declared cost','Basis + category scope'],['Accepted outcomes','Independent verification'],['Task economics','Cohort cost / completions']],
AG15:[['Session identity','Caller + session mapping'],['Eligible routes','Current policy constraints'],['Bifrost affinity','Observed provider + key'],['Task continuity','Harness checkpoint + result']],
AG16:[['Request evidence','Bifrost trace references'],['Action evidence','Operation + artifact'],['Business truth','Independent state read'],['Verification','Versioned task rubric']],
AG17:[['Task contract','Outcome + authority'],['Acceptance cases','Normal / denial / recovery'],['Retained proof','Routes + state + cost'],['Owner sign-off','Approved version + scope']],
AG18:[['Policy change','Approved before / after'],['Identity fixtures','Caller + upstream account'],['Discovery + calls','Allowed + denied probes'],['Release evidence','Catalog + effect + owner']]
};
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function lines(s,max){const a=[];let l='';for(const w of s.split(' ')){if((l+' '+w).trim().length>max){a.push(l);l=w;}else l=(l+' '+w).trim();}if(l)a.push(l);return a;}
const txt=(x,y,s,size=24,fill='#16151b',weight=500)=>`<text x="${x}" y="${y}" font-family="DejaVu Sans,Arial,sans-serif" font-size="${size}" fill="${fill}" font-weight="${weight}">${esc(s)}</text>`;
for(const [id,m] of Object.entries(meta)){
 if(!details[id])continue;
 const dir=path.join(root,'src/content/blog',m.slug);
 const rawTitle=m.title.replace(/^Best /,'').replace(/^How to /,''); const title=rawTitle[0].toUpperCase()+rawTitle.slice(1);
 const cover=`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#f2eee6"/><rect x="42" y="40" width="1116" height="550" fill="none" stroke="#16151b" stroke-width="3"/><rect x="42" y="40" width="1116" height="66" fill="#16151b"/>${txt(66,83,'AGI TRACKER  /  BUYER FIELD GUIDE',22,'#f2eee6',700)}${txt(1090,83,id,20,'#baacff',700)}${lines(title,35).map((l,i)=>txt(75,178+i*59,l,46,'#16151b',750)).join('')}<rect x="75" y="450" width="1050" height="95" fill="#b8a6f0" stroke="#16151b" stroke-width="3"/>${txt(100,486,m.visual,22,'#16151b',750)}${txt(100,524,m.flow,24,'#16151b',500)}</svg>`;
 await sharp(Buffer.from(cover)).png().toFile(path.join(dir,'cover.png'));
 const nodes=details[id];
 const figure=`<svg width="1600" height="760" xmlns="http://www.w3.org/2000/svg"><rect width="1600" height="760" fill="#f2eee6"/>${txt(65,88,m.visual+' / EVIDENCE MAP',36,'#16151b',750)}${txt(65,137,'Proposed evaluation architecture. Each boundary keeps its own evidence.',26)}${nodes.map((n,i)=>{const x=65+i*385;return `<rect x="${x+7}" y="246" width="335" height="250" fill="#16151b"/><rect x="${x}" y="239" width="335" height="250" fill="${i===1?'#b8a6f0':'#fffdf6'}" stroke="#16151b" stroke-width="3"/>${txt(x+24,285,'0'+(i+1),24,'#5c4697',750)}${lines(n[0],21).map((l,j)=>txt(x+24,338+j*38,l,28,'#16151b',750)).join('')}${lines(n[1],24).map((l,j)=>txt(x+24,425+j*30,l,21)).join('')}${i<3?`<path d="M ${x+345} 365 h 30" stroke="#16151b" stroke-width="4"/><path d="M ${x+365} 357 l 10 8 -10 8" fill="none" stroke="#16151b" stroke-width="4"/>`:''}`;}).join('')}<rect x="65" y="562" width="1470" height="112" fill="#16151b"/>${txt(95,608,'ACCEPTANCE RULE',22,'#b8a6f0',750)}${txt(95,647,'Retain source references, verify the task independently, record the accountable owner.',26,'#f2eee6')}</svg>`;
 await sharp(Buffer.from(figure)).png().toFile(path.join(dir,'figure.png'));
 const f=path.join(dir,'index.md');let body=fs.readFileSync(f,'utf8');
 if(!body.includes('](./figure.png)'))body=body.replace('\n## Buyer evaluation notebook\n',`\n![${m.visual}: ${nodes.map(n=>n[0]).join(' to ')}.](./figure.png)\n\n## Buyer evaluation notebook\n`);
 fs.writeFileSync(f,body);
}
console.log('Rendered 17 covers and 17 explanatory figures.');
