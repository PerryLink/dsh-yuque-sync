<div align="center">

# dsh-yuque-sync

**DSH 0.4.x 向けのローカル優先 Yuque ミラー同期および base_sha256 楽観ロック競合保護プラグイン**

DSH 0.4.x · v0.1.3 · Local-First Mirror + Keyseam Ref · ゼロ設定

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync`（Cordis ID: `perrylink-yuque-sync`）は、`toc.json` 目次ツリーと Lake メタデータコメントを保持したまま Yuque ナレッジベースをローカルへミラー同期し、高速なオフライン全文検索を実現します。プッシュ時は `base_sha256` 楽観ロックとトークンバケット制限を強制し、リモート変更との分岐を検知すると上書きを阻止して `.conflict.md` を生成します。

## 主な機能

- **TOC と Lake メタデータの保持**：ミラー取得時に `toc.json` と Lake コメントを保存し、往復同期での情報欠落を防ぎます。
- **`base_sha256` 楽観ロック**：リモート側が更新されている場合は `conflict_blocked` を返し、盲目的な上書きを防止します。
- **制御された 3 ウェイ競合解消**：`keep_local` / `accept_remote` / `custom_content` で安全に解消し、ベースラインハッシュを更新します。
- **永続トークンバケット制御**：`.tmp → rename` による原子的書き込みとレート制御で Yuque 429 制限を回避します。

## ツール一覧

| ツール名 | リスクレベル | 説明 |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 ローカル書込 | TOC と Lake コメントを保持して Yuque ドキュメントをローカルミラーへ取得します |
| `yuque_search_local` | R0 ローカル読取専用 | ローカル Markdown ミラーをオフラインで高速全文検索します |
| `yuque_diff_changes` | R0 ローカル読取専用 | `base_sha256` と比較してローカル変更と未解消の `.conflict.md` を一覧表示します |
| `yuque_push_guarded` | R2 保護付き書込 | `base_sha256` 楽観ロックとレート制限付きで安全にプッシュし、分岐時は上書きを拒否します |
| `yuque_resolve_conflict` | R1 ローカル書込 | `.conflict.md` の競合を解消し、ベースラインハッシュを更新します |

## クイックインストール

動作要件：DSH `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## 設定

本プラグインはゼロ設定でそのまま利用できます。リモートの Yuque API トークンは `dsh-keyseam` の認証情報ハンドルで管理することを推奨します。

## セキュリティとデータ境界

- **実行分離**：`Plugin Local-Only Mirror + Keyseam Ref` —— ミラー検索、差分検出、競合解消はローカルで原子的に実行され、認証情報は `dsh-keyseam` で管理されます。
- **エンドツーエンド境界**：`Egress: Unknown (Host-Managed)` —— 検索で一致した抜粋は DSH ホストのモデル設定に従って LLM コンテキストへ渡されます。
- **誤操作防止**：強制プッシュは一切行わず、リモートドキュメント削除ツールも提供しません。

## ドキュメントとライセンス

- マーケット説明（中国語）：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- マーケット説明（英語）：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：[LICENSE](LICENSE)
