#!/usr/bin/env python3
"""Optional maintainer tool: generate lightweight OGP shells from player.html.
The actual player UI lives in player-ui.html; UI changes need no regeneration.
Normal viewing and JSON-only events do not require Python.
"""
import argparse
import html
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
START = '<!-- OGP:START -->'
END = '<!-- OGP:END -->'

def tags(base, title, description, image, page=None):
    esc = lambda v: html.escape(v, quote=True)
    alt = title + ' — MultiViewの複数視点視聴イメージ'
    values = {'og:type':'website','og:site_name':'MultiView','og:locale':'ja_JP','og:title':title,'og:description':description,'og:image':base+image,'og:image:type':'image/png','og:image:width':'1200','og:image:height':'630','og:image:alt':alt}
    if page is not None:
        values['og:url'] = base + page
    lines = [START, f'<meta name="description" content="{esc(description)}">']
    if page is not None:
        lines += [f'<link rel="canonical" href="{esc(base+page)}">']
    lines += [f'<meta property="{k}" content="{esc(v)}">' for k,v in values.items()]
    lines += [f'<meta name="{k}" content="{esc(v)}">' for k,v in {'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':base+image,'twitter:image:alt':alt}.items()]
    return '\n  '.join(lines+[END])

def inject(source, metadata):
    pattern = re.escape(START)+r'.*?'+re.escape(END)
    if re.search(pattern,source,re.S):
        return re.sub(pattern,lambda _:metadata,source,count=1,flags=re.S)
    return source.replace('</head>','\n  '+metadata+'\n</head>',1)

def main():
    p=argparse.ArgumentParser();p.add_argument('--base-url',required=True,help='Public site URL ending with /');args=p.parse_args()
    base=args.base_url.rstrip('/')+'/'
    u=urlsplit(base)
    if u.scheme!='https' or not u.netloc or u.query or u.fragment or u.username or u.password: p.error('Use an absolute HTTPS site URL without query or fragment.')
    generic='YouTube・Twitchのライブやアーカイブを最大9視点で楽しむ非公式の無料視聴ツール。'
    home=ROOT/'index.html'; player=ROOT/'player.html'; image='assets/ogp/multiview.png'
    home.write_text(inject(home.read_text(),tags(base,'MultiView | 複数視点で楽しむ',generic,image,'')),encoding='utf-8')
    shell=inject(player.read_text(),tags(base,'MultiView | 複数視点の視聴ページ',generic,image))
    player.write_text(shell,encoding='utf-8')
    catalogue=json.loads((ROOT/'data/events.json').read_text())
    for event in catalogue['events']:
        if event.get('sharePage') is not True: continue
        eid=event['id']; assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',eid)
        title=event['title']+' | MultiView'; desc=(event.get('description') or '複数視点で観戦')+'。YouTube・Twitchのライブやアーカイブを楽しめる非公式視聴ページ。'
        event_image=f'assets/ogp/{eid}.png'
        if not (ROOT/event_image).is_file(): event_image=image
        path=f'events/{eid}.html'
        out=inject(shell,tags(base,title,desc,event_image,path))
        out=out.replace('<head>','<head>\n  <base href="../">',1)
        out=re.sub(r'<title>.*?</title>',lambda _:f'<title>{html.escape(title)}</title>',out,count=1,flags=re.S)
        out=out.replace('<body>',f'<body data-event-id="{eid}">',1)
        (ROOT/'events').mkdir(exist_ok=True)
        (ROOT/path).write_text(out,encoding='utf-8')
        print(path)
if __name__=='__main__': main()
