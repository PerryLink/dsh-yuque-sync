<div align="center">

# dsh-yuque-sync

**Local-First Yuque-Spiegel mit TOC/Lake-Erhalt und base_sha256 Optimistic-Lock-Konfliktschutz für DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Local-First Mirror + Keyseam Ref · Zero-Config

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

`dsh-yuque-sync` (Cordis ID: `perrylink-yuque-sync`) pflegt einen lokalen Yuque-Spiegel mit vollständiger `toc.json`-Struktur und Lake-Metadatenkommentaren für schnelle Offline-Volltextsuche. Beim Push erzwingt es einen `base_sha256`-Optimistic-Lock und Token-Bucket-Rate-Limiter, blockiert blindes Überschreiben bei Divergenz und erstellt `.conflict.md` für einen kontrollierten 3-Wege-Merge.

## Kernfunktionen

- **TOC- & Lake-Metadaten bleiben erhalten**: Speichert `toc.json` und Lake-Kommentare verlustfrei bei jedem Pull.
- **`base_sha256`-Optimistic-Lock**: Gibt bei konkurrierenden Remote-Änderungen `conflict_blocked` zurück und erzeugt `.conflict.md`.
- **Kontrollierte 3-Wege-Konfliktlösung**: Unterstützt `keep_local`, `accept_remote` und `custom_content` mit atomarem Hash-Update.
- **Persistenter Token-Bucket-Limiter**: Atomare `.tmp → rename`-Schreibvorgänge schützen vor Yuque-429-Drosselung.

## Werkzeuge

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 Lokal schreiben | Lädt Yuque-Dokumente in den lokalen Spiegel inkl. TOC, Lake-Kommentaren und Konflikterkennung |
| `yuque_search_local` | R0 Lokal nur lesen | Führt sofortige Offline-Volltextsuche im lokalen Markdown-Spiegel aus |
| `yuque_diff_changes` | R0 Lokal nur lesen | Vergleicht `base_sha256` und listet geänderte Dateien sowie offene `.conflict.md` auf |
| `yuque_push_guarded` | R2 Geschützter Push | Überträgt Änderungen mit `base_sha256`-Lock und Rate-Limit; blockiert Überschreiben bei Divergenz |
| `yuque_resolve_conflict` | R1 Lokal schreiben | Löst `.conflict.md`-Konflikte auf und aktualisiert den Basis-Hash |

## Schnellinstallation

Voraussetzungen: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## Konfiguration

Dieses Plugin ist vollständig ohne Konfiguration einsatzbereit. Verwalten Sie Yuque-API-Tokens über `dsh-keyseam`-Referenzen.

## Sicherheit & Datengrenzen

- **Ausführungsisolation**: `Plugin Local-Only Mirror + Keyseam Ref` — Suche, Diff und Konfliktlösung laufen lokal und atomar; Tokens liegen in `dsh-keyseam`.
- **Ende-zu-Ende-Datengrenze**: `Egress: Unknown (Host-Managed)` — gefundene Textausschnitte gelangen gemäß DSH-Host-Konfiguration in den LLM-Kontext.
- **Schutzgrenzen**: Kein stilles Force-Push und kein Werkzeug zum Löschen entfernter Dokumente.

## Dokumentation & Lizenz

- Marktbeschreibung (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Marktbeschreibung (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: [LICENSE](LICENSE)
