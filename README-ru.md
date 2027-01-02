<div align="center">

# dsh-yuque-sync

**Локальное зеркало Yuque с сохранением TOC/Lake и оптимистичной блокировкой base_sha256 для DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Local-First Mirror + Keyseam Ref · Без настройки

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

`dsh-yuque-sync` (Cordis ID: `perrylink-yuque-sync`) поддерживает локальное зеркало базы знаний Yuque с сохранением `toc.json` и комментариев метаданных Lake для мгновенного офлайн-поиска. При отправке проверяет оптимистичную блокировку `base_sha256` и лимит token-bucket, блокируя слепую перезапись при расхождении и создавая `.conflict.md`.

## Основные возможности

- **Сохранение TOC и метаданных Lake**: При загрузке сохраняет `toc.json` и комментарии Lake без потери структуры.
- **Оптимистичная блокировка `base_sha256`**: При параллельных удаленных правках возвращает `conflict_blocked` и создает `.conflict.md`.
- **Управляемое трехстороннее разрешение конфликтов**: Поддерживает `keep_local`, `accept_remote` и `custom_content` с атомарным обновлением базового хэша.
- **Персистентный ограничитель token-bucket**: Атомарная запись `.tmp → rename` и контроль частоты запросов защищают от 429-ограничений Yuque.

## Инструменты

| Инструмент | Уровень риска | Описание |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 Локальная запись | Загружает документы Yuque в локальное зеркало с сохранением TOC, Lake-комментариев и проверкой конфликтов |
| `yuque_search_local` | R0 Локальное чтение | Мгновенный офлайн-поиск по локальному Markdown-зеркалу |
| `yuque_diff_changes` | R0 Локальное чтение | Сравнивает `base_sha256` и выводит измененные локальные файлы и открытые `.conflict.md` |
| `yuque_push_guarded` | R2 Защищенная запись | Безопасная отправка с `base_sha256` и лимитом запросов; блокирует перезапись при расхождении |
| `yuque_resolve_conflict` | R1 Локальная запись | Разрешает конфликты `.conflict.md` и обновляет базовый хэш |

## Быстрая установка

Требования: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## Конфигурация

Плагин работает без дополнительной настройки. Рекомендуется хранить API-токены Yuque в `dsh-keyseam`.

## Безопасность и границы данных

- **Изоляция выполнения**: `Plugin Local-Only Mirror + Keyseam Ref` — поиск, diff и разрешение конфликтов выполняются локально и атомарно; токены хранятся в `dsh-keyseam`.
- **Сквозная граница данных**: `Egress: Unknown (Host-Managed)` — найденные фрагменты передаются в контекст LLM согласно настройкам хоста DSH.
- **Ограничения безопасности**: Без тихого force push и без инструментов удаления удаленных документов.

## Документация и лицензия

- Описание для маркета (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Описание для маркета (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- План скриншотов: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Лицензия: [LICENSE](LICENSE)
