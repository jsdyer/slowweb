"""Build tiny, independently viewable pages and count their actual UTF-8 files."""
from html import escape
import json
import re
from xml.etree import ElementTree as ET

def option(key, label, **data):
    attrs = ' '.join(f'data-{k}="{escape(str(v))}"' for k,v in data.items())
    return f'<option value="{escape(key)}" {attrs}>{escape(label)}</option>'

def postcards(root, out):
    options = []
    seen = set()
    for slug, place, region, art, alt, message in json.loads((root/'config/postcards.json').read_text()):
        if slug in seen or not re.fullmatch('[a-z0-9-]+',slug) or not re.fullmatch(r'(cards/)?[a-z0-9-]+\.svg',art):
            raise ValueError('Check postcard slug and artwork '+slug)
        seen.add(slug)
        svg = (root/'web'/art).read_bytes()
        if ET.fromstring(svg).get('viewBox') != '0 0 480 182' or not all([place,region,alt,message]):
            raise ValueError('Check postcard dimensions and labels '+slug)
        title = f'Greetings from {place}!'
        subtitle = region+' · Canada'
        path = f'cards/{slug}.htm'
        html = f'''<!doctype html><html lang="en-CA"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{escape(title)} · Slow Web</title>
<style>body{{max-width:50rem;margin:6vh auto;padding:1rem;text-align:center;background:#fffae4;color:#33327a;font:italic 1.2rem Georgia,serif}}small{{font:700 .9rem monospace;color:#803347}}img{{width:100%;height:auto;image-rendering:pixelated}}a{{color:inherit}}</style></head>
<body><h1>{escape(title)}</h1><small>{escape(subtitle)}</small>
<p><img src="../{art}" width="480" height="182" alt="{escape(alt)}"></p>
<p>~ {escape(message)} ~</p><a href="../?page={slug}#play">Try this postcard in the Slow Web simulator</a></body></html>'''.encode()
        if out:
            (out/path).parent.mkdir(exist_ok=True)
            (out/path).write_bytes(html)
        n = len(html)+len(svg)
        options.append(option(slug,f'{place} · {region} · {n:,} B',bytes=n,title=title,subtitle=subtitle,
                              art='./'+art,alt=alt,message=message,page='./'+path))
    return '<optgroup label="Canadian postcards">'+''.join(options)+'</optgroup>'
