# dsh-yuque-sync

[![npm version](https://img.shields.io/npm/v/dsh-yuque-sync?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-yuque-sync)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-yuque-sync?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-yuque-sync?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的本地优先语雀知识库镜像同步插件：完整保留目录树（TOC）与 Lake 块元数据注释，内置 `base_sha256` 乐观锁三方冲突保护（绝不盲目覆盖远端）与令牌桶限流器。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only Mirror + Keyseam Ref`（镜像检索、变更 Diff 与三方冲突合并均在本地完成，外部 API Token 托管于 `dsh-keyseam`）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（本地镜像检索命中的文档片段会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-yuque-sync`（Cordis 行 ID `perrylink-yuque-sync`）面向语雀团队、产研与运营同学。普通语雀同步脚本最大的两个坑是“回推时悄悄覆盖同事刚改完的文档”以及“纯 Markdown 往返把语雀目录树和 Lake 富文本块信息丢光”。本插件在本地维护带 `toc.json` 与 `<!-- yuque-lake: ... -->` 元数据注释的完整镜像，支持毫秒级离线全文检索；推送更新时强制校验 `base_sha256` 乐观锁，一旦发现远端分叉立即中止覆盖并生成标准 `<<<<<<< LOCAL / ======= / >>>>>>> REMOTE` 冲突文件 `.conflict.md`，同时内置令牌桶限流器保护语雀 API 配额。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

2. 确认 profile 中已挂载 `perrylink-yuque-sync`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-yuque-sync'
```

### 装完后第一句试试

> 把团队语雀知识库拉取到 `./yuque-mirror/`，在本地离线搜索包含“发布规范”的文档，并检查当前有没有本地已修改但未同步的文档或冲突文件。

卸载请执行 `dsh plugin --profile <name> remove dsh-yuque-sync`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **完整保留 TOC 与 Lake 元数据**：拉取镜像时同步写入 `toc.json` 目录树顺序与 `<!-- yuque-lake: ... -->` 注释，防止往返同步丢失块标识。
- **`base_sha256` 乐观锁防盲覆盖**：`yuque_push_guarded` 对比基线哈希与远端当前内容，发现多人并发修改时直接返回 `conflict_blocked` 并输出 `.conflict.md`。
- **可控三方冲突消解**：`yuque_resolve_conflict` 支持保留本地（`keep_local`）、采纳远端（`accept_remote`）或写入人工合并稿（`custom_content`），解决后自动清理 `.conflict.md`。
- **令牌桶限流器**：持久化记录速率令牌余额与补充速率，防止批量同步触发语雀 429 限流封禁。

## 工作原理

`.yuque-mirror.json` 记录每篇文档的 `slug`、`order`、`baseSha256`、`remoteSha256`、`lakeMeta` 以及令牌桶状态；所有文件与清单更新均采用 `.tmp → rename` 原子写入，确保断电或中断后镜像库状态始终一致。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `yuque_pull_mirror` | R1（本地写入） | 拉取语雀文档至本地镜像，保留 TOC 与 Lake 注释并自动检测双向冲突 |
| `yuque_search_local` | R0（只读） | 在本地 Markdown 镜像中离线毫秒级全文检索 |
| `yuque_diff_changes` | R0（只读） | 对比 `base_sha256` 列出全部本地改动文档及待处理的 `.conflict.md` |
| `yuque_push_guarded` | R2（受控乐观锁写） | 带 `base_sha256` 乐观锁与限流校验的安全推送，分叉时拒绝覆盖并生成冲突稿 |
| `yuque_resolve_conflict` | R1（本地写入） | 消解指定文档的 `.conflict.md` 冲突并刷新基线哈希 |

## 配置

```yaml
- insert:
    - id: perrylink-yuque-sync
      name: 'dsh-yuque-sync'
```

## 安全边界、权限与已知限制

- **绝不静默强推（Force Push）**：未解决远端分叉前拒绝盲目覆盖，彻底消除团队协作丢稿风险。
- **不删除远端知识库文档**：聚焦拉取、检索、安全更新与冲突消解，不包含高危删库接口。
- **凭据安全**：远端语雀 Token 建议统一托管在 `dsh-keyseam`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **同事改了语雀远端，我也改了本地，推送时会发生什么？**
  `yuque_push_guarded` 会拦截覆盖，返回 `conflict_blocked` 并在同目录生成带标准三方冲突标记的 `.conflict.md` 供人工确认。
- **离线出差时还能搜语雀文档吗？**
  可以。`yuque_search_local` 完全在本地镜像目录执行，断网也能瞬时检索。
- **为什么文档顶部有一行 `<!-- yuque-lake: ... -->`？**
  这是用于保留语雀目录归属与 Lake 元数据的轻量 HTML 注释，渲染 Markdown 时不可见，请勿手动删除。

## 生态与互操作

可与 `dsh-keyseam`（语雀 Token 托管）、`dsh-pkm`（多知识库联动）及 `dsh-hitl-form`（推送前 Diff 人工签核）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-yuque-sync`
<!-- /automd:footer -->
