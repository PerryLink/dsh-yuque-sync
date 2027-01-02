<div align="center">

# dsh-yuque-sync

**DSH 0.4.x용 로컬 우선 Yuque 미러 동기화 및 base_sha256 낙관적 잠금 충돌 보호 플러그인**

DSH 0.4.x · v0.1.3 · Local-First Mirror + Keyseam Ref · 제로 설정

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync`(Cordis ID: `perrylink-yuque-sync`)는 목차 트리(`toc.json`)와 Lake 블록 메타데이터 주석을 보존한 로컬 Yuque 미러를 유지해 즉시 오프라인 전문 검색을 제공합니다. 푸시 시 `base_sha256` 낙관적 잠금과 토큰 버킷 속도 제한을 강제하며, 원격 변경과 분기되면 덮어쓰기를 차단하고 `.conflict.md`를 생성합니다.

## 주요 기능

- **TOC 및 Lake 메타데이터 보존**: 풀(pull) 시 `toc.json`과 Lake 주석을 함께 기록해 왕복 동기화 손실을 방지합니다.
- **`base_sha256` 낙관적 잠금**: 원격과 분기된 경우 `conflict_blocked`를 반환하고 `.conflict.md`를 생성해 무단 덮어쓰기를 차단합니다.
- **제어된 3-way 충돌 해결**: `keep_local`, `accept_remote`, `custom_content` 모드를 지원하며 기준 해시를 원자적으로 갱신합니다.
- **영속 토큰 버킷 속도 제한**: `.tmp → rename` 원자적 쓰기와 속도 제한 상태로 Yuque 429 차단을 예방합니다.

## 도구 목록

| 도구 이름 | 위험 등급 | 설명 |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 로컬 쓰기 | TOC와 Lake 주석을 유지한 채 Yuque 문서를 로컬 미러로 가져오고 충돌을 감지합니다 |
| `yuque_search_local` | R0 로컬 읽기 전용 | 로컬 Markdown 미러에서 오프라인 전문 검색을 실행합니다 |
| `yuque_diff_changes` | R0 로컬 읽기 전용 | `base_sha256` 기준으로 수정된 로컬 문서와 미해결 `.conflict.md`를 나열합니다 |
| `yuque_push_guarded` | R2 보호 쓰기 | `base_sha256` 낙관적 잠금과 속도 제한 검증을 거쳐 안전하게 푸시하며 분기 시 덮어쓰기를 차단합니다 |
| `yuque_resolve_conflict` | R1 로컬 쓰기 | `.conflict.md` 충돌을 해결하고 기준 해시를 갱신합니다 |

## 빠른 설치

요구 사항: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## 설정

이 플러그인은 제로 설정으로 즉시 사용할 수 있습니다. 원격 Yuque API 토큰은 `dsh-keyseam` 자격 증명 핸들로 관리하는 것을 권장합니다.

## 보안 및 데이터 경계

- **실행 격리**: `Plugin Local-Only Mirror + Keyseam Ref` — 미러 검색, 변경 비교 및 충돌 해결은 로컬에서 원자적으로 수행되며 토큰은 `dsh-keyseam`에서 관리됩니다.
- **종단 간 데이터 경계**: `Egress: Unknown (Host-Managed)` — 검색된 문서 발췌는 호스트 모델 엔드포인트 정책에 따라 LLM 컨텍스트에 전달됩니다.
- **안전 가드레일**: 강제 푸시(Force Push)를 금지하며 원격 문서 삭제 도구를 제공하지 않습니다.

## 문서 및 라이선스

- 마켓 소개(중국어): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 마켓 소개(영어): [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 스토리보드: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: [LICENSE](LICENSE)
