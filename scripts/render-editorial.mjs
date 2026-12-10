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
 // A ribbon is a projected parametric loop, not a generic circuit grid.
 function ribbon(light){
   const colors=light?["#763322","#b75543","#732a1c"]:["#c56b56","#ff8b69","#ffe2ba"];
   let ribbons="";
   for(let j=0;j<34;j++){
     let d="";
     for(let i=0;i<=150;i++){
       const a=(i/150)*Math.PI*2;
       const x=533+(129+j*1.30)*Math.cos(a)+43*Math.sin(2*a+.25+j*.020);
       const y=147+(77+j*.72)*Math.sin(a)-42*Math.cos(2*a-.63+j*.028);
       d+=`${i?"L":"M"}${x.toFixed(1)} ${y.toFixed(1)}`;
     }
     ribbons+=`<path d="${d}" fill="none" stroke="url(#ribbon)" stroke-width="${j%6===0?2.1:.9}" opacity="${(.19+j*.017).toFixed(2)}"/>`;
     if(j%6===0)ribbons+=`<path d="${d}" fill="none" stroke="${colors[2]}" stroke-width="2.1" class="sweep" style="animation-delay:${j*19}ms"/>`;
   }
   return ribbons;
 }
 for(const light of [false,true]){
   const ink=light?"#2c1a17":C.ink, muted=light?"#63433b":C.muted, accent=light?"#873528":C.cyan;
   const defs=`${grad("ribbon",light?"#9d372a":"#923a34",light?"#c45644":"#fa805f",light?"#723a2f":"#f8d4ac")}<linearGradient id="paper" x2="1" y2="1"><stop stop-color="${light?"#f6e3d4":"#261915"}"/><stop offset="1" stop-color="${light?"#f8f0e5":"#11100f"}"/></linearGradient><radialGradient id="halo"><stop stop-color="${light?"#e9ad94":"#a65846"}" stop-opacity=".52"/><stop offset="1" stop-color="${light?"#f7e6da":"#291915"}" stop-opacity="0"/></radialGradient><clipPath id="crop"><rect width="720" height="300" rx="13"/></clipPath><linearGradient id="fade"><stop stop-color="${light?"#f6e9df":"#241715"}"/><stop offset="1" stop-color="${light?"#f6e9df":"#241715"}" stop-opacity="0"/></linearGradient>`;
   let body=`<rect width="720" height="300" rx="13" fill="url(#paper)"/><g clip-path="url(#crop)"><ellipse cx="560" cy="147" rx="260" ry="190" fill="url(#halo)"/>${ribbon(light)}<rect width="430" height="300" fill="url(#fade)"/><path d="M28 48H103M28 260H692" stroke="${accent}" stroke-opacity=".48"/><circle cx="29" cy="48" r="3" fill="${accent}"/><circle cx="691" cy="260" r="3" fill="${accent}"/>`;
   body+=mono(29,33,"INDEPENDENT DEVELOPER",13,accent)+t(25,128,"RiverFlow.",71,ink,850,'letter-spacing="-4"')+t(29,178,"Software with purpose.",24,ink,640)+t(29,212,"Full stack · AI · Automation",19,muted,600)+mono(29,279,"CODE / DESIGN / AUTOMATE",12,muted)+mono(691,279,"01 / RF",12,muted,'text-anchor="end"')+"</g>";
   pair(light?"hero-light":"hero",720,300,"RiverFlow — software engineering, AI systems and automation; luminous data ribbon.",body,defs);
 }
 // Featured project: editorial typography and an explicitly conceptual layered document artwork.
 {
  const defs=`${grad("feature","#221715","#3a2723","#161413")}<linearGradient id="sheet" x2="1" y2="1"><stop stop-color="#fff0de"/><stop offset="1" stop-color="#dba08a"/></linearGradient><filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="11" stdDeviation="10" flood-color="#050510" flood-opacity=".45"/></filter><clipPath id="clip"><rect width="720" height="238" rx="12"/></clipPath>`;
  let papers="";
  for(let i=0;i<3;i++){let x=440+i*30,y=40+i*25;papers+=`<g transform="translate(${x} ${y}) rotate(${i*4-8} 75 65)" filter="url(#shadow)"><rect width="148" height="125" rx="8" fill="${i===2?"url(#sheet)":i===1?"#975e50":"#603d3b"}"/><path d="M15 21H54M15 41H126M15 56H112M15 71H120M15 86H91" stroke="${i===2?"#703e32":"#e5a895"}" stroke-width="${i===2?4:3}" stroke-opacity=".75" stroke-linecap="round"/><rect x="15" y="99" width="12" height="12" rx="3" fill="${i===2?"#36565e":"#91e5ec"}"/><path d="M18 105l3 3 5-6" fill="none" stroke="#fff" stroke-width="1.5"/></g>`}
  let body=`<rect width="720" height="238" rx="12" fill="url(#feature)"/><g clip-path="url(#clip)"><ellipse cx="554" cy="111" rx="160" ry="100" fill="#9b87e9" opacity=".09"/>${papers}<path d="M427 202C506 227 590 219 689 184" fill="none" stroke="#6c6590" stroke-width="2"/><path d="M427 202C506 227 590 219 689 184" fill="none" stroke="#91e5ec" stroke-width="3" class="sweep"/>${mono(28,32,"01 / FEATURED OPEN SOURCE",14,C.violet)}${t(27,88,"SDD",53,C.ink,820,'letter-spacing="-2"')}${t(27,132,"Workflow Kit",39,C.ink,730,'letter-spacing="-1"')}${t(29,166,"From requirements to evidence.",20,C.muted,500)}${mono(29,210,"SPEC → PLAN → TASKS → VERIFY",14,C.cyan)}</g>`;
  pair("sdd-feature",720,238,"SDD Workflow Kit. Conceptual document artwork: specification, plan, tasks and verification.",body,defs);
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
