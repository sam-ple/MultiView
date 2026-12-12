#!/usr/bin/env python3
"""Optional local helper: fetch actualStartTime, actualEndTime and duration via official YouTube Data API.
Writes a separate candidate JSON; never modifies the source event or stores the API key.
"""
import argparse
import datetime as dt
import getpass
import json
import re
from pathlib import Path
from urllib.parse import urlencode, urlparse, parse_qs
from urllib.request import Request, urlopen
from urllib.error import URLError


def video_id(url):
    p = urlparse(url)
    if p.scheme != 'https':
        return None
    if p.hostname in ('youtube.com', 'www.youtube.com', 'm.youtube.com'):
        v = parse_qs(p.query).get('v', [''])[0] if p.path == '/watch' else p.path.removeprefix('/live/') if p.path.startswith('/live/') else ''
    elif p.hostname == 'youtu.be':
        v = p.path.strip('/')
    else:
        return None
    return v if re.fullmatch(r'[A-Za-z0-9_-]{11}', v) else None


def iso_stamp(value):
    if not isinstance(value, str):
        return None
    try:
        stamp = dt.datetime.fromisoformat(value.replace('Z', '+00:00'))
        return stamp.isoformat() if stamp.tzinfo is not None else None
    except ValueError:
        return None


def duration_seconds(value):
    if not isinstance(value, str):
        return None
    match = re.fullmatch(r'P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?', value)
    if not match:
        return None
    days, hours, minutes, seconds = (int(x or 0) for x in match.groups())
    total = days * 86400 + hours * 3600 + minutes * 60 + seconds
    return total if 0 < total <= 9007199254740991 else None


def apply(data, items, retrieved_at=None):
    known = data['clockSync']['starts']
    ids = {video_id(m.get('url', '')) for t in data['teams'] for m in t['members']} - {None}
    retrieved_at = retrieved_at or dt.datetime.now(dt.timezone.utc).isoformat()
    for item in items:
        vid = item.get('id')
        if vid not in ids:
            continue
        live = item.get('liveStreamingDetails', {})
        values = {
            'startedAt': iso_stamp(live.get('actualStartTime')),
            'endedAt': iso_stamp(live.get('actualEndTime')),
            'durationSeconds': duration_seconds(item.get('contentDetails', {}).get('duration')),
        }
        fields = {k:v for k,v in values.items() if v is not None}
        if not fields:
            continue
        entry = known.setdefault(vid, {})
        sources = entry.setdefault('fieldSources', {})
        # Preserve independently sourced values and the manual video-zero correction.
        # Remove missing previously API-sourced fields, rather than keeping stale API data.
        for k in values:
            if k not in fields and sources.get(k, '').startswith('YouTube Data API'):
                entry.pop(k, None)
                sources.pop(k, None)
        for k,v in fields.items():
            entry[k] = v
            sources[k] = 'YouTube Data API videos.list / ' + {
                'startedAt':'liveStreamingDetails.actualStartTime',
                'endedAt':'liveStreamingDetails.actualEndTime',
                'durationSeconds':'contentDetails.duration',
            }[k]
        if 'startedAt' in fields:
            entry['precision'] = 'second'
        entry['apiRetrievedAt'] = retrieved_at
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('event', type=Path)
    parser.add_argument('output', type=Path, help='new candidate file, not an existing file')
    args = parser.parse_args()
    if args.output.exists() or args.event.resolve() == args.output.resolve():
        parser.error('Output must be a new file')
    data = json.loads(args.event.read_text(encoding='utf-8'))
    if data.get('status') != 'archive' or 'clockSync' not in data:
        parser.error('Use the archive event with experimental clockSync settings')
    ids = sorted({video_id(m.get('url', '')) for t in data['teams'] for m in t['members']} - {None})
    if not ids:
        parser.error('No YouTube video IDs')
    key = getpass.getpass('YouTube Data API key (not saved): ').strip()
    if not key:
        parser.error('API key required for this optional tool')
    items = []
    try:
        for i in range(0, len(ids), 50):
            query = urlencode({'part':'liveStreamingDetails,contentDetails','id':','.join(ids[i:i+50]),'key':key})
            with urlopen(Request('https://www.googleapis.com/youtube/v3/videos?' + query), timeout=25) as response:
                items.extend(json.load(response)['items'])
    except (URLError, TimeoutError, ValueError, KeyError):
        # Do not display exception URLs, which may contain the key.
        raise SystemExit('API request failed; check the API key, quota and network. No output was written.') from None
    data = apply(data, items)
    with args.output.open('x', encoding='utf-8') as out:
        json.dump(data, out, ensure_ascii=False, indent=2)
        out.write('\n')
    for field in ('startedAt', 'endedAt', 'durationSeconds'):
        n = sum(field in data['clockSync']['starts'].get(v, {}) for v in ids)
        print(f'{field}: {n}/{len(ids)}')
    print(f'Private candidate: {args.output}. Verify timing and API data retention requirements before publishing.')


if __name__ == '__main__':
    main()
