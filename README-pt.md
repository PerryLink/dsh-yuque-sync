<div align="center">

# dsh-yuque-sync

**Espelho local-first do Yuque com preservação de TOC/Lake e bloqueio otimista base_sha256 para DSH 0.4.x**

DSH 0.4.x · v0.1.3 · Local-First Mirror + Keyseam Ref · Zero Configuração

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync` (Cordis ID: `perrylink-yuque-sync`) mantém um espelho local da base de conhecimento Yuque preservando `toc.json` e metadados Lake para busca offline instantânea. No envio, exige bloqueio otimista `base_sha256` e limitador token-bucket, bloqueando sobrescritas cegas em divergências e gerando `.conflict.md` para mesclagem controlada em três vias.

## Principais Recursos

- **Preservação de TOC e metadados Lake**: Mantém `toc.json` e comentários Lake intactos em cada sincronização.
- **Bloqueio otimista `base_sha256`**: Retorna `conflict_blocked` e gera `.conflict.md` quando há edições remotas concorrentes.
- **Resolução controlada de conflitos**: Suporta `keep_local`, `accept_remote` e `custom_content`, atualizando o hash base atomicamente.
- **Limitador token-bucket persistente**: Gravações atômicas `.tmp → rename` e controle de taxa contra respostas 429 do Yuque.

## Ferramentas

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 Gravação local | Baixa documentos do Yuque para o espelho local preservando TOC, comentários Lake e detecção de conflitos |
| `yuque_search_local` | R0 Somente leitura local | Executa busca textual offline instantânea no espelho Markdown local |
| `yuque_diff_changes` | R0 Somente leitura local | Compara `base_sha256` para listar alterações locais e `.conflict.md` pendentes |
| `yuque_push_guarded` | R2 Gravação protegida | Envia alterações com bloqueio otimista `base_sha256` e limite de taxa; bloqueia sobrescritas em divergência |
| `yuque_resolve_conflict` | R1 Gravação local | Resolve conflitos `.conflict.md` e atualiza os hashes base |

## Instalação Rápida

Requisitos: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## Configuração

Este plugin é de configuração zero e funciona imediatamente. Gerencie tokens de API do Yuque por meio de referências do `dsh-keyseam`.

## Segurança e Limites de Dados

- **Isolamento de execução**: `Plugin Local-Only Mirror + Keyseam Ref` — busca, diff e resolução de conflitos ocorrem localmente com gravações atômicas; tokens ficam no `dsh-keyseam`.
- **Limite de dados ponta a ponta**: `Egress: Unknown (Host-Managed)` — trechos encontrados entram no contexto do LLM conforme o endpoint do host DSH.
- **Proteções**: Nunca executa force push nem oferece ferramenta de exclusão remota.

## Documentação e Licença

- Ficha de mercado (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: [LICENSE](LICENSE)
