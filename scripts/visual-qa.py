"""Render actual repository README files using a documented GitHub-like browser approximation."""
import argparse, io, json, os, xml.etree.ElementTree as ET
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
    assert parser.h1 == 1, "A single textual H1 is required"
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
            assert "prefers-reduced-motion" in p.read_text(), url
    for url in parser.links:
        assert url, "Empty link"
        if not urlparse(url).scheme and not url.startswith("#"):
            assert (root / unquote(url.split("#")[0])).exists(), url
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
    cli.add_argument("--out", type=Path, default=Path("visual-evidence"))
    args=cli.parse_args()
    root=Path.cwd().resolve()
    out=args.out.resolve();out.mkdir(parents=True,exist_ok=True)
    html,body=render_html(root)
    source_checks(root,body)
    report={"engine":"Chromium via Playwright; local approximation, not github.com renderer","checks":[],"external_requests_blocked":True}
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
        for variant,path in (("before",args.base),("after",root)):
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
                            assert info["overflow"]<=1,(theme,width,info["overflow"])
                            assert all(i["loaded"] for i in info["images"]),(theme,width,info)
                            assert ("hero-light.svg" in info["images"][0]["current"]) == (theme=="light"),(theme,info["images"][0])
                        page.screenshot(path=str(out/f"{variant}-{theme}-{width}.png"),full_page=True,animations="allow")
                        report["checks"].append({"variant":variant,"theme":theme,"width":width,**info})
                        page.close()
                if variant=="after":
                    for theme in THEMES:
                        page=browser.new_page(viewport={"width":390,"height":960},color_scheme=theme,reduced_motion="reduce")
                        page.goto(f.as_uri(),wait_until="load")
                        selected=page.locator("img[src$='.svg']").evaluate_all("(imgs) => imgs.map(i => i.currentSrc)")
                        assert all(x.endswith("-static.svg") for x in selected),(theme,selected)
                        assert ("hero-light-static.svg" in selected[0]) == (theme=="light"),(theme,selected)
                        report["checks"].append({"motion_sources":theme,"all_static":True,"count":len(selected)})
                        page.close()
                    for name in ("hero","stack-1","workflow","contribution-dashboard"):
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
                    for i,im in enumerate(page.locator("main img").all()):
                        im.screenshot(path=str(out/f"section-mobile-{i:02}.png"))
                    page.close()
            finally: f.unlink(missing_ok=True)
        browser.close()
    if args.base:
        for theme in THEMES:
            for w in (1440,390):
                make_comparison(out/f"before-{theme}-{w}.png",out/f"after-{theme}-{w}.png",out/f"comparison-{theme}-{w}.png",min(w,600))
    (out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(f"Browser/source checks passed: {len(report['checks'])}. See report.json for before-state failures.")

if __name__=="__main__": main()
