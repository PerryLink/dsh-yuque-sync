# dsh-yuque-sync 截图分镜与采集计划

本插件暂未内嵌截图；在完成真实 `1440×900` 脱敏实拍前，11 语 README 严禁插入占位图标签。

## 采集目标与输出目录

- 目标分辨率：`1440×900` PNG（高分屏缩放 100%，暗色/亮色与旗舰仓保持一致）
- 暂存采集目录：`C:\dshcap\dsh-yuque-sync\`
- 脱敏要求：隐藏真实语雀 Token、组织域名、员工真实姓名与内部文档敏感正文，统一使用合成演练知识库。

## 3 张推荐实拍分镜

1. **`01-pull-and-search.png`（本地镜像拉取与离线检索）**
   - 展示 `yuque_pull_mirror` 生成带 `toc.json` 与 Lake 注释的镜像后，使用 `yuque_search_local` 毫秒级离线命中“发布规范”文档的会话结果。
2. **`02-conflict-blocked.png`（`base_sha256` 乐观锁拦截盲覆盖）**
   - 展示远端文档已更新时，`yuque_push_guarded` 返回 `conflict_blocked` 并生成标准三方冲突稿 `.conflict.md` 的安全提示。
3. **`03-resolve-and-diff.png`（三方冲突消解与状态复核）**
   - 展示调用 `yuque_resolve_conflict` 消解冲突后，再用 `yuque_diff_changes` 确认基线哈希已刷新且零残留冲突的完整闭环。
