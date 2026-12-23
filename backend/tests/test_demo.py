import os
import tempfile
import unittest
from pathlib import Path
from fastapi.testclient import TestClient
from backend.app.main import create_app, SEED, DEMO_ID

BASE = f'/api/demo/campaigns/{DEMO_ID}'
ADMIN = {'X-Admin-Token': 'test-only-secret'}

class DemoTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.time = 1750000000
        self.app = create_app(Path(self.temp.name)/'demo.sqlite3', 'test-only-secret', lambda: self.time)
        self.client = TestClient(self.app)
    def tearDown(self):
        self.client.close(); self.temp.cleanup()
    def start(self, client=None, opt=True):
        client = client or self.client
        r = client.post(BASE+'/start'); self.assertEqual(r.status_code,200,r.text)
        self.assertEqual(client.post(BASE+'/profile',json={'nickname':'Archivář','leaderboard_opt_in':opt}).status_code,200)
        return r.json()
    def finish(self, client=None, answers=True):
        client = client or self.client
        for f in reversed(SEED.fragments):
            self.assertEqual(client.post(BASE+'/simulate/'+f.id).status_code,200)
        data={'answers':[q.correct for q in SEED.questions] if answers else [0]*len(SEED.questions),'evidence':[q.evidence_id for q in SEED.questions]}
        r=client.post(BASE+'/deduction',json=data); self.assertEqual(r.status_code,200,r.text); return r.json()
    def test_prefetch_and_real_nfc_do_not_start(self):
        self.assertEqual(self.client.get('/').status_code,200)
        self.assertEqual(self.client.get('/n/a1?cmac=bogus').status_code,503)
        self.assertEqual(self.client.get(BASE+'/state').status_code,401)
        a=self.client.get(f'/api/demo/admin/campaigns/{DEMO_ID}/analytics',headers=ADMIN).json();self.assertEqual(a['started'],0)
    def test_server_timer_and_idempotence(self):
        s=self.start(); start=s['started_at']; self.time += 26*3600+5
        self.assertEqual(self.client.post(BASE+'/start').json()['started_at'],start)
        self.assertEqual(self.client.post(BASE+'/deduction',json={'answers':[],'evidence':[]}).status_code,409)
        self.assertFalse(self.finish(answers=False)['deduction_correct'])
        self.assertIsNone(self.client.get(BASE+'/state').json()['completed_at'])
        result=self.finish(); self.assertEqual(result['elapsed_seconds'],26*3600+5); self.assertIn('Případ uzavřen',result['epilogue'])
        self.time+=3600;self.assertEqual(self.finish()['elapsed_seconds'],26*3600+5)
        a=self.client.get(f'/api/demo/admin/campaigns/{DEMO_ID}/analytics',headers=ADMIN).json();self.assertEqual(a['events']['simulated_claim'],3);self.assertEqual(a['events']['case_completed'],1)
    def test_no_secrets_in_player_api(self):
        raw=self.start(); self.assertFalse(raw['deduction_ready']); self.assertEqual(raw['questions'],[]); self.assertIsNone(raw['epilogue']);self.assertNotIn('evidence',raw['fragments'][0]);self.assertEqual(self.client.get('/api/demo/admin/campaigns').status_code,401)
        self.finish();data=self.client.get(BASE+'/state').json(); self.assertNotIn('correct',data['questions'][0]);self.assertNotIn('evidence_id',data['questions'][0])
    def test_new_case_via_editor_api(self):
        draft=SEED.model_dump(); draft['title']='ECHO'; draft['fragments'][0]['title']='Nová stopa'
        self.assertEqual(self.client.post('/api/demo/admin/campaigns',headers=ADMIN,json={'id':'echo','story':draft}).status_code,200)
        self.assertEqual(self.client.post('/api/demo/campaigns/echo/start').status_code,404)
        self.assertEqual(self.client.post('/api/demo/admin/campaigns/echo/publish',headers=ADMIN).status_code,200)
        self.assertEqual(self.client.put('/api/demo/admin/campaigns/echo',headers=ADMIN,json=draft).status_code,409)
        self.assertEqual(self.client.post('/api/demo/campaigns/echo/start').json()['title'],'ECHO')
        self.assertEqual(self.client.get('/api/demo/campaigns/echo/leaderboard').json()['total'],0)
        bad=SEED.model_dump(); bad['questions'][0]['evidence_id']='missing';self.assertEqual(self.client.post('/api/demo/admin/campaigns',headers=ADMIN,json={'id':'bad','story':bad}).status_code,422)
    def test_leaderboard_order_visibility_and_ties(self):
        clients=[]
        try:
            for i in range(13):
                c=TestClient(self.app);clients.append(c);self.start(c,opt=(i!=12));self.time+=i//2+1;self.finish(c)
            d=clients[11].get(BASE+'/leaderboard?limit=10').json();self.assertEqual(d['total'],12);self.assertEqual(len(d['entries']),10);self.assertEqual(d['entries'][0]['rank'],1);self.assertEqual(d['entries'][1]['rank'],1);self.assertEqual(d['me']['rank'],11)
            self.assertEqual(len(clients[11].get(BASE+'/leaderboard?limit=10&offset=10').json()['entries']),2)
            self.assertIsNone(clients[12].get(BASE+'/leaderboard').json()['me'])
            self.start();self.assertEqual(self.client.get(BASE+'/leaderboard').json()['total'],12)
        finally:
            for c in clients:c.close()
    def test_csrf_and_invalid_input(self):
        self.assertEqual(self.client.post(BASE+'/start',headers={'Origin':'https://other.invalid'}).status_code,403)
        self.start();self.assertEqual(self.client.post(BASE+'/profile',json={'nickname':'','leaderboard_opt_in':True}).status_code,422)
        self.assertEqual(self.client.post(BASE+'/simulate/missing').status_code,404)
    def test_persistent_session_and_season_optin(self):
        s=self.start();cookie=self.client.cookies.get('pu_demo_session');self.time+=100
        with TestClient(self.app,cookies={'pu_demo_session':cookie}) as c:
            self.assertEqual(c.post(BASE+'/start').json()['started_at'],s['started_at']);self.assertEqual(c.get(BASE+'/state').json()['nickname'],'Archivář')
    def test_production_mode_refused(self):
        previous=os.environ.get('PU_MODE');os.environ['PU_MODE']='production'
        try:
            with self.assertRaises(RuntimeError):create_app(Path(self.temp.name)/'other.sqlite3')
        finally:
            if previous is None:del os.environ['PU_MODE']
            else:os.environ['PU_MODE']=previous

if __name__=='__main__':unittest.main()
