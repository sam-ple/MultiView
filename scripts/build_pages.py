#!/usr/bin/env python3
"""Create a static Pages artifact with dependency-aware cache-busting URLs.

The source tree is never modified. Python standard library only.
"""
import argparse
import hashlib
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
# Only site files are published; build scripts, tests and repository metadata stay out.
SITE_DIRS = ('admin', 'assets', 'css', 'data', 'docs', 'js', 'labs')
SITE_FILES = ('README.md', 'CHANGELOG.md', 'LICENSE', 'CNAME', 'robots.txt', 'sitemap.xml')
HTML_REF = re.compile(r'(<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*)([\'\"])([^\'\"]+)\2', re.I)
# Current source uses ES module imports / re-exports with literal relative paths.
JS_REF = re.compile(r'(\b(?:from\s+|import\s*(?:\(\s*)?))([\'\"])(\.{1,2}/[^\'\"\n]+)\2')
# Shared UI is loaded with fetch(new URL(..., import.meta.url)).
JS_URL = re.compile(r'(\bnew\s+URL\(\s*)([\'\"])(\.{1,2}/[^\'\"\n]+)\2(?=\s*,\s*import\.meta\.url\s*\))')
# 404.html can execute at arbitrary URLs, so its import is rooted at basePath.
ROOT_IMPORT = re.compile(r'(\bimport\(\s*basePath\s*\+\s*)([\'\"])([^\'\"]+)\2')


def build(source: Path, destination: Path):
    source, destination = source.resolve(), destination.resolve()
    if destination == source or destination in source.parents:
        raise ValueError('Destination must not be the source tree or its parent')
    if destination.exists() and (not destination.is_dir() or any(destination.iterdir())):
        raise ValueError('Destination must be a new or empty directory')
    paths = {p.relative_to(source) for p in source.glob('*.html') if p.is_file()}
    paths.update(Path(name) for name in SITE_FILES if (source / name).is_file())
    for directory in SITE_DIRS:
        paths.update(p.relative_to(source) for p in (source / directory).rglob('*')
                     if p.is_file() and not any(part.startswith('.') for part in p.relative_to(source).parts))
    for required in ('index.html', 'player.html', 'player-ui.html', 'admin/index.html', '404.html'):
        if Path(required) not in paths:
            raise ValueError(f'Missing required file: {required}')
    rendered, active = {}, set()

    def version_url(owner, url, suffixes, root_relative=False):
        parsed = urlsplit(url)
        if parsed.scheme or parsed.netloc or url.startswith('/'):
            return url  # External or absolute URL: do not rewrite.
        if Path(parsed.path).suffix.lower() not in suffixes:
            return url
        target = (source / (Path('.') if root_relative else owner.parent) / parsed.path).resolve()
        try:
            target = target.relative_to(source)
        except ValueError:
            raise ValueError(f'{owner}: reference outside site: {url}') from None
        if target not in paths:
            raise ValueError(f'{owner}: missing referenced file: {url}')
        # Hash the actual emitted content, including versioned dependency references.
        version = hashlib.sha256(render(target)).hexdigest()[:16]
        # Keep other query parameters and fragments intact. Source normally has no v=.
        query = [p for p in parsed.query.split('&') if p and p.split('=', 1)[0] != 'v']
        query.append('v=' + version)
        return parsed._replace(query='&'.join(query)).geturl()

    def rewrite(text, pattern, owner, suffixes, root_relative=False):
        return pattern.sub(lambda m: m[1] + m[2] + version_url(owner, m[3], suffixes, root_relative) + m[2], text)

    def render(path):
        if path in rendered:
            return rendered[path]
        if path in active:
            raise ValueError(f'Circular asset dependency: {path}')
        active.add(path)
        content = (source / path).read_bytes()
        if path.suffix == '.js':
            text = content.decode('utf-8')
            text = rewrite(text, JS_REF, path, {'.js', '.mjs'})
            text = rewrite(text, JS_URL, path, {'.html', '.js', '.mjs', '.css'})
            content = text.encode('utf-8')
        elif path.suffix == '.html':
            text = content.decode('utf-8')
            text = rewrite(text, HTML_REF, path, {'.js', '.mjs', '.css'})
            text = rewrite(text, ROOT_IMPORT, path, {'.js', '.mjs'}, True)
            content = text.encode('utf-8')
        active.remove(path)
        rendered[path] = content
        return content

    for path in sorted(paths):
        render(path)
    destination.mkdir(parents=True, exist_ok=True)
    for path, content in rendered.items():
        output = destination / path
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(content)
    return rendered


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=ROOT)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    files = build(args.source, args.output)
    print(f'Built {len(files)} files in {args.output}')


if __name__ == '__main__':
    main()
