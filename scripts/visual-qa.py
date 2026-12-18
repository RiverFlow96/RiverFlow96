"""Render actual repository README files using a documented GitHub-like browser approximation."""
import argparse, io, json, os, xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from pathlib import Path
from urllib.parse import urlparse, unquote
from html.parser import HTMLParser
import mistune
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

WIDTHS = (1920, 1440, 1280, 768, 390, 320)
THEMES = ("light", "dark")
MD = mistune.create_markdown(escape=False, plugins=["table", "strikethrough", "url"])

class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.images = []
        self.links = []
        self.h1 = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "h1": self.h1 += 1
        if tag == "img": self.images.append((a.get("src", ""), a.get("alt", "")))
        if tag == "source": self.images.append((a.get("srcset", ""), "theme variant"))
        if tag == "a": self.links.append(a.get("href", ""))

def source_checks(root, body):
    parser = Resources()
    parser.feed(body)
    assert parser.h1 <= 1, "At most one textual H1 is allowed"
    assert parser.h1 or any("RiverFlow" in alt for _,alt in parser.images), "Missing profile identity"
    assert parser.images, "No images"
    for url, alt in parser.images:
        assert alt.strip(), f"Missing alternative text: {url}"
        assert not urlparse(url).scheme and not url.startswith("//"), f"Remote image: {url}"
        p = (root / unquote(url)).resolve()
        assert p.is_relative_to(root.resolve()) and p.is_file() and p.stat().st_size > 0, url
        if p.suffix == ".svg":
            tree = ET.parse(p)
            assert tree.getroot().tag.endswith("svg"), url
            assert not list(tree.iter("{http://www.w3.org/2000/svg}script")), url
            if "-animado.svg" in url or "@keyframes" in p.read_text():
                assert "prefers-reduced-motion" in p.read_text(), url
    for url in parser.links:
        assert url, "Empty link"
        if not urlparse(url).scheme and not url.startswith("#"):
            assert (root / unquote(urlparse(url).path)).exists(), url
        else:
            assert url.startswith(("https://", "#")), url

def render_html(root):
    body = MD((root / "README.md").read_text(encoding="utf-8"))
    # GitHub-like content typography and max-width, not GitHub's sanitizer or full profile shell.
    style = """
    :root{color-scheme:light dark;--fg:#1f2328;--bg:#fff;--line:#d1d9e0;--link:#0969da}
    @media(prefers-color-scheme:dark){:root{--fg:#f0f6fc;--bg:#0d1117;--line:#30363d;--link:#58a6ff}}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}
    main{max-width:820px;padding:24px 32px 42px;margin:0 auto}
    @media(max-width:768px){main{padding:18px 16px 32px}}
    h1,h2{font-weight:600;border-bottom:1px solid var(--line);padding-bottom:.3em;margin:24px 0 16px;line-height:1.25}
    h1{font-size:2em}h2{font-size:1.5em}h3{font-size:1.25em;margin:24px 0 16px}
    p,blockquote{margin:0 0 16px}img{max-width:100%;height:auto;vertical-align:middle;margin:3px 0}
    picture{display:inline-block;max-width:100%}a{color:var(--link);text-decoration:none}a:hover{text-decoration:underline}
    table{border-collapse:collapse;max-width:100%;display:block;overflow:auto}td,th{border:1px solid var(--line);padding:6px 13px}
    hr{border:0;border-top:1px solid var(--line);margin:24px 0}sub{font-size:75%}
    pre{white-space:pre-wrap;overflow-wrap:anywhere}body{overflow-wrap:anywhere}
    """
    return "<!doctype html><html lang='en'><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'><style>"+style+"</style><main>"+body+"</main></html>", body

def make_comparison(a, b, out, width):
    images = []
    for path in (a,b):
        im = Image.open(path).convert("RGB")
        im.thumbnail((width,10000))
        images.append(im)
    w = images[0].width+images[1].width+16
    h = max(i.height for i in images)
    result = Image.new("RGB",(w,h),"#7b899a")
    result.paste(images[0],(0,0));result.paste(images[1],(images[0].width+16,0))
    result.save(out)

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument("--base", type=Path)
    cli.add_argument("--v4", type=Path)
    cli.add_argument("--out", type=Path, default=Path("visual-evidence"))
    args=cli.parse_args()
    root=Path.cwd().resolve()
    out=args.out.resolve();out.mkdir(parents=True,exist_ok=True)
    html,body=render_html(root)
    source_checks(root,body)
    report={"engine":"Chromium via Playwright; local approximation, not github.com renderer","checks":[],"external_requests_blocked":True}
    urls=["https://riverflow.dpdns.org/","https://riverflow.dpdns.org/cv/Yordany-Almeda-Riveron-CV-EN.pdf","https://riverflow.dpdns.org/cv/Yordany-Almeda-Riveron-CV-ES.pdf","https://fullstack-todolist.pages.dev/","https://freemarket.riverflow.dpdns.org/","https://pos-retail-web.onrender.com/","https://linkedin.com/in/riverflow96"]
    def probe(url):
        try:
            with urlopen(Request(url,headers={"User-Agent":"Mozilla/5.0 RiverFlow profile link check"}),timeout=12) as response:
                return {"url":url,"status":response.status,"final":response.geturl(),"result":"reachable" if response.status<400 else "unverified"}
        except HTTPError as error:
            return {"url":url,"status":error.code,"result":"blocked_or_auth" if error.code in (401,403,429,999) else "http_error"}
        except Exception as error:
            return {"url":url,"result":"unverified","error":str(error)}
    with ThreadPoolExecutor(max_workers=4) as executor:
        report["external_links"]=list(executor.map(probe,urls))
    print("External links:", json.dumps(report["external_links"]))
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
        # Check actual SVG text geometry in Chromium at intrinsic size. Screen content in
        # embedded authentic PNGs is evidence, not re-authored UI text.
        resources=Resources();resources.feed(body)
        for url,_ in resources.images:
            if not url.endswith(".svg"): continue
            page=browser.new_page(viewport={"width":1000,"height":900},reduced_motion="reduce")
            page.goto((root/unquote(url)).resolve().as_uri(),wait_until="load")
            geometry=page.evaluate("""() => {
                const root=document.documentElement, box=root.getBoundingClientRect();
                const texts=[...root.querySelectorAll('text')].map(n=>{const r=n.getBoundingClientRect();return {label:n.textContent,x:r.x-box.x,y:r.y-box.y,w:r.width,h:r.height,font:parseFloat(getComputedStyle(n).fontSize),fill:getComputedStyle(n).fill}});
                const outside=texts.filter(t=>t.x<-.5||t.y<-.5||t.x+t.w>box.width+.5||t.y+t.h>box.height+.5);
                const overlaps=[];for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){let a=texts[i],b=texts[j];let w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(w>3&&h>3&&w*h>Math.min(a.w*a.h,b.w*b.h)*.22)overlaps.push([a.label,b.label])}
                const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
                const light=/hero-light(?:-static)?\.svg$/.test(location.pathname);
                const systems=location.pathname.includes("/systems/");
                const bg=systems?(light?[233,240,246]:[16,38,56]):(light?[246,233,223]:[52,38,35]); const L=lum(bg);
                const lowContrast=texts.flatMap(t=>{const rgb=t.fill.match(/\d+/g)?.slice(0,3).map(Number);if(!rgb||rgb.length!==3)return [];const l=lum(rgb),ratio=(Math.max(l,L)+.05)/(Math.min(l,L)+.05);return ratio<4.5?[{label:t.label,ratio:Math.round(ratio*100)/100}]:[]});
                return {outside,overlaps,lowContrast,minFont:Math.min(...texts.map(t=>t.font)),width:box.width}
            }""")
            report["checks"].append({"svg_geometry":url,**geometry})
            assert not geometry["outside"],(url,geometry["outside"])
            assert not geometry["overlaps"],(url,geometry["overlaps"])
            # Contrast is conservative against the brightest dark panel / dark text on light panel.
            # Record for human review because the image may use gradients/other backing surfaces.
            page.close()
        for variant,path in (("before",args.base),("v4",args.v4),("after",root)):
            if path is None: continue
            path=path.resolve()
            doc,_=render_html(path)
            # Keep document adjacent to README to resolve original local assets.
            f=path/".readme-preview.html";f.write_text(doc,encoding="utf-8")
            try:
                for theme in THEMES:
                    for width in WIDTHS:
                        page=browser.new_page(viewport={"width":width,"height":960},color_scheme=theme,device_scale_factor=1)
                        page.route("http://**/*",lambda r:r.abort())
                        page.route("https://**/*",lambda r:r.abort())
                        page.goto(f.as_uri(),wait_until="load")
                        page.locator("img").evaluate_all("(imgs) => Promise.all(imgs.map(i => i.decode().catch(()=>{})))")
                        info=page.evaluate("""() => ({overflow:document.documentElement.scrollWidth-innerWidth,images:[...document.images].map(i=>({src:i.getAttribute('src'),current:i.currentSrc,loaded:i.complete&&i.naturalWidth>0,width:Math.round(i.getBoundingClientRect().width)}))})""")
                        if variant=="after":
                            for image in info["images"]:
                                if "/assets/classic/" in image["current"] or "/assets/project-" in image["current"]:
                                    assert ("/mobile/" in image["current"]) == (width <= 768), (width, image)
                            assert info["overflow"]<=1,(theme,width,info["overflow"])
                            assert all(i["loaded"] for i in info["images"]),(theme,width,info)
                            assert info["images"][0]["current"].endswith("/movil-animado.svg" if width <= 660 else "/portada-animado.svg"), (theme,info["images"][0])
                        page.screenshot(path=str(out/f"{variant}-{theme}-{width}.png"),full_page=True,animations="allow")
                        report["checks"].append({"variant":variant,"theme":theme,"width":width,**info})
                        page.close()
                if variant=="after":
                    for theme in THEMES:
                        page=browser.new_page(viewport={"width":390,"height":960},color_scheme=theme,reduced_motion="reduce")
                        page.goto(f.as_uri(),wait_until="load")
                        selected=page.locator("img[src$='.svg']").evaluate_all("(imgs) => imgs.map(i => i.currentSrc)")
                        assert all(not x.endswith("-animado.svg") for x in selected),(theme,selected)
                        assert selected[0].endswith("/movil.svg"),(theme,selected)
                        report["checks"].append({"motion_sources":theme,"all_static":True,"count":len(selected)})
                        page.close()
                    for name in ("portada-animado","stack-animado","actividad-animado"):
                        for reduced in ("no-preference","reduce"):
                            page=browser.new_page(viewport={"width":1280,"height":960},color_scheme="dark",reduced_motion=reduced,device_scale_factor=1)
                            page.goto(f.as_uri(),wait_until="load")
                            locator=page.locator(f"img[src$='/{name}.svg']").first
                            page.wait_for_timeout(180)
                            one=locator.screenshot(path=str(out/f"motion-{name}-{reduced}-a.png"),animations="allow")
                            page.wait_for_timeout(1100)
                            two=locator.screenshot(path=str(out/f"motion-{name}-{reduced}-b.png"),animations="allow")
                            a,b=(Image.open(io.BytesIO(x)).convert("RGB") for x in (one,two))
                            changed=ImageChops.difference(a,b).getbbox() is not None
                            assert changed == (reduced=="no-preference"),f"Motion check {name} {reduced}: {changed}"
                            report["checks"].append({"asset":name,"motion":reduced,"frames_differ":changed})
                            page.close()
                    page=browser.new_page(viewport={"width":390,"height":960},color_scheme="dark",reduced_motion="reduce")
                    page.goto(f.as_uri(),wait_until="load")
                    for panel in page.locator("main details").all():
                        if not panel.evaluate("node => node.open"):
                            panel.locator("summary").click()
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    for i,im in enumerate(page.locator("main img").all()):
                        im.screenshot(path=str(out/f"section-mobile-{i:02}.png"))
                    page.close()
            finally: f.unlink(missing_ok=True)
        browser.close()
    for baseline,path in (("before",args.base),("v4",args.v4)):
        if path:
            for theme in THEMES:
                for w in (1440,390,320):
                    make_comparison(out/f"{baseline}-{theme}-{w}.png",out/f"after-{theme}-{w}.png",out/f"comparison-{baseline}-{theme}-{w}.png",min(w,600))
    (out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(f"Browser/source checks passed: {len(report['checks'])}. See report.json for before-state failures.")

if __name__=="__main__": main()

