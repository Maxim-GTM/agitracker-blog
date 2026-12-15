import fs from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const rows=[
['best-token-budget-tools-ai-agents','TOKEN BUDGETS','Choose the control window.','An editorial token-window card separates input, output and request counters.'],
['ai-gateways-agent-cost-attribution','AGENT CHARGEBACK','Identity before allocation.','An allocation ledger separates agent, work and cost-basis columns.'],
['best-tools-shadow-mcp-server-governance','SHADOW MCP','Inventory. Review. Enforce.','An MCP configuration inventory lists app settings, local commands and remote URLs for review.'],
['best-mcp-gateways-per-tool-permissions','PER-TOOL PERMISSIONS','Authorize the actual action.','Three access decisions distinguish discovering tools, invoking a tool and acting on business data.'],
['best-tools-safe-ai-agent-rollouts','AGENT RELEASES','Expand with evidence.','A release-stage graphic separates policy, approval, cohort and outcome review.']
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const tx=(x,y,s,size=28,c='#edf8ee',w=600)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${w}" fill="${c}">${esc(s)}</text>`;
const box=(x,y,w,h,a,b)=>`<rect x="${x+7}" y="${y+7}" width="${w}" height="${h}" fill="#03f875"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#19291e" stroke="#edf8ee" stroke-width="2"/>${tx(x+20,y+48,a,29)}${tx(x+20,y+88,b,21,'#b9d0bd',400)}`;
const line=d=>`<path d="${d}" fill="none" stroke="#03f875" stroke-width="4"/>`;
function coverArt(i){
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#101713"/>`;
 const headings=[['Choose the','control window.'],['Identity before','allocation.'],['Find the configured','MCP connections.'],['Permission at','every boundary.'],['Expand the agent','with evidence.']];
 s+=tx(90,105,'AGI TRACKER',26,'#03f875',700)+tx(90,235,rows[i][1],23,'#b9d0bd',500)+tx(90,355,headings[i][0],63)+tx(90,435,headings[i][1],63);
 s+=`<path d="M90 730H1510" stroke="#728c78" stroke-width="2"/>`+tx(90,805,'BUYER CRITERIA  /  DOCUMENTED CAPABILITIES  /  OPERATING CONDITIONS',23,'#b9d0bd',500);
 const x=890,w=620;
 if(i===0){s+=`<rect x="${x}" y="225" width="${w}" height="420" fill="#19291e" stroke="#03f875" stroke-width="3"/>`+tx(x+30,282,'TOKEN WINDOW',26,'#03f875',700);for(const [n,a] of ['INPUT','OUTPUT','REQUESTS'].entries()){const y=335+n*92;s+=tx(x+30,y,a,21,'#b9d0bd')+`<rect x="${x+185}" y="${y-22}" width="390" height="27" fill="#304536"/><rect x="${x+185}" y="${y-22}" width="${[290,175,240][n]}" height="27" fill="#03f875"/>`;}s+=tx(x+30,605,'Identity  /  Period  /  Reset',24);}
 if(i===1){s+=`<rect x="${x}" y="220" width="${w}" height="440" fill="#19291e" stroke="#edf8ee" stroke-width="2"/>`+tx(x+30,280,'ALLOCATION LEDGER',27,'#03f875',700);s+=tx(x+30,340,'AGENT',19,'#b9d0bd')+tx(x+235,340,'WORK',19,'#b9d0bd')+tx(x+430,340,'BASIS',19,'#b9d0bd');for(let n=0;n<3;n++){const y=390+n*75;s+=`<path d="M${x+25} ${y-22}h565" stroke="#526c59"/>`+tx(x+30,y+10,['Support','Research','Operations'][n],22)+tx(x+235,y+10,['Task','Run','Attempt'][n],22)+tx(x+430,y+10,['Usage','Rate','Owner'][n],22,'#03f875');}s+=tx(x+30,625,'Trace the charge to its source.',23,'#b9d0bd',400);}
 if(i===2){s+=tx(x,250,'CONFIGURATION INVENTORY',26,'#03f875',700);for(let n=0;n<3;n++){const y=290+n*112;s+=`<rect x="${x}" y="${y}" width="${w}" height="88" fill="#19291e" stroke="#728c78" stroke-width="2"/>`+tx(x+24,y+36,['AI app settings','Local server command','Remote service URL'][n],25)+tx(x+24,y+66,'Source + timestamp + owner',19,'#b9d0bd',400)+`<rect x="${x+480}" y="${y+23}" width="112" height="39" fill="#03f875"/>`+tx(x+491,y+50,'REVIEW',19,'#101713',700);}s+=tx(x,680,'Configured is distinct from observed.',24,'#b9d0bd',400);}
 if(i===3){s+=tx(x,250,'ACCESS DECISIONS',27,'#03f875',700);for(let n=0;n<3;n++){const y=310+n*110;s+=`<circle cx="${x+35}" cy="${y+25}" r="27" fill="#03f875"/>`+tx(x+27,y+34,String(n+1),24,'#101713',700)+tx(x+92,y+20,['Discover','Invoke','Act'][n],31)+tx(x+92,y+57,['Visible tool catalog','Authenticated caller grant','Validated business scope'][n],23,'#b9d0bd',400);if(n<2)s+=`<path d="M${x+35} ${y+60}v30" stroke="#03f875" stroke-width="3"/>`;}}
 if(i===4){s+=tx(x,250,'RELEASE STAGES',27,'#03f875',700);for(let n=0;n<4;n++){const y=310+n*88;s+=tx(x,y,['Policy','Approval','Cohort','Outcome'][n],25)+`<rect x="${x+190}" y="${y-24}" width="420" height="30" fill="#253b2c"/><rect x="${x+190}" y="${y-24}" width="${90+n*100}" height="30" fill="#03f875"/>`;}s+=tx(x,680,'Promote or roll back deliberately.',24,'#b9d0bd',400);}
 return s+'</svg>';
}
function art(i,cover){if(cover)return coverArt(i);let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#101713"/>`;
 const [slug,label,title]=rows[i];s+=tx(80,90,label,26,'#03f875',700)+tx(80,170,title,56);
 if(i===0){s+=`<rect x="80" y="255" width="990" height="410" fill="none" stroke="#03f875" stroke-width="3"/>`+tx(115,310,'Shared gateway window',30,'#03f875')+tx(115,355,'Authenticated workload / elapsed period',23,'#b9d0bd',400)+box(135,415,395,150,'Agent run allowance','Requests + task progress')+box(610,415,395,150,'Per-request context','Count and validate inputs')+line('M1070 460h90')+box(1170,385,350,180,'Accepted outcome','Independent verification');}
 if(i===1){s+=box(80,275,380,135,'Stable agent identity','Owner + revision')+box(610,275,380,135,'Task and requests','All attempts retained')+box(1140,275,380,135,'Usage and price','Recorded cost basis')+line('M460 342h140M990 342h140M1330 420v80H800v30')+box(610,540,380,150,'Allocation ledger','Approved internal policy')+line('M600 615H470')+box(80,540,380,150,'Invoice reconciliation','Explain adjustments');}
 if(i===2){s+=box(80,270,430,125,'Configuration','Supported client settings')+box(80,445,430,125,'Process evidence','Observed endpoint activity')+box(80,620,430,125,'Network evidence','Inspected remote traffic')+line('M520 332h120v175h100M520 507h220M520 682h120V507')+box(750,425,350,160,'Review queue','Provenance + owner')+line('M1110 505h70')+box(1190,425,330,160,'Decision','Verify enforcement');}
 if(i===3){s+=box(80,330,430,180,'01 / Discovery','Which tools are visible?')+box(585,330,430,180,'02 / Runtime grant','May this caller invoke it?')+box(1090,330,430,180,'03 / Business rule','May it act on this record?')+line('M520 420h55M1025 420h55')+tx(80,640,'Admin RBAC controls configuration; runtime permission controls the action.',29,'#b9d0bd',400);}
 if(i===4){s+=box(80,315,330,155,'Content policy','Model + tool boundary')+box(450,395,330,155,'Action approval','Scoped operation')+box(820,475,330,155,'Limited cohort','Code + prompt + state')+box(1190,555,330,155,'Outcome review','Promote or roll back')+line('M410 390h20v80h20M780 470h20v80h20M1150 550h20v80h20');}
 s+=tx(80,830,cover?'AGI TRACKER  /  BUYER GUIDE  /  DECEMBER 2026':'Proposed decision boundary; verify the selected product and deployment.',24,cover?'#03f875':'#b9d0bd',500);return s+'</svg>';}
const tiles=[];
for(let i=0;i<rows.length;i++){
 const dir=new URL(`../src/content/blog/${rows[i][0]}/`,import.meta.url);let md=await fs.readFile(new URL('index.md',dir),'utf8');md=md.replace(/^coverAlt:.*$/m,`coverAlt: ${JSON.stringify(rows[i][3])}`);await fs.writeFile(new URL('index.md',dir),md);
 for(const kind of ['cover','figure']){const svg=art(i,kind==='cover');await fs.writeFile(new URL(kind+'.svg',dir),svg);await sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL(kind+'.png',dir)));}
 tiles.push({input:await sharp(fileURLToPath(new URL('cover.png',dir))).resize(640,360).toBuffer(),left:0,top:i*360});
}
await sharp({create:{width:640,height:1800,channels:3,background:'#101713'}}).composite(tiles).png().toFile('/tmp/agi-dec15-art-contact.png');
console.log('Rendered five cover/figure sets.');
