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
 const pts=recent.map((n,i)=>[30+i*38.4,190-n*10]);
 const d=pts.map(([x,y],i)=>`${i?"L":"M"}${x.toFixed(1)} ${y}`).join(" ");
 const area=d+` L452.4 190 H30 Z`;
 const nodes=pts.map(([x,y],i)=>`<circle cx="${x.toFixed(1)}" cy="${y}" r="${recent[i]===0?2.5:4}" fill="${recent[i]===0?"#8395ab":"#5eead4"}"/>`).join("");
 return `<svg xmlns="http://www.w3.org/2000/svg" width="484" height="246" viewBox="0 0 484 246" role="img" aria-label="${active} active days in the full contribution grid; ${recentCount} active days in the latest 12 calendar weeks"><title>RiverFlow contribution current</title><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#142a3c"/><stop offset="1" stop-color="#070d18"/></linearGradient><linearGradient id="river" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#38bdf8" stop-opacity=".42"/><stop offset="1" stop-color="#38bdf8" stop-opacity=".04"/></linearGradient><style>text{font-family:system-ui,Arial,sans-serif}.trace{stroke-dasharray:800;animation:draw 3.4s ease-out 1 both}@keyframes draw{from{stroke-dashoffset:800}to{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.trace{animation:none}}</style></defs><rect x="1" y="1" width="482" height="244" rx="19" fill="url(#b)" stroke="#365168"/><text x="20" y="29" fill="#7dd3fc" font-size="18" font-weight="700">CONTRIBUTION CURRENT</text><path d="M20 40H464" stroke="#365168"/><text x="20" y="76" fill="#edf6ff" font-size="33" font-weight="800">${active}</text><text x="20" y="98" fill="#bbcbde" font-size="18">Active days · full grid</text><text x="270" y="76" fill="#5eead4" font-size="33" font-weight="800">${recentCount}</text><text x="270" y="98" fill="#bbcbde" font-size="18">Latest 12 weeks</text><path d="M30 120H453M30 155H453M30 190H453" stroke="#365168" stroke-dasharray="2 6"/><path d="${area}" fill="url(#river)"/><path d="${d}" fill="none" stroke="#23485d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#7dd3fc" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" class="trace"/>${nodes}<text x="20" y="218" fill="#bbcbde" font-size="17">Weekly active days · 0–7</text><text x="464" y="218" text-anchor="end" fill="#bbcbde" font-size="17">Older → latest</text></svg>`;

}
function addGrid(panel, source, reduced) {
  // Only accept the self-contained SVG vocabulary emitted by the pinned snk action.
  if (/<(?!\/?(?:svg|desc|style|rect)\b)|\son\w+\s*=|href\s*=|url\s*\(|@import/i.test(source)) {
    throw Error('Unexpected content in contribution artwork');
  }
  const grid = source.trim()
    .replace('<svg ', '<svg x="12" y="230" ')
    .replace('width="880" height="192"', 'width="460" height="100"')
    .replace('</style>', '@media(prefers-reduced-motion:reduce){.c,.u,.s{animation:none!important}.u,.s{display:none}}' +
      (reduced ? '.c,.u,.s{animation:none!important}.u,.s{display:none}' : '') + '</style>');
  if (!grid.includes('width="460" height="100"')) throw Error('Unexpected grid dimensions');
  return panel.replace('height="246" viewBox="0 0 484 246"', 'height="340" viewBox="0 0 484 340"')
    .replace('height="244"', 'height="338"')
    .replace('CONTRIBUTION CURRENT', 'CONTRIBUTION ACTIVITY')
    .replace('</svg>', grid + '</svg>');
}
const source=readFileSync('assets/contribution-flow.svg','utf8');
const svg=render(source);
writeFileSync('assets/contribution-dashboard.svg.tmp',addGrid(svg,source,false)+'\n');
const still=svg.replace('</style>','.trace{animation:none!important}</style>');
writeFileSync('assets/contribution-dashboard-static.svg.tmp',addGrid(still,source,true)+'\n');
renameSync('assets/contribution-dashboard.svg.tmp','assets/contribution-dashboard.svg');
renameSync('assets/contribution-dashboard-static.svg.tmp','assets/contribution-dashboard-static.svg');
