import { mkdirSync, writeFileSync } from "node:fs";
const out="assets/systems";
mkdirSync(out,{recursive:true});
const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;");
const themes={
 dark:{base:"#102638",panel:"#19384b",ink:"#f3f8fc",muted:"#bbd1df",line:"#41677e",accent:"#79e3d5",blue:"#81baff",gold:"#ffda8a"},
 light:{base:"#e9f0f6",panel:"#f9fcff",ink:"#14293d",muted:"#405b70",line:"#9cb3c5",accent:"#087b76",blue:"#2158b9",gold:"#805c13"}
};
function hero(theme,still){
 const c=themes[theme];
 const route="M392 43 H441 Q459 43 459 61 V91 Q459 108 477 108 H514 Q533 108 533 126 V157 Q533 175 551 175 H644";
 const text=(x,y,value,size,fill=c.ink,weight=500)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(value)}</text>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="256" viewBox="0 0 760 256" role="img" aria-label="RiverFlow: systems in motion. A conceptual flow from interface through services to data and automation.">
 <title>RiverFlow — Systems in motion</title>
 <defs><clipPath id="bounds"><rect width="760" height="256" rx="16"/></clipPath><style>
 text{font-family:Inter,system-ui,Arial,sans-serif}
 .flow{stroke-dasharray:24 500;stroke-dashoffset:0;${still?"":"animation:trace 3.8s cubic-bezier(.3,.7,.3,1) 1 both;"}}
 @keyframes trace{0%{stroke-dashoffset:520;opacity:0}15%{opacity:1}85%{opacity:1}100%{stroke-dashoffset:-50;opacity:0}}
 @media(prefers-reduced-motion:reduce){.flow{animation:none;opacity:0}}
 </style></defs>
 <rect width="760" height="256" rx="16" fill="${c.base}"/>
 <g clip-path="url(#bounds)">
 <path d="M360 0V256M380 0V256M0 232H760" stroke="${c.line}" stroke-opacity=".32" stroke-width="1"/>
 <path d="M392 43H441Q459 43 459 61V91Q459 108 477 108H514Q533 108 533 126V157Q533 175 551 175H644" fill="none" stroke="${c.line}" stroke-width="22" stroke-linecap="round" opacity=".24"/>
 <path d="${route}" fill="none" stroke="${c.blue}" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M459 78H585Q601 78 601 94V112H691M533 139H463Q445 139 445 157V200H402" fill="none" stroke="${c.line}" stroke-width="1.8" stroke-dasharray="4 6"/>
 <path d="${route}" class="flow" fill="none" stroke="${c.accent}" stroke-width="5" stroke-linecap="round" opacity="${still?0:1}"/>
 <g fill="${c.base}" stroke="${c.blue}" stroke-width="2.5"><circle cx="392" cy="43" r="7"/><circle cx="459" cy="108" r="7"/><circle cx="533" cy="175" r="7"/></g>
 <rect x="637" y="168" width="14" height="14" rx="3" fill="${c.accent}"/>
 <circle cx="691" cy="112" r="5" fill="${c.gold}"/><circle cx="402" cy="200" r="5" fill="${c.accent}"/>
 ${text(402,27,"Interface",14,c.muted,600)}
 ${text(475,98,"Services",14,c.muted,600)}
 ${text(548,164,"Data",14,c.muted,600)}
 ${text(661,180,"Delivery",14,c.muted,600)}
 ${text(614,100,"AI",13,c.muted,600)}
 ${text(415,216,"Automation",13,c.muted,600)}
 <path d="M34 37h40" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/>
 ${text(32,92,"RiverFlow",62,c.ink,800)}
 ${text(34,129,"Systems in motion",26,c.blue,700)}
 ${text(35,169,"Web applications. AI workflows.",16,c.ink,550)}
 ${text(35,194,"Practical software, built to be used.",16,c.muted,500)}
 </g></svg>\n`;
}
for(const theme of Object.keys(themes))for(const still of [false,true]){
 const name="hero"+(theme==="light"?"-light":"")+(still?"-static":"")+".svg";
 writeFileSync(out+"/"+name,hero(theme,still));
}
