import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('collect', Path(__file__).resolve().parents[1] / 'scripts/collect_clock_starts.py')
collect = importlib.util.module_from_spec(spec)
spec.loader.exec_module(collect)

class CollectTests(unittest.TestCase):
    def test_duration_formats(self):
        self.assertEqual(collect.duration_seconds('PT2H28M56S'), 8936)
        self.assertEqual(collect.duration_seconds('P1DT2H'), 93600)
        for x in ('P0D', 'PT0S', 'PT', '', None, 'P1M', 'bad'):
            self.assertIsNone(collect.duration_seconds(x))
    def test_start_end_duration_and_manual(self):
        vid = 'e5wJ_WycXeY'
        d = {'clockSync':{'starts':{vid:{'videoZeroAt':'2026-02-22T18:20:00+09:00'}}},'teams':[{'members':[{'url':'https://www.youtube.com/watch?v='+vid}]}]}
        items=[{'id':vid,'liveStreamingDetails':{'actualStartTime':'2026-02-22T09:15:00Z','actualEndTime':'2026-02-22T11:45:00Z'},'contentDetails':{'duration':'PT2H30M'}},{'id':'wrong','contentDetails':{'duration':'PT1H'}}]
        collect.apply(d, items, '2026-12-12T08:00:00+00:00')
        e=d['clockSync']['starts'][vid]
        self.assertEqual(e['durationSeconds'],9000)
        self.assertEqual(e['startedAt'],'2026-02-22T09:15:00+00:00')
        self.assertEqual(e['endedAt'],'2026-02-22T11:45:00+00:00')
        self.assertEqual(e['videoZeroAt'],'2026-02-22T18:20:00+09:00')
        self.assertNotIn('wrong',d['clockSync']['starts'])
    def test_no_inference_from_missing_fields(self):
        vid='e5wJ_WycXeY';d={'clockSync':{'starts':{}},'teams':[{'members':[{'url':'https://www.youtube.com/live/'+vid}]}]}
        collect.apply(d,[{'id':vid,'contentDetails':{'duration':'PT1H'}}]);e=d['clockSync']['starts'][vid];self.assertEqual(e['durationSeconds'],3600);self.assertNotIn('startedAt',e);self.assertNotIn('endedAt',e)

if __name__ == '__main__':
    unittest.main()
