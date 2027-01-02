<div align="center">

# dsh-yuque-sync

**面向 DSH 0.4.x 的本地優先語雀知識庫鏡像同步與樂觀鎖三方衝突保護外掛**

DSH 0.4.x · v0.1.2 · Local-First Mirror + Keyseam Ref · 零配置

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync`（Cordis ID：`perrylink-yuque-sync`）在本地維護保留目錄樹（`toc.json`）與 Lake 區塊中繼資料註解的語雀知識庫鏡像，支援毫秒級離線全文檢索；推送更新時強制檢查 `base_sha256` 樂觀鎖與權杖桶限流，發現遠端並發修改時拒絕盲目覆寫並產生 `.conflict.md` 供三方消解。

## 核心能力

- **完整保留 TOC 與 Lake 中繼資料**：拉取鏡像時同步寫入 `toc.json` 與 Lake 註解，往返同步不遺失結構資訊。
- **`base_sha256` 樂觀鎖防盲覆寫**：推送前比對基線雜湊與遠端版本，發生分叉即回傳 `conflict_blocked` 並輸出 `.conflict.md`。
- **可控三方衝突消解**：支援 `keep_local`、`accept_remote` 與 `custom_content`，消解後原子刷新基線雜湊。
- **持久化權杖桶限流**：採 `.tmp → rename` 原子寫入並持久化限流狀態，避免觸發語雀 429 限流。

## 工具一覽

| 工具名 | 風險等級 | 說明 |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 本地寫入 | 拉取語雀文件至本地鏡像，保留 TOC 與 Lake 註解並自動偵測雙向衝突 |
| `yuque_search_local` | R0 本地唯讀 | 於本地 Markdown 鏡像中離線毫秒級全文檢索 |
| `yuque_diff_changes` | R0 本地唯讀 | 比對 `base_sha256` 列出本地異動文件與待處理 `.conflict.md` |
| `yuque_push_guarded` | R2 受控樂觀鎖寫 | 帶 `base_sha256` 樂觀鎖與限流檢核的安全推送，分叉時拒絕覆寫 |
| `yuque_resolve_conflict` | R1 本地寫入 | 消解指定文件的 `.conflict.md` 衝突並更新基線雜湊 |

## 快速安裝

環境需求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## 配置說明

本外掛採用零配置設計，開箱即用，無須填寫任何外掛設定項；遠端語雀權杖建議統一交由 `dsh-keyseam` 託管。

## 安全與資料邊界

- **執行隔離等級**：`Plugin Local-Only Mirror + Keyseam Ref` —— 鏡像檢索、差異比對與衝突消解均於本地原子執行，憑證由 `dsh-keyseam` 託管。
- **端到端資料邊界**：`Egress: Unknown (Host-Managed)` —— 檢索命中的文件片段進入宿主 LLM 上下文，取決於宿主模型端點。
- **防誤操作邊界**：絕不靜默強推，亦不提供刪除遠端知識庫文件的介面。

## 更多文件與授權

- 中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市場說明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截圖分鏡計畫：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 開源授權：[LICENSE](LICENSE)
