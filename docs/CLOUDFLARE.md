# Cloudflare — izolovaný test 0.1.0-alpha.2 (24. 12. 2026)

**Není produkční nasazení.** Pseudonymní demo hráči a demo databáze; skutečné NFC je 503, produkční mód odmítnut. Návrh infrastrukturní změny: FastAPI → JavaScript (Web APIs), SQLite soubor → D1, HTML/CSS/JS beze změny. Jedna implementace API pro Workers i Pages. Původní Python/Docker kód zachovaný jako alternativní laboratorní běh, ne jako synchronizovaný druhý backend. Existující SQLite data se nepřenášejí; cloud začíná s čistým demo případem. Komplexní pravidla, detektivní timeline a SDM zůstávají backlogem.

## A — přímý Worker (doporučeno; obdobně jako izomapa)

Ověřený příklad architektury, nikoli převzatý kód: [izomapa / konfigurace](https://github.com/adamklatovsky/izomapa/blob/main/hlaseni/wrangler.example.jsonc). Workers obsluhuje jak statické soubory, tak API a D1. V tomto repozitáři navíc vyžadujeme, aby **každá** cesta prošla přístupovou kontrolou (`run_worker_first = true`). Cloudflare nyní pro nové full-stack projekty doporučuje Workers se static assets; Pages alternativa níže je stále připravená.

### Alfréd — jednorázový a opakovaný deploy (preferovaný automatický postup)

V trvalém soukromém checkoutu větve `develop/cloudflare-pages` (Node 24):

```sh
npm ci
npx wrangler whoami
# Pokud ještě není autorizován: npx wrangler login (nebo předem autorizované credentials).
# Jednou – dosaď ID svého autorizovaného Cloudflare účtu, nikoli API token:
CLOUDFLARE_ACCOUNT_ID=<32_hex_account_id> npm run deploy:cloudflare -- --init
# Příště po stažení nové verze pouze:
npm ci
npm run deploy:cloudflare -- --deploy
```

Skript spustí testy, ověří přístup k explicitně vybranému účtu, založí unikátně pojmenovanou D1 a Worker, aplikuje migrace, vygeneruje dvě odlišná náhodná tajemství, provede dry-run, nasadí pomocí `wrangler deploy --secrets-file` a zkontroluje skutečnou HTTPS URL (anonymní 401, zdraví služby, Studio, zakázané NFC). Konfigurace i stav jsou ignorované Gitem; hesla se nezapisují do reportu. Stav `.cloudflare-demo/state.json` a hesla `.cloudflare-demo/secrets.json` (0600) uchovávej v soukromém checkoutu a zálohuj bezpečně, jinak další nasazení není automaticky možné. Hesla předat vlastníkovi bezpečně, např. přes jeho správce hesel. Při selhání nepřeskakuj kontrolu identity databáze; skript nikdy nemaže prostředky ani neobnovuje neznámou databázi. Po nejednoznačném selhání před získáním UUID vyžaduje ruční kontrolu účtu. Nasazovací skript je ověřen syntakticky a lokálními bezpečnostními testy; jeho vzdálené příkazy a kontrola URL dosud nebyly spuštěny na skutečném účtu.

Následující ruční postup je alternativa pro diagnostiku nebo vlastní konfiguraci; nekombinuj ho se skriptem pro stejné prostředky.

### Jednorázová ruční příprava

1. Na Macu nebo Alfrédovi s autorizovaným přístupem ke GitHubu stáhni větev `develop/cloudflare-pages`. Použij Node.js 24.
2. Přihlášení do vlastního Cloudflare účtu provede oprávněný uživatel. Nevyžaduj, neposílej ani necommituj API tokeny, hesla, existující NFC klíče. Nevytvářej prostředky v cizím účtu a nevyužívej existující produkční DB/Worker. Předem ověř, že názvy jsou volné, nebo zvol nové unikátní názvy.
3. Vytvoř novou **demo** databázi D1 (Cloudflare Wrangler):

```sh
npm ci
npm run check
npm test
npm run build
npx wrangler login
npx wrangler d1 create prague-underground-demo
cp wrangler.worker.example.toml wrangler.worker.toml
```

4. Do ignorovaného `wrangler.worker.toml` ve struktuře `[[d1_databases]]` dosaď skutečné UUID z výstupu create a odpovídající jméno databáze; jméno Workeru v poli `name` zkontroluj. Ukázkové UUID není vzdálená databáze.
5. Ověř UUID a název (musí jít o novou demo D1), poté inicializuj schéma a nasazení:

```sh
npx wrangler d1 migrations apply DB --remote --config wrangler.worker.toml
npx wrangler deploy --dry-run --config wrangler.worker.toml
# Skutečné nasazení až po ověření účtu/názvu a uživatelově souhlasu:
npx wrangler deploy --config wrangler.worker.toml
npx wrangler secret put PU_DEMO_ACCESS_TOKEN --config wrangler.worker.toml
npx wrangler secret put PU_DEMO_ADMIN_TOKEN --config wrangler.worker.toml
```

Při prvním deploy, dokud obě tajemství nejsou nastavena a PU_MODE=demo, odpovídá aplikace 503 bez obsahu. Obě tajemství generuj zvlášť jako dlouhé náhodné URL-safe hodnoty (např. `openssl rand -hex 32` v bezpečném lokálním terminálu, ne v sdíleném logu); každý vstup minimálně 32 znaků, odlišné hodnoty. Ulož je osobně do správce hesel. `secret put` mění nasazenou verzi. Nepoužívej `--var` ani Git pro tajemství. Pro přístupový dialog je uživatel **demo**, heslo je PU_DEMO_ACCESS_TOKEN. Pro Story Studio zadáš zvlášť PU_DEMO_ADMIN_TOKEN. Nikdy nezveřejňuj uvedené demo, přístup je pouze testerům. `workers.dev` URL je síťově dosažitelná, soukromost zajišťuje autentizace; v produkci nahradit robustní autorizací/Access a rate limitingem.

6. Po nasazení ověř na skutečně přidělené HTTPS adrese:
   - anonymně /, /studio, /assets/player/app.js, /healthz a /api/demo/campaigns vracejí 401 (bez obou hesel 503); žádné veřejné asset výjimky
   - po přihlášení /healthz vrací `status: ok, storage: D1, real_nfc: false`; /n/test vrací 503
   - / a /studio fungují; pro Studio je nutné druhé heslo; dokončit seed případ a vytvořit/publikovat další testovací případ, ověřit žebříček a analytiku
   - výsledek reportovat bez tajemství. Je-li autentizace jakkoli obejitelná, nepoužívat instanci a odpojit veřejný přístup.

### Další deploy

Stačí aktualizovat správnou Git větev, `npm ci && npm test && npm run build`, případné nové migrace aplikovat **jen** do příslušné demo D1, pak `npx wrangler deploy --config wrangler.worker.toml`. Tajemství nejsou potřeba přepisovat při každém vydání. Přímý deploy ze stejného checkoutu; žádné build/deploy automatizace zatím nezapínáme. Produkční postup, migrace skutečných dat, zálohy a monitoring až po samostatném schválení.

## B — Cloudflare Pages (Git integrace; volitelná alternativa)

Pokud chceš automatické nasazení z Gitu, vytvoř zvláštní Pages projekt → Connect to Git. Soukromý git **neznamená** soukromá webová URL.

| Nastavení | Hodnota |
|---|---|
| Repository | Quertz/prague-underground |
| Production branch | develop/cloudflare-pages (jde jen o testovací větev, nikoli veřejnou produkci) |
| Framework preset | None |
| Root | kořen repozitáře |
| Build command | npm run build |
| Build output directory | dist |
| Build environment NODE_VERSION | 24 |
| Runtime compatibility date | 2026-12-01 |
| Runtime variable | PU_MODE=demo |
| Runtime D1 binding | DB → vyhrazená Pages demo D1 |
| Runtime secrets | PU_DEMO_ACCESS_TOKEN, PU_DEMO_ADMIN_TOKEN (silné, odlišné) |
| Runtime Fail open/closed | **Fail closed** |
| Preview branches | vypnout nebo izolovat DB a tajemství zvlášť |

Pages použije `functions/_middleware.js` a `dist/_routes.json` s include /* a bez výjimek. Nedávat žádné tajemství do build environmentu. Nevkládat projektový brief ani server do dist. `wrangler.example.toml` je šablona pro lokální CLI a migrace, ne automatická konfigurace Git buildu. D1 vytvoř zvlášť (nebo použij pouze jednu z variant A/B) a schema aplikuj přes kopii `wrangler.example.toml` do ignorovaného `wrangler.toml` s odpovídajícím názvem Pages a UUID: `npx wrangler d1 migrations apply DB --remote`. Ověř fail closed před přidáním tajemství, redeploy po přidání bindingů. Proveď stejný seznam kontrol jako u Workeru, včetně skutečných preview URL, pokud jsou povolené. Zatím žádná veřejná doména.

## Lokální práce

```sh
npm ci
npm run check
npm test
npm run test:runtime
```

Pro interaktivní Pages dev zkopíruj `wrangler.example.toml` do ignorovaného souboru `wrangler.toml` a použij fiktivní lokální UUID `00000000-0000-4000-8000-000000000001` (nikdy s --remote). `cp .dev.vars.example .dev.vars`, nahraď tajemství, `chmod 600 .dev.vars`. `npx wrangler d1 migrations apply DB --local`, `npx wrangler pages dev dist --ip 127.0.0.1`. Lokální Worker lze obdobně spustit s `npx wrangler dev --config wrangler.worker.toml --ip 127.0.0.1` po vytvoření lokální konfigurace a migraci. Nevystavovat lokální režim do LAN. Pro Worker dry run s dummy config: `npx wrangler deploy --dry-run --config wrangler.worker.toml --outdir .wrangler/worker-test`, pak `node tests/cloudflare/runtime-smoke.mjs --worker`.

## Ověřeno a neověřeno

- 9/9 Node testů na SQLite adaptující D1 API, kompilace, SQL přístup i souběžné idempotentní dokončení.
- Wrangler skutečně aplikoval 0001 na lokální D1; Pages Functions se zkompilovaly; dry-run Workers sestavil balík 19,45 KiB (6,37 KiB gzip) a správné bindingy, bez nasazení.
- Obě zkompilované varianty samostatně prošly plným smoke testem v lokálním workerd s lokální D1 (testovací služba pro statické soubory). Skutečný Pages dev HTTP server nemohl nastartovat kvůli systémové chybě uv_interface_addresses v tomto prostředí. Přímý Miniflare assets router se nepodařilo rozjet; reálné doručování statických souborů a ochranu default URL otestovat až na skutečném účtu. Žádná cloudová instance ani vzdálená DB dosud nevytvořeny.
- Limit 25 MiB se týká jednotlivých statických assetů. Pro velké médium použít R2 (budoucí práce); neveřejný příběh neukládat na veřejný bucket. V chráněném demu všechny cesty včetně statiky volají Worker/Function, tedy spotřebovávají kvótu. Po produkční revizi lze veřejné assety oddělit.
- D1 není export změněných SQLite dat. Návrh pro budoucí produkci a autentizaci SDM musí projít bezpečnostní revizí, testy na fyzických tagech, reálnými mobilními prohlížeči a zátěžovým testem.

## Reference

- [Workers static assets — run_worker_first](https://developers.cloudflare.com/workers/static-assets/binding/)
- [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Pages Functions bindings](https://developers.cloudflare.com/pages/functions/bindings/)
- [Pages routing and fail closed](https://developers.cloudflare.com/pages/functions/routing/)
- [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)
- [Hono — Pages vs Workers guidance](https://hono.dev/docs/getting-started/cloudflare-pages)
- [Izomapa — deployment instructions](https://github.com/adamklatovsky/izomapa#hlášení-nepřesností-od-lidí-volitelné)
