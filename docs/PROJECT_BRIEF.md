# PRAGUE UNDERGROUND — projektové zadání a technický handoff

**Datum:** 29. 11. 2026  
**Stav:** koncept před nákupem hardwaru, bez implementace a fyzických testů; revize 5 — sezónní žebříčky a pseudonymní hráči bez registrace; zachovány požadavky revize 4  
**Určení:** interní vstupní kontext pro ChatGPT Work / Codex; obsahuje spoilery, veřejné README musí být samostatné  
**Název:** PRAGUE UNDERGROUND (pracovní, zatím nepotvrzený; alternativně PRAGUE SIGNAL)

## 1. Cíl a původní myšlenka

Vytvořit městskou hru v Praze, která propojuje skutečné fyzické objekty s digitálním herním světem. Inspirací je geocaching, hledání signálů, detektivní hry a potenciálně hry s frakcemi a obsazováním území. Nezáviset na již existující komunitě Meshtastic ani na vlastnictví speciálního zařízení hráči.

Hráč najde fyzické stanoviště, přiloží běžný NFC telefon a otevře webovou stránku. Server rozpozná stanoviště, ověří autenticitu NFC zprávy, případně identitu hráče, a provede herní operaci. Jeden fyzický objekt má být opakovaně využitelný v různých příbězích, událostech a sezónách. Přepis NFC při přípravě nové sezóny je přípustný; správce jej může provést bez znalosti programování. Stabilní URL s mapováním na serveru je doporučený výchozí režim, nikoli závazné akceptační kritérium.

Fyzické objekty mají být pokud možno pasivní, bez baterie, SIM, Wi-Fi a pravidelného dobíjení. Volitelnou druhou vrstvou jsou BLE beacony, případně LoRa/Meshtastic. Ty nejsou podmínkou základní hry.

## 2. Co bylo rozhodnuto a co zatím ne

| Položka | Stav |
|---|---|
| Hra ve skutečné Praze, fyzická NFC stanoviště | Dohodnuto jako směr |
| NFC otevře URL s parametry; využít serverovou herní logiku | Dohodnuto jako směr |
| M5Stack Cardputer Mesh Kit s LoRa | Uživatel plánuje objednat |
| M5Stack Universal NFC Unit (ST25R3916) | Uživatel plánuje objednat |
| NFC tagy, preferovaně NTAG424 DNA | Uživatel plánuje objednat; konkrétní počet a provedení nejsou potvrzené |
| Luminiscenční 3D tištěné krystaly, NFC uvnitř | Požadovaný směr fyzického designu |
| Dekorativní dlažební kostka cca 50 × 50 × 50 mm | Alternativní koncept; veřejná instalace není schválena |
| PWA, FastAPI, PostgreSQL, Docker na Alfrédovi | Doporučený stack, nikoli závazné rozhodnutí |
| Frakce, energie, inventář, příběhy, ekonomika | Náměty, zatím bez finálních pravidel |
| Firmware pro Cardputer a SDM personalizace | Neimplementováno, nutný proof of concept |
| Pilot na Barrandově | Návrh; umístění neurčena, 3 stanoviště pro PoC / 9 pro první celý případ |
| Nelineární příběh o pádu asteroidu s minipříběhy a finální dedukcí | Nový požadavek uživatele; konkrétní scénář v §15 je návrh |
| Pico a malý displej, napájení přes USB-C hráčem | Hardware uživatel má; přesný model a kompatibilita neověřeny; volitelná nápověda |
| Obchodní model | Rozhodnuto: veřejná hra zdarma, příjmy od firem za integraci do příběhu a firemní hry; bez hráčských plateb |
| Story Studio | Požadováno: desktopový vizuální editor příběhů, stránek, pravidel, publikace a analytiky (§16) |
| Field Commander | Požadováno: vlastní administrátorský firmware Cardputeru pro instalaci a servis (§16) |
| Player Frontend | Požadováno: mobilní web pro hráče bez nutnosti instalace aplikace (§16) |
| Hlavní akceptační kritérium | Závazné: neprogramátor vytvoří, otestuje a publikuje nový příběh ve Story Studio bez psaní kódu; fyzická příprava a přepis NFC jsou přípustné (§17) |
| Veřejné sezóny | Záměr uživatele: přibližně 3–4 sezóny ročně v období červen–září; termíny konfigurovatelné |
| Identita hráče | Bez registrace, pouze přezdívka; serverová pseudonymní identita a persistentní cookie, volitelná obnova (§18) |
| Žebříček | TOP 10, úplné pořadí a vlastní umístění podle celkového uplynulého času od první herní stránky po úspěšné dokončení sezóny (§18) |
| Objevování stanovišť | Pro MVP preferovat GPS virtuální detektor v otevřeném mobilním webu; skutečné BLE vysílače odložit |

## 3. Hardware a nákup

### 3.1 Administrátorské zařízení

- [M5Stack Cardputer Mesh Kit pro Meshtastic, ESP32-S3 — RPiShop](https://rpishop.cz/712044/m5stack-cardputer-mesh-kit-pro-meshtastic-esp32-s3/)
- Základ Cardputer-ADV, fyzická klávesnice, displej, Wi-Fi, BLE, microSD a baterie.
- Rozšiřující Cap LoRa-1262: SX1262, GNSS/GPS, externí LoRa anténa. Ověřit konkrétní revizi, pásmo a kapacitu baterie dodaného kusu.
- Meshtastic je součástí tovární nabídky; před prvním vlastním flashováním zálohovat dostupnou konfiguraci a zjistit postup obnovy továrního firmwaru. Nepředpokládat současný běh továrního Meshtastic a vlastního firmware.
- V ČR použít odpovídající region EU_868, kompatibilní anténu a dodržet pravidla výkonu, vysílacího času a příslušných podpásem. Anténu připojit před vysíláním.
- [Oficiální dokumentace Cardputer Mesh Kit](https://docs.m5stack.com/en/core/Cardputer_Mesh_Kit)
- [Knihovna M5Cardputer](https://github.com/m5stack/M5Cardputer)

Zvažovaný Tab5 (ESP32-P4, 5palcový dotykový displej) byl odsunut: vhodnější by byl pro domácí dashboard nebo velký terminál; Cardputer je kompaktnější a obsahuje LoRa a GNSS v kitu. Tab5 není nutný.

### 3.2 NFC rozšíření

- [M5Stack univerzální NFC jednotka ST25R3916 — RPiShop](https://rpishop.cz/712042/m5stack-univerzalni-nfc-jednotka-st25r3916/)
- M5Stack Unit NFC / U216, ST25R3916, připojení Grove/I2C; ověřit revizi a skutečné mapování pinů při současném použití LoRa CAP.
- [Oficiální seznam produktů M5Stack](https://docs.m5stack.com/en/products)
- [M5Unit-NFC](https://github.com/m5stack/M5Unit-NFC): výchozí knihovna pro detekci a NFC čtení/zápis, uvádí i ISO-DEP v relevantních režimech.
- [CardputerADV-NFC](https://github.com/silasgubi/CardputerADV-NFC): komunitní projekt k prověření; nepovažovat za prokázanou podporu kompletního SDM provisioning.

ST25R3916 je vhodný kandidát, nikoli potvrzení end-to-end kompatibility. Ověřit ISO 14443-4 / ISO-DEP transceive, APDU, autentizaci EV2, změnu klíčů a nastavení SDM. Nepřepisovat bezpečnostní nastavení skutečných tagů, dokud neprojde neškodné čtení a test na vyhrazeném kusu. Záložní cesta: iPhone/Android s NFC Developer App; případně PC čtečka s ověřenou podporou ISO-DEP nebo PN532 s odpovídajícím softwarem.

### 3.3 NFC tagy

| Čip | Paměť (uživatelská u NTAG21x) | Úloha |
|---|---:|---|
| NTAG213 | 144 B | Levný statický URL prototyp |
| NTAG215 | 504 B | Statická URL nebo více NDEF dat |
| NTAG216 | 888 B | Větší statické NDEF záznamy |
| NTAG424 DNA | Jiná struktura souborů, NFC Forum Type 4 | Preferovaný čip s AES-128 a SDM/SUN |

Pro statickou URL stačí NTAG213. NTAG215/216 neposkytují srovnatelnou kryptografickou autentizaci zprávy. Kapacita sama o sobě nezaručuje větší dosah. NTAG424 DNA je preferovaný pro herní stanoviště, kde chceme omezit kopírování URL a opakované uplatnění stejného načtení. NTAG424 DNA TagTamper je jiná varianta, zatím není vyžadována.

Dříve nalezené nabídky (orientační ceny z diskuse, bez záruky aktuálního skladu; před objednávkou ověřit):

| Provedení | Prodejce | Cena v diskusi |
|---|---|---:|
| NTAG424 DNA ABS antimetal Ø30 mm | [Klíčový servis](https://eshop.klicovyservis.cz/nfc-cip-ntag424-dna-13-56mhz-30mm-abs-antimetal/) | 29 Kč/ks |
| NTAG424 DNA wet inlay Ø22 mm | [ShopNFC](https://shopnfc.com/en/nfc-stickers/487-nfc-stickers-ntag424-dna-d22mm.html) | 0,92 €/ks, min. 10 |
| NTAG424 DNA wet inlay Ø38 mm | [ShopNFC](https://shopnfc.com/en/nfc-wet-inlays/890-clear-nfc-stickers-ntag424-dna-round-38mm.html) | 0,99 €/ks, min. 10 |

Český prodejce Neven byl dříve zmíněn s PVC kartou za 25 Kč, přesný odkaz a sklad zde nejsou ověřené. České samostatné inlay samolepky se v diskusi nepodařilo potvrdit. ABS tag nerozebírat naslepo: kromě čipu obsahuje anténu a případně feritovou vrstvu; rozebírání může poškodit anténu. Celý 30mm tag se do 50mm objektu vejde, pokud tomu odpovídá tloušťka stěn a hloubka kapsy. Inlay je vhodnější pro malé nebo subtilní objekty.

Pro pilot navržené množství: 4–10 DNA tagů, alespoň jeden obětovat laboratorním testům. Jeden obyčejný NTAG213/215 jako kontrolní vzorek, pokud je po ruce.

## 4. NFC, BLE a LoRa — oddělit jejich účel

### NFC (hlavní vrstva)

- Pasivní čip poskytuje NDEF URI. Kompatibilní telefon obvykle nabídne otevření odkazu, někdy vyžaduje odemčení/klepnutí na oznámení. Žádná vlastní aplikace hráče není nutná.
- U obyčejného tagu je URL stálá. Samotné otevření URL není důkazem návštěvy: odkaz lze zkopírovat a poslat dál.
- U DNA tagu SDM/SUN dynamicky doplňuje autentizační údaje. Backend ověří zprávu a její dosavadní použití. Ani platná zpráva však absolutně nedokazuje fyzickou přítomnost konkrétní osoby; je možné přeposlání čerstvé URL nebo relay.
- Pasivní objekt nepotřebuje energii, ale webová hra potřebuje síť pro komunikaci s backendem. Offline cache není totéž jako offline validace.

### BLE (volitelné objevení stanoviště)

- BLE advertising vysílá opakovaný identifikátor nebo krátký payload; klasický advertising má 31 B včetně režie.
- iBeacon je identifikátor, Eddystone může nést URL/ID; GATT umožňuje delší zprávu po připojení.
- Běžný telefon nezobrazí libovolný BLE broadcast jako automatickou notifikaci bez příslušné aplikace. Historický Google Nearby Notifications byl ukončen. Pro experiment použít nRF Connect; aktivní sken je odlišný od background detekce.
- Případná vlastní nativní aplikace může s oprávněními detekovat iBeacon/BLE a zobrazit notifikaci, avšak s omezeními OS a bez garance okamžité detekce. RSSI je hrubá indikace blízkosti, ne přesná vzdálenost.
- Původně zvažované Minew beacony nebo Seeed XIAO nRF52840. Do MVP nezařazovat: potřebují baterie a komplikují instalaci. Web Bluetooth není univerzální náhrada nativního BLE skenování, zejména na iOS.

### LoRa/Meshtastic (volitelná experimentální vrstva)

- Cardputer Mesh Kit umožní osobní experimenty s Meshtastic a GNSS.
- Budoucí hra může využít komunikaci mezi organizátory, zvláštní rádiové eventy nebo vlastní herní telemetrii, ne však jako podmínku účasti hráčů.
- Nezaměňovat LoRa s Meshtastic ani s LoRaWAN. Pasivní NFC tag sám žádnou LoRa zprávu nevysílá.
- Nenavrhovat neověřený roaming nebo plošné pokrytí Prahy; dosah zjistit měřením.

## 5. NTAG424 DNA: provisioning a bezpečnost

Referenční zdroje:

- [NXP NTAG424 DNA — produkt](https://www.nxp.com/products/NTAG424DNA)
- [NXP datasheet NT4H2421Gx](https://www.nxp.com/docs/en/data-sheet/NT4H2421Gx.pdf)
- [NXP AN12196 — NTAG424 DNA features and hints](https://www.nxp.com/docs/en/application-note/AN12196.pdf)
- [NFC Developer App — iOS](https://apps.apple.com/cz/app/nfc-developer-app/id1603654326)
- [NFC Developer — návod na encoding/validation](https://nfc.dev/n424/demo/)
- [sdm-backend — referenční Python/Flask implementace](https://github.com/nfc-developer/sdm-backend)

Použít standardní NFC Forum Type 4 NDEF URI s nakonfigurovaným SDM. Příklad ilustrativního tvaru (není skutečný testovací vektor):

```text
https://game.example/n/a91d7e8f?picc_data=<HEX>&cmac=<HEX>
```

Konkrétní délky, názvy parametrů, SDM offsets, klíče a MAC input podle zvolené konfigurace a referenčních testovacích vektorů NXP. Nepoužívat přibližné implementace kryptografie. Backend může dešifrovat PICCData (podle konfigurace), získat UID/čítač a ověřit SDMMAC. SDM může používat i jiné varianty zrcadlení údajů; rozhodnout před provisioningem. MAC není asymetrický digitální podpis.

### 5.1 Doporučený postup personalizace

1. Na novém testovacím čipu bezpečně přečíst typ, UID a dostupné informace; zjistit počáteční klíče a konfiguraci od dodavatele.
2. Připravit testovací HTTPS endpoint a reference NXP. Před změnou klíčů otestovat referenční validátor.
3. Zvolit kanonický URL formát, identifikátor stanoviště a offsety podle skutečných NDEF bajtů. Neměnit později URL formát bez migrace.
4. Registrovat tag a plánovaný keyset v backendu (stav `provisioning`). Použít unikátní klíče per tag nebo schválenou diverzifikaci; dokumentovat purpose jednotlivých klíčů a key version.
5. Nastavit URL, přístupová práva, SDM konfiguraci a změnit výchozí klíče bezpečným postupem podle dokumentace NXP a zvoleného nástroje. Pořadí příkazů odvodit z dokumentace, ne z tohoto zjednodušeného seznamu.
6. Ověřit běžným telefonem, že se URL mění a backend přijímá autentickou zprávu. Testovat nesprávnou MAC, opakované použití, záměnu tagu/stanoviště a neznámé ID.
7. Označit tag jako `active` až po úspěchu; zálohovat klíče bezpečně. Při chybě provisioning zastavit a uložit diagnostiku bez tajných klíčů.

Nezamykat nevratně první vzorky. Nevystavovat produkční klíče demonstračnímu veřejnému backendu ani je neukládat do Git repozitáře, firmware binárek či logů. Prověřit licenci, verzi, závislosti a bezpečnost referenčního projektu před převzetím do produkce.

### 5.2 Validace a replay ochrana

- Server jednoznačně sváže očekávané stanoviště s identitou čipu; samotný parametr cesty se nepovažuje za autentický.
- Ověřit kryptografii dle konfigurace a porovnat MAC v konstantním čase. Odmítnout neplatná data dříve než jakoukoli herní operaci.
- Použít atomickou deduplikaci např. `UNIQUE(tag_id, read_counter)` a transakční udělení odměny. Rozhodnout pravidla pořadí čítačů a případného tolerovaného okna, aby zpožděné požadavky a legitimní opakovaná načtení nepoškozovaly hru.
- Čítač nemusí růst o přesně 1 mezi návštěvami serveru; tag může být načten bez následného otevření URL. Řešit skoky, kapacitu čítače a lifecycle tagu.
- První GET nemá automaticky udělit odměnu. Prohlížeče a link preview mohou otevírat odkazy předem. Zvolit krátkodobý serverový claim session/challenge a explicitní potvrzení autentizovaného hráče pomocí POST. Navrhnout, kdy rezervovat či spotřebovat čítač, aby nevznikal DoS ani dvojité odměny.
- Obnovení stránky, síťové retry a dvojité klepnutí musejí být idempotentní. Odlišit validaci od samotného claimu.
- HTTPS, omezení počtu požadavků, CSRF ochrana, bezpečné cookies, audit a redakce query stringů s autentizačními údaji v proxy/access logu. Cache-Control: no-store a Referrer-Policy: no-referrer pro citlivé URL.
- GPS z telefonu může být volitelný doplňkový signál se souhlasem, nikoli neomylný důkaz. Pro MVP preferovat minimalizaci osobních údajů a nesbírat kontinuální polohu hráčů.

## 6. Doporučená architektura aplikace

Domácí server **Alfréd**: Ubuntu Server, existující vlastní infrastruktura a Cloudflare. Doporučené nasazení izolovaně v Docker Compose, bez nutnosti zasahovat do dalších služeb. Přesné porty, doména, tajné údaje a konfigurace reverse proxy budou doplněny až při implementaci.

```mermaid
flowchart LR
    T[Pasivní NTAG424 DNA] -->|NDEF URL| P[Player Frontend / mobilní web]
    P -->|HTTPS| W[Reverse proxy]
    S[Story Studio / desktop web] -->|HTTPS / admin API| W
    W --> A[FastAPI backend]
    A --> V[SDM validátor]
    A --> G[Herní pravidla a claim]
    V --> D[(PostgreSQL)]
    G --> D
    C[Field Commander / Cardputer + NFC Unit] -->|APDU / ISO-DEP| T
    C -->|Autentizované admin API přes Wi-Fi| A
```

- Backend: Python / FastAPI, SQLAlchemy, Alembic; alternativně nejdříve jednoduchá Flask referenční aplikace pro validaci SDM. Finální volba frameworku je návrh.
- DB: PostgreSQL; oddělit fyzický tag, logické stanoviště, herní sezónu a hráče.
- Dva webové klienty: Story Studio (desktop-first) a Player Frontend (mobile-first, případně PWA); sdílené API a serverová pravidla, oddělené role a buildy. Field Commander je třetí klient — firmware Cardputeru. Detail §16. Volba frontend frameworku je otevřená.
- Mapa: Leaflet + OpenStreetMap; pro produkci ověřit pravidla poskytovatele mapových dlaždic. Veřejná mapa nemusí odhalovat přesná skrytá stanoviště.
- AI NPC / LiteLLM: volitelná pozdější vrstva, není součást MVP.
- Admin API oddělit od veřejného API, použít vlastní autorizaci a role. Nezpřístupňovat databázi přímo do internetu. Zálohy DB a tajných klíčů, test obnovy.

### 6.1 Návrh minimálního datového modelu

| Entita | Návrh atributů |
|---|---|
| `users` | id (pseudonymní player_id), nickname, created_at, status; oddělené serverové relace a obnova (§18) |
| `stations` | id, public_id, name, description, latitude/longitude (volitelné), visibility, status |
| `tags` | id, station_id, chip_type, uid, key_reference, key_version, status, provisioned_at |
| `scan_events` | id, tag_id, read_counter, verification_result, timestamp, claim_session_id |
| `claims` | id, user_id, scan_event_id, campaign_id, reward, timestamp, idempotency_key |
| `campaigns` | id, name, starts_at, ends_at, rules |
| `admin_audit` | id, actor_id, action, object_id, timestamp, result |

Klíče neukládat nešifrovaně jako součást běžných záznamů. V návrhu je `key_reference` odkaz na chráněný key store. Zvážit oddělenou retention neplatných scanů; do veřejného API nevracet tajné lokace ani interní identifikátory zbytečně.

### 6.2 Návrh API (nezávazný)

| Metoda | Cesta | Účel |
|---|---|---|
| GET | `/n/{public_id}` | Příjem SDM URL, bezpečný landing / claim session |
| POST | `/api/claims` | Autentizovaný, idempotentní claim |
| GET | `/api/me` | Profil a vlastní postup |
| GET | `/api/stations` | Stanoviště viditelná pro hráče |
| POST | `/api/admin/stations` | Založit stanoviště |
| POST | `/api/admin/tags/provision` | Zahájit provisioning s autorizací |
| POST | `/api/admin/tags/{id}/activate` | Aktivace po ověření |
| POST | `/api/admin/tags/{id}/disable` | Vyřazení poškozeného/ztraceného tagu |

API kontrakt upřesnit po volbě autentizace, provisioning protokolu a SDM parametrů. Vytvoření nebo obnovení pseudonymní hráčské relace při prvním scanování nesmí ztratit claim session ani dovolit jiné identitě claim znovu použít (§18).

## 7. Cardputer — plán vlastního firmware

Cílem je **Field Commander**, přenosný administrátorský terminál, nikoli povinné hráčské zařízení. Rozšířená specifikace viz §16.3.

Navržené menu:

```text
PRAGUE UNDERGROUND — FIELD COMMANDER
01 READ / DIAGNOSTICS
02 INITIALIZE NEW TAG
03 REGISTER STATION
04 VERIFY AUTHENTICITY
05 UPDATE / DISABLE STATION
06 GPS / CONNECTIVITY
```

- Arduino/C++ nebo PlatformIO; použít oficiální M5Cardputer a M5Unit-NFC; zafixovat funkční verze.
- První firmware pouze I2C detekce, čtení tagu, ISO-DEP a zobrazení diagnostiky. Teprve pak SDM provisioning.
- GNSS: registrovat polohu stanoviště na explicitní příkaz, zobrazit kvalitu fixu. Pokud GNSS není dostupné, ruční zadání souřadnic v administraci.
- Wi-Fi: autentizované spojení s admin API; krátkodobé tokeny, revokace ztraceného terminálu; žádný univerzální produkční AES master key natvrdo ve firmware.
- LoRa: nejdříve samostatný tovární Meshtastic test. Integraci s vlastním firmwarem řešit až později; ne předpokládat, že lze provozovat oba bez úprav.
- Provisioning vyžaduje jasné bezpečné zacházení s klíči; ideálně serverem řízený postup nebo časově omezené per-tag údaje. Offline provisioning je samostatný bezpečnostní návrh, nikoli požadavek MVP.
- Prověřit pinout, napájení, sdílení sběrnic, dostupnost Grove portu s LoRa CAP a stabilitu komunikace při skutečném sestavení.

## 8. Herní mechaniky — původní brainstorming

**Revize 2:** hlavním návrhem hry je nelineární detektivka FRAGMENT 42 (§15). Následující starší mechaniky jsou volitelné náměty, nikoliv požadavky na první hratelnou verzi.

- Každý fyzický krystal = herní energetický zdroj s unikátní identitou a možností regenerace.
- Hledání šifer, artefaktů, částí příběhu a úkolů odemykajících další lokace.
- Inventář, zkušenosti a postup hráče; frakce, obsazování bodů, obchodování a časové události až později.
- Denní odměny, cooldown, změna obsahu podle času a sezón. Herní hodiny podle serveru, ukládat UTC a zobrazovat Europe/Prague.
- Stejný tag může sloužit více kampaním. Fyzické ID nesmí být natvrdo spojeno s jedinou herní odměnou.
- Vyhnout se mechanikám motivujícím ke vstupu na silnici, soukromý pozemek bez souhlasu nebo na jiná nebezpečná místa.

**Doporučený MVP loop (revize 2):** najít krystal → načíst NFC → ověřit SDM → obnovit nebo vytvořit pseudonymní relaci/potvrdit claim → prozkoumat samostatný příběh → získat důkaz do spisu → sestavit hypotézu. Pro čistě technický PoC nepotřebujeme frakce, AI, ekonomiku ani LoRa. Veřejný žebříček a pseudonymní identita jsou požadavky prvního hratelného MVP (§18). Technický PoC může nejprve jen udělit testovací bod.

## 9. Fyzický design a 3D tisk

Uživatel má Anycubic Kobra X a zkušenost s 3D tiskem a Jesmonite AC730. Chce vytvářet luminiscenční krystaly, případně objekty připomínající malou dlažební kostku.

### 9.1 Krystaly

- Fazetovaný/low-poly krystal z fotoluminiscenčního PETG, např. [Prusament PETG Ultraglow](https://prusament.com/materials/prusament-petg-ultraglow/). Tvar a velikost nejsou finálně určené.
- Uvnitř rovná kapsa pro celou anténu tagu. NFC čtecí plocha co nejblíže dosažitelnému vnějšímu povrchu; žádná kovová výztuha před anténou. Antimetal vrstvu orientovat podle konstrukce tagu.
- Preferovat dodatečné vložení tagu a samostatné vlepené nebo mechanicky uzavřené víčko. Alternativně pauza tisku a vložení, avšak s kontrolou teplotní odolnosti tagu, roviny vložení a kolize trysky.
- Naprogramovat a otestovat tag před uzavřením, po uzavření znovu. Navrhnout servisní výměnu, odolnost proti vlhkosti a bezpečné zaoblení hran.
- Glow filament je abrazivní: použít kompatibilní tvrzenou trysku, u uvedeného materiálu zvážit 0,6 mm dle výrobce. Ověřit dostupnost pro Kobra X.
- Luminiscence není trvalý zdroj světla: intenzita klesá, závisí na osvětlení a složení. Vliv pigmentu, vlhkosti a podkladu na RF není fyzicky ověřen.

### 9.2 Dekorativní kostka

- Nominálně 50 × 50 × 50 mm. Ø30mm ABS tag nebo Ø38mm inlay. U 38mm antény zbývá nominálně 6 mm na stranu, před tolerancemi a pouzdrem.
- Možná kombinace minerálního odlitku (Jesmonite) a luminiscenční nekovové krycí vrstvy. Konstrukci navrhovat pro dekorativní použití mimo provozní komunikace.
- Veřejnou dlažbu nevyjímat a nenahrazovat bez výslovného souhlasu správce/vlastníka a příslušných povolení. 3D tištěný objekt nemá ověřenou nosnost, protiskluznost, požární nebo mrazovou odolnost pro dané použití. Žádné instalace do vozovky nebo místa, kde by vzniklo riziko zakopnutí, poškození vozidel či nebezpečí pro hráče.
- Pilot na soukromém pozemku nebo autorizovaných, bezpečných, přístupných stanovištích; způsob uchycení musí být schválený a odstranitelný. Objekt označit kontaktem správce/hry a přiměřeně vysvětlit účel.

### 9.3 Testovací matice NFC

| Vzorek | Krycí tloušťka |
|---|---:|
| A | 0,4 mm |
| B | 0,8 mm |
| C | 1,2 mm |
| D | 2,0 mm |
| E | 3,0 mm |

Každý vzorek otestovat alespoň iPhonem a Androidem: holý tag vs. kryt, běžný PETG vs. glow PETG, suchý/mokrý povrch, různé orientace, reálný podklad, případně pouzdro telefonu. Zaznamenat počet pokusů a úspěšnost, čas otevření a přibližný maximální dosah. Požadovaná akceptace je spolehlivé načtení při běžném přiložení, nikoli maximální dosah. Testovat i mechanickou a povětrnostní odolnost, bez tvrzení o certifikaci.

## 10. Implementační plán pro Work / Codex

### Fáze 0 — hardware a referenční test

- [ ] Objednat Cardputer Mesh Kit, NFC Unit, několik DNA tagů; potvrdit přesné varianty a konektory.
- [ ] Nastavit a otestovat tovární Meshtastic (EU_868, GNSS, anténa), zdokumentovat obnovu firmware.
- [ ] Zkusit NFC Unit na Cardputeru s jednoduchým firmwarem; ověřit souběžnou montáž s LoRa CAP.
- [ ] Připravit referenční SDM backend lokálně; spustit validní i nevalidní testovací vektory NXP.
- [ ] Jeden DNA tag nakonfigurovat pomocí NFC Developer App s vlastním testovacím keysetem a endpointem.
- [ ] Ověřit iOS a Android, změnu SDM URL a opakované načtení.

### Fáze 1 — bezpečný webový MVP

- [ ] Založit repozitář, Docker Compose, databázové migrace a `.env.example` bez skutečných tajných údajů.
- [ ] Implementovat SDM validator na základě ověřeného standardu a testovacích vektorů.
- [ ] Zavést registry stanovišť/tagů, autentizaci hráčů, landing page, atomický claim a audit.
- [ ] Implementovat Player Frontend a minimální Story Studio: založení případu, editor fragmentu, vazba na stanoviště, náhled, publikace a spis s první kartou důkazu. Testovací bod pouze pro technický PoC.
- [ ] Vytvořit jednoduchý dedukční screen a epilog pro první tři fragmenty (§15).
- [ ] Implementovat pseudonymní relace, obnovu spisu, serverové časování a sezónní žebříček TOP 10 / úplné pořadí (§18).
- [ ] Přidat automatické testy replay, tampering, race conditions, idempotence, authorization a key lookup.
- [ ] Nasadit testovací HTTPS instanci na Alfrédovi; neexponovat produkční klíče v logách.

### Fáze 2 — Field Commander a rozšíření Story Studio

- [ ] Detekce/čtení tagů, ISO-DEP APDU, diagnostika.
- [ ] Podpora autentizace a bezpečného provisioning DNA na testovacím kusu.
- [ ] Registrace stanoviště s GNSS a backendem, ověření výsledku, možnost deaktivace a servisního nahrazení.
- [ ] Zabezpečit admin přístup a key lifecycle. Nevydávat produkční firmware, dokud neprojde fyzické testování.
- [ ] Doplnit editor dedukčních pravidel, validátor příběhu, verzování, simulátor a základní analytiku průchodu v Story Studio (§16).

### Fáze 3 — fyzický pilot

- [ ] Vytisknout testovací destičky; zaznamenat výsledky NFC měření.
- [ ] Navrhnout parametric CAD/STL krystalu a dekorativní kostky; vytvořit několik prototypů.
- [ ] Otestovat vodu, venkovní teploty, luminiscenci a servisovatelnost.
- [ ] Získat souhlas pro bezpečná pilotní stanoviště a instalovat malý počet objektů.
- [ ] Ověřit herní loop s několika skutečnými hráči, sbírat pouze potřebná data.

### Fáze 4 — až po úspěchu MVP

- Další bezplatné veřejné kampaně, integrace partnerů, soukromé firemní kampaně; případně frakce, inventář a regenerace krystalů. Žebříček již patří do prvního hratelného MVP (§18). První příběhový případ patří již do MVP (§15).
- Volitelné BLE beacony a nativní aplikace, pokud bude skutečná potřeba pasivního objevování.
- Volitelná LoRa/Meshtastic herní vrstva, monitoring nebo komunikace organizátorů.

## 11. Akceptační kritéria prvního funkčního prototypu

1. Běžný kompatibilní iPhone i Android načte NFC tag a nabídne otevření stránky bez instalace vlastní aplikace.
2. Dvě skutečná načtení DNA tagu jsou rozpoznána jako autentické samostatné zprávy; změněné autentizační údaje neprojdou.
3. Opakovaný claim stejného načtení (i souběžně) nepřidá další odměnu; pouhý GET/preview ji také nepřidá.
4. Tag je svázán se správným stanovištěm a neaktivní/neznámý tag nemůže udělit odměnu.
5. Úspěšný claim je uložen v DB a uživatel vidí svůj postup.
6. Vlastní firmware Cardputeru v první iteraci spolehlivě přečte tag a poskytne diagnostiku; plná personalizace je až další akceptační krok.
7. NFC funguje i v uzavřeném prototypu krystalu; žádná instalace není provedena bez schválení bezpečného umístění.
8. Žádné produkční klíče, autentizační tokeny ani citlivé URL nejsou ve zdrojovém kódu a běžných logách.

## 12. Navržená struktura repozitáře

```text
prague-underground/
├── README.md
├── docs/
│   ├── PROJECT_BRIEF.md
│   ├── sdm-provisioning.md
│   ├── threat-model.md
│   ├── hardware-tests.md
│   └── deployment.md
├── backend/
│   ├── app/
│   ├── migrations/
│   └── tests/
├── frontend/
│   ├── story-studio/
│   └── player/
├── firmware/
│   ├── cardputer/  # Field Commander
│   └── pico-terminal/
├── content/
│   └── fragment42/  # veřejné a neveřejné části oddělit dle §15.6
├── hardware/
│   ├── cad/
│   ├── stl/
│   └── test-results/
├── infra/
├── compose.yaml
├── .env.example
└── .gitignore
```

Tato struktura je návrh, lze začít menším repozitářem pouze s backendem a testy.

## 13. Otevřené otázky a rizika

- Která konkrétní revize Cardputeru, LoRa CAP a NFC Unit dorazí? Funguje Grove/I2C bez kolize s CAP?
- Umožňuje zvolená knihovna ST25R3916 kompletní výměnu APDU pro DNA, nebo bude nutné ji rozšířit?
- Jaký je dodavatelský stav tagů, výchozí klíče, přístupová práva a možnost bezpečné personalizace?
- Jaký přesně SDM profil, URL, key management a replay policy použít? Jak řešit pozdní, duplicitní a přeposlané URL?
- Jak řešit přihlášení hráčů (např. passkey, e-mail nebo jiné), soukromí, věkové podmínky a případně účast dětí?
- Jaká bude první skutečná herní mechanika a vizuální identita? Název, doména, pravidla a lokace nejsou definitivní.
- Jaká kombinace materiálu, antény a krycí tloušťky skutečně funguje za mokra, chladu a na daném podkladu?
- Kdo schválí umístění a bude udržovat evidenci stanovišť? Veřejné komunikace nejsou schválená místa pro prototypy.
- Jaký bude finální model provozu a rozpočet? Ceny z diskuse nejsou aktuální objednávka ani potvrzená dostupnost.

## 14. Instrukce pro navazujícího vývojového agenta

Tento dokument je handoff konverzace, nikoliv důkaz již funkčního systému. Zachovej schválené požadavky, odděl návrhy od ověřených skutečností. Nepředpokládej existující repozitář, přístup na Alfréda ani dostupné tajné údaje. Pro implementaci bezpečnostně kritických funkcí vycházej z NXP dokumentace a nezávislé referenční implementace. Kontroluj verze knihoven, licence a hardware compatibility; nepiš vlastní kryptografické primitivy.

Začni Fází 0 a malým reprodukovatelným proof of concept: SDM validace z referenčních testovacích vektorů + minimální webový endpoint. Fyzický firmware rozvíjej paralelně až po doručení hardwaru. Neimplementuj všechny herní nápady najednou. Po technickém PoC se řiď nelineárním případem FRAGMENT 42 (§15); Pico prototyp vyvíjej odděleně po identifikaci desky. Starší energetické/frakční mechaniky nejsou prioritou. Závazný obchodní model a trojice klientů jsou popsány v §15.5 a §16. Nevytvářej platební bránu pro hráče ani hardcodované příběhy vyžadující nový release aplikace. Celý tento handoff obsahuje spoilery, nepoužívej jej jako veřejné README bez redakce. Při každé iteraci aktualizuj README, testy a stav otevřených otázek; tvrdíš-li, že něco funguje na skutečném zařízení, uveď test a jeho výsledek.

### Další referenční odkazy

- [Meshtastic](https://meshtastic.org/docs/)
- [M5Unit-NFC README](https://github.com/m5stack/M5Unit-NFC/blob/main/README.md)
- [NXP NTAG rodina](https://www.nxp.com/products/wireless-connectivity/nfc-hf/ntag-for-tags-and-labels:NTAG-TAGS-AND-LABELS)
- [NFC Developer — integrace s webovou aplikací](https://nfc.dev/blog/2022/01/06/integrating-ntag424-dna-tags-with-a-web-application.html)

**Ověření při sestavení handoffu:** dne 29. 11. 2026 byly dohledány oficiální zdroje M5Stack k Mesh Kitu a NFC, dokumentace NXP k NTAG424 DNA a nezávislé zdroje NFC Developer (návod a referenční backend). Nebylo provedeno testování, nákup ani nové ověření skladových zásob všech dodavatelů. Detailní obsah datasheetu/APDU musí být ověřen v implementační fázi. Dokument obsahuje také nové doporučené bezpečnostní a datové návrhy, které uživatel dosud výslovně neschválil.

## 15. Příběhový a produktový design — FRAGMENT 42 (revize 2)

**Stav:** autorský návrh k odsouhlasení, nikoli hotový scénář ani ověřený obchodní model. Tato kapitola upřesňuje původní brainstorming v §8. Prioritou po technickém PoC je nelineární detektivka, nikoli sbírání bodů, frakce nebo MMORPG. Pracovní zastřešující značka PRAGUE UNDERGROUND; první případ FRAGMENT 42. Názvy, postavy i událost jsou fikce. Před komerčním vydáním prověřit značku/doménu a případné kolize.

### 15.1 Herní premisa a skutečné rozuzlení (SPOILERY — pouze interní)

Nad Prahou se v noci rozpadlo těleso, které je veřejnosti v příběhu prezentováno jako malý asteroid. Následující dny se objevují luminiscenční krystaly. Projekt 42 zkoumá jejich vnitřní strukturu, než vedoucí výzkumník doktor Marek Vondra náhle zastaví experiment. Výzkumnice Ema Rýdlová zachová části archivních záznamů prostřednictvím decentralizovaného registru fragmentů. Hráč je nezávislý vyšetřovatel, nikoli člen předem vybrané frakce. Krátký úvod na webu poskytne kontext a oblast hledání; neprozradí řešení.

**Kanonická pravda:** Těleso je umělá mezihvězdná sonda. Záměrně se při vstupu rozpadla, aby rozptýlila nezávislé kopie a části archivu paměti zanikající civilizace; nešlo o útok ani o těžbu energie. Zemi vybrala jako obydlený svět s technickou schopností archiv číst. Vondra zablokoval plánovanou inicializaci rozhraní v režimu WRITE, protože experiment by přepsal či smazal paměť. Bezpečná cesta je režim READ ONLY, rekonstrukce a ověření archivu bez přepisování originálů. Čtvrtá otázka ve finále je etická: veřejné zpřístupnění nebo nezávislá správa archivu. Obě etické volby jsou legitimní; nesmí se plést s jednoznačnou faktickou dedukcí.

Fyzické krystaly jsou rekvizity, v rámci fikce samotné fragmenty. Výzkumné záznamy jsou digitální, přístupné přes NFC registr. Fiktivní instituce, nehoda i postavy; nevydávat hru za skutečné varování ani nepoužívat loga úřadů. Na všech objektech malé označení „herní objekt“, doména/kontakt a evidenční číslo, na webu zřetelné upozornění na fikci.

### 15.2 Nelineární struktura: devět důkazů, tři hypotézy

Každý krystal má vlastní název, identitu, mini-příběh (2–5 min čtení/poslechu a interakce), jeden klíčový důkaz a volitelnou šifru či pozorovací úkol. Příběh krystalu musí dávat smysl i jako první navštívený bod. Lokace nemají povinné pořadí a žádný krystal nesmí vyžadovat nález jiného. Následující obsah je návrh, lokace se teprve vybírají.

| ID / kapitola | Mini-příběh / interakce | Důkaz do spisu | Dedukční větev |
|---|---|---|---|
| A1 — Poslední snímek | Svědek natočil světlo nad městem. Porovnej tři snímky a časovou osu; přepočítávání není nutné. | Těleso před rozpadem řízeně upravilo dráhu; samo o sobě to ještě neprokazuje výrobce. | A: původ |
| A2 — Nemožný minerál | Laborantka zaznamenala pravidelnou vrstevnatou strukturu; hráč najde opakující se vzor v řezech. | Dva vzorky mají stejnou uměle pravidelnou strukturu s datovými bloky. | A: původ |
| A3 — Mapa rozptylu | Výzkumník porovnal předpověď dopadu a skutečné rozmístění; hráč překryje dvě fiktivní mapy. | Rozpad je řízený a rozptyl odpovídá předem definovanému plánu. | A: původ |
| B1 — Poslední hlas | Krátká rekonstruovaná zvuková zpráva s přepisem; vzpomínka na domov, který přestává existovat. | Archiv obsahuje osobní vzpomínky a zprávu o zániku domovského světa. | B: účel |
| B2 — Město, které není | Hráč spojí části panoramatu neznámého města a přečte metadata. | Obrazové záznamy, jazyk, historie a život různých obyvatel tvoří katalog civilizace, ne bojový plán. | B: účel |
| B3 — Adresát | V archivním dopise se opakuje schéma obydlené planety a podmínky pro příjemce. Hráč přiřadí piktogramy jejich významům. | Cílem je uchování paměti na jiném obydleném světě s technickým příjemcem. | B: účel |
| C1 — Vondrův zákaz | V interním fiktivním protokolu najde hráč nesrovnalost mezi objednaným experimentem a ručním zákazem. | Vondra zakázal inicializaci WRITE kvůli riziku ztráty obsahu. | C: bezpečný postup |
| C2 — Prázdný vzorek | Hráč porovná dva protokoly ze zkoušky na jednom fragmentu, před a po experimentu. | WRITE inicializace skutečně vymazala testovací paměť; nejde jen o domněnku. | C: bezpečný postup |
| C3 — Archivářův návod | Fragment technického manuálu obsahuje režimy READ a WRITE; hráč vybere neztrátový režim v simulátoru. | READ ONLY umožňuje čtení bez přepsání původních dat; Vondrův zákaz má technické opodstatnění. | C: bezpečný postup |

Větve: A — umělá sonda a řízený rozpad, B — záchrana paměti civilizace, C — zastavení experimentu a READ ONLY. Každá větev má tři důkazy. Cílem je, aby kterékoli dva důkazy z větve poskytly dostatečný základ pro správnou hypotézu; důkazní texty se musí dopsat tak, aby to bylo skutečně splněno (např. A1/A3 obsahují i nezávislou stopu umělého původu, B1/B2 i zmínku o předání archivu, C2/C3 i vazbu na Vondrův zákaz). Před vydáním otestovat všech 3×3×3 = 27 minimálních kombinací a různé pořadí odhalování. Nezaměňovat pouhou matematickou dostupnost s férovostí logické dedukce.

Finále se odemkne po minimálně dvou různých důkazech z každé větve (6 z 9). Tři doplňkové body rozšiřují svět a zpřesňují důkazní spis. Každý hráč sestaví tři odpovědi a přiřadí k nim konkrétní nalezené důkazy; backend kontroluje obsah a vazbu na spis, nejen počet NFC scanů. Přidat 2–3 uvěřitelné alternativní hypotézy na větev (např. přirozený asteroid, útočný průzkum, energetická surovina, chyba měření). Chybné řešení ukáže nevyřešený rozpor nebo nabídne nápovědu, nikoliv okamžitě celé řešení. Žádná ztráta nálezů a žádné placené pokusy. Úspěšné řešení odemkne epilog, etickou volbu a osobní číslo archiváře; kompletní sbírka navíc bonusový příběh.

**Spis:** evidence board s kartami, zdrojem důkazu, ikonou větve, přepisem audia, poznámkami a přehledem rozporů. Možnost vracet se k již získanému obsahu doma. Mapa zobrazuje přibližné oblasti/obtížnost a dostupnost, nikoliv citlivé souřadnice veřejně. Šifry a pozorovací úkoly jsou použitelné i bez znalosti předchozího příběhu. Žádné povinné noční hledání, vstup do provozu nebo opuštěných objektů. Alternativní přístup při poruše, bezpečnostním uzavření či pro osoby s omezenou mobilitou.

### 15.3 Zážitek hráče a první pilot

1. Otevře landing page a krátký briefing. Vybere si oblast, přibližnou délku procházky a jeden z dostupných fragmentů.
2. Najde označenou rekvizitu, načte NFC, potvrdí claim, získá její samostatný záznam.
3. Prozkoumá zvuk, dokument, fotografii, vzor nebo lokální detail; nalezený důkaz se uloží do spisu.
4. Pokračuje libovolným směrem nebo ukončí hraní a naváže později.
5. Až má dostatečný soubor důkazů, sestaví hypotézy a zdůvodnění, uzavře případ a zvolí epilog.

Pro nejmenší test nejprve 3 stanoviště (jedno na větev) + jeden opakovatelný Pico terminál na kontrolovaném místě, provizorní pravidlo 1 z každé větve. Toto není finální 6/9 kampaň; pouze ověření UX a zařízení. Poté rozšířit na 9 stanovišť + případný desátý terminál. Pilot v jedné pěší oblasti, např. Barrandov, pouze se souhlasem vlastníků; první test s 5–10 účastníky je návrh, nikoli plánovaná veřejná akce. Měřit dobu nalezení, úspěšnost NFC, dobu pochopení důkazu, dokončení dedukce a uživatelský zájem o druhou kapitolu. Nevyžadovat, aby hráč vlastnil Cardputer nebo instaloval aplikaci.

### 15.4 Pico — mrtvý terminál s napájením hráčem

Uživatel již má desku označenou „Arduino Pico“ a malý displej; přesný typ MCU, desky, USB konektoru, pinout, napájecí regulátor a model displeje nejsou potvrzené. Nezaměňovat Raspberry Pi Pico (RP2040/RP2350) s Arduino Nano RP2040 Connect nebo jinou deskou, dokud se neověří označení. Nový hardware zatím není nutný, kromě případného vhodného napájecího rozhraní, pouzdra a ochrany.

**Herní role:** mrtvá servisní konzole Projektu 42. NFC na pouzdru otevře brief: „Záložní napájení vybito. Připoj 5V zdroj.“ Hráč připojí vlastní powerbanku nebo kompatibilní telefon a konzole přehraje krátkou sekvenci. Text pro malý displej (přizpůsobit rozlišení):

```text
P42 / SERVICE
BOOT ... OK
ARCHIVE LOCKED
WRITE = ERASE
READ ONLY
REF: C1 / C2
```

Časování návrh: 2 s boot; 3 s stav; 12–20 s nápověda, poté „POWER LOST / END“ nebo zhasnutí. Každé odpojení a opětovné napájení umožní další přehrání. Na NFC stránce je možné zadat zobrazený referenční kód nebo označit konzoli za prozkoumanou. Jde o fyzický aha moment, volitelnou nápovědu k větvi C, nikoliv samostatný povinný důkaz, autentizační token nebo mechanismus přidělení placené odměny. Kód v MCU lze opsat nebo vyčíst; případná NFC autentizace a claim zůstávají na backendu. Pokud chce uživatel jednorázovost, uplatnit ji per účet na backendu, ne jednou globálně pro všechny. Bez RTC, trvalého napájení nebo spojení nelze důvěryhodně udržovat denní rotaci kódu. Další šifry až podle potřeb.

**Elektrické a bezpečnostní požadavky:** Apple u iPhonů 15 a novějších uvádí možnost napájení malých kompatibilních zařízení až 4,5 W; Android může napájet USB sběrnici v host režimu, dostupnost závisí na konkrétním telefonu. Není to důkaz kompatibility s konkrétní Pico deskou. Ověřit skutečný 5V power sink, CC signalizaci a proudový rozpočet podle desky. Použít správně navržený USB-C vstup určený jen k napájení, s odpovídající CC signalizací, ochranou proti zkratu, ESD a zpětnému napájení; datové vodiče D+/D− ani vysokorychlostní datové linky nepřipojovat k hráčskému portu. Servisní programovací port oddělit uvnitř pouzdra. Žádná USB emulace HID, sériová komunikace s telefonem, požadavek na důvěru ani instalaci softwaru. Nežádat připojení k neznámému veřejnému USB: doporučená cesta je vlastní powerbanka a kabel, telefon volitelně až po ověření kompatibility. Stanoviště pilotovat v interiéru nebo na partnerském kontrolovaném místě, s krytkou a dohledem, nikoli s nechráněným konektorem venku za mokra. Přístupnost: obsah nesmí být dostupný výhradně na displeji; po NFC nabídnout náhradní přepis/nápovědu bez kabelu. Nevyžadovat nabíjení cizího zařízení z dětského telefonu.

**Firmware:** samostatná malá aplikace `firmware/pico-terminal/`, build podle skutečné desky, zpočátku pouze displej a stavový automat `BOOT → STATUS → CLUE → END`. Žádná síť, tajné klíče ani povinné propojení s Cardputerem. Na vývojovém stole ověřit odběr včetně rozběhu, oba směry USB-C konektoru, powerbanku (některé se při nízkém odběru vypnou), kompatibilní iOS/Android, opakované odpojení, restart a čitelnost displeje. Teprve poté navrhnout pouzdro. Nápovědu uložit jako verzovaný text v `content/` a odpovídající konfiguraci firmware; pevný text nelze vzdáleně měnit bez spojení.

Ověřené obecné zdroje k USB (29. 11. 2026): [Apple — USB-C na iPhonu](https://support.apple.com/en-gb/105099), [Android Developers — USB host/accessory](https://developer.android.com/develop/connectivity/usb), [Richtek — USB-C sink/source a CC](https://www.richtek.com/en/design-support/application-notes/an064). Přesná deska ani fyzické testy nejsou dostupné.

### 15.5 Obchodní model — B2B, veřejná hra zdarma (rozhodnutí uživatele v revizi 3)

Veřejné příběhy včetně finále, důkazů a nápověd jsou pro hráče zdarma. Žádný paywall, placené pokusy, vstupenky pro veřejnost, individuální předplatné ani herní mikrotransakce. Dřívější návrh cen 149–499 Kč a prodeje vstupenek je zrušen. Zákazníky jsou firmy, nikoli hráči.

**Brand Integration:** firmy hradí přirozené zapojení do příběhu, např. kavárna hostí RELIKT, technologický partner vystupuje jako výzkumná laboratoř, muzeum poskytuje archivní záznam. Integrace musí být příběhově smysluplná, jasně označená jako komerční spolupráce a nesmí vyžadovat nákup ani sběr marketingových souhlasů k dokončení veřejné hry. Výpadek partnera nesmí zablokovat řešení; zajistit rovnocennou alternativu. Možné B2B služby: produkce příběhu, sezónní partnerství, fyzické rekvizity, servis a agregované reporty.

**Corporate Missions:** soukromé kampaně pro zaměstnance, teambuilding, onboarding nebo firemní akci. Firemní zákazník hradí scénář, konfiguraci, organizaci a vyhodnocení. Zaměstnanci neplatí. Podporovat týmy, volitelné časové okno, neveřejný briefing, pozvánku/přístupový kód, oddělený postup a závěrečný agregovaný report. Soukromé kampaně nepublikovat do veřejné mapy a nepoužívat výsledky jako skryté hodnocení pracovní výkonnosti.

Fakturaci a smlouvy řešit nejprve mimo aplikaci; žádná hráčská platební brána. Ceny, balíčky, smluvní podmínky, rozsah reportingu a ochota firem platit zatím nejsou ověřeny. Pilot ověřuje herní zážitek a měřitelnost; poté rozhovory s potenciálními partnery a jedna pilotní firemní kampaň. Nepředpokládat konkrétní obrat. Stejná infrastruktura umožňuje opakované využití stanovišť v dalších případech. Jazykové mutace (např. angličtina) jsou pozdější možnost.

### 15.6 Rozšíření datového modelu a obsahová architektura

Fyzické tagy zůstávají oddělené od herního obsahu a konkrétní sezóny (§6). Doporučené doplnění:

| Entita | Účel |
|---|---|
| `cases` / `case_versions` | Případy, briefing, pravidla a publikovaná neměnná verze |
| `fragments` / `case_stations` | Vazba případu na fyzické stanoviště, kapitola a větev A/B/C |
| `evidence` | Karty důkazů, zdroj, přepis, text a vazba na hypotézu |
| `evidence_unlocks` | Odemčení důkazu per hráč/tým a verze případu, odkaz na ověřený claim |
| `hypotheses` / `deduction_rules` | Povolené kombinace a řešení, pouze server-side |
| `case_attempts` | Odeslané odpovědi, připojené důkazy, výsledek, epilog |
| `teams` / `team_members` | Pozdější společný spis (pilot může mít jen individuální účty) |
| `campaign_access` | Pozvánka/členství v soukromé firemní kampani; veřejný případ bez platby |

Obsah držet verzovaně např. v `content/fragment42/public/` (hráčské texty, alternativy, média) a `content/fragment42/private/` (řešení, rubriky a neveřejné důkazy), přičemž private nikdy nezahrnout do frontend bundle, service worker cache nebo veřejného repozitáře. I dosud nenalezený obsah nemá být dostupný neautorizovanému hráči. Pro technický PoC postačí JSON/YAML seed a jednoduchá šablona; pro obsahový MVP musí existovat minimální Story Studio, které spravuje obsah bez změny zdrojového kódu (§16). Publikovaná verze je stabilní po dobu rozhraného případu; změny pravidel migrovat. Vlastní spis je trvalý i po změně kampaně. Deduplikovat claim odděleně od opakovaného čtení příběhu. Hráčské texty zatím v češtině, připravit lokalizační klíče pro pozdější angličtinu.

### 15.7 Doplněk roadmapy a akceptace

Po bezpečnostním NFC PoC vytvořit jeden skutečný vertikální řez: obsahový fragment + claim + karta ve spisu + dedukční obrazovka + epilog. Současně stolní test Pico. Až potom plný scénář a fyzické stanoviště; pokročilé funkce Field Commanderu, firemní týmy, BLE, LoRa a AI odložit, pokud by blokovaly hratelný pilot. LoRa není součást hlavního příběhového loopu.

- [ ] Dopsat 9 mini-příběhů, explicitní důkazní texty, tři větve, alternativy a zpětnou vazbu.
- [ ] Ověřit 27 kombinací minimálních souborů důkazů a libovolné pořadí návštěv; žádný jediný fyzický bod nesmí blokovat finále, pokud je dostupný dostatek alternativ.
- [ ] Test, že opakovaný NFC scan stejného fragmentu neodemkne jiný důkaz ani neobejde pravidla; získaný obsah je možné opakovaně číst.
- [ ] Test, že řešení i neodemčené důkazy nejsou v klientském kódu, ani bez autorizace dostupné z API.
- [ ] Test, že hráč bez Pico, telefonu s reverse charging, audia nebo nativní aplikace může dokončit hlavní případ.
- [ ] Ověřit Pico hardware a bezpečné power-only zapojení; nepublikovat schéma pro konkrétní desku před identifikací.
- [ ] Otestovat 3 fragmenty s neznalými hráči a následně 9; zaznamenat kvalitativní chyby dedukce, nejen scan metriky.
- [ ] Před komerčním rozšířením ověřit souhlasy, provozní náklady, B2B obchodní hypotézu a bezpečnost instalací.

**Rozhodnutí čekající na uživatele:** definitivní značka, tón (rodinná detektivka vs. temnější sci-fi), konkrétní lokace, role a jména postav, týmová pravidla, fyzické provedení Pico, B2B ceny a smluvní balíčky. Příběh v §15 je návrh; bezplatná veřejná hra a B2B model v §15.5 jsou výslovně potvrzené požadavky. Celý dokument obsahuje spoilery; nedávat hráčům ani do veřejného Git repozitáře v této podobě.

## 16. Produktová architektura — Story Studio, Field Commander, Player Frontend (revize 3)

**Závazný rozsah:** vybudovat tři samostatné klienty nad společným backendem, nikoli tři nesouvisející aplikace. Story Studio je hlavní autorský a administrátorský nástroj na počítači. Field Commander (název uživatele „field commender“, normalizován na Commander) je firmware Cardputeru. Player Frontend je bezplatný mobilní web pro veřejnost i soukromé firemní kampaně. Všechny konkrétní UI, entity a API níže jsou návrhy k implementaci, nikoli již existující software.

### 16.1 Princip: fyzický svět oddělený od příběhu

```mermaid
flowchart TD
    S[Story Studio] -->|Admin API| B[Společný backend]
    F[Field Commander] -->|Device API / HTTPS| B
    P[Player Frontend] -->|Player API / HTTPS| B
    T[NTAG424 DNA] -->|Dynamická NFC URL| P
    F -->|ISO-DEP / APDU| T
    R[Pico RELIKT] -->|Lokální nápověda| P
    B --> D[(PostgreSQL)]
    B --> K[Chráněné klíče a SDM validátor]
    B --> M[Úložiště médií]
```

Fyzická hierarchie: `tag → station`. Obsahová hierarchie: `story → story_version → chapter/page/evidence/rule`. Provozní hierarchie: `campaign → story_version + station_bindings + access_policy`. Jeden případ může mít více kampaní (veřejná Praha, privátní teambuilding) a jedno stanoviště více příběhů. Preferovanou možností je stabilní šablona URL na tagu s dynamickými SDM parametry a serverovým mapováním. Správce však smí pro novou sezónu změnit URL či personalizaci tagu pomocí řízeného no-code postupu (§17); nejde o povinný krok každé publikace. Hráč s více dostupnými kampaněmi zvolí kontext, backend ověří oprávnění. NFC klíče zůstávají nezávislé na vydávání příběhů.

### 16.2 Story Studio — desktopové webové prostředí

Základní navigace: Přehled / Příběhy / Stránky a média / Důkazy a pravidla / Svět a zařízení / Kampaně / Partneři / Analytika / Uživatelé a role / Publikace.

| Modul | MVP | Později |
|---|---|---|
| Story Builder | Název, briefing, kapitoly, důkazy, finále, epilog, vazby | Vizuální graf s podmíněnými hranami, větvení, šablony, překlady |
| Page Builder | Blokový editor, text, obrázek, audio s přepisem, dokument, odpověď a nápověda, mobilní náhled | Interaktivní skládanky, mapové překryvy, časová osa, pokročilé komponenty |
| Evidence Engine | Kategorie, důkaz, jednoduché AND/OR a N-z-M podmínky, serverové vyhodnocení dedukce | Rozšířené rubriky a podmíněná zakončení |
| World Manager | Seznam/mapa stanovišť, status, přiřazení kapitol, tagy a servis | Inventář náhradních rekvizit, historie instalací, plán servisních tras |
| Publishing | Draft, preview, validace, publikovaná verze, rollback | Více autorů, schvalovací workflow, plánované vydání |
| Analytics | Funnel, průchod stanovišti, doba řešení, chybovost, nápovědy | Kohorty, graf přechodů, experimenty, agregované partnerské reporty |
| Corporate / Partners | Evidence partnera, veřejná/soukromá kampaň, pozvánka, označení spolupráce | Samoobslužný firemní portál, týmy, exporty, šablony zakázek |
| Simulator | Testovací hráč, libovolné pořadí, reset testu, simulované odemčení | Automatická simulace tras a regresní kontrola složitých grafů |

**Autorský workflow:** založit koncept → definovat skutečné rozuzlení a důkazní požadavky → přidat kapitoly a stránky → vložit důkazy a úkoly → přiřadit již registrovaná stanoviště → preview a simulace → validace → publikace konkrétní verze → vyhodnocení analytiky. Autoři nesmějí být nuceni psát HTML, Python, SQL, JavaScript ani konfigurační JSON/YAML; import je pouze volitelný. Terénní správce může podle potřeby přeprogramovat NFC prostřednictvím Field Commanderu nebo ověřeného náhradního nástroje bez psaní kódu. Obsah lze exportovat/importovat jako verzované JSON (se schématem, kontrolou odkazů a soukromých dat). FRAGMENT 42 dodat jako seed/importovatelný případ vytvořený pomocí téhož obsahového modelu, ne jako zvláštní hardcodovanou aplikaci.

**Pravidla a validace:** deklarativní strukturovaná data, nikoli uživatelské skripty nebo `eval`. První typy pravidel: `all`, `any`, `at_least`, `evidence_acquired`, `answer_correct`, `campaign_active`. Server je autoritou pro unlock i dedukci. Editor hlásí neexistující odkazy, nedosažitelný závěr, chybějící alternativu, neaktivní stanoviště, nepovolenou závislost na placení a chybějící označení partnera. U FRAGMENT 42 ověřit všech 27 minimálních kombinací a různá pořadí; výpočet dosažitelnosti nenahrazuje lidský test srozumitelnosti důkazů. Publikovaná verze je neměnná, nový release nevymaže rozhraný spis. Nouzové uzavření stanoviště nebo právně nutné stažení obsahu musí mít řízený postup s alternativou a auditem. Preview je pouze pro oprávněné autory, nevytváří produkční claimy ani analytiku.

**Page Builder:** typované bloky (nadpis, text, obraz, galerie, audio/přepis, video s titulky, archivní dokument, otázka, volby, evidence card, hint, odkaz, partner disclosure). Sanitizovat text a uploady, zakázat libovolný JavaScript a externí trackery. Neveřejné řešení uložit server-side, nikdy do veřejného bundle nebo statického exportu pro hráče. Média s neveřejným obsahem také pod autorizací. Rozhraní primárně česky, datový model připraven na lokalizaci.

### 16.3 Field Commander — firmware pro Cardputer Mesh Kit

M5Stack Cardputer + NFC Universal Unit + LoRa/GNSS. Primární spojení s backendem přes Wi-Fi, ne přes Meshtastic. Předpoklady a hardwarová rizika viz §3, §5 a §7. Fungování kombinace zařízení ani kompletní SDM provisioning zatím nebyly prakticky ověřeny.

```text
FIELD COMMANDER
01 SYNC / CONNECTION
02 READ TAG / DIAGNOSTICS
03 REGISTER / PROVISION
04 INSTALL STATION / GPS
05 VERIFY / TEST SCAN
06 SERVICE / REPLACE
07 SEASON / PREPARE TAG
08 STATUS / LOGOUT
```

Terénní workflow: přihlásit/aktivovat zařízení pomocí jednorázového párovacího kódu → načíst přidělené stanoviště → přečíst typ a identitu tagu → vyžádat autorizovanou provisioning operaci → pokud je hardware ověřen, personalizovat a zkontrolovat SDM → zapsat GPS pozici (s kvalitou fixu) nebo ručně zadané umístění → ověřit testovací scan proti serveru → potvrdit instalaci a stav. Aktivace vyžaduje potvrzenou personalizaci, bezpečné umístění a autorizaci. Diagnostické scany nikdy nezvyšují hráčský postup. Při náhradě fyzického tagu zachovat logické station ID a vazby na příběhy, starý tag odvolat. Přidat servisní poznámku, typ pouzdra, datum kontroly a stav (draft/ready/active/maintenance/retired).

Bez internetu nabídnout jen bezpečné čtení a lokální frontu servisních pozorování (bez klíčů), následná idempotentní synchronizace a řešení konfliktů; neprovádět produkční personalizaci, deaktivaci ani aktivaci bez serverového ověření. Ve firmware nesmí být globální AES master key. Použít časově omezené a úzce omezené oprávnění zařízení, TLS s validací certifikátu, revokaci ztraceného terminálu a audit administrátora. Před změnou klíčů zajistit recovery postup; nebezpečné/destruktivní operace výslovně potvrdit. Pokud SDM konfigurace na Cardputeru nebude možná, personalizovat přes ověřenou mobilní/PC cestu a Field Commander použít pro čtení, registraci a servis. LoRa je budoucí volitelná funkce; nezávisí na ní hra ani základní administrace. Pico je samostatný terminál, ne podřízený bezdrátový klient Field Commanderu.

### 16.4 Player Frontend — mobilní web

Bez instalace, bez specializovaného hardwaru hráče, bez plateb. Podporovat iPhone/Android přes standardní NFC URL a HTTPS. Obrazovky: briefing a výběr dostupného případu, zadání přezdívky/obnovení spisu, žebříček TOP 10 a úplné pořadí, mapa či nápovědy k místům, detail nalezeného fragmentu, interaktivní úkol, karta důkazu, spis, hypotézy a finále/epilog. NFC claim vyžaduje serverovou validaci, pseudonymní hráčskou relaci a bezpečnou claim session; GET/preload nesmí samo udělit důkaz. Vytvoření nebo obnova relace nesmí ztratit oprávněný scan. Viz §18. Příběh je nelineární; neprozrazovat nenalezené důkazy nebo přesnou lokaci skrytých objektů bez příslušného pravidla. Alternativy pro nefunkční stanoviště, osoby s omezenou mobilitou a hráče bez powerbanky. PWA cache jen pro povolený obsah, ne pro tajná řešení či sdílené autentizované odpovědi; online připojení pro bezpečné uplatnění DNA scanu. Corporate kampaně jsou přístupné pozvánkou nebo členstvím, mají vlastní spis a týmové výsledky oddělené od veřejné hry. Partner disclosure v obsahu, nikdy povinný nákup.

### 16.5 Analytika průchodu a reporty

První verze analytiky je součást Story Studio, ne samostatný marketingový tracker. Navržený event kontrakt: `event_id`, `event_type`, `occurred_at`, `campaign_id`, `story_version_id`, `pseudonymous_actor_id` nebo `team_id`, `station_id`, `chapter_id`, `page_id`, `properties` s povolenými klíči, `is_test`. Backend určuje autoritativní herní události; klientské události jsou pouze telemetrie, deduplikovat a označit jejich původ. Bez surových SDM URL, tajných klíčů a zbytečné geolokace.

| Událost | Co měří |
|---|---|
| `case_started` | První skutečné zobrazení herní stránky (serverový čas, jednou za hráče/tým a kampaň; §18) |
| `scan_verified` / `scan_failed` | Technická úspěšnost NFC; kategorizované důvody selhání |
| `claim_completed` / `evidence_unlocked` | Ověřený postup a získaný důkaz |
| `chapter_viewed` / `chapter_completed` | Návštěva a dokončení minipříběhu |
| `puzzle_attempted` / `puzzle_solved` | Obtížnost a úspěšnost řešení |
| `hint_opened` | Potřeba nápovědy |
| `deduction_unlocked` / `deduction_submitted` | Přechod k finále a počet pokusů |
| `case_completed` | Úspěšně uzavřený případ |
| `partner_content_viewed` / `partner_link_clicked` | Zobrazení označené integrace a dobrovolné kliknutí |

Dashboard: počty unikátních začínajících/dokončujících hráčů, dokončení = dokončené případy / zahájené případy v definované kohortě; scan success = ověřené scany / vyhodnotitelné scan pokusy; medián času řešení s explicitní metodou měření (celkový čas od zahájení se nerovná aktivnímu času); úspěšnost šifer, využití nápověd a graf přechodů mezi libovolnými kapitolami. Nepovažovat libovolné ukončení relace za definitivní opuštění, hra může trvat týdny. Filtry: období, kampaň, verze, stanoviště, jazyk, test/produkce. Partnerům reportovat pouze jejich dohodnuté agregáty, ne identitu, trasy nebo individuální chování. Autentický scan není nezvratný důkaz fyzické přítomnosti a kliknutí není nákup. Firemní reporty agregovat po týmech/případu, při malém vzorku omezit detail; žádné skryté sledování jednotlivých zaměstnanců. Minimalizace dat, definice retenční doby, informování hráčů, oddělení zákazníků a přístupových rolí. Testovací události nesmí zkreslit reporty.

### 16.6 Společné entity, API a oprávnění

Rozšíření §6 a §15.6 (názvy návrhové, nesmí vzniknout duplicitní schémata `cases` a `stories`; zvolit jeden kanonický název a sjednotit migrace):

| Entita | Účel |
|---|---|
| `story_versions`, `chapters`, `pages`, `page_blocks`, `media_assets` | Obsahové studio a publikované verze |
| `evidence`, `rules`, `deduction_attempts` | Serverová logika a spis |
| `campaigns`, `station_bindings`, `campaign_access` | Oddělení případu, fyzického světa a veřejného/privátního přístupu |
| `organizations`, `partners`, `partner_placements` | B2B zákazníci a přiznané integrace |
| `devices`, `device_credentials`, `provisioning_jobs`, `service_logs` | Field Commander, autorizace, servis a provisioning |
| `analytics_events`, `admin_audit` | Oddělená telemetrie a administrativní audit |

API rodiny: `/api/admin/stories`, `/api/admin/versions`, `/api/admin/stations`, `/api/admin/campaigns`, `/api/admin/analytics`, `/api/device/pair`, `/api/device/jobs`, `/api/device/service`, `/api/player/campaigns`, `/api/player/casefile`, `/api/player/deduction`, a existující `/n/{public_id}` a `/api/claims`. Upřesnit OpenAPI schéma a autorizaci při implementaci; revize není hotový API kontrakt. Role: správce platformy, autor, publikující editor, terénní správce, firemní organizátor (jen vlastní kampaně a přiměřené reporty), hráč, párované zařízení. Role omezit na kampaň/organizaci podle potřeby; backend kontroluje oprávnění u každé operace a objektu, nikoli pouze skrytím tlačítka. Oddělit produkční a testovací klíče i data; administrace s MFA podle zvoleného autentizačního řešení. Zálohování, migrace, audit, bezpečnostní testy tenant isolation a CSRF/XSS podle architektury.

### 16.7 Priorita implementace a akceptační kritéria

1. Fáze 0: SDM referenční testy, NFC hardware PoC, základ repozitáře. Vlastní Field Commander zatím read-only diagnostika.
2. Vertikální řez: v Story Studio založit první případ se třemi fragmenty a pravidlem 1/1/1, přiřadit testovací stanoviště, publikovat. Player Frontend načte tag, získá důkaz, dokončí dedukci. Dashboard ukáže celý průchod bez testovacích dat v produkci. Bez změny kódu vytvořit druhý krátký případ.
3. Field Commander: registrace, diagnostika, GPS, ověření, servis; kompletní personalizace jen po ověření skutečného hardwaru. Otestovat ztrátu spojení a náhradu tagu bez ztráty historie.
4. Rozšířit Story Studio o validátor, verzování, náhled a graf přechodů; publikovat celý FRAGMENT 42 (9 fragmentů) a vyzkoušet ho s nezávislými hráči. Paralelně ověřit Pico a fyzické krystaly.
5. B2B pilot: jedna označená integrace do bezplatné hry, jedna soukromá kampaň se dvěma týmy; prokázat oddělení přístupu, reportů a veřejného obsahu. Žádný hráč neplatí. Ceny a proces fakturace řešit mimo MVP.

**Definition of done:** autor bez znalosti programování dokáže ve Story Studio samostatně vytvořit, otestovat a publikovat nový případ; fyzické body smí znovu použít, přemístit či přeprogramovat pomocí no-code servisního postupu; servisní pracovník dokáže zaregistrovat či bezpečně vyměnit tag; hráč dokončí nelineární případ pouze s běžným telefonem; analytika rekonstruuje skutečný herní postup včetně neúspěchů; privátní firemní kampaň není dostupná nepozvanému hráči ani jinému firemnímu zákazníkovi. Testovat jednotkově, integračně, end-to-end i na fyzickém zařízení. Pro první MVP stačí blokový editor a formuláře, vizuální graf a pokročilé CMS komponenty nejsou nutnou podmínkou. Žádná platební brána pro hráče.

**Otevřená rozhodnutí revize 3:** frontend framework, grafický design, přesná syntaxe pravidel, autentizace, zařízení provisioning, B2B cenotvorba a požadavky firemních zákazníků. Změny této revize vycházejí z konverzace a představují specifikaci; nebylo vytvořeno ani testováno skutečné Studio, Field Commander nebo Player Frontend. Předchozí technické reference zůstávají zachované, jejich aktuálnost nebyla při této čistě návrhové revizi znovu ověřována.


## 17. Letní sezóny a závazné no-code akceptační kritérium (revize 4)

**Rozhodnutí uživatele:** uživatel není programátor. Nové příběhy musí samostatně vytvářet, testovat a publikovat prostřednictvím Story Studio, aniž by musel napsat jediný řádek kódu. Je ochoten fyzicky přeprogramovat existující krystaly na další sezónu. Přibližně 3–4 veřejné sezóny ročně během června až září jsou cílový provozní model, nikoli pevný limit platformy. Veřejná hra zůstává zdarma; B2B partnerství a soukromé firemní kampaně zůstávají samostatné obchodní produkty.

### 17.1 Sezónní správa ve Story Studio

- Sezóna má název, rok, plánované datum začátku a konce, stav (draft / preparing / scheduled / active / ended / archived), publikovanou verzi příběhu, přidělené body a případné partnery. Konkrétní termíny nastavuje správce v Europe/Prague, backend ukládá UTC. Návrh modelu: `seasons` a vazba kampaní na sezónu; pokud dostačuje existující `campaigns`, využít jej a nepřidávat redundantní entitu.
- Vytvořit novou sezónu od nuly nebo duplikací předchozí šablony bez přenosu hráčských claimů a bez kopírování starých partnerů bez potvrzení. Nový příběh může být samostatný případ nebo pokračování; nové sezóny nesmějí vyžadovat znalost předchozích.
- Přidávat kapitoly, stránky, média, důkazy, šifry, otázky, nápovědy, pravidla odemykání, finále, mapové oblasti a partnerství přes formuláře a blokový editor. Žádné povinné CLI, úpravy souborů, SQL, JSON, ruční nasazení ani nový firmware pro běžné autorské operace.
- Náhled jako hráč, simulace NFC claimů, kontrola nelineárních cest, reset simulace, validace dostupnosti stanovišť, ochrana řešení a publikace v UI. Jasně ukázat chyby česky s návrhem opravy, nikoli pouze technické logy.
- Sezónní přehled: seznam stanovišť, stav připravenosti, ověřený scan, datum poslední kontroly, servisní poznámky a připravenost alternativ. Naplánování publikace, ruční aktivace, ukončení a řízený rollback; neaktivovat nevalidní konfiguraci. Plánované vydání patří k cílové sezónní funkčnosti, nikoli nutně k prvnímu technickému PoC.
- Každá sezóna má samostatnou analytiku a hráčský spis/progres. Historie a dokončené případy se nemají mazat. Před uzavřením zveřejnit datum ukončení; po skončení zachovat přístup k již získaným důkazům, další fyzické claimy standardně ukončit. Případné období na dohrání je konfigurovatelná provozní volba, jen pokud jsou body nebo alternativy ještě dostupné. Soukromé firemní kampaně mohou běžet i mimo léto.

Příklad nezávazného kalendáře čtyř sezón: červen — FRAGMENT 42; červenec — ECHO; srpen — PARADOX; září — DRUHÝ KONTAKT. Při třech sezónách lze termíny rozdělit nerovnoměrně. Názvy pokračování ani měsíční délky nejsou schváleným obsahem.

### 17.2 Field Commander — příprava další sezóny

1. Ve Story Studio připravit novou sezónu, vazby stanovišť a servisní seznam. Field Commander načte autorizované úlohy přes Wi-Fi.
2. V terénu vybrat sezónu a stanoviště, přiložit tag, identifikovat jej a porovnat se serverem. Je-li potřeba, aktualizovat polohu a popis instalace; přemístění je volitelné a vyžaduje souhlas vlastníka a bezpečné umístění.
3. Nabídnout režim A — zachovat bezpečnou stávající NFC URL, změnit pouze serverové vazby — nebo režim B — autorizovaně přeprogramovat NDEF/SDM pro další sezónu. Režim A je preferovaný pro nižší riziko a méně práce, B je podporovaný provozní postup, nikoli výjimka z no-code požadavku.
4. Pro režim B připravit na serveru verzovanou konfiguraci, ověřit oprávnění a přesný tag, zobrazit přehled změn, provést ověřený postup zápisu včetně správných SDM offsetů, přečíst a ověřit výslednou URL i MAC. Sezónní ID v URL samo o sobě nesmí být důvěryhodné; ověřit skutečnou identitu tagu a autorizované přiřazení. Není nutné měnit AES klíče při každé sezóně; rotace klíčů je samostatná bezpečnostní operace. Zachovat ochranu proti replay napříč sezónami, nenulovat čítače ani historii claimů. Při změně konfigurace či výměně tagu řídit kompatibilitu starých URL a případnou revokaci na serveru. Nepřepisovat bezpečnostní nastavení bez ověřeného recovery postupu.
5. Označit bod připravený až po úspěšném ověření, zapsat audit, případné závady a čas. Při chybě ponechat stav maintenance/pending, nabídnout opakování nebo náhradní nástroj; žádná tichá aktivace. Testovací scany nesmí udělovat důkazy. Po dokončení všech kritických bodů správce potvrdí publikaci ve Story Studio.

Menu pro terénní správu má být čitelné na malém displeji a obsluhovatelné bez počítače. Plná personalizace NTAG424 DNA přes U216/Cardputer zatím není fyzicky ověřena. Do jejího ověření je přípustná no-code náhradní cesta ověřeným mobilním nebo PC nástrojem; neměnit bezpečnostní požadavky, aby se obešla nekompatibilita.

### 17.3 Player Frontend — virtuální detektor anomálií

Doplnění poslední diskuse: v základní hře využít geolokaci mobilního webu místo fyzických BLE beaconů. Ve Story Studio nastavovat polohu, poloměr virtuální oblasti, nápovědu, intenzitu a časovou dostupnost podle příběhu. Player Frontend s explicitním souhlasem a při otevřené stránce vypočítává přibližnou blízkost a zobrazuje vizuální signál, volitelně zvuk po uživatelské interakci. Nezaručovat pozadí, notifikace, přesnost GPS ani kompatibilitu všech zařízení. Přidat alternativní textovou/mapovou nápovědu, pokud hráč polohu nepovolí nebo je nepřesná. GPS není důkaz fyzické návštěvy; claim zůstává ověřený NFC/SDM. Neposílat veřejně přesné souřadnice skrytých bodů, pokud je herní mechanismus vyžaduje utajit; při serverovém výpočtu minimalizovat a neukládat historii polohy. BLE Minew/Seeed a LoRa ponechat jako budoucí nepovinné rozšíření. Tato část zachycuje dosavadní návrh, nikoli implementovanou nebo aktuálně znovu ověřenou podporu prohlížečů.

### 17.4 Akceptační scénář pro Codex

- [ ] Neprogramátor v čistém produkčně podobném UI vytvoří první příběh: minimálně tři samostatné kapitoly, důkazy, úkoly, nelineární podmínky, finále a partner disclosure; přidá vlastní média a přiřadí stanoviště.
- [ ] Ve stejném UI vytvoří testovací spis, ověří alternativní pořadí, napraví záměrně neplatné pravidlo a publikuje funkční verzi. Během scénáře nesmí otevřít editor kódu, terminál ani databázový klient. Test lze provést s nezávislým neprogramátorem bez asistence vývojáře.
- [ ] Hráč na běžném telefonu načte skutečný tag, projde příběhem, dokončí dedukci; analytika korektně zaznamená průchod a oddělí testovací data.
- [ ] Správce vytvoří druhou sezónu v UI, použije znovu alespoň jeden krystal a ověří režim A. Pokud je režim B implementován, bezpečně přeprogramuje testovací tag a ověří režim B bez psaní kódu; pokud není hardwarově ověřen, otestuje dokumentovanou no-code náhradní cestu a eviduje blocker.
- [ ] Po aktivaci nové sezóny se fyzický claim vztahuje ke správnému případu, staré nebo opakované SDM URL nemohou neoprávněně udělit nový důkaz a předchozí spis/analytika zůstávají oddělené. Otestovat přerušení spojení při servisní operaci a odmítnutí neautorizované konfigurace.
- [ ] Publikace nového příběhu nevyžaduje zásah vývojáře, změnu aplikace, deployment ani nový firmware; fyzická obsluha NFC je povolená. Případné nové typy herních mechanik mimo již podporované bloky mohou vyžadovat vývoj platformy, nikoli běžná tvorba sezóny.

**Stav revize 4:** aktualizace požadavků a návrhu, nikoli realizace. Přesné termíny, pravidla dohrávání, grafika, rozsah sezónních šablon a technická cesta přepisu tagů zůstávají k rozhodnutí/testům. Ostatní zdroje a technické reference převzaty z předchozí revize bez nové externí verifikace.


## 18. Revize 5 — hráči bez registrace a sezónní žebříčky

Tato kapitola má přednost před staršími návrhy hráčské autentizace, časování a odloženého žebříčku. Veřejná hra je zdarma; správci, servisní zařízení a soukromé firemní kampaně nadále vyžadují vlastní odpovídající autorizaci. Žádné povinné účty, e-maily, telefonní čísla ani hesla pro veřejné hráče.

### 18.1 Identita a návrat do hry

- Při první návštěvě server vytvoří náhodný interní `player_id` a nezávislý kryptograficky náhodný relační token. Hráč zadá pouze jméno/přezdívku (doporučit pseudonym, ne skutečné jméno). Přezdívka není identifikátor ani autentizační údaj; dvě osoby mohou mít stejnou přezdívku. UI je může odlišit krátkým veřejným kódem, nikoli interním ID.
- PWA nemá spolehlivý přístup k IMEI, sériovému číslu nebo jinému unikátnímu hardwarovému ID. Neimplementovat fingerprinting ani identitu podle IP, GPS, user agentu či MAC. Identita reprezentuje herní profil, ne prokazatelně konkrétní telefon nebo fyzickou osobu.
- Server nastaví first-party persistentní cookie s neprůhledným tokenem (`Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, ideálně host-only `__Host-` prefix; HTTPS), eviduje její expiraci/revokaci a uchovává pouze bezpečný hash tokenu. Platnost navrhnout přes sezónu i návrat do historie; respektovat retenční pravidla. CSRF ochrana pro změnové operace, rotace tokenu a rate limiting. Nepoužívat localStorage jako jediný prostředek autentizace.
- Stejný prohlížeč s platnou cookie obnoví spis automaticky, včetně návštěv nové sezóny. Jiný prohlížeč, anonymní režim, smazané cookies, výměna telefonu či samostatný PWA kontext mohou znamenat nový profil. Žádná garance automatického rozpoznání zařízení.
- Doporučená volitelná funkce: „Uložit obnovovací kód“. Kryptograficky náhodné tajemství s dostatečnou entropií (alespoň 128 bitů), server ukládá hash; zobrazit k bezpečnému uložení, nevkládat do URL, analytiky či logů. Po obnově rotovat kód a revokovat staré relace dle zvoleného procesu. Obnova zachová původní start, důkazy, výsledky i pořadí. Bez cookie nebo kódu není bez kontaktních údajů garantována obnova; nezavádět obnovu jen podle jména.
- Pseudonymní profily a časy mohou představovat osobní údaje. Transparentně vysvětlit účel cookie a zveřejnění přezdívky, nabídnout volitelné zařazení do veřejného žebříčku bez omezení hry, možnost skrýt výsledek a smazat profil. Partnerům pouze agregované údaje. Retenci a právní dokumentaci určit před produkcí.

### 18.2 Časování a pořadí

- Každý hráč má jeden soutěžní průchod na veřejnou sezónu (`UNIQUE(player_id, campaign_id)`). Nová sezóna = nový čas i spis; historie předchozí sezóny zůstává. Soukromé firemní kampaně a týmy mají izolované pořadí, nikdy smíšené s veřejným.
- `started_at`: první skutečné zobrazení herní stránky sezóny (briefing nebo přímý NFC vstup do příběhu), i před zadáním přezdívky. Obyčejná reklamní/obecná homepage se nepočítá. Server založí/obnoví relaci a zaznamená první čas po potvrzení skutečného otevření stránky (idempotentní POST z viditelné stránky; ne samotný GET, robot, prefetch nebo link preview). Čas pochází ze serveru, nikoli klienta. Pozdější zadání přezdívky nesmí čas vynulovat. Přímý NFC vstup zachová claim session, ale start sám o sobě neuděluje důkaz. Tento způsob je praktická aproximace skutečného načtení, ne neobejitelný důkaz okamžiku zobrazení.
- `completed_at`: první serverem ověřená úspěšná závěrečná dedukce splňující pravidla dané sezóny, uložená atomicky s dokončením. Opakované odeslání ani nové zobrazení finále čas nepřepíše. Volitelný epilog nebo bonusový krystal již soutěžní výsledek nemění.
- `elapsed_seconds = completed_at - started_at`, serverové UTC timestampy, přesnost nejméně na sekundy. Čas běží i mimo web, přes noc, během pauzy i mezi návštěvami. Žádná pauza nebo odpočet, žádný klientský časovač jako autorita. UI zobrazuje například `28 h 14 min 32 s`; hodnoty nad 24 h nezalomit do nového dne. Aktivní čas, pokud se později měří, je oddělená analytická metrika.
- Řazení od nejkratšího dokončeného času. Shodné časy v sekundách mají shodnou pozici (`RANK`, např. 1, 2, 2, 4); deterministické sekundární řazení pro stránkování nemění sdílené umístění. TOP 10 = prvních 10 pozic, případně více řádků při shodě na desátém místě. Nedokončené případy nemají finální rank; ukázat pouze vlastní průběžný čas a stav.
- Zveřejnit pořadí a přezdívku pouze dokončivších hráčů, kteří se rozhodli výsledek zveřejnit. Nezobrazovat kontakty, časy návštěv jednotlivých bodů, polohu ani interní ID. Jasně uvést, že veřejný rank je mezi zveřejněnými výsledky. Ochrana přezdívek (délka, normalizace, escapování, moderace).
- UI: TOP 10 na stránce sezóny, úplné stránkované pořadí s celkovým počtem zveřejněných dokončivších, karta „Moje umístění“ (i mimo první stránku), vlastní uplynulý čas a archiv sezón. Story Studio nastaví zapnutí žebříčku, viditelnost a archivaci, sleduje počty dokončení a medián uplynulého času; může skrýt zneužití s důvodem a auditem. Neprovádět anonymní ruční úpravy časů. Ve firemní kampani volitelně týmové pořadí dostupné jen oprávněným účastníkům.
- Hra zůstává nelineární, bez časového limitu v rámci dostupnosti sezóny. Žebříček je doplňková motivace, nikoliv podmínka odměny; neodměňovat běh přes silnici ani jiné nebezpečné chování. Bez registrace nelze zabránit vytvoření více profilů stejným člověkem, sdílení profilu či znalosti řešení z předchozího pokusu. SDM/replay ochrana a serverové ověření snižují podvody, ale neřeší jedinečnost fyzické osoby. Výsledky jsou herní, nikoliv vhodné pro významné finanční ceny bez dalšího ověření.

### 18.3 Datový model a API — návrh k implementaci

Rozšířit existující entity, nevytvářet paralelní systémy identity nebo průchodu:

| Entita | Pole / pravidla |
|---|---|
| `users` / `players` | `player_id`, `nickname`, `created_at`, `status`; zvolit jeden kanonický název |
| `player_sessions` | `player_id`, `token_hash`, `expires_at`, `revoked_at` |
| `player_recovery` | `player_id`, `secret_hash`, `created_at`, `revoked_at` |
| `case_runs` (nebo existující ekvivalent průchodu) | `player_id`, `campaign_id`, `story_version_id`, `started_at`, `completed_at`, `status`, `leaderboard_opt_in`, `moderation_status`, `is_test`; unikátní dvojice hráč/kampaň, testy oddělit |

API návrh: `POST /api/player/session` (idempotentní vytvoření/obnova relace), `POST /api/player/campaigns/{id}/start` (skutečné otevření), `PATCH /api/player/profile` (přezdívka), `POST /api/player/recovery` a `POST /api/player/recover`, `GET /api/player/campaigns/{id}/leaderboard?limit=10` a stránkování, `GET /api/player/campaigns/{id}/leaderboard/me`. Dokončení vzniká pouze stávajícím validovaným deduction endpointem. Přístupová pravidla kampaní aplikovat i na leaderboard. PostgreSQL ranking s indexem kampaně a výsledku; čas počítat z autoritativních timestampů, nikdy nepřijímat hotový elapsed od klienta.

### 18.4 Akceptační testy

- [ ] Nový veřejný hráč otevře herní briefing, zadá pouze přezdívku a získá spis; žádný registrační formulář ani e-mail. Stejná cookie vrátí stejný spis i po restartu prohlížeče.
- [ ] Přímý vstup přes NFC funguje bez předchozího profilu a zachová platný claim. GET/prefetch nezahájí soutěž ani neudělí důkaz.
- [ ] Zadání přezdívky, další návštěva, paralelní požadavky či obnova kódem nemění první start. Jiný prohlížeč bez kódu nelze automaticky identifikovat; s kódem se zachová průchod. Stejné přezdívky nevytvářejí kolizi identity.
- [ ] Simulovat start a dokončení s odstupem více než 24 hodin, přerušené hraní, změnu klientských hodin, chybnou dedukci a duplicitní dokončení. Výsledek odpovídá pouze serverovému uplynulému času a nemění se po dokončení.
- [ ] Vytvořit nejméně 12 validních výsledků včetně remízy, ověřit TOP 10, úplný rank, vlastní pozici mimo TOP 10 a vyloučení nedokončených, skrytých, moderovaných i testovacích spisů. Ověřit izolaci sezón a firemních kampaní.
- [ ] Ve Story Studio autor bez kódu založí sezónu s žebříčkem, prohlédne si analytiku, uzavře sezónu a otevře další bez přepsání historických výsledků. Test ochrany osobních údajů, oprávnění a odvolání relace.

Technické reference (ověřeny při revizi 5): [MDN – Session management](https://developer.mozilla.org/en-US/docs/Web/Security/Authentication/Session_management), [MDN – Using HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies), [WebKit – Tracking Prevention](https://webkit.org/tracking-prevention/). Konkrétní chování Safari/Chrome, obnovu mezi PWA a prohlížečem a fyzický NFC vstup ověřit integračně. Opt-in, obnovovací kód a pravidla remíz jsou návrhy implementace; uživatel výslovně požaduje jednoduchý vstup se jménem, čas od první herní stránky po dokončení, TOP 10 a úplné pořadí.

**Stav revize 5:** specifikace, nikoli implementace. Zachovány předchozí požadavky na no-code Story Studio, Field Commander, Player Frontend, sezóny a B2B model. Žádné testy skutečné aplikace ani hardwaru dosud nebyly provedeny.
