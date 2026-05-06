---
title: 14 - Hazir MCP ve Skills Ekosistemi
description: Hazir MCP server ve skill nereden bulunur, nasil kurulur, nasil degerlendirilir ve projeye nasil dahil edilir?
---

Bu sayfa "MCP kullanmayi anladim, peki hazir olanlari nereden bulacagim?" sorusunun cevabi.

Somut bir Codex skill klasoru gormek icin [Codex Skill Ornegi](./17-codex-skill-ornegi/) sayfasina bak.

Kisa cevap:

- Hazir MCP server icin en dogru baslangic: resmi [MCP Registry](https://registry.modelcontextprotocol.io/).
- MCP ornekleri ve referans implementasyonlari icin: [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers).
- Claude Skills icin: Anthropic'in [Agent Skills](https://docs.claude.com/en/docs/agents-and-tools/agent-skills) ve [Claude Code Skills](https://docs.claude.com/en/docs/claude-code/skills) dokumanlari.
- Community MCP listeleri faydali olabilir ama production'a almadan once kodu, izinleri ve maintainer'i kontrol etmek gerekir.

## MCP server nereden bulunur?

### 1. Official MCP Registry

Resmi registry:

```text
https://registry.modelcontextprotocol.io/
```

MCP ekosisteminde ana discovery noktasi budur. Registry, MCP server kodunu host etmekten cok metadata tutar:

- Server adi
- Aciklama
- Package kaynagi
- Kurulum bilgisi
- Config/env ihtiyaclari
- Versiyon bilgisi

Yani registry bir "npm replacement" degil; MCP server'in nerede ve nasil kurulacagini gosteren metadata katmanidir.

### 2. modelcontextprotocol/servers repo'su

GitHub repo:

```text
https://github.com/modelcontextprotocol/servers
```

Bu repo artik "tum MCP server listesi" gibi dusunulmemeli. Kendi README'sinde de referans implementasyonlar ve egitici ornekler olarak konumlanir. Production-ready diye otomatik kabul etme.

Iyi kullanim:

- MCP server nasil yazilir anlamak.
- Reference server config ornegi almak.
- `npx`, `uvx`, stdio server mantigini gormek.

### 3. Community directory'ler

Ekosistemde bircok community katalog var:

- PulseMCP
- Smithery
- MCP.so
- MCPServers.com
- MCPKit
- GitHub awesome list'leri

Bunlar keşif icin faydali ama resmi guven sinyali gibi davranma. Bir server populer diye guvenli veya bakimli olmak zorunda degil.

## Yaygin MCP server kategorileri

AI-native developer icin en islevsel MCP kategorileri:

| Kategori | Ne ise yarar? | Ornek kullanim |
| --- | --- | --- |
| GitHub / GitLab | Issue, PR, branch, review, CI bilgisi | "Issue'daki feature'i uygula, PR ozeti yaz." |
| Filesystem | Lokal dosya okuma/yazma | Agent'in belirli dizinlere erismesi. |
| Browser automation | Web sayfasi gezme/test | UI smoke test, form akisi, screenshot. |
| Database | Postgres/MySQL/SQLite sorgu | Read-only analiz, veri dogrulama. |
| Docs/search | Dokuman arama | Internal docs, API docs, RAG. |
| Monitoring | Sentry, Datadog, logs | Production bug root cause analizi. |
| Design | Figma | Tasarimdan UI implementasyonu. |
| Communication | Slack, email, calendar | Is akisi otomasyonu. |
| Cloud | AWS/GCP/Azure | Infra state okuma, deploy loglari. |

En guvenli baslangic genelde read-only MCP'lerdir: GitHub issue okuma, docs search, monitoring read, DB read-only.

## MCP secme checklist'i

Bir MCP server'i kullanmadan once bak:

| Soru | Neden? |
| --- | --- |
| Kaynak resmi mi, community mi? | Guven seviyesi degisir. |
| Maintainer kim? | Terk edilmis paket risklidir. |
| Son release ne zaman? | Eski server protokol degisikliklerine uyumsuz olabilir. |
| Hangi izinleri istiyor? | GitHub write, email send, DB write gibi izinler risklidir. |
| Env var/secret istiyor mu? | Token saklama ve sizma riski. |
| Tool isimleri net mi? | Agent'in yanlis tool secme riski azalir. |
| Write aksiyonlarda dry-run var mi? | Geri donusu zor operasyonlar icin onemli. |
| Output secret maskeliyor mu? | Log ve token sizintisi engellenmeli. |
| Kurulum komutu ne calistiriyor? | `npx`, `uvx`, Docker image gibi seyler kod calistirir. |

MCP server kurmak, pratikte bilgisayarinda veya cloud ortaminda yeni bir yazilim calistirmaktir. Bu yuzden "tool eklemek" kadar "dependency eklemek" gibi de dusun.

## Claude Code'a MCP ekleme

Claude Code tarafinda temel komutlar:

```bash
claude mcp list
claude mcp add <name> -- <command>
claude mcp get <name>
claude mcp remove <name>
```

Ornek stdio server:

```bash
claude mcp add memory -- npx -y @modelcontextprotocol/server-memory
```

Project scope:

```bash
claude mcp add github --scope project -- npx -y some-github-mcp
```

Scope mantigi:

| Scope | Ne zaman? |
| --- | --- |
| Local | Sadece sende calissin, projeye yazilmasin. |
| Project | Takimla paylasilacak config. |
| User | Tum projelerde kullanacagin kisisel tool. |

OAuth veya remote server entegrasyonlari icin Claude Code icinde `/mcp` komutu kullanilir.

## Codex tarafinda MCP nasil dusunulur?

Codex tarafinda da MCP tool namespace'leri kullanilabilir; ama Claude Code'daki komut ve config dosyalari bire bir ayni olmak zorunda degildir.

Bu ortamda gordugun ornek namespace'ler:

```text
mcp__computer_use__...
mcp__node_repl__...
```

Genel mantik ayni:

- MCP server tool/resource sunar.
- Host uygulama bu server'i modele baglar.
- Model ilgili tool'u cagirir.
- Permission/sandbox katmani arada kontrol yapar.

Codex/ChatGPT ekosisteminde public "tum skills marketplace" gibi tek evrensel yerden cok, aktif ortamda yuklu plugin/connector/skill'ler ve MCP server config'leri belirleyici olur.

## MCP tool isimlendirme

Claude Code ve bazi host'larda MCP tool isimleri su formatta gorunur:

```text
mcp__<server>__<tool>
```

Ornek:

```text
mcp__github__get_issue
mcp__postgres__query
mcp__figma__get_file
```

Bu isimler:

- Hook matcher
- Permission kuralı
- Log analizi
- Agent debug

icin onemlidir.

## Hazir Skill nereden bulunur?

Skill tarafinda MCP kadar tek bir evrensel registry mantigi yok. Yuzeylere gore degisir.

### Claude pre-built Agent Skills

Anthropic docs'a gore Claude tarafinda hazir gelen pre-built skills:

- PowerPoint (`pptx`)
- Excel (`xlsx`)
- Word (`docx`)
- PDF (`pdf`)

Bunlar Claude API ve claude.ai tarafinda kullanilir. Claude Code tarafinda ise asil model custom filesystem skill'dir.

### Claude Code custom skills

Claude Code'da skills dizin tabanlidir:

```text
~/.claude/skills/        # personal skills
.claude/skills/         # project skills
```

Skill yapisi:

```text
my-skill/
  SKILL.md
  scripts/
  references/
  templates/
```

Claude Code'da mevcut skills'leri gormek icin:

```text
List all available Skills
```

veya dosya sisteminde:

```bash
ls ~/.claude/skills/
ls .claude/skills/
```

### Plugin skills

Claude Code plugins skill bundleyebilir. Plugin kuruldugunda icindeki skill'ler otomatik kesfedilebilir. Bu, takim icinde ortak skill dagitmak icin mantikli bir yoldur.

## Skill ile MCP farki tekrar

| Kavram | Ne yapar? | Hazir olan nereden gelir? |
| --- | --- | --- |
| MCP server | Tool/resource/prompt expose eder, dis sistemle konusur. | MCP Registry, package registries, vendor docs, internal server. |
| Skill | Agent'a prosedur, domain bilgisi, script ve template verir. | Anthropic pre-built skills, Claude Code project/personal skills, plugins, kendi repo. |
| Hook | Event olunca komut calistirir. | Genelde sen yazarsin; proje script'leriyle baglanir. |
| Slash command | Kullanici tarafindan cagrilan prompt template. | Proje veya kullanici dosyalari. |

Basit ayrim:

```text
MCP = agent'a el verirsin.
Skill = agent'a is yapma usulu ogretirsin.
Hook = agent'in uymasi gereken kapi koyarsin.
```

## Hazir MCP kullanma workflow'u

1. Ihtiyaci tanimla:

```text
GitHub issue okuyacak miyim, PR acacak miyim, yoksa sadece docs search mu lazim?
```

2. Registry'de ara:

```text
registry.modelcontextprotocol.io
```

3. Server kaynagini incele:

- README
- Tool listesi
- Required permissions
- Env vars
- Release tarihi
- Maintainer

4. Once read-only kur:

```text
GitHub read-only token, DB read-only user, monitoring read scope.
```

5. Basit test yaptir:

```text
Bu MCP server'da hangi tools var? Sadece listele, aksiyon alma.
```

6. Tool output'unu incele:

- Secret siziyor mu?
- Cok uzun log basiyor mu?
- Structured mi?
- Hata mesajlari kullanisli mi?

7. Sonra write izni dusun:

Write izni gerekiyorsa dry-run, confirmation, audit log ve rollback olmadan kullanma.

## Hazir Skill kullanma workflow'u

1. Skill kaynagini incele.
2. `SKILL.md` frontmatter'ina bak:

```yaml
---
name: express-quality-guard
description: Use when editing Express API code to enforce validation, tests, and error handling.
---
```

3. `scripts/` klasorunu oku.
4. Dis URL veya package install var mi kontrol et.
5. Proje icin gerekiyorsa `.claude/skills/` altina koy.
6. Agent'a sor:

```text
Bu projede hangi Skills mevcut? express-quality-guard skill'ini ne zaman kullanirsin?
```

7. Kucuk task ile test et.

## Production icin MCP guvenlik modeli

MCP guvenligi ciddiye alinmali. MCP server'lar token, DB, email, GitHub, Slack gibi sistemlere erisebilir.

Guvenli baseline:

- Read-only ile basla.
- Least privilege token kullan.
- Ayri service account ac.
- Secret'lari repo'ya koyma.
- MCP server'i pinlenmis version ile calistir.
- Docker/container isolation dusun.
- Network egress'i sinirla.
- Logs ve output'ta redaction yap.
- Write tool'lari ayri permission'a bagla.
- Audit log tut.

Yuksek riskli MCP'ler:

- Email send
- Calendar modify
- GitHub write/admin
- DB write
- Cloud infra modify
- Payment/billing
- Production deploy

Bu tur MCP'ler development'ta bile kontrollu kullanilmali.

## AI-native projede hangi hazir MCP'ler mantikli?

Baslangic paketi:

| MCP tipi | Neden? |
| --- | --- |
| GitHub read | Issue/PR/CI context'i icin. |
| Filesystem/project | Repo dosyalari icin zaten host aracinda olabilir. |
| Docs/search | Internal ve external docs icin. |
| Monitoring read | Bug/incident analizi icin. |
| DB read-only | Data davranisi dogrulama icin. |

Sonra eklenebilir:

| MCP tipi | Ne zaman? |
| --- | --- |
| Figma | UI implementasyonu gerekiyorsa. |
| Slack | Is akisi ve karar context'i gerekiyorsa. |
| Jira/Linear | Issue workflow agent'a baglanacaksa. |
| Browser automation | UI test ve web akisi gerekiyorsa. |
| Cloud read | Infra/deploy loglari gerekiyorsa. |

Write MCP'leri en sona birak.

## Hazir mi yazmak mi?

Hazir MCP kullan:

- Standart bir sistemse: GitHub, Slack, Figma, Postgres.
- Community/server guvenilir ve aktifse.
- Izinleri daraltabiliyorsan.
- Tool davranisi ihtiyacina uyuyorsa.

Kendi MCP'ni yaz:

- Internal API veya domain sistemi varsa.
- Tool output'unu ozel schema ile donmek istiyorsan.
- Security ve audit ihtiyacin yuksekse.
- Hazir server fazla genis izin istiyorsa.
- Workflow'un sadece senin projene ozelse.

Hazir skill kullan:

- Dokuman/spreadsheet/presentation gibi genel islerde.
- Ortak workflow'a yakin bir skill varsa.

Kendi skill'ini yaz:

- Repo stili, test stratejisi, domain kurallari, kalite checklist'i varsa.
- Agent'in tekrar tekrar ayni proseduru uygulamasini istiyorsan.

## Kisa oz

- Hazir MCP icin ilk bakilacak yer: resmi MCP Registry.
- GitHub `modelcontextprotocol/servers` repo'su daha cok reference/example gibi dusunulmeli.
- Community kataloglar keşif icin iyi ama guven icin yeterli degil.
- Skill tarafinda tek evrensel marketplace yok; Claude pre-built skills, Claude Code project/personal skills ve plugin skills var.
- MCP kurmak yeni bir yazilim ve izin katmani eklemektir; read-only ve least privilege ile basla.
- AI-native projede ideal kombinasyon: read-only MCP + proje skill'i + hook/CI kalite kapisi.

## Kaynaklar

- Official MCP Registry: https://registry.modelcontextprotocol.io/
- MCP Registry docs: https://modelcontextprotocol.io/registry/about
- MCP Registry FAQ: https://modelcontextprotocol.io/registry/faq
- MCP reference servers: https://github.com/modelcontextprotocol/servers
- Claude Code MCP docs: https://docs.anthropic.com/en/docs/claude-code/mcp
- Claude Agent Skills: https://docs.claude.com/en/docs/agents-and-tools/agent-skills
- Claude Code Skills: https://docs.claude.com/en/docs/claude-code/skills
