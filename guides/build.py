"""Build the stand-alone guide pages into ../public, where Vite copies them into the site.

Usage: python guides/build.py      Affiliate links come from links.json. Run it before `npm run build`.
"""
import html, json, re, shutil
from pathlib import Path
from urllib.parse import quote_plus

ROOT = Path(__file__).parent
L = json.loads((ROOT / "links.json").read_text(encoding="utf-8"))
CSS = (ROOT / "guides.css").read_text(encoding="utf-8")
CALC = (ROOT / "calculator.js").read_text(encoding="utf-8")
FONT = '<link rel="icon" href="/favicon.png" type="image/png"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@500;600;700&display=swap">'
PLAIN = {"railway": "https://railway.com", "hostinger": "https://www.hostinger.com/in", "digitalocean": "https://www.digitalocean.com", "elevenlabs": "https://elevenlabs.io"}
PAGES = {  # key: (path, menu label, title, description)
    "calc": ("print-calculator/", "Price calculator", "3D print cost calculator", "Work out what to charge for a 3D print in rupees, including filament, electricity, printer wear, your time and failed prints."),
    "filament": ("filament-guide/", "Filament guide", "PLA, PETG or TPU for hot weather", "Which 3D printing filament to choose for heat and monsoon humidity, and what to buy first."),
    "django": ("deploy-django/", "Deploy Django", "Deploy Django: five settings that break first", "How to put a Django app online with Postgres, static files, HTTPS and a working health check."),
    "voice": ("ai-voiceover/", "AI voiceover", "AI voiceover: which plan lets you post it", "How to make an AI voiceover for reels, which ElevenLabs plan allows commercial use, and how to fix technical words."),
    "reels": ("reels/", "Reels", "Geeklytic reels", "The code behind each Geeklytic reel."),
    "disclosure": ("disclosure/", "How we earn", "How this site earns money", "How links on this site earn money."),
}


# Show only the reel named after # in the link, or the first one.
ONE_REEL = """<script>{const a=[...document.querySelectorAll('article[id]')],go=()=>{const t=a.find(x=>x.id===location.hash.slice(1))||a[0];a.forEach(x=>{x.hidden=x!==t;if(x!==t)x.querySelector('video').pause()})};addEventListener('hashchange',go);go()}</script>"""


def save(path, text):
    path.write_text(text, encoding="utf-8", newline="\n")


def affiliate(m, preview):
    key, attrs = m.group(1), 'target="_blank" '
    if key.startswith("amazon:"):
        live, url = bool(L["amazon_tag"]), "https://www.amazon.in/s?k=" + quote_plus(key[7:])
        if live:
            url += "&tag=" + quote_plus(L["amazon_tag"])
    else:
        live, url = bool(L[key]), L[key] or PLAIN[key]
    attrs += 'rel="sponsored nofollow noopener"' if live else 'rel="noopener"'
    note = "(not connected yet)" if preview and not live else ""
    return f'<a href="{html.escape(url)}" {attrs}>{m.group(2)}</a>' + (f' <span class="aff">{note}</span>' if note else "")


def body(key, preview):
    t = (ROOT / "pages" / f"{key}.html").read_text(encoding="utf-8")
    t = re.sub(r'<a data-aff="([^"]+)">(.*?)</a>', lambda m: affiliate(m, preview), t)
    t = t.replace("[[v]]", ("" if preview else "/") + "reels/")
    t = re.sub(r"\[\[(\w+)\]\]", lambda m: href(m.group(1), preview), t)
    if key != "disclosure":
        contact = L["site_url"].rstrip("/") + "/#contact" if preview else "/#contact"
        t += f'<section class="band"><div class="in prose"><h2 style="margin-top:0">Need this done for you?</h2><p>We fix deployments and build websites and web apps. <a href="{contact}">Get in touch</a> and tell us what you need.</p></div></section>'
    return t


def href(key, preview):
    return f"#{key}" if preview else "/" + PAGES[key][0]


def nav(cur, preview):
    """Live pages show only the name, so each page stands alone. The menu exists only in the review copy."""
    brand = "Geeklytic<span>.</span>"
    if not preview:
        return f'<header class="band top"><div class="in bar"><a class="logo" href="/"><img src="/favicon.png" width="36" height="36" alt="">{brand}</a></div></header>'
    a = "".join(f'<a href="{href(k, preview)}"{" aria-current=page" if k == cur else ""}>{q[1]}</a>' for k, q in PAGES.items())
    return f'<header class="band top"><nav class="in"><span class="logo">{brand}</span><span class="aff">Review menu, not on the live site:</span>{a}</nav></header>'


def foot(preview):
    live = any(L[k] for k in ("amazon_tag", "railway", "hostinger", "digitalocean", "elevenlabs"))
    t = "Some links may earn us a commission, at no extra cost to you. " if live or preview else ""
    if L["amazon_tag"]:
        t += "As an Amazon Associate I earn from qualifying purchases. "
    return f'<footer class="band"><div class="in"><p>{t}<a href="{href("disclosure", preview)}">How this site earns money</a></p><p>Geeklytic Solutions</p></div></footer>'


def head(title, desc, extra=""):
    return f'<!DOCTYPE html>\n<html lang="en-IN"><head><meta charset="utf-8"><title>{title}</title>{extra}<meta name="description" content="{html.escape(desc)}"><meta name="viewport" content="width=device-width,initial-scale=1">{FONT}'


dist = ROOT.parent / "public"
base = L["site_url"].rstrip("/")
for k, (path, _, title, desc) in PAGES.items():
    d = dist / path
    d.mkdir(parents=True, exist_ok=True)
    script = '<script src="/calculator.js"></script>' if k == "calc" else ""
    if k == "reels":
        script = ONE_REEL
    canon = f'<link rel="canonical" href="{base}/{path}"><meta property="og:title" content="{title}"><meta property="og:description" content="{html.escape(desc)}">'
    save(d / "index.html", head(f"{title} | Geeklytic", desc, canon) + f'<link rel="stylesheet" href="/guides.css"></head><body>{nav(k, False)}<main>{body(k, False)}</main>{foot(False)}{script}</body></html>')
save(dist / "guides.css", CSS)
save(dist / "calculator.js", CALC)
save(dist / "sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + f"<url><loc>{base}/</loc></url>" + "".join(f"<url><loc>{base}/{p[0]}</loc></url>" for p in PAGES.values()) + "</urlset>")

search = '<meta name="claude:search" content="Draft of the Geeklytic affiliate website: a 3D print price calculator in rupees shown as a layered vase, a filament guide, a Django deployment guide, an AI voiceover guide and an earnings disclosure. A visitor enters print costs and reads the guides. Dark navy website with teal accents.">'
sections = "".join(f'<main id="view-{k}"{"" if k == "calc" else " hidden"}>{body(k, True)}</main>' for k in PAGES)
router = """<script>{const v=[...document.querySelectorAll('main')],go=()=>{const k=location.hash.slice(1),t=v.find(m=>m.id==='view-'+k)||v[0];v.forEach(m=>m.hidden=m!==t);document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+t.id.slice(5)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};addEventListener('hashchange',go);go()}</script>"""
save(ROOT / "preview.html", head("Geeklytic affiliate site", PAGES["calc"][3]).replace("</title>", "</title>" + search) + f"<style>{CSS}</style></head><body>{nav('calc', True)}{sections}{foot(True)}<script>{CALC}</script>{router}</body></html>")
print("Built", len(PAGES), "pages. Live links:", [k for k in ("amazon_tag", "railway", "hostinger", "digitalocean", "elevenlabs") if L[k]] or "none")
