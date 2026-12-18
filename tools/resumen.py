"""Public GitHub profile metrics, generated daily with the existing workflow."""
import json, os, math
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
from html import escape

def query(fields, variables='', **values):
    body = {'query': 'query'+variables+'{user(login:"RiverFlow96"){'+fields+'}}', 'variables':values}
    req = Request('https://api.github.com/graphql',json.dumps(body).encode(),
                  {'Authorization':'Bearer '+os.environ['GITHUB_TOKEN'],'Content-Type':'application/json'})
    with urlopen(req,timeout=45) as response:
        result=json.load(response)
    if result.get('errors'):
        raise RuntimeError(result['errors'][0]['message'])
    return result['data']['user']

def collect():
    years=sorted(query('contributionsCollection { contributionYears }')['contributionsCollection']['contributionYears'])
    total=0
    for y in years:
        c=query('contributionsCollection(from:$a,to:$b){contributionCalendar{totalContributions}}',
                '($a:DateTime!,$b:DateTime!)',a=f'{y}-01-01T00:00:00Z',b=f'{y}-12-31T23:59:59Z')
        total+=c['contributionsCollection']['contributionCalendar']['totalContributions']
    counts=Counter()
    cursor=None
    repos=0
    while True:
        data=query('repositories(first:40,after:$cursor,privacy:PUBLIC,isFork:false,ownerAffiliations:[OWNER]){pageInfo{hasNextPage endCursor} nodes{languages(first:100){nodes{name} pageInfo{hasNextPage}}}}','($cursor:String)',cursor=cursor)['repositories']
        for r in data['nodes']:
            langs=r['languages']
            if langs['pageInfo']['hasNextPage']:
                raise ValueError('Language pagination required')
            counts.update({n['name'] for n in langs['nodes']})
            repos+=1
        if not data['pageInfo']['hasNextPage']:break
        cursor=data['pageInfo']['endCursor']
    if not counts or not total:raise ValueError('Missing profile data')
    return total,min(years),repos,counts

def render(total,start,repos,counts,mobile=False):
    cols=2 if mobile else 3
    w=680 if mobile else 1200
    h=421+math.ceil(len(counts)/cols)*81
    date=datetime.now(timezone.utc).strftime('%d/%m/%Y')
    p=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" font-family="Arial,sans-serif"><title>{total} contribuciones desde {start}. Lenguajes por repositorio</title><defs><linearGradient id="r"><stop stop-color="#fc2448"/><stop offset="1" stop-color="#ff956e"/></linearGradient><linearGradient id="sky"><stop stop-color="#100f16"/><stop offset="1" stop-color="#481b2a"/></linearGradient><clipPath id="frame"><rect width="{w}" height="{h}" rx="22"/></clipPath></defs><g clip-path="url(#frame)"><rect width="100%" height="100%" fill="#101017"/><rect width="100%" height="251" fill="url(#sky)"/>']
    def text(x,y,s,z=24,color='#fff6ef',weight=500,anchor='start'):
        p.append(f'<text x="{x}" y="{y}" font-size="{z}" fill="{color}" font-weight="{weight}" text-anchor="{anchor}">{escape(str(s))}</text>')
    scale=.61 if mobile else 1
    p.append(f'<g transform="translate({w-610*scale} {251*(1-scale)}) scale({scale})"><circle cx="411" cy="103" r="84" fill="url(#r)"/>')
    for j in range(34):
        pts=[]
        for x in range(0,621,5):
            t=j/34
            y=230-105*math.exp(-((x-215-155*t)/102)**2)-85*math.exp(-((x-570+50*t)/70)**2)+j*2+11*math.sin(x/45+t*6)
            pts.append(f'{x},{y:.1f}')
        p.append('<path d="M'+' '.join(pts)+'V320H0Z" fill="#16111d" stroke="#ff5364" stroke-opacity=".52"/>')
    p.append('</g><rect y="251" width="100%" height="72" fill="#101017"/>')
    text(34,49,'DESDE '+str(start),23,'#ff8080',700)
    text(28,163,f'{total:,}'.replace(',',' '),100 if mobile else 122,'#fff6ef',800)
    text(35,217,'Contribuciones totales',27 if mobile else 34,'#fff6ef',700)
    text(33,307,f'{len(counts)} lenguajes',35,'#fff6ef',700)
    text(w-33,305,date,21,'#c2bac9',500,'end')
    text(34,349,f'Presencia en {repos} repositorios públicos propios, sin forks',22,'#cec6d0')
    width=(w-68+40)/cols
    for i,(name,count) in enumerate(sorted(counts.items(),key=lambda a:(-a[1],a[0]))):
        x=34+i%cols*width
        y=406+i//cols*81
        length=width-40
        text(x,y,name,min(24,(length-65)/max(1,len(name)) * 1.6),'#fff6ef',600)
        text(x+length,y,count,24,'#ff8f80',700,'end')
        for size,color in [(length,'#302632'),(length*count/repos,'url(#r)')]:
            p.append(f'<rect x="{x}" y="{y+15}" width="{size}" height="9" rx="4.5" fill="{color}"/>')
    return ''.join(p)+'</g></svg>'

if __name__=='__main__':
    data=collect()
    for mobile in (True,False):
        name='resumen-movil.svg' if mobile else 'resumen.svg'
        (Path('assets/river')/name).write_text(render(*data,mobile=mobile),encoding='utf8')
