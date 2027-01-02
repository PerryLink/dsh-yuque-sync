# dsh-yuque-sync 市场说明（中文）

## 解决什么问题

普通语雀同步脚本在多人协作时容易在回推阶段悄悄覆盖同事刚提交的修订，而且纯 Markdown 往返会丢失语雀目录树（TOC）层级与 Lake 富文本块标识。`dsh-yuque-sync` 在本地维护带 `toc.json` 与 `<!-- yuque-lake: ... -->` 元数据注释的镜像库，离线毫秒级检索，并在推送时通过 `base_sha256` 乐观锁阻断盲目覆盖。

## 核心工具一览

| 工具名 | 风险等级 | 作用 |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 本地写入 | 拉取语雀文档至本地镜像，保留 TOC 与 Lake 注释并自动检测双向冲突 |
| `yuque_search_local` | R0 本地只读 | 在本地 Markdown 镜像中离线毫秒级全文检索 |
| `yuque_diff_changes` | R0 本地只读 | 对比 `base_sha256` 列出全部本地改动文档及待处理 `.conflict.md` |
| `yuque_push_guarded` | R2 受控乐观锁写 | 带 `base_sha256` 乐观锁与令牌桶限流的安全推送，分叉时拒绝覆盖并生成冲突稿 |
| `yuque_resolve_conflict` | R1 本地写入 | 按 `keep_local` / `accept_remote` / `custom_content` 消解冲突并刷新基线哈希 |

## 典型上手语句

> 把团队语雀知识库拉取到 `./yuque-mirror/`，在本地离线搜索包含“发布规范”的文档，并检查当前有没有本地已修改但未同步的文档或冲突文件。

## 安全与隐私边界

- **执行隔离级别**：`Plugin Local-Only Mirror + Keyseam Ref` —— 镜像检索、差异对比与三方冲突消解均在本地原子完成，远端语雀 Token 托管于 `dsh-keyseam`。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)` —— 检索命中的本地文档片段进入宿主 LLM 上下文，取决于宿主机模型端点配置。
- **防误操作边界**：绝不静默强推（Force Push），且不提供删除远端语雀知识库文档的接口。

## 兼容与安装

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · 零原生依赖 · 零配置
- 安装命令：`dsh plugin --profile <name> add dsh-yuque-sync`
