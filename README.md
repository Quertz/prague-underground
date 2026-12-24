# PRAGUE UNDERGROUND

Městská detektivní hra, veřejná hra zdarma; interní zadání a spoilery: [docs/PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md).

## 0.1.0-alpha.2 — Cloudflare, soukromé laboratorní demo

**Preferováno: přímé nasazení Cloudflare Workers + static assets + D1.** Alternativně Git-connected Cloudflare Pages + Functions + D1. Obě varianty využívají shodné JavaScriptové API, stejné HTML/CSS/JS klienty a SQL migrace. Žádný stálý server ani Docker není pro cloudovou variantu potřeba. Původní FastAPI prototyp je zachován, viz [lokální návod](docs/LOCAL_FASTAPI_DEMO.md).

- Player Frontend: fiktivní FRAGMENT 42, simulované NFC, pseudonymní spis, dedukce, serverový čas a žebříček.
- Story Studio: tvorba a publikace jednoduchých případů formulářem, základní analytika.
- Reálné NFC záměrně vypnuté. Produkční režim není implementován. Veškerý obsah demo je chráněn odděleným přístupovým heslem; neotvírat veřejnosti. Žádná skutečná data hráčů, klíče NFC ani provozní údaje.

**[Kompletní postup nasazení](docs/CLOUDFLARE.md)** — včetně D1, dvou tajemství, přímého CLI nasazení a Pages nastavení. Nejdříve je nutné vytvořit vlastní Cloudflare projekt a databázi, konfigurace neobsahuje skutečné ID účtu ani tajemství.

## Alfréd: přímé nasazení

Po autorizaci Wrangleru v tvém Cloudflare účtu:

```sh
npm ci
CLOUDFLARE_ACCOUNT_ID=<32_hex_account_id> npm run deploy:cloudflare -- --init
# další vydání:
npm ci
npm run deploy:cloudflare -- --deploy
```

První příkaz vytvoří novou izolovanou D1 a Worker; aktualizace zachovají stejnou databázi a adresu. Skript nepublikuje veřejnou hru a neodesílá tajemství do Gitu. Vzdálené spuštění zatím neověřeno.

## Místní testy (Node 24)

```sh
npm ci
npm run check
npm test
npm run test:runtime
```

Testy ověřují herní API, SQL, výstup pro CDN a lokální Cloudflare workerd/D1. Nejde o ověření cloudového účtu nebo skutečného mobilního prohlížeče.

## Další vývoj

Nejdříve hardware/SDM PoC, potom bezpečný produkční backend, D1 nebo další DB podle naměřeného zatížení, no-code pravidla/hloubky, Field Commander, PWA a sezónní správa. [Stav vývoje](docs/STATUS.md). Detektivní rekonstrukce posledních hodin je [Issue #2](https://github.com/Quertz/prague-underground/issues/2).
