import copy
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
from postcards import postcards
from build import amount, build, estimate, read_editions, simulator


class Records(unittest.TestCase):
    def test_growing_edition_preserves_old_receipts_and_routes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            for folder in ['data','web','config']:
                shutil.copytree(ROOT/folder,root/folder)
            shutil.copy(ROOT/'tool.json',root)
            editions=read_editions(root)
            file_key,latest=editions[-1]
            added=copy.deepcopy(latest['results'][0])
            added.update(id='another-source',name='A source with <punctuation>')
            latest['results'].append(added)
            (root/'data/editions'/(file_key+'.json')).write_text(json.dumps(latest))
            build(root)
            out=root/'dist'
            self.assertIn('<link rel="canonical" href="https://coolcode.ca/slowweb/">',(out/'index.html').read_text())
            profiles=(out/'records').rglob('index.html')
            expected={p.parent.relative_to(out).as_posix()+'/' for p in profiles}
            expected.update(["modem-pool/","pocket-freenet/"])
            self.assertEqual(expected,{node.text.removeprefix('https://coolcode.ca/slowweb/') for node in ET.parse(out/'sitemap.xml').findall('.//{*}loc')})
            self.assertIn('records/another-source/',expected)
            self.assertIn('&lt;punctuation&gt;',(out/'records/another-source/index.html').read_text())
            self.assertEqual(json.loads((out/'data/status.json').read_text())['receipt_count'],sum(len(ed['results']) for _,ed in editions))
            for route in expected:
                self.assertIn(f'<link rel="canonical" href="https://coolcode.ca/slowweb/{route}">',(out/route/'index.html').read_text())
    def test_simulator_includes_only_complete_nonempty_receipts_and_links_to_edition(self):
        key, latest = read_editions(ROOT)[-1]
        row = copy.deepcopy(latest["results"][0])
        row.update(id="new-task", name="A <new> task", outcome="completed")
        row["network"].update(all_observed_responses_finished=True, encoded_bytes=7301)
        markup = simulator(ROOT, [row], key)
        self.assertIn(f'./records/new-task/visits/{key.lower()}/', markup)
        self.assertIn('data-bytes="7301"', markup)
        self.assertIn("A &lt;new&gt; task", markup)
        row["network"]["all_observed_responses_finished"]=False
        self.assertNotIn("new-task", simulator(ROOT, [row], key))
        self.assertIn("demo-100000", simulator(ROOT, [], key))

    def test_postcards_count_both_files_and_accept_another_place(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            for folder in ('config','web'):
                shutil.copytree(ROOT/folder,root/folder)
            config=root/'config/postcards.json'
            cards=json.loads(config.read_text())
            self.assertEqual({row[2] for row in cards}, {
                'Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador',
                'Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island',
                'Quebec','Saskatchewan','Yukon'})
            self.assertEqual(len({row[3] for row in cards}),len(cards))
            cards.append(['another','Another & more','Nova Scotia','harbour.svg','A ferry','Hello!'])
            config.write_text(json.dumps(cards))
            options=ET.fromstring(postcards(root,root))
            self.assertEqual(len(options),len(cards))
            for opt,(slug,place,_,art,alt,_) in zip(options,cards):
                page=root/opt.get('data-page')
                self.assertIn(f'?page={slug}#play',page.read_text())
                self.assertEqual(opt.get('data-alt'),alt)
                self.assertIn(place,opt.text)
                self.assertEqual(int(opt.get('data-bytes')),page.stat().st_size+(root/'web'/art).stat().st_size)

    def test_partial_or_inaccessible_document_has_no_speed_claim(self):
        row={'outcome':'completed','network':{'encoded_bytes':7000,'finished':1,'all_observed_responses_finished':True}}
        self.assertEqual(estimate(row,56),'1.0 s')
        row['outcome']='unavailable'
        self.assertEqual(estimate(row,56),'Unavailable')
        row['outcome']='completed'
        row['network']['all_observed_responses_finished']=False
        self.assertIn('partial',amount(row))
        self.assertEqual(estimate(row,56),'Unavailable')
