import fs from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const dir=new URL('../src/content/blog/mcp-gateways-tool-context-reduction/',import.meta.url);
const tx=(x,y,s,z=28,c='#edf8ee',w=600)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const rect=(x,y,w,h,c='#19291e',stroke='#edf8ee')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${stroke}" stroke-width="2"/>`;
const base=()=>`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#101713"/>`;
let cover=base()+tx(80,100,'AGI TRACKER / MCP BUYER GUIDE',25,'#03f875')+tx(80,265,'Find the tools.',78)+tx(80,365,'Keep the outcome.',78)+tx(80,455,'Scope • Search • Orchestrate',31,'#b9d0bd');
cover+=tx(930,170,'FROM CATALOG TO CANDIDATES',23,'#03f875');
for(let i=0;i<8;i++)cover+=rect(940+(i%2)*250,220+Math.floor(i/2)*72,225,48,'#253b2c','#526c59')+tx(956+(i%2)*250,252+Math.floor(i/2)*72,['CRM lookup','Send alert','List invoices','Read tickets','Refund order','Get balance','Create task','Update owner'][i],21,'#b9d0bd',400);
cover+=`<path d="M1180 520v65m-13-13 13 13 13-13" fill="none" stroke="#03f875" stroke-width="4"/>`;
for(let i=0;i<3;i++)cover+=rect(930+i*175,625,155,72,'#03f875','#03f875')+tx(945+i*175,670,['SEARCH','SCHEMA','CALL'][i],23,'#101713');
cover+=`<path d="M80 755H1520" stroke="#526c59"/>`+tx(80,820,'Measure complete cost per accepted result.',31,'#b9d0bd')+'</svg>';
let fig=base()+tx(80,100,'MCP CONTEXT CONTROL',26,'#03f875')+tx(80,180,'Four decisions, one complete task.',54);
const a=[['01 / SCOPE','Allowed catalog','Identity + policy'],['02 / DISCOVER','Relevant candidates','Lexical or semantic'],['03 / LOAD','Required interfaces','Schemas + docs'],['04 / EXECUTE','Accepted result','Calls or code']];
for(let i=0;i<4;i++){const x=80+i*385;fig+=rect(x+7,337,345,220,'#03f875','#03f875')+rect(x,330,345,220)+tx(x+20,380,a[i][0],23,'#03f875')+tx(x+20,438,a[i][1],28)+tx(x+20,493,a[i][2],23,'#b9d0bd',400);if(i<3)fig+=`<path d="M${x+355} 440h25" stroke="#03f875" stroke-width="4"/>`;}
fig+=tx(80,665,'Discovery reduces exposure; authorization still governs execution.',32,'#edf8ee')+tx(80,735,'Count search, documentation, output, retries and successful completion.',27,'#b9d0bd',400)+tx(80,830,'Mechanism map / Verify behavior in the selected product and release.',22,'#03f875')+'</svg>';
for(const [n,s] of [['cover',cover],['figure',fig]]){await fs.writeFile(new URL(n+'.svg',dir),s);await sharp(Buffer.from(s)).png().toFile(fileURLToPath(new URL(n+'.png',dir)));}
console.log('Rendered updated cover and mechanism figure.');
