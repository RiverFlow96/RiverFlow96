"""Genera una variante animada sin modificar los datos ni la versión estática."""
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from math import cos,pi
NS='{http://www.w3.org/2000/svg}'
ET.register_namespace('',NS[1:-1])
def animate(file,frame=None):
 root=ET.parse(file).getroot()
 styles=[]
 def move(e,prop,a,b,period=6,delay=0):
  name='fx'+str(len(styles))
  def val(x,live=True):
   if prop=='transform':return 'translate('+','.join(str(round(n,3))+('px' if live else '') for n in x)+')'
   return str(round(x,4))
  if frame is None:
   styles.append('@keyframes '+name+'{0%,100%{'+prop+':'+val(a)+'}50%{'+prop+':'+val(b)+'}}.'+name+'{animation:'+name+' '+str(period)+'s ease-in-out '+str(-delay)+'s infinite}')
   e.set('class',name)
  else:
   k=(1-cos(2*pi*(frame+delay)/period))/2
   v=tuple(x+(y-x)*k for x,y in zip(a,b)) if isinstance(a,tuple) else a+(b-a)*k
   e.set(prop,val(v,False))
 def wrap(p,e):
  j=list(p).index(e);p.remove(e);g=ET.Element(NS+'g');p.insert(j,g);g.append(e);return g
 if file.stem in ['portada','movil']:
  n=0
  for p in list(root.iter()):
   for e in list(p):
    c=e.get('fill')
    if c=='#100d15':
     g=wrap(p,e)
     delay=n*.16
     if frame is None:
      g.set('class','ave')
      g.set('style',f'animation-delay:-{delay}s')
      if not any('vuelo' in css for css in styles):styles.append('@keyframes vuelo{0%{transform:translate(-86px,18px);opacity:0}15%,83%{opacity:1}100%{transform:translate(102px,-24px);opacity:0}}.ave{animation:vuelo 12s linear infinite}')
     else:
      t=((frame+delay)%12)/12
      g.set('transform',f'translate({-86+188*t} {18-42*t})')
      g.set('opacity',str(min(1,t/.15,(1-t)/.17)))
     n+=1
    elif c=='#ffb396':move(e,'transform',(-10,0),(10,0),12,n*.7);n+=1
    elif c=='#ffbd91':
     span=2 if n%3 else 4
     move(wrap(p,e),'transform',(-span,0),(span,0),4,n*.17)
     move(e,'opacity',.08,.88,4,n*.17+1);n+=1
    elif c=='#fff4da' or (c=='#ffecde' and float(e.get('r'))>1.2):
     move(e,'opacity',.24,.9,6,n*.37);n+=1
    
 elif file.stem.startswith('stack'):
  groups=[e for e in root.iter() if e.get('stroke')=='#ffb3a3']
  assert len(groups)==4
  for i,g in enumerate(groups):
   move(g,'transform',(0,-3),(0,3),6,i*1.2)
   if i==0:move(wrap(g,g[0]),'transform',(-5,4),(6,-5),6)
   if i==1:
    for j in [0,2]:move(wrap(g,g[j]),'transform',(0,0),(0,(1-j)*10),6,1)
   if i==2:
    move(wrap(g,g[-1]),'transform',(-6,4),(5,-5),4)
    move(g[-1][0],'opacity',.32,1,4)
    move(wrap(g,g[0]),'transform',(-5,2),(5,-2),6)
   if i==3:move(wrap(g,g[1]),'transform',(0,-6),(0,6),4)
  for i,e in enumerate([e for e in root.iter() if e.get('fill')=='url(#glow)']):move(e,'opacity',.48,1,6,i*1.2)
 else:
  line=next(e for e in root if e.get('stroke')=='url(#b)')
  j=list(root).index(line)
  light=ET.Element(NS+'path',{'d':line.get('d'),'fill':'none','stroke':'#ffe6cb','stroke-width':'4','stroke-dashoffset':'75','stroke-dasharray':'70 1300','stroke-linecap':'round','stroke-linejoin':'round'})
  root.insert(j+1,light)
  if frame is None:
   light.set('class','sweep')
   styles.append('@keyframes run{0%{stroke-dashoffset:75}74%,100%{stroke-dashoffset:-1000}}.sweep{animation:run 6s linear infinite}')
  else:light.set('stroke-dashoffset',str(75-1075*min((frame%6)/4.44,1)))
  dots=[e for e in root if e.tag==NS+'circle']
  last=dots[-1]
  halo=ET.Element(NS+'circle',{'cx':last.get('cx'),'cy':last.get('cy'),'r':'12','fill':'#ff5962'})
  root.insert(list(root).index(last),halo)
  move(halo,'opacity',.04,.45,3,1)
  for i,e in enumerate(dots):
   e.set('fill-opacity','1')
 if frame is None:
  sheet=ET.Element(NS+'style');sheet.text='@media (prefers-reduced-motion: no-preference){'+''.join(styles)+'}'
  root.insert(1,sheet)
  target=file.with_name(file.stem+'-animado.svg')
  ET.ElementTree(root).write(target,encoding='utf-8')
 else:return ET.tostring(root,encoding='utf-8')
if __name__=='__main__':
 for f in (Path(__file__).resolve().parents[1]/'assets/river').glob('*.svg'):
  if f.stem in ('portada','movil','stack','stack-movil','actividad','actividad-movil'):animate(f)
