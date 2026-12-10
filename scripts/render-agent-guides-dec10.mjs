import fs from 'node:fs/promises';
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const items=[
['portable-agent-context-interoperability-pledge','PORTABLE CONTEXT','Carry the context forward.',['Context pack','Agent host A','Agent host B'],['Version + owner','Shared sources','Verified behavior'],'Three panels show a versioned context pack, agent host A and agent host B.'],
['durable-agents-agentcore-session-recovery','DURABLE EXECUTION','Resume the accepted work.',['Task ledger','New worker','Business effect'],['Saved progress','Current access','Reconcile once'],'A durable task ledger restores an agent worker that reconciles an external business effect.'],
['mcp-tools-follow-up-multi-round-trip','MCP FOLLOW-UP QUESTIONS','Ask before the action.',['Missing input','User answer','Validated action'],['Tool pending','Client interaction','Server checks'],'A pending tool question reaches the user before an answered request is validated and executed.'],
['mcp-apps-interactive-agent-interfaces','MCP APPS','Make the result interactive.',['Tool result','App interface','App-only call'],['Text fallback','UI resource','Server endpoint'],'Three panels connect a tool result, an app interface and a server endpoint for app-only calls.'],
['test-ai-app-ci-bifrost-mocker','CONTROLLED AI TESTS','Test the application contract.',['Fixture','Application','Assertion'],['Success / error','Real parser','Accepted behavior'],'Controlled success, error and latency fixtures reach an application before CI checks its behavior.']
];
const e=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const text=(x,y,s,size=28,color='#eff9f0',weight=600)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="${color}" font-weight="${weight}">${e(s)}</text>`;
const thumbs=[];
for(let n=0;n<items.length;n++){
 const [slug,kicker,title,steps,subs,alt]=items[n];const dir=new URL(`../src/content/blog/${slug}/`,import.meta.url);
 let md=await fs.readFile(new URL('index.md',dir),'utf8');md=md.replace(/^coverAlt:.*$/m,`coverAlt: ${JSON.stringify(alt)}`);await fs.writeFile(new URL('index.md',dir),md);
 for(const kind of ['cover','figure']){
  const cover=kind==='cover';const h=cover?1000:690;let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="${h}" viewBox="0 0 1800 ${h}"><rect width="1800" height="${h}" fill="#101713"/>`;
  svg+=`<path d="M80 76h80M80 76v40M1720 ${h-70}h-80M1720 ${h-70}v-40" fill="none" stroke="#03f875" stroke-width="5"/>`;
  svg+=text(110,145,kicker,27,'#03f875',700)+text(110,230,title,59);
  const y=cover?370:330;
  for(let i=0;i<3;i++){
   const x=110+i*555;svg+=`<rect x="${x+8}" y="${y+8}" width="460" height="195" fill="#03f875"/><rect x="${x}" y="${y}" width="460" height="195" fill="#1a2a1f" stroke="#eff9f0" stroke-width="2"/>`;
   svg+=text(x+25,y+45,`0${i+1}`,22,'#03f875',700)+text(x+25,y+103,steps[i],35)+text(x+25,y+153,subs[i],25,'#b9d0bd',400);
   if(i<2)svg+=`<path d="M${x+477} ${y+97}h57l-13-12m13 12-13 12" fill="none" stroke="#03f875" stroke-width="3"/>`;
  }
  if(!cover && (n===0 || n===3)){
   svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="850"><rect width="1800" height="850" fill="#101713"/>`+text(90,100,kicker,28,'#03f875',700)+text(90,180,title,52);
   const nodes=n===0?[[90,350,470,160,'Versioned context pack','Instructions + source revisions'],[740,280,400,145,'Agent host A','Loads approved context'],[740,500,400,145,'Agent host B','Loads approved context'],[1320,390,390,160,'Tool boundary','Separate authorization']]:[[90,350,440,160,'Tool result','Identity + proposal revision'],[730,270,430,145,'Text fallback','Readable result'],[730,500,430,145,'App interface','UI resource'],[1320,500,390,145,'Server endpoint','App-only calls']];
   for(const [x,y,w,h,a,b] of nodes)svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1a2a1f" stroke="#03f875" stroke-width="2"/>`+text(x+22,y+62,a,32)+text(x+22,y+107,b,23,'#b9d0bd',400);
   const paths=n===0?['M560 430H650V352H740','M650 430V572H740','M1140 352H1230V470H1320','M1140 572H1230V470']:['M530 430H630V342H730','M630 430V572H730','M1160 572H1320'];
   for(const d of paths)svg+=`<path d="${d}" fill="none" stroke="#03f875" stroke-width="4"/>`;
   svg+=text(90,770,n===0?'Both agent hosts share information; each keeps its own runtime and access context.':'Text and UI convey the same proposal; the server validates consequential operations.',25,'#b9d0bd',400);
  }
  if(cover)svg+=`<path d="M110 730h1580" stroke="#829b87"/>`+text(110,790,'ARCHITECTURE  /  OPERATIONS  /  DOCUMENTED BOUNDARIES',24,'#b9d0bd',400)+text(110,903,'AGI TRACKER',28,'#03f875',700);
  else if(n!==0 && n!==3) svg+=text(110,625,n===3?'The client renders the UI; the server authorizes business operations.':'Proposed application design; verify the complete outcome in your deployment.',24,'#b9d0bd',400);
  svg+='</svg>';await fs.writeFile(new URL(kind+'.svg',dir),svg);await sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL(kind+'.png',dir)));
 }
 const input=await sharp(fileURLToPath(new URL('cover.png',dir))).resize(600,333).toBuffer();thumbs.push({input,left:0,top:n*333});
}
await sharp({create:{width:600,height:1665,channels:3,background:'#101713'}}).composite(thumbs).png().toFile(fileURLToPath(new URL('../docs/agent-guides-dec10-contact-sheet.png',import.meta.url)));
console.log('Rendered 5 covers and 5 diagrams.');
