# Stav vývoje — 0.1.0-alpha.2 (Cloudflare)

**Aktualizace 24. 12. 2026:** Připravena migrace demo aplikace na Workers + static assets + D1 a volitelně Pages + Functions + D1; preferovaný postup přímého nasazení popisuje [CLOUDFLARE.md](CLOUDFLARE.md). Původní FastAPI zůstává jako historická alternativa, nikoli aktivní druhý backend. Níže zachovaný stav alpha.1 platí pro původní prototyp. D1 zatím není nasazené na uživatelském účtu, nové demo používá čistou databázi. Požadavky příběhu a no-code zůstávají platné.

- 9 z 9 testů cloudové varianty prošlo; obě kompilované varianty prošly lokálním workerd + D1 smoke testem se simulovaným asset bindingem. Wrangler D1 lokální migrace a Worker dry run úspěšné. Reálný Pages dev server a Miniflare assets router blokovány prostředím/konfigurací. Skutečné cloudové nasazení a mobilní testy zatím neověřeny.
- Přímý deploy vyžaduje autorizovaný Cloudflare účet. `npm run deploy:cloudflare -- --init` automaticky připraví novou izolovanou D1, dvě odlišná tajemství a Worker a provede HTTPS smoke test; `--deploy` zachová identitu prostředků. Vzdálený provisioning dosud neproveden; demo je ve výchozím stavu uzavřené.
- Další vývoj databáze v D1 nebo případné PostgreSQL integraci podle ověřených požadavků, nemění se akceptační kritéria.

## Předchozí stav — 0.1.0-alpha.1

Datum: 23. 12. 2026. **Pouze lokální demo, žádné produkční NFC ani veřejná sezóna.**

## Co jde vyzkoušet

1. Otevři hráčský web, zadej přezdívku a dobrovolně povol zveřejnění výsledku. Čas startuje při prvním viditelném otevření případu; server uloží čas pouze jednou pro stejnou relaci a případ.
2. Tři simulované NFC nálezy můžeš uplatnit v libovolném pořadí a číst důkazy. Po získání všech zodpověz otázky a přiřaď důkazy. Chybné řešení nezastavuje čas. Žebříček ukazuje sdílené pozice při shodě času, deset řádků na stránku a vlastní umístění.
3. Ve Story Studio se autorizuj testovacím klíčem. Založ nový případ, přidej fragmenty a otázky, zadej briefing a epilog. Publikaci je nutné potvrdit; publikovaný obsah není přepisovatelný. Případ se objeví v hráčském výběru. Studio ukáže agregované počty průchodů.

## Co je ověřeno

- 8 automatických integračních testů na lokálním FastAPI + SQLite: předběžné GET čtení bez startu, vypnuté skutečné NFC, persistentní relace, serverové časování přes 24 hodin, neplatná a opakovaná dedukce, idempotentní claimy, nepřístupné řešení, vytvoření/publikování druhého případu přes API, validace vazeb a neměnnost publikovaného případu, pořadí 12 zveřejněných výsledků a remízy, nezveřejněné/nedokončené výsledky, kontrola cross-origin a zákaz produkčního režimu.
- JavaScript obou klientů syntakticky ověřen Node.js.
- Místní HTTP server nastartoval a odpovídá. Pokus o skutečný browser test blokován chybějícím spustitelným Chromium (wrapper je přítomen, binární soubor chybí). Neoznačovat proto vizuální UI ani klikací scénář za otestovaný v prohlížeči.
- Starlette testovací klient hlásí upozornění na budoucí změnu httpx; testy aktuálně projdou.

## Výslovně nehotové

- Reálný NTAG424 DNA SDM validátor, kryptografické referenční testy, správce klíčů, bezpečná autentizace fyzických scanů, GPS, Field Commander, personalizace a fyzické testy. `/n/...` vrací 503. Není žádný bypass, který by přijal falešná data jako skutečný scan.
- SQLite je čistě demo; PostgreSQL/migrace, produkční autorizace, robustní ochrana CSRF/rate limiting, obnovovací kód, smazání profilu/moderace, revokace relace, produkční HTTPS a ochrana zveřejnění řešení vyžadují další implementaci a testy. Bez veřejných soutěží či významných cen.
- Studio: jednoduché formuláře; zatím není graf, obecný AND/OR/N-z-M editor, testovací náhled před publikací, média, GPS, verze/rollback, sezonní kalendář, corporate kampaně ani oddělení tenantů. V prototypu je finále po získání všech fragmentů; plná sezóna 6 z 9 dle zadání teprve vznikne. Žebříček po 10 řádcích (remíza může pokračovat na další stránku).
- Docker Compose je návrh pro izolované spuštění; v aktuálním prostředí není Docker k dispozici. Žádné skutečné nasazení na Alfrédovi. UI demo používá standardní web, nikoliv instalovatelnou PWA.

## Nejbližší vývojová brána: Hardware + SDM PoC

1. Zjistit skutečný typ tagů, označení verze Cardputeru a modulu U216. Oddělit NTAG215 (statický test) od NTAG424 DNA (SDM). Pro první personalizaci vyhradit náhradní tag; neprovádět nevratné uzamčení a nezapisovat do existujících neznámých tagů.
2. Ověřit čtení a I2C/ISO-DEP spojení Cardputer/NFC Unit. Zaznamenat revize, knihovny, konfiguraci a skutečné výsledky. Ověřit obnovu továrního Meshtastic firmwaru před flashováním.
3. Implementovat SDM validator podle [NXP AN12196](https://www.nxp.com/docs/en/application-note/AN12196.pdf) a korelovat s [nezávislou referenční implementací NFC Developer](https://github.com/nfc-developer/sdm-backend) a testovacími vektory. Nepsat vlastní kryptografická primitiva. Reálný route povolit až v novém izolovaném autentizačním testu, ne v tomto demo. Testovat platnou a pozměněnou zprávu, duplicitní a souběžný claim; admin testovací scany oddělit od hry.
4. Založit PostgreSQL schéma s migracemi, sjednotit identity a sezónní entity dle specifikace. Dokončit integraci bezpečného fyzického claimu do herního průchodu, obnovu relace a reálné prohlížečové testy.
5. Rozšířit Story Studio o no-code předpublikační simulaci a pravidla. Teprve poté fyzický pilot.

## Další vývojová mechanika: detektivní rekonstrukce

- [ ] Znovupoužitelný no-code typ případu – poslední hodiny před smrtí fiktivní oběti nebo před zmizením: rekonstrukce časové osy, navštívených míst a činností, porovnání svědectví, dedukce podložená důkazy. Nelineární průzkum, alternativní důkazy a nepovinná hlubší vrstva příběhu. Specifikace a akceptační testy: [Issue #2](https://github.com/Quertz/prague-underground/issues/2). Implementace dosud nezačala; termín sezóny není určen.

## Rozhodnutí

První hratelný prototyp má záměrně minimum externích závislostí a jeden proces bez přístupu na Alfréda. Finální stack z předchozího návrhu zůstává otevřený. Schválené požadavky v5 mají přednost; toto je průběžný stav, ne redukce cílového rozsahu.
