"""Isolated interactive demonstration. Real NFC claims are intentionally disabled."""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException, Request, Response
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, model_validator

ROOT = Path(__file__).resolve().parents[2]
COOKIE = "pu_demo_session"
DEMO_ID = "fragment-42-demo"


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Fragment(StrictModel):
    id: str = Field(pattern=r"^[a-z0-9-]{1,40}$")
    title: str = Field(min_length=1, max_length=100)
    story: str = Field(min_length=1, max_length=5000)
    evidence: str = Field(min_length=1, max_length=1000)
    hint: str = Field(default="", max_length=1000)


class Question(StrictModel):
    prompt: str = Field(min_length=1, max_length=500)
    options: list[str] = Field(min_length=2, max_length=6)
    correct: int = Field(ge=0)
    evidence_id: str

    @model_validator(mode="after")
    def valid_options(self):
        if self.correct >= len(self.options) or any(not v.strip() or len(v) > 400 for v in self.options):
            raise ValueError("Neplatné možnosti nebo správná odpověď.")
        if len(set(self.options)) != len(self.options):
            raise ValueError("Možnosti se musí lišit.")
        return self


class Story(StrictModel):
    title: str = Field(min_length=1, max_length=120)
    briefing: str = Field(min_length=1, max_length=5000)
    fragments: list[Fragment] = Field(min_length=1, max_length=20)
    questions: list[Question] = Field(min_length=1, max_length=20)
    epilogue: str = Field(min_length=1, max_length=5000)

    @model_validator(mode="after")
    def valid_links(self):
        ids = [f.id for f in self.fragments]
        if len(set(ids)) != len(ids):
            raise ValueError("Identifikátory fragmentů se musí lišit.")
        if any(q.evidence_id not in ids for q in self.questions):
            raise ValueError("Každá otázka musí odkazovat na existující důkaz.")
        return self


class DraftCreate(StrictModel):
    id: str = Field(pattern=r"^[a-z0-9-]{1,60}$")
    story: Story


class Profile(StrictModel):
    nickname: str = Field(min_length=1, max_length=40)
    leaderboard_opt_in: bool = False


class Deduction(StrictModel):
    answers: list[int] = Field(max_length=20)
    evidence: list[str] = Field(max_length=20)


SEED = Story.model_validate({
    'title': 'FRAGMENT 42 — laboratorní případ',
    'briefing': 'Nad Prahou se rozpadlo neznámé těleso. Ve třech nalezených krystalech se zachovaly útržky utajeného výzkumu. Prozkoumej je v libovolném pořadí a zjisti původ tělesa, účel mise a bezpečný postup. Toto je fiktivní testovací případ, nikoli skutečná událost.',
    'fragments': [
        {'id':'a1','title':'Poslední snímek','story':'Svědkyně předala tři snímky. Archivní měření ukazuje, že těleso změnilo směr mimo předpovězenou dráhu a vyslalo pravidelnou sérii signálů před plánovaným rozpadem. Podobný vzor neodpovídá běžnému kameni.','evidence':'Změna dráhy, kontrolovaný rozpad a pravidelný signál ukazují na umělou sondu.','hint':'Porovnej předpovězenou a zaznamenanou dráhu.'},
        {'id':'b1','title':'Poslední hlas','story':'Rekonstrukce záznamu: „Náš domov se ztrácí. Uchovejte naše města, příběhy a jména. Předáváme je světu, který umí číst.“ Vzorek obsahuje osobní zvukové vzpomínky.','evidence':'Krystaly nesou archiv paměti zanikající civilizace určený k předání.','hint':'Všimni si, co si odesílatel přeje uchovat.'},
        {'id':'c1','title':'Vondrův zákaz','story':'Výzkumný protokol: po inicializaci WRITE zůstal zkušební vzorek prázdný. Vondra ručně zastavil experiment a označil režim READ ONLY jako jediný neztrátový postup.','evidence':'Zápis by přepsal archiv; režim READ ONLY uchová originál.','hint':'Porovnej následky režimů WRITE a READ ONLY.'},
    ],
    'questions': [
        {'prompt':'Co dopadlo nad Prahu?', 'options':['Přirozený asteroid','Uměle vytvořená sonda','Pozemský satelit bez archivu'], 'correct':1,'evidence_id':'a1'},
        {'prompt':'Jaký byl účel mise?', 'options':['Těžba energie','Průzkum pro útok','Uchování paměti civilizace'], 'correct':2,'evidence_id':'b1'},
        {'prompt':'Jak bezpečně pokračovat ve výzkumu?', 'options':['READ ONLY','WRITE inicializace','Zničit všechny vzorky'], 'correct':0,'evidence_id':'c1'}],
    'epilogue':'Případ uzavřen. Rozptýlené krystaly jsou paměťovou schránkou, nikoli zbraní. Díky tvému vyšetřování může být archiv rekonstruován bez vymazání originálu.'
})


def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def create_app(db_path: str | Path | None = None, admin_token: str | None = None, clock=time.time) -> FastAPI:
    if os.getenv("PU_MODE", "demo") != "demo":
        raise RuntimeError("Only isolated DEMO mode is implemented; production is disabled.")
    path = Path(db_path or os.getenv("PU_DEMO_DB", "data/demo.sqlite3"))
    path.parent.mkdir(parents=True, exist_ok=True)
    token = admin_token or os.getenv("PU_DEMO_ADMIN_TOKEN") or ""
    app = FastAPI(title="Prague Underground — demo", version="0.1.0-alpha.1", docs_url=None, redoc_url=None)

    @contextmanager
    def transaction():
        db = sqlite3.connect(path, timeout=10, isolation_level=None)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        try:
            db.execute("BEGIN IMMEDIATE")
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()

    with transaction() as db:
        db.executescript('''
        CREATE TABLE IF NOT EXISTS campaigns(id TEXT PRIMARY KEY, draft TEXT NOT NULL, published TEXT, published_at INTEGER);
        CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, session_hash TEXT UNIQUE NOT NULL, expires_at INTEGER NOT NULL, nickname TEXT);
        CREATE TABLE IF NOT EXISTS runs(player_id TEXT NOT NULL REFERENCES players(id), campaign_id TEXT NOT NULL REFERENCES campaigns(id), started_at INTEGER NOT NULL, completed_at INTEGER, opt_in INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(player_id,campaign_id));
        CREATE TABLE IF NOT EXISTS claims(player_id TEXT NOT NULL, campaign_id TEXT NOT NULL, fragment_id TEXT NOT NULL, claimed_at INTEGER NOT NULL, PRIMARY KEY(player_id,campaign_id,fragment_id), FOREIGN KEY(player_id,campaign_id) REFERENCES runs(player_id,campaign_id));
        CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, player_id TEXT, campaign_id TEXT NOT NULL, kind TEXT NOT NULL, detail TEXT, created_at INTEGER NOT NULL);
        ''')
        db.execute("INSERT OR IGNORE INTO campaigns VALUES (?,?,?,?)", (DEMO_ID, SEED.model_dump_json(), SEED.model_dump_json(), int(clock())))

    def now(): return int(clock())

    def event(db, player, campaign, kind, detail=None):
        db.execute("INSERT INTO events(player_id,campaign_id,kind,detail,created_at) VALUES (?,?,?,?,?)", (player,campaign,kind,detail,now()))

    def get_campaign(db, cid, published=True):
        row = db.execute("SELECT * FROM campaigns WHERE id=?", (cid,)).fetchone()
        if not row or (published and not row['published']): raise HTTPException(404,"Případ není dostupný.")
        return row

    def get_story(db, cid):
        return Story.model_validate_json(get_campaign(db,cid)['published'])

    def player(db, request, response=None):
        raw = request.cookies.get(COOKIE)
        if raw:
            row = db.execute("SELECT * FROM players WHERE session_hash=? AND expires_at>?",(digest(raw),now())).fetchone()
            if row: return row
        if response is None: raise HTTPException(401,"Herní relace vypršela. Otevři briefing znovu.")
        raw = secrets.token_urlsafe(32); pid = secrets.token_hex(16)
        db.execute("INSERT INTO players(id,session_hash,expires_at) VALUES (?,?,?)",(pid,digest(raw),now()+15552000))
        response.set_cookie(COOKIE,raw,max_age=15552000,httponly=True,samesite="lax",secure=(request.url.scheme=="https"),path="/")
        return db.execute("SELECT * FROM players WHERE id=?",(pid,)).fetchone()

    def get_run(db, p, cid):
        row = db.execute("SELECT * FROM runs WHERE player_id=? AND campaign_id=?",(p['id'],cid)).fetchone()
        if not row: raise HTTPException(409,"Nejprve otevři herní briefing.")
        return row

    def state(db, p, cid):
        story = get_story(db,cid); run = get_run(db,p,cid)
        claimed = {r[0] for r in db.execute("SELECT fragment_id FROM claims WHERE player_id=? AND campaign_id=?",(p['id'],cid))}
        eligible = {f.id for f in story.fragments}.issubset(claimed)
        finished = run['completed_at'] is not None
        return {"campaign_id":cid,"title":story.title,"briefing":story.briefing,"nickname":p['nickname'],"leaderboard_opt_in":bool(run['opt_in']),"started_at":run['started_at'],"completed_at":run['completed_at'],"elapsed_seconds":max(0,(run['completed_at'] if finished else now())-run['started_at']),"fragments":[{"id":f.id,"title":f.title,"claimed":f.id in claimed,**({"story":f.story,"evidence":f.evidence,"hint":f.hint} if f.id in claimed else {})} for f in story.fragments],"deduction_ready":eligible,"questions":[{"prompt":q.prompt,"options":q.options} for q in story.questions] if eligible else [],"epilogue":story.epilogue if finished else None,"demo":True}

    def require_admin(provided):
        if not token: raise HTTPException(503,"Studio není nastaveno. Nastav PU_DEMO_ADMIN_TOKEN.")
        if not provided or not hmac.compare_digest(provided,token): raise HTTPException(401,"Nesprávný přístupový klíč Studia.")

    @app.middleware("http")
    async def safety(request: Request, call_next):
        if request.method not in {"GET","HEAD","OPTIONS"}:
            origin = request.headers.get("origin")
            if origin and origin.rstrip("/") != str(request.base_url).rstrip("/"):
                return JSONResponse({"detail":"Cizí origin není povolen."},status_code=403)
            if request.headers.get("sec-fetch-site") == "cross-site":
                return JSONResponse({"detail":"Cizí web není povolen."},status_code=403)
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
        return response

    @app.get("/healthz")
    def health(): return {"status":"ok","mode":"demo","version":"0.1.0-alpha.1","real_nfc":False}

    @app.get("/api/demo/campaigns")
    def campaigns():
        with transaction() as db:
            return [{"id":r['id'],"title":Story.model_validate_json(r['published']).title} for r in db.execute("SELECT * FROM campaigns WHERE published IS NOT NULL ORDER BY published_at,id")]

    @app.post("/api/demo/campaigns/{cid}/start")
    def start(cid:str, request:Request, response:Response):
        with transaction() as db:
            get_campaign(db,cid); p=player(db,request,response)
            new=db.execute("INSERT OR IGNORE INTO runs(player_id,campaign_id,started_at) VALUES (?,?,?)",(p['id'],cid,now())).rowcount
            if new: event(db,p['id'],cid,"case_started")
            return state(db,p,cid)

    @app.get("/api/demo/campaigns/{cid}/state")
    def current(cid:str, request:Request):
        with transaction() as db:
            return state(db,player(db,request),cid)

    @app.post("/api/demo/campaigns/{cid}/profile")
    def profile(cid:str,data:Profile, request:Request):
        with transaction() as db:
            p=player(db,request); get_run(db,p,cid)
            db.execute("UPDATE players SET nickname=? WHERE id=?",(data.nickname,p['id']))
            db.execute("UPDATE runs SET opt_in=? WHERE player_id=? AND campaign_id=?",(int(data.leaderboard_opt_in),p['id'],cid))
            return {"nickname":data.nickname,"leaderboard_opt_in":data.leaderboard_opt_in}

    @app.post("/api/demo/campaigns/{cid}/simulate/{fid}")
    def simulate(cid:str,fid:str,request:Request):
        with transaction() as db:
            p=player(db,request); get_run(db,p,cid); story=get_story(db,cid)
            if not p['nickname']: raise HTTPException(409,"Zadej nejprve přezdívku.")
            if fid not in {f.id for f in story.fragments}: raise HTTPException(404,"Neznámý fragment.")
            new=db.execute("INSERT OR IGNORE INTO claims VALUES (?,?,?,?)",(p['id'],cid,fid,now())).rowcount
            if new: event(db,p['id'],cid,"simulated_claim",fid)
            return state(db,p,cid)

    @app.post("/api/demo/campaigns/{cid}/deduction")
    def deduction(cid:str,data:Deduction,request:Request):
        with transaction() as db:
            p=player(db,request); run=get_run(db,p,cid); story=get_story(db,cid)
            if run['completed_at'] is not None: return state(db,p,cid)
            if not p['nickname']: raise HTTPException(409,"Zadej nejprve přezdívku.")
            claimed={r[0] for r in db.execute("SELECT fragment_id FROM claims WHERE player_id=? AND campaign_id=?",(p['id'],cid))}
            if not {f.id for f in story.fragments}.issubset(claimed): raise HTTPException(409,"Nejdříve získej všechny důkazy testovacího případu.")
            correct=(data.answers==[q.correct for q in story.questions] and data.evidence==[q.evidence_id for q in story.questions])
            event(db,p['id'],cid,"deduction_attempted","correct" if correct else "incorrect")
            if correct:
                db.execute("UPDATE runs SET completed_at=? WHERE player_id=? AND campaign_id=? AND completed_at IS NULL",(max(now(),run['started_at']),p['id'],cid)); event(db,p['id'],cid,"case_completed")
            return {**state(db,p,cid),"deduction_correct":correct}

    @app.get("/api/demo/campaigns/{cid}/leaderboard")
    def leaderboard(cid:str,request:Request,limit:int=10,offset:int=0):
        if not 1<=limit<=100 or offset<0: raise HTTPException(400,"Neplatné stránkování.")
        with transaction() as db:
            get_campaign(db,cid)
            rows=db.execute("""SELECT p.id,p.nickname,r.completed_at-r.started_at AS elapsed,RANK() OVER (ORDER BY r.completed_at-r.started_at) AS rank FROM runs r JOIN players p ON p.id=r.player_id WHERE r.campaign_id=? AND r.completed_at IS NOT NULL AND r.opt_in=1 AND p.nickname IS NOT NULL ORDER BY elapsed,r.completed_at,p.id""",(cid,)).fetchall()
            raw=request.cookies.get(COOKIE); me=None
            if raw:
                p=db.execute("SELECT id FROM players WHERE session_hash=? AND expires_at>?",(digest(raw),now())).fetchone()
                if p: me=next((dict(rank=r['rank'],nickname=r['nickname'],elapsed_seconds=r['elapsed']) for r in rows if r['id']==p['id']),None)
            return {"entries":[dict(rank=r['rank'],nickname=r['nickname'],elapsed_seconds=r['elapsed']) for r in rows[offset:offset+limit]],"total":len(rows),"me":me,"demo":True}

    @app.get("/api/demo/admin/campaigns")
    def admin_list(x_admin_token:str|None=Header(default=None)):
        require_admin(x_admin_token)
        with transaction() as db:
            return [{"id":r['id'],"title":Story.model_validate_json(r['draft']).title,"published":r['published'] is not None} for r in db.execute("SELECT * FROM campaigns ORDER BY id")]

    @app.get("/api/demo/admin/campaigns/{cid}")
    def admin_detail(cid:str,x_admin_token:str|None=Header(default=None)):
        require_admin(x_admin_token)
        with transaction() as db:
            row=get_campaign(db,cid,False); return {"id":cid,"story":json.loads(row['draft']),"published":row['published'] is not None}

    @app.post("/api/demo/admin/campaigns")
    def create(data:DraftCreate,x_admin_token:str|None=Header(default=None)):
        require_admin(x_admin_token)
        with transaction() as db:
            if db.execute("SELECT 1 FROM campaigns WHERE id=?",(data.id,)).fetchone(): raise HTTPException(409,"ID případu již existuje.")
            db.execute("INSERT INTO campaigns(id,draft) VALUES (?,?)",(data.id,data.story.model_dump_json())); return {"id":data.id}

    @app.put("/api/demo/admin/campaigns/{cid}")
    def edit(cid:str,data:Story,x_admin_token:str|None=Header(default=None)):
        require_admin(x_admin_token)
        with transaction() as db:
            row=get_campaign(db,cid,False)
            if row['published']: raise HTTPException(409,"Publikovaná verze je neměnná; vytvoř nový případ.")
            db.execute("UPDATE campaigns SET draft=? WHERE id=?",(data.model_dump_json(),cid)); return {"id":cid}

    @app.post("/api/demo/admin/campaigns/{cid}/publish")
    def publish(cid:str,x_admin_token:str|None=Header(default=None)):
        require_admin(x_admin_token)
        with transaction() as db:
            row=get_campaign(db,cid,False)
            if row['published']: return {"id":cid,"published":True}
            Story.model_validate_json(row['draft']); db.execute("UPDATE campaigns SET published=draft,published_at=? WHERE id=?",(now(),cid)); return {"id":cid,"published":True}

    @app.get("/api/demo/admin/campaigns/{cid}/analytics")
    def analytics(cid:str,x_admin_token:str|None=Header(default=None)):
        require_admin(x_admin_token)
        with transaction() as db:
            get_campaign(db,cid,False)
            row=db.execute("SELECT COUNT(*) AS started,COUNT(completed_at) AS completed FROM runs WHERE campaign_id=?",(cid,)).fetchone()
            counts={r[0]:r[1] for r in db.execute("SELECT kind,COUNT(*) FROM events WHERE campaign_id=? GROUP BY kind",(cid,))}
            fragments={r[0]:r[1] for r in db.execute("SELECT fragment_id,COUNT(*) FROM claims WHERE campaign_id=? GROUP BY fragment_id",(cid,))}
            return {"started":row['started'],"completed":row['completed'],"events":counts,"fragments":fragments,"demo":True}

    @app.api_route("/n/{path:path}",methods=["GET","POST"])
    def real_nfc_disabled(path:str):
        raise HTTPException(503,"Reálné NFC není v této demo verzi povoleno.")

    @app.get("/")
    def home(): return FileResponse(ROOT/"frontend/player/index.html")

    @app.get("/studio")
    def studio(): return FileResponse(ROOT/"frontend/story-studio/index.html")

    app.mount("/assets/player",StaticFiles(directory=ROOT/"frontend/player"),name="player-assets")
    app.mount("/assets/studio",StaticFiles(directory=ROOT/"frontend/story-studio"),name="studio-assets")
    return app
