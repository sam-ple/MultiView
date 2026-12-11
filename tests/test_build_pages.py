"""Run with python3 -B -m unittest discover -s tests -p 'test_build_pages.py' -v."""
import hashlib
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from build_pages import build


def snapshot(root):
    return {p.relative_to(root).as_posix(): p.read_bytes() for p in root.rglob('*') if p.is_file()}


class BuildPagesTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.work = Path(self.temp.name)
        self.source = self.work / 'source'
        shutil.copytree(ROOT, self.source, ignore=shutil.ignore_patterns('.git', '_site', '__pycache__'))
        self.before = snapshot(self.source)
        self.first = self.run_build('first')

    def run_build(self, name):
        dest = self.work / name
        build(self.source, dest)
        return snapshot(dest)

    def changed(self, new):
        return {p for p in self.first.keys() | new.keys() if self.first.get(p) != new.get(p)}

    def edit(self, path, extra):
        with (self.source / path).open('ab') as f:
            f.write(extra)

    def test_source_unchanged_and_deterministic(self):
        self.assertEqual(self.before, snapshot(self.source))
        self.assertEqual(self.first, self.run_build('second'))

    def test_published_files_and_data(self):
        for name, data in self.before.items():
            if name.startswith(('data/', 'assets/', 'docs/', 'labs/')):
                self.assertEqual(self.first[name], data, name)
        self.assertFalse(any(p.startswith(('.github/', 'scripts/', 'tests/')) for p in self.first))
        for name in ['index.html', 'player.html', 'player-ui.html', 'privacy.html', '404.html', 'admin/index.html']:
            self.assertIn(name, self.first)

    def test_all_versioned_urls_match_output_bytes(self):
        # Verify all actual runtime references, not merely that a query parameter exists.
        found = 0
        for name, data in self.first.items():
            if not name.endswith(('.js', '.html')):
                continue
            for m in re.finditer(r'''["']([^"'\s<>]+\.(?:js|css|html)\?v=([a-f0-9]{16}))["']''', data.decode()):
                url, expected = m.groups()
                base = 'https://example.github.io/MultiView/' + name
                # 404 basePath import is already root-relative to the project; 404.html is at its root.
                path = urlsplit(urljoin(base, url)).path.removeprefix('/MultiView/')
                self.assertIn(path, self.first, (name, url))
                self.assertEqual(hashlib.sha256(self.first[path]).hexdigest()[:16], expected, (name, url))
                found += 1
        self.assertGreaterEqual(found, 27)
        for name, refs in {
            'index.html': ['./css/style.css', './js/analytics.js', './js/home.js'],
            'player.html': ['./css/style.css', './js/event-ids.js', './js/analytics.js', './js/main.js'],
            'privacy.html': ['./css/style.css', './js/analytics.js'],
            'admin/index.html': ['admin.css', '../js/event-ids.js', 'admin.js'],
            '404.html': ['js/event-ids.js'],
            'js/main.js': ['./players/chat.js', './seek.js', './auto-sync.js', './layout.js', './players/youtube.js', './players/source.js', './players/twitch.js', './events.js', '../player-ui.html'],
            'js/home.js': ['./events.js'],
            'js/auto-sync.js': ['./seek.js'],
            'js/players/source.js': ['./youtube.js', './twitch.js'],
            'admin/admin.js': ['../js/players/source.js'],
        }.items():
            for ref in refs:
                self.assertIn((ref + '?v=').encode(), self.first[name], (name, ref))

    def test_data_only_change_keeps_assets(self):
        self.edit('data/events.json', b'\n')
        self.assertEqual(self.changed(self.run_build('data-change')), {'data/events.json'})

    def test_dependency_change_propagates(self):
        self.edit('js/seek.js', b'\n// changed\n')
        self.assertEqual(self.changed(self.run_build('seek-change')), {'js/seek.js', 'js/auto-sync.js', 'js/main.js', 'player.html'})

    def test_shared_dependency_reaches_admin_and_player(self):
        self.edit('js/players/youtube.js', b'\n// changed\n')
        self.assertEqual(self.changed(self.run_build('youtube-change')), {'js/players/youtube.js', 'js/players/source.js', 'js/main.js', 'player.html', 'admin/admin.js', 'admin/index.html'})

    def test_player_template_change_propagates(self):
        self.edit('player-ui.html', b'\n<!-- changed -->\n')
        self.assertEqual(self.changed(self.run_build('ui-change')), {'player-ui.html', 'js/main.js', 'player.html'})

    def test_css_change_propagates(self):
        self.edit('css/style.css', b'\n/* changed */\n')
        self.assertEqual(self.changed(self.run_build('css-change')), {'css/style.css', 'index.html', 'player.html', 'privacy.html'})

    def test_legacy_import_change_propagates(self):
        self.edit('js/event-ids.js', b'\n// changed\n')
        self.assertEqual(self.changed(self.run_build('legacy-change')), {'js/event-ids.js', '404.html', 'player.html', 'admin/index.html'})

    def test_missing_dependency_stops_build(self):
        (self.source / 'js/seek.js').unlink()
        with self.assertRaisesRegex(ValueError, 'missing referenced file'):
            self.run_build('broken')

    def test_refuse_nonempty_output(self):
        with self.assertRaisesRegex(ValueError, 'new or empty directory'):
            build(self.source, self.work / 'first')

    def test_json_revalidation_and_external_urls_preserved(self):
        for name in ('js/events.js', 'admin/admin.js', '404.html'):
            self.assertIn(b"cache:'no-cache'", self.first[name])
        self.assertIn(b'https://sam-ple.github.io/MultiView/assets/ogp/multiview.png', self.first['index.html'])
        self.assertIn(b'player.html?event=', self.first['404.html'])
        self.assertNotIn(b'?v=', self.first['js/events.js'])


if __name__ == '__main__':
    unittest.main()
