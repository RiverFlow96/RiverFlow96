"""Desde la raíz del repositorio, ejecuta uv run --no-project tools/actividad.py
después de actualizar assets/contribution-dashboard.svg. También puedes indicar
una copia del SVG como primer argumento y su fecha ISO (AAAA-MM-DD) como segundo.
Solo lee el archivo local. No accede a la red ni publica cambios.
"""
import re,sys,subprocess
from datetime import date,timedelta
from pathlib import Path
from xml.etree import ElementTree as ET
root=Path(__file__).resolve().parents[1]
out=root/'assets/river'
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'assets/contribution-dashboard.svg'
if len(sys.argv)==1 and not src.is_file():
 src=root/'tools/actividad-base.svg'
 sys.argv.extend([str(src),'2026-12-18'])
if len(sys.argv)>2:
 end=date.fromisoformat(sys.argv[2])
else:
 from datetime import datetime,timezone
 stamp=subprocess.check_output(['git','log','-1','--format=%ct','--',str(src.resolve())],cwd=root,text=True).strip()
 if not stamp:
  raise ValueError('Indica la ruta del SVG original y su fecha ISO como argumentos.')
 end=datetime.fromtimestamp(int(stamp),timezone.utc).date()
raw=src.read_text()
colors=dict(re.findall(r'\.c\.(c\w+)\{fill:var\(--c([1-4])\)',raw))
grid={}
for e in ET.fromstring(raw).iter():
 cl=e.get('class','').split()
 if cl and cl[0]=='c':
  grid[int(e.get('x'))//16,int(e.get('y'))//16]=int(colors[cl[1]]) if len(cl)>1 else 0
last=max(grid)
week=[sum(grid.get((x,y),0)>0 for y in range(7)) for x in range(last[0]-11,last[0]+1)]
total=sum(i>0 for i in grid.values())
if (total,sum(week))!=tuple(map(int,re.search(r'(\d+) active days in the full contribution grid; (\d+) active days',raw).groups())) or end.isoweekday()%7!=last[1]:
 raise ValueError('Comprueba el formato del gráfico y la fecha del último día representado.')
palette=['#2b2835','#93243c','#da3249','#ff4252','#ff9977']
def txt(x,y,t,size=22,c='#fff7f1',weight=500,anchor='start'):
 return f'<text x="{x}" y="{y}" font-size="{size}" fill="{c}" font-weight="{weight}" text-anchor="{anchor}">{t}</text>'
def cell(x,y,k,a):
 return f'<rect x="{x}" y="{y}" width="{a}" height="{a}" rx="{a*.24}" fill="{palette[k]}"/>'
months='ene feb mar abr may jun jul ago sep oct nov dic'.split()
for mobile in [False,True]:
 w,h=(600,740) if mobile else (1200,500)
 p=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Arial, sans-serif"><title>{sum(week)} días activos en 12 semanas hasta el {end}</title>
 <defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#ff394c" stop-opacity=".48"/><stop offset="1" stop-color="#ff394c" stop-opacity=".01"/></linearGradient>
 <linearGradient id="b"><stop stop-color="#ff2948"/><stop offset="1" stop-color="#ff9874"/></linearGradient>
 <radialGradient id="h"><stop stop-color="#65182b"/><stop offset="1" stop-color="#0e0e15"/></radialGradient></defs>
 <rect width="100%" height="100%" rx="22" fill="#0e0e15"/><ellipse cx="140" cy="112" rx="140" ry="110" fill="url(#h)" opacity=".42"/>'''
 p+=txt(38,49,'DÍAS ACTIVOS',20,'#ff7a7c',700)+txt(34,143,sum(week),94,'#fff6ed',700)+txt(38,184,'en 12 semanas',25)
 p+=txt(38,220,end.strftime('Hasta el %d/%m/%Y'),21,'#c7bdca')
 if mobile:p+=txt(559,143,total,82,'#ff766c',700,'end')+txt(559,184,'días activos',25,anchor='end')+txt(559,220,'en el calendario completo',18,'#c7bdca',anchor='end')
 x0=51 if mobile else 352;y0=404 if mobile else 202
 points=[(round(x0+(w-x0-55)*i/11),y0-v*18) for i,v in enumerate(week)]
 for k in [0,3,7]:
  p+=f'<path d="M{x0} {y0-k*18}H{w-55}" stroke="#473441" stroke-dasharray="4 6"/>'
 d='M'+'L'.join(f'{x} {y}' for x,y in points)
 p+=f'<path d="{d}V{y0+2}H{x0}Z" fill="url(#a)"/><path d="{d}" fill="none" stroke="url(#b)" stroke-width="4" stroke-linejoin="round"/>'
 for (x,y),v in zip(points,week):
  p+=f'<circle cx="{x}" cy="{y}" r="6" fill="#101018" stroke="#ff796f" stroke-width="3"/>'+txt(x,y-15,v,20,'#fff1eb',700,'middle')
 p+=txt(x0,y0+34,'Hace 11 semanas',18,'#bfb7c5')+txt(w-55,y0+34,'Semana parcial' if last[1]<6 else 'Última semana',18,'#bfb7c5',500,'end')
 top=481 if mobile else 270
 p+=f'<path d="M38 {top}H{w-38}" stroke="#40313e"/>'
 p+=txt(38,top+42,'Últimas 12 semanas' if mobile else f'{total} días activos en el calendario completo',21,'#f6efeb',600)
 p+=txt(w-244,top+42,'Menos',17,'#cabfcc')+txt(w-74,top+42,'Más',17,'#cabfcc')
 for i in range(5):p+=cell(w-184+i*21,top+28,i,16)
 first=last[0]-(11 if mobile else 52)
 for (x,y),v in grid.items():
  if x<first:continue
  xx=(173+(x-first)*22) if mobile else 104+(x-first)*20
  p+=cell(xx,top+63+y*(22 if mobile else 20),v,18 if mobile else 16)
 for j,t in [(1,'Lun'),(3,'Mié'),(5,'Vie')]:
  p+=txt(113 if mobile else 40,top+78+j*(22 if mobile else 20),t,17,'#c1b6c4')
 if not mobile:
  for x in range(first,last[0]):
   dt=end-timedelta(days=(last[0]-x)*7+last[1])
   if dt.day<=7:p+=txt(104+(x-first)*20,top+219,months[dt.month-1],19,'#c1b6c4')
 p+='</svg>'
 ET.fromstring(p)
 (out/('actividad'+('-movil' if mobile else '')+'.svg')).write_text(p)
 from movimiento import animate
 animate(out/('actividad'+('-movil' if mobile else '')+'.svg'))
