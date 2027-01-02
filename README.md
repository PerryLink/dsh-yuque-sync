<div align="center">

# dsh-yuque-sync

**面向 DSH 0.4.x 的本地优先语雀知识库镜像同步与乐观锁三方冲突保护插件**

DSH 0.4.x · v0.1.2 · Local-First Mirror + Keyseam Ref · 零配置

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync`（Cordis ID：`perrylink-yuque-sync`）在本地维护完整保留目录树（`toc.json`）与 Lake 块元数据注释（`<!-- yuque-lake: ... -->`）的语雀知识库镜像，支持毫秒级离线全文检索；推送更新时强制校验 `base_sha256` 乐观锁与令牌桶限流，发现远端并发修改时拒绝盲目覆盖并生成 `.conflict.md` 供三方冲突消解。

## 核心能力

- **完整保留 TOC 与 Lake 元数据**：拉取镜像时同步写入 `toc.json` 目录树顺序与 Lake 元数据注释，往返同步不丢层级与块标识。
- **`base_sha256` 乐观锁防盲覆盖**：推送前核对基线哈希与远端当前版本，发生分叉时直接返回 `conflict_blocked` 并输出标准 `.conflict.md`。
- **可控三方冲突消解**：支持 `keep_local`、`accept_remote` 与 `custom_content` 三种消解方式，消解后原子刷新基线哈希并清理冲突文件。
- **持久化令牌桶限流与原子写入**：通过 `.tmp → rename` 原子更新清单与文档，并持久化令牌桶余额防止触发语雀 429 限流。

## 工具一览

| 工具名 | 风险等级 | 说明 |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 本地写入 | 拉取语雀文档至本地镜像，保留 TOC 与 Lake 注释并自动检测双向冲突 |
| `yuque_search_local` | R0 本地只读 | 在本地 Markdown 镜像中离线毫秒级全文检索 |
| `yuque_diff_changes` | R0 本地只读 | 对比 `base_sha256` 列出全部本地改动文档及待处理的 `.conflict.md` |
| `yuque_push_guarded` | R2 受控乐观锁写 | 带 `base_sha256` 乐观锁与限流校验的安全推送，分叉时拒绝覆盖并生成冲突稿 |
| `yuque_resolve_conflict` | R1 本地写入 | 消解指定文档的 `.conflict.md` 冲突并刷新基线哈希 |

## 快速安装

环境要求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## 配置说明

本插件采用零配置设计，开箱即用，无需在 DSH 插件配置中填写任何必填或可选配置项；远端语雀认证 Token 建议统一托管在 `dsh-keyseam` 中按句柄引用。

## 安全与数据边界

- **执行隔离级别**：`Plugin Local-Only Mirror + Keyseam Ref` —— 镜像检索、差异对比与三方冲突消解均在本地原子完成，外部凭据托管于 `dsh-keyseam`。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)` —— 检索命中的本地文档片段进入宿主 LLM 上下文，取决于宿主机模型端点配置。
- **防误操作边界**：绝不静默强推（Force Push），且不提供删除远端语雀知识库文档的接口。

## 更多文档与许可

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市场说明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截图分镜与采集计划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 开源许可：[LICENSE](LICENSE)
