import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
function build(icons,evidence){
 const out={};
 const C={ink:"#f5eee3",muted:"#d6c1b7",cyan:"#ffc4a2",violet:"#ff8876",dark:"#1a1413",line:"#574745"};
 const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
 const t=(x,y,s,z=22,c=C.ink,weight=600,extra="")=>`<text x="${x}" y="${y}" fill="${c}" font-size="${z}" font-weight="${weight}" ${extra}>${esc(s)}</text>`;
 const mono=(x,y,s,z=15,c=C.muted,extra="")=>t(x,y,s,z,c,600,`class="mono" ${extra}`);
 const css=`text{font-family:system-ui,-apple-system,Segoe UI,sans-serif}.mono{font-family:ui-monospace,Consolas,monospace;letter-spacing:1.3px}.sweep{stroke-dasharray:14 560;animation:sweep 4.1s cubic-bezier(.2,.55,.35,1) 1 both}@keyframes sweep{0%{stroke-dashoffset:45;opacity:0}18%,78%{opacity:.9}100%{stroke-dashoffset:-560;opacity:0}}.lit{animation:lit 3.9s ease-in-out 1 both}@keyframes lit{0%,100%{opacity:.62}45%{opacity:1}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
 const svg=(w,h,title,body,defs="",still=false)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><defs><style>${css}${still?"*{animation:none!important;transition:none!important}":""}</style>${defs}</defs>${body}</svg>\n`;
 const pair=(name,w,h,title,body,defs="")=>{out[name+".svg"]=svg(w,h,title,body,defs);out[name+"-static.svg"]=svg(w,h,title,body,defs,true);};
 const grad=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop stop-color="${a}"/><stop offset=".53" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
 const circuitMotion=`
 .circuit{fill:none;stroke-linecap:round;stroke-dasharray:8 16;opacity:0;animation:flow-signal 3.85s linear 1 both}
 .reverse{animation-name:flow-reverse;animation-duration:4.25s}
 .pulse{animation:node-pulse 4.1s ease-in-out 1 both}
 .orbiter{transform-origin:550px 149px;animation:orbit-rf 4.7s cubic-bezier(.32,.02,.3,1) 1 both}
 .station{animation:station-light .88s ease-out 1 both}
 .handoff{fill:none;stroke-linecap:round;stroke-dasharray:7 15;opacity:0;animation:handoff-signal .76s linear 1 both}
 @keyframes flow-signal{0%{stroke-dashoffset:0;opacity:0}12%,82%{opacity:.93}100%{stroke-dashoffset:-96;opacity:0}}
 @keyframes flow-reverse{0%{stroke-dashoffset:-96;opacity:0}14%,84%{opacity:.84}100%{stroke-dashoffset:0;opacity:0}}
 @keyframes node-pulse{0%,100%{opacity:.69}25%,66%{opacity:1}43%{opacity:.46}}
 @keyframes orbit-rf{from{transform:rotate(-75deg)}to{transform:rotate(0deg)}}
 @keyframes station-light{0%,100%{fill-opacity:0}48%{fill-opacity:.25}}
 @keyframes handoff-signal{0%{stroke-dashoffset:22;opacity:0}14%,78%{opacity:1}100%{stroke-dashoffset:-44;opacity:0}}
 `.trim();
 // The original PR’s RF hub: six traces, staggered signal directions and paired satellites.
 for(const light of [false,true]){
   const ink=light?"#2c1a17":C.ink, muted=light?"#63433b":C.muted, accent=light?"#873528":C.cyan;
   const wire=light?"#87554a":"#a9695c", signal=light?"#a73527":"#ff997c", second=light?"#246760":"#81dfcb";
   const defs=`<style>${circuitMotion}</style>${grad("paper",light?"#f5e3d4":"#291c18",light?"#f8efe4":"#231816",light?"#e9cec1":"#141110")}<radialGradient id="halo"><stop stop-color="${signal}" stop-opacity=".23"/><stop offset="1" stop-color="${signal}" stop-opacity="0"/></radialGradient><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="${wire}" stroke-opacity=".14"/></pattern><clipPath id="crop"><rect width="720" height="300" rx="13"/></clipPath>`;
   const streams=[
     ["M392 66H435Q461 66 461 91V100Q461 126 505 126",392,66],
     ["M394 149H501",394,149],
     ["M392 232H435Q461 232 461 207V198Q461 172 505 172",392,232],
     ["M595 126H624Q645 126 645 103V66H687",687,66],
     ["M599 149H687",687,149],
     ["M595 172H624Q645 172 645 196V232H687",687,232],
   ];
   let body=`<rect width="720" height="300" rx="13" fill="url(#paper)"/><g clip-path="url(#crop)"><rect x="362" width="358" height="300" fill="url(#grid)"/><ellipse cx="550" cy="149" rx="144" ry="126" fill="url(#halo)"/><g fill="none" stroke="${wire}"><circle cx="550" cy="149" r="87" stroke-opacity=".62"/><circle cx="550" cy="149" r="69" stroke-dasharray="2 6" stroke-opacity=".62"/>`;
   for(const [d] of streams) body+=`<path d="${d}" stroke-width="1.5" stroke-opacity=".65"/>`;
   body+=`</g>`;
   streams.forEach(([d,x,y],i)=>{
     const col=i%2?second:signal;
     body+=`<path d="${d}" class="circuit${i%2?" reverse":""}" stroke="${col}" stroke-width="2.3"/><circle cx="${x}" cy="${y}" r="3.7" fill="${col}" class="pulse" style="animation-delay:${i*70}ms"/>`;
   });
   body+=`<g class="orbiter"><circle cx="550" cy="62" r="5" fill="${signal}"/><circle cx="550" cy="236" r="4" fill="${second}"/></g><circle cx="550" cy="149" r="49" fill="${light?"#f6e5d5":"#2e201d"}" stroke="${signal}" stroke-width="1.3"/>${t(550,161,"RF",34,ink,830,'text-anchor="middle" letter-spacing="-1.5"')}${mono(550,257,"CONNECTED SYSTEMS",12,muted,'text-anchor="middle"')}<path d="M28 48H103M28 266H692" stroke="${accent}" stroke-opacity=".48"/><circle cx="29" cy="48" r="3" fill="${accent}"/><circle cx="691" cy="266" r="3" fill="${accent}"/>`;
   body+=mono(29,33,"INDEPENDENT DEVELOPER",13,accent)+t(25,128,"RiverFlow.",71,ink,850,'letter-spacing="-4"')+t(29,178,"Software with purpose.",24,ink,640)+t(29,212,"Full stack · AI · Automation",19,muted,600)+mono(29,286,"CODE / DESIGN / AUTOMATE",12,muted)+mono(691,286,"01 / RF",12,muted,'text-anchor="end"')+"</g>";
   pair(light?"hero-light":"hero",720,300,"RiverFlow — software engineering, AI systems and automation; an RF monogram connected by data streams.",body,defs);
 }
 // The four stations from PR #1, now tied to the actual SDD project rather than a separate section.
 {
  const defs=`<style>${circuitMotion}</style>${grad("feature","#271b18","#392823","#191512")}<pattern id="panel-grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#ffc4a2" stroke-opacity=".12"/></pattern>`;
  const stages=[["01","SPEC"],["02","PLAN"],["03","TASKS"],["04","VERIFY"]];
  const points=[[452,86],[619,86],[619,169],[452,169]], connectors=["M507 86H564","M619 112V143","M564 169H507"];
  let pipeline=`<rect x="377" y="20" width="321" height="198" rx="10" fill="#241a17" stroke="#80564c"/><rect x="378" y="21" width="319" height="196" rx="9" fill="url(#panel-grid)"/>${mono(395,43,"ENGINEERING PIPELINE",12,C.cyan)}`;
  connectors.forEach((d,i)=>{
    pipeline+=`<path d="${d}" fill="none" stroke="#946a5d" stroke-width="2"/><path d="${d}" class="handoff" style="animation-delay:${700+i*860}ms" stroke="#ffc4a2" stroke-width="3"/>`;
  });
  stages.forEach(([n,label],i)=>{
    const [x,y]=points[i];
    pipeline+=`<rect x="${x-55}" y="${y-25}" width="110" height="50" rx="7" fill="#362620" stroke="#a57265"/><rect x="${x-55}" y="${y-25}" width="110" height="50" rx="7" fill="#ff9f80" fill-opacity="0" class="station" style="animation-delay:${160+i*860}ms"/>${mono(x-43,y-10,n,11,C.violet)}${t(x-43,y+14,label,22,C.ink,760)}`;
  });
  let body=`<rect width="720" height="238" rx="12" fill="url(#feature)"/>${pipeline}${mono(28,32,"01 / FEATURED OPEN SOURCE",14,C.violet)}${t(27,88,"SDD",53,C.ink,820,'letter-spacing="-2"')}${t(27,132,"Workflow Kit",39,C.ink,730,'letter-spacing="-1"')}${t(29,166,"From requirements to evidence.",20,C.muted,500)}`;
  pair("sdd-feature",720,238,"SDD Workflow Kit. Conceptual pipeline from specification through planning and tasks to verification.",body,defs);
 }
 const data=Object.fromEntries(Object.entries(evidence).map(([k,s])=>[k,s.match(/<image href="(data:image\/[^"]+)"/)[1]]));
 function crop(id,src,x,y,w,h,box,iw,ih){return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box}" preserveAspectRatio="xMidYMid meet" overflow="hidden"><image href="${src}" x="0" y="0" width="${iw}" height="${ih}"/></svg>`;}
 // Product-specific colors, large proof surfaces; no fabricated UI.
 {
  const defs=`${grad("p","#2c1941","#4a3262","#211a33")}<clipPath id="clip"><rect width="484" height="320" rx="12"/></clipPath>`;
  let body=`<rect width="484" height="320" rx="12" fill="url(#p)"/><g clip-path="url(#clip)">${mono(20,28,"02 / AI APPLICATION",14,"#ddcbff")}<circle cx="414" cy="87" r="145" fill="#e8c9ff" opacity=".08"/><rect x="18" y="47" width="448" height="197" rx="9" fill="#191526" stroke="#a591bf" stroke-opacity=".6"/><rect x="29" y="59" width="284" height="174" rx="7" fill="#282039"/>${crop("task",data.todo,31,64,280,164,"10 81 384 225",1919,981)}<rect x="323" y="59" width="131" height="174" rx="7" fill="#282039"/>${crop("assistant",data.todo,334,65,109,160,"1795 712 114 185",1919,981)}${t(20,281,"FullStack TodoList",31,C.ink,770,'letter-spacing="-.7"')}${t(21,307,"React · Django REST · AI",19,"#e5d8f9",530)}</g>`;
  out["todo-card-static.svg"]=svg(484,320,"FullStack TodoList: genuine task card and assistant controls, cropped from the published screenshot.",body,defs,true);
 }
 {
  const defs=`${grad("p","#172e2d","#284d43","#162321")}<clipPath id="clip"><rect width="484" height="320" rx="12"/></clipPath>`;
  let body=`<rect width="484" height="320" rx="12" fill="url(#p)"/><g clip-path="url(#clip)">${mono(20,28,"03 / COMMERCE",14,"#a8e4c9")}<path d="M-20 212L484 38M-20 240L484 66" stroke="#a8e4c9" stroke-opacity=".13" stroke-width="14"/><rect x="18" y="47" width="448" height="197" rx="9" fill="#e9eee8" stroke="#a8e4c9" stroke-opacity=".6"/>${crop("market",data.market,24,53,436,185,"420 135 1050 582",1905,919)}${t(20,281,"FreeMarket",31,C.ink,770,'letter-spacing="-.7"')}${t(21,307,"React · Django REST · JWT",19,"#cce8d7",530)}</g>`;
  out["market-card-static.svg"]=svg(484,320,"FreeMarket: genuine cropped marketplace landing page from the published portfolio.",body,defs,true);
 }
 {
  const defs=grad("p","#202739","#374461","#171b2a");
  let body=`<rect width="720" height="210" rx="12" fill="url(#p)"/>${mono(28,30,"04 / DEVELOPER TOOLING",14,"#b7d2ff")}${t(27,92,"UML Generator",39,C.ink,770,'letter-spacing="-1"')}${t(29,127,"From source code to class diagrams.",20,C.muted,530)}${mono(29,174,"PYTHON / JAVA / EXCALIDRAW",14,"#b7d2ff")}<rect x="476" y="17" width="226" height="176" rx="8" fill="#f6f8fa"/>${crop("uml",data.uml,482,23,214,164,"0 0 620 510",620,510)}`;
  out["uml-card-static.svg"]=svg(720,210,"UML Generator: original generated class diagram, displayed without alteration.",body,defs,true);
 }
 // Two open constellation plates, no boxed skill tiles.
 function constellation(name,heading,left,right,accent,accent2){
   const defs=`${grad("p","#201817","#322623","#161413")}<radialGradient id="core"><stop stop-color="${accent}" stop-opacity=".19"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>`;
   const curves=[
     [[242,52],[195,103],[288,132],[242,175]],
     [[242,175],[196,218],[195,247],[242,296]],
   ];
   const spine=curves.map(([start,...rest],i)=>`${i?"":`M${start.join(" ")}`}C${rest.map(point=>point.join(" ")).join(" ")}`).join("");
   const sample=(curve,t,axis)=>{
     const u=1-t;
     return u**3*curve[0][axis]+3*u*u*t*curve[1][axis]+3*u*t*t*curve[2][axis]+t**3*curve[3][axis];
   };
   // Every segment is monotone in Y; intersect the actual rendered spine with each row.
   const spineX=y=>{
     const curve=curves.find(points=>y<=points[3][1]);
     let lo=0,hi=1;
     for(let i=0;i<28;i++){
       const mid=(lo+hi)/2;
       if(sample(curve,mid,1)<y)lo=mid;else hi=mid;
     }
     return Number(sample(curve,(lo+hi)/2,0).toFixed(3));
   };
   let body=`<rect width="484" height="328" rx="12" fill="url(#p)"/><ellipse cx="242" cy="176" rx="120" ry="152" fill="url(#core)"/>${mono(20,28,heading,14,accent)}<path class="spine" d="${spine}" fill="none" stroke="#9c726b" stroke-opacity=".48" stroke-width="2"/><path d="${spine}" fill="none" stroke="${accent}" stroke-width="3" class="sweep"/>`;
   const y0=96,step=55;
   for(let i=0;i<4;i++){
     const y=y0+i*step-9,x=spineX(y);
     body+=`<g class="spine-junction" data-row="${i}"><path class="junction-left" d="M191 ${y}H${x}" stroke="${accent}" stroke-opacity=".46"/><path class="junction-right" d="M${x} ${y}H265" stroke="${accent2}" stroke-opacity=".46"/><circle class="junction-core" cx="${x}" cy="${y}" r="4" fill="#201817"/><g class="lit" style="animation-delay:${i*150}ms" fill="none" stroke-width="1.65"><path d="M${x} ${y-3.3}a3.3 3.3 0 0 0 0 6.6" stroke="${accent}"/><path d="M${x} ${y-3.3}a3.3 3.3 0 0 1 0 6.6" stroke="${accent2}"/></g></g>`;
   }
   for(const [side,items,col] of [[0,left,accent],[1,right,accent2]]){
     body+=mono(side?268:20,55,items[0],13,col);
     for(let i=0;i<4;i++){
       const label=items[i+1], x=side?273:22,y=y0+i*step;
       body+=`<circle cx="${x+16}" cy="${y-9}" r="20" fill="${col}" opacity=".10"/><circle cx="${x+16}" cy="${y-9}" r="19" fill="none" stroke="${col}" stroke-opacity=".42"/>`;
       const path=icons[label]; if(path&&path.startsWith("M"))body+=`<g transform="translate(${x+4} ${y-21})" fill="${col}"><path d="${path}"/></g>`;else body+=`<path d="M${x+7} ${y-9}h18M${x+16} ${y-18}v18" stroke="${col}" stroke-width="2"/>`;
       body+=t(x+44,y-3,label, label.length>12?18:20,C.ink,620);
     }
   }
   pair(name,484,328,`${heading}: ${left.join(", ")}; ${right.join(", ")}. Conceptual technology constellation.`,body,defs);
 }
 constellation("stack-1","01 / APPLICATION LAYER",["EXPERIENCE","React","Next.js","TypeScript","Tailwind"],["SERVICES","Python","Django","Node.js","REST"],"#91e5ec","#c4b5fd");
 constellation("stack-2","02 / SYSTEMS LAYER",["INTELLIGENCE","OpenAI","Gemini","MCP","n8n"],["FOUNDATION","Supabase","Docker","Linux","GitHub Actions"],"#c4b5fd","#91e5ec");
 return out;
}
const read=p=>readFileSync(p,'utf8');
const files=build(JSON.parse(read('assets/motion/brand-icons.json')),{todo:read('assets/motion/todo-card-static.svg'),market:read('assets/motion/market-card-static.svg'),uml:read('assets/motion/uml-card-static.svg')});
mkdirSync('assets/editorial',{recursive:true});
for(const [name,content] of Object.entries(files))writeFileSync('assets/editorial/'+name,content);
