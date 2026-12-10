import { readFileSync, writeFileSync, renameSync } from 'node:fs';
function render(s){
 const levels=new Map([...s.matchAll(/\.c\.(c[0-9a-z]+)\{fill:var\(--c([0-4])\)/g)].map(m=>[m[1],Number(m[2])]));
 const cells=[...s.matchAll(/<rect class="c(?: (c[0-9a-z]+))?" x="(\d+)" y="(\d+)"/g)].map(m=>({x:+m[2],y:+m[3],level:m[1]?levels.get(m[1]):0}));
 if(cells.length<300||cells.length>380||cells.some(c=>!Number.isInteger(c.level)||c.level<0||c.level>4))throw Error("Unexpected contribution SVG format");
 const unique=new Set(cells.map(c=>`${c.x},${c.y}`));
 if(unique.size!==cells.length)throw Error("Duplicate contribution cells");
 const xs=[...new Set(cells.map(c=>c.x))].sort((a,b)=>a-b);
 if(xs.length<50||xs.length>54)throw Error("Unexpected week count");
 const counts=xs.map(x=>cells.filter(c=>c.x===x&&c.level>0).length);
 const recent=counts.slice(-12),active=cells.filter(c=>c.level>0).length,recentCount=recent.reduce((a,b)=>a+b,0);
 const pts=recent.map((n,i)=>[31+i*38,179-n*10]);
 const d=pts.map(([x,y],i)=>`${i?"L":"M"}${x} ${y}`).join(" ");
 const colors=["#34506a","#0e7490","#14b8a6","#5eead4"];
 const bars=recent.map((n,i)=>`<rect x="${21+i*38}" y="${179-n*10}" width="20" height="${Math.max(1,n*10)}" rx="3" fill="${colors[n===0?0:n<=2?1:n<=4?2:3]}" opacity=".8"/>`).join("");
 return `<svg xmlns="http://www.w3.org/2000/svg" width="484" height="226" viewBox="0 0 484 226" role="img" aria-label="${active} active days in the full contribution grid; ${recentCount} active days in the latest 12 calendar weeks"><title>RiverFlow contribution current</title><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#13253a"/><stop offset="1" stop-color="#080e19"/></linearGradient><style>text{font-family:system-ui,Arial,sans-serif}.trace{stroke-dasharray:700;animation:draw 3.4s ease-out 1 both}@keyframes draw{from{stroke-dashoffset:700}to{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.trace{animation:none}}</style></defs><rect x="1" y="1" width="482" height="224" rx="17" fill="url(#b)" stroke="#34506a"/><text x="22" y="27" fill="#adc0d9" font-size="17" font-weight="600">CONTRIBUTION CURRENT</text><text x="22" y="65" fill="#e8f1ff" font-size="31" font-weight="750">${active}</text><text x="22" y="87" fill="#adc0d9" font-size="16">Active days · full grid</text><text x="270" y="65" fill="#5eead4" font-size="31" font-weight="750">${recentCount}</text><text x="270" y="87" fill="#adc0d9" font-size="16">Latest 12 weeks</text><path d="M21 179H463M21 109H463" stroke="#34506a" stroke-dasharray="3 6"/>${bars}<path d="${d}" fill="none" stroke="#7dd3fc" stroke-width="2.5" class="trace"/>${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#e8f1ff"/>`).join("")}<text x="21" y="207" fill="#adc0d9" font-size="16">Older</text><text x="463" y="207" text-anchor="end" fill="#adc0d9" font-size="16">Latest →</text></svg>`;
}
const svg=render(readFileSync('assets/contribution-flow.svg','utf8'));
writeFileSync('assets/contribution-dashboard.svg.tmp',svg+'\n');
const still=svg.replace('</style>','.trace{animation:none!important}</style>');
writeFileSync('assets/contribution-dashboard-static.svg.tmp',still+'\n');
renameSync('assets/contribution-dashboard.svg.tmp','assets/contribution-dashboard.svg');
renameSync('assets/contribution-dashboard-static.svg.tmp','assets/contribution-dashboard-static.svg');
