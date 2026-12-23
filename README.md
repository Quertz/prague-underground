# PRAGUE UNDERGROUND

Soukromý vývojový repozitář městské detektivní hry. Závazné zadání je v [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md); obsahuje interní spoilery.

## Stav: 0.1.0-alpha.1 — izolované laboratorní demo

- Player Frontend: tři simulované fragmenty FRAGMENT 42, persistentní pseudonymní spis a finální dedukce, serverový čas, volitelné zveřejnění a stránkovaný žebříček.
- Story Studio: formulářový editor příběhu, libovolný počet fragmentů a otázek v rámci limitů, kontrola vazeb, koncept, neměnná publikace a agregovaná demo analytika.
- Reálné NFC je záměrně vypnuté. Všechny výsledky jsou pouze demo; aplikace odmítne start v produkčním režimu. **Nezveřejňovat do internetu.**

Technický řez používá FastAPI, SQLite a jednoduché HTML/CSS/JavaScript bez build nástrojů. Je to vývojová volba pro rychlý ověřitelný prototyp, nikoliv změna cílové architektury (PostgreSQL a oddělené klienty ve specifikaci). React/TypeScript, PostgreSQL, PWA instalace a Field Commander zatím neimplementovány. Specifika, testy a další kroky: [docs/STATUS.md](docs/STATUS.md).

## Lokální spuštění (doporučeno pro vývoj)

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements-dev.txt
export PU_DEMO_ADMIN_TOKEN="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
printf '%s\n' "$PU_DEMO_ADMIN_TOKEN"
python -m uvicorn backend.app.asgi:app --host 127.0.0.1 --port 8000
```

- Hráč: http://127.0.0.1:8000/
- Studio: http://127.0.0.1:8000/studio (zadej hodnotu `PU_DEMO_ADMIN_TOKEN`)
- Health: http://127.0.0.1:8000/healthz

Token neposílat do GitHubu, logů nebo chatu. Demo databáze je v `data/demo.sqlite3`; lze nastavit `PU_DEMO_DB` na samostatný místní soubor. Při ztrátě cookie se profil v této verzi nedá obnovit. Vyřazení testovacích dat řešit smazáním výhradně zvolené demo databáze po zastavení procesu, nikdy produkčního úložiště.

## Budoucí test na Alfrédovi (Docker Compose)

Připravili jsme manifest, ale nebyl spuštěn na Alfrédovi ani otestován Docker buildem v tomto prostředí. Po revizi a potvrzení volného portu 8087 vytvoř `.env` se silným náhodným `PU_DEMO_ADMIN_TOKEN` (viz `.env.example`); soubor je ignorovaný Gitem. Pak:

```sh
docker compose up --build -d
curl http://127.0.0.1:8087/healthz
```

Port je vázán jen na localhost hostitele. Přistupovat přes explicitně autorizovaný SSH tunel nebo jiný soukromý přístup; nevystavovat demo veřejnosti. Nepoužívat produkční data, klíče, doménu ani databázi. Zastavení: `docker compose down` (bez `-v`, aby zůstala demo data). Nasazení vyžaduje ověření skutečného prostředí.

## Testy

```sh
python -m unittest discover -s backend/tests -v
node --check frontend/player/app.js
node --check frontend/story-studio/app.js
```

Návrhy dalších iterací patří do pull requestů, nikoli do ručních zásahů v nasazené instanci. Nepřepisovat hlavní specifikaci bez schválení změny požadavků.
