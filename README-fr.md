<div align="center">

# dsh-yuque-sync

**Miroir local-first Yuque avec préservation TOC/Lake et verrou optimiste base_sha256 pour DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Local-First Mirror + Keyseam Ref · Zéro Configuration

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync` (Cordis ID : `perrylink-yuque-sync`) maintient un miroir local de votre base Yuque tout en conservant `toc.json` et les métadonnées Lake pour une recherche hors ligne instantanée. Lors de la publication, il impose un verrou optimiste `base_sha256` et un limiteur token-bucket, empêchant tout écrasement aveugle en cas de divergence et générant `.conflict.md`.

## Fonctionnalités Clés

- **Préservation TOC et Lake** : Conserve l'arborescence `toc.json` et les commentaires Lake lors de chaque synchronisation.
- **Verrou optimiste `base_sha256`** : Renvoie `conflict_blocked` et crée `.conflict.md` en cas de modification distante concurrente.
- **Résolution contrôlée à trois voies** : Prend en charge `keep_local`, `accept_remote` et `custom_content` avec mise à jour atomique du hash de base.
- **Limiteur token-bucket persistant** : Écritures atomiques `.tmp → rename` et contrôle de débit évitant les erreurs 429 Yuque.

## Outils

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 Écriture locale | Télécharge les documents Yuque dans le miroir local en préservant TOC, commentaires Lake et détection de conflits |
| `yuque_search_local` | R0 Lecture locale | Recherche plein texte hors ligne instantanée dans le miroir Markdown local |
| `yuque_diff_changes` | R0 Lecture locale | Compare `base_sha256` pour lister les fichiers modifiés localement et les `.conflict.md` en attente |
| `yuque_push_guarded` | R2 Écriture protégée | Pousse les modifications avec verrou `base_sha256` et limite de débit ; bloque l'écrasement en cas de divergence |
| `yuque_resolve_conflict` | R1 Écriture locale | Résout les conflits `.conflict.md` et actualise le hash de base |

## Installation Rapide

Prérequis : DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## Configuration

Ce plugin fonctionne sans aucune configuration. Gérez vos jetons API Yuque via les références `dsh-keyseam`.

## Sécurité et Limites de Données

- **Isolation d'exécution** : `Plugin Local-Only Mirror + Keyseam Ref` — recherche, diff et résolution de conflits s'exécutent localement de façon atomique ; les jetons sont gérés par `dsh-keyseam`.
- **Limite de données de bout en bout** : `Egress: Unknown (Host-Managed)` — les extraits correspondants entrent dans le contexte LLM selon l'hôte DSH.
- **Garde-fous** : Aucun force push silencieux et aucun outil de suppression distante.

## Documentation et Licence

- Fiche marché (ZH) : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Fiche marché (EN) : [docs/MARKET-en.md](docs/MARKET-en.md)
- Storyboard des captures : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : [LICENSE](LICENSE)
