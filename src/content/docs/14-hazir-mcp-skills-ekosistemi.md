---
title: "14 - Hazır MCP ve Skills Ekosistemi"
description: "Hazır MCP server ve skill nereden bulunur, nasıl kurulur, nasıl değerlendirilir ve projeye nasıl dahil edilir?"
---

Bu sayfa "MCP kullanmayi anladim, peki hazır olanlari nereden bulacagim?" sorusunun cevabı.

Somut bir Codex skill klasoru görmek için [Codex Skill Örneği](./17-codex-skill-ornegi/) sayfasına bak. Kendi server'ını barındırmak istiyorsan [MCP Server Host Etme](./22-mcp-server-hosting/) sayfasına da bak.

Kısa cevap:

- Hazır MCP server için en doğru başlangıç: resmi [MCP Registry](https://registry.modelcontextprotocol.io/).
- MCP ornekleri ve referans implementasyonlari için: [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers).
- Claude Skills için: Anthropic'in [Agent Skills](https://docs.claude.com/en/docs/agents-and-tools/agent-skills) ve [Claude Code Skills](https://docs.claude.com/en/docs/claude-code/skills) dokümanları.
- Community MCP listeleri faydalı olabilir ama production'a almadan önce kodu, izinleri ve maintainer'i kontrol etmek gerekir.

## MCP server nereden bulunur?

### 1. Official MCP Registry

Resmi registry:

```text
https://registry.modelcontextprotocol.io/
```

MCP ekosisteminde ana discovery noktası budur. Registry, MCP server kodunu host etmekten çok metadata tutar:

- Server adi
- Açıklama
- Package kaynagi
- Kurulum bilgisi
- Config/env ihtiyaclari
- Versiyon bilgisi

Yani registry bir "npm replacement" değil; MCP server'in nerede ve nasıl kurulacagini gösteren metadata katmanidir.

### 2. modelcontextprotocol/servers repo'su

GitHub repo:

```text
https://github.com/modelcontextprotocol/servers
```

Bu repo artık "tüm MCP server listesi" gibi dusunulmemeli. Kendi README'sinde de referans implementasyonlar ve egitici ornekler olarak konumlanir. Production-ready diye otomatik kabul etme.

Iyi kullanım:

- MCP server nasıl yazilir anlamak.
- Reference server config örneği almak.
- `npx`, `uvx`, stdio server mantigini görmek.

### 3. Community directory'ler

Ekosistemde birçok community katalog var:

- PulseMCP
- Smithery
- MCP.so
- MCPServers.com
- MCPKit
- GitHub awesome list'leri

Bunlar keşif için faydalı ama resmi güven sinyali gibi davranma. Bir server populer diye güvenli veya bakimli olmak zorunda değil.

## Yaygin MCP server kategorileri

AI-native developer için en islevsel MCP kategorileri:

| Kategori | Ne ise yarar? | Örnek kullanım |
| --- | --- | --- |
| GitHub / GitLab | Issue, PR, branch, review, CI bilgisi | "Issue'daki feature'i uygula, PR ozeti yaz." |
| Filesystem | Lokal dosya okuma/yazma | Agent'in belirli dizinlere erismesi. |
| Browser automation | Web sayfasi gezme/test | UI smoke test, form akışı, screenshot. |
| Database | Postgres/MySQL/SQLite sorgu | Read-only analiz, veri doğrulama. |
| Docs/search | Doküman arama | Internal docs, API docs, RAG. |
| Monitoring | Sentry, Datadog, logs | Production bug root cause analizi. |
| Design | Figma | Tasarimdan UI implementasyonu. |
| Communication | Slack, email, calendar | İş akışı otomasyonu. |
| Cloud | AWS/GCP/Azure | Infra state okuma, deploy loglari. |

En güvenli başlangıç genelde read-only MCP'lerdir: GitHub issue okuma, docs search, monitoring read, DB read-only.

## MCP secme checklist'i

Bir MCP server'i kullanmadan önce bak:

| Soru | Neden? |
| --- | --- |
| Kaynak resmi mi, community mi? | Güven seviyesi değişir. |
| Maintainer kim? | Terk edilmis paket risklidir. |
| Son release ne zaman? | Eski server protokol degisikliklerine uyumsuz olabilir. |
| Hangi izinleri istiyor? | GitHub write, email send, DB write gibi izinler risklidir. |
| Env var/secret istiyor mu? | Token saklama ve sizma riski. |
| Tool isimleri net mi? | Agent'in yanlışış tool secme riski azalir. |
| Write aksiyonlarda dry-run var mi? | Geri donusu zor operasyonlar için önemli. |
| Output secret maskeliyor mu? | Log ve token sizintisi engellenmeli. |
| Kurulum komutu ne calistiriyor? | `npx`, `uvx`, Docker image gibi seyler kod çalıştırır. |

MCP server kurmak, pratikte bilgisayarinda veya cloud ortaminda yeni bir yazılım calistirmaktir. Bu yüzden "tool eklemek" kadar "dependency eklemek" gibi de düşün.

## Claude Code'a MCP ekleme

Claude Code tarafında temel komutlar:

```bash
claude mcp list
claude mcp add <name> -- <command>
claude mcp get <name>
claude mcp remove <name>
```

Örnek stdio server:

```bash
claude mcp add memory -- npx -y @modelcontextprotocol/server-memory
```

Project scope:

```bash
claude mcp add github --scope project -- npx -y some-github-mcp
```

Scope mantığı:

| Scope | Ne zaman? |
| --- | --- |
| Local | Sadece sende çalışsın, projeye yazilmasin. |
| Project | Takimla paylasilacak config. |
| User | Tüm projelerde kullanacağın kişisel tool. |

OAuth veya remote server entegrasyonlari için Claude Code içinde `/mcp` komutu kullanılır.

## Codex tarafında MCP nasıl dusunulur?

Codex tarafında da MCP tool namespace'leri kullanılabilir; ama Claude Code'daki komut ve config dosyaları bire bir aynı olmak zorunda değildir.

Bu ortamda gordugun örnek namespace'ler:

```text
mcp__computer_use__...
mcp__node_repl__...
```

Genel mantık aynı:

- MCP server tool/resource sunar.
- Host uygulama bu server'i modele bağlar.
- Model ilgili tool'u çağırır.
- Permission/sandbox katmani arada kontrol yapar.

Codex/ChatGPT ekosisteminde public "tüm skills marketplace" gibi tek evrensel yerden çok, aktif ortamda yuklu plugin/connector/skill'ler ve MCP server config'leri belirleyici olur.

## MCP tool isimlendirme

Claude Code ve bazi host'larda MCP tool isimleri su formatta görünür:

```text
mcp__<server>__<tool>
```

Örnek:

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

için önemlidir.

## Hazır Skill nereden bulunur?

Skill tarafında MCP kadar tek bir evrensel registry mantığı yok. Yuzeylere göre değişir.

### Claude pre-built Agent Skills

Anthropic docs'a göre Claude tarafında hazır gelen pre-built skills:

- PowerPoint (`pptx`)
- Excel (`xlsx`)
- Word (`docx`)
- PDF (`pdf`)

Bunlar Claude API ve claude.ai tarafında kullanılır. Claude Code tarafında ise asıl model custom filesystem skill'dir.

### Claude Code custom skills

Claude Code'da skills dizin tabanlidir:

```text
~/.claude/skills/        # personal skills
.claude/skills/         # project skills
```

Skill yapısı:

```text
my-skill/
  SKILL.md
  scripts/
  references/
  templates/
```

Claude Code'da mevcut skills'leri görmek için:

```text
List all available Skills
```

veya dosya sisteminde:

```bash
ls ~/.claude/skills/
ls .claude/skills/
```

### Plugin skills

Claude Code plugins skill bundleyebilir. Plugin kuruldugunda içindeki skill'ler otomatik kesfedilebilir. Bu, takim içinde ortak skill dagitmak için mantikli bir yoldur.

## Skill ile MCP farkı tekrar

| Kavram | Ne yapar? | Hazır olan nereden gelir? |
| --- | --- | --- |
| MCP server | Tool/resource/prompt expose eder, dış sistemle konusur. | MCP Registry, package registries, vendor docs, internal server. |
| Skill | Agent'a prosedur, domain bilgisi, script ve template verir. | Anthropic pre-built skills, Claude Code project/personal skills, plugins, kendi repo. |
| Hook | Event olunca komut çalıştırır. | Genelde sen yazarsın; proje script'leriyle bağlanır. |
| Slash command | Kullanıcı tarafından cagrilan prompt template. | Proje veya kullanıcı dosyaları. |

Basit ayrım:

```text
MCP = agent'a el verirsin.
Skill = agent'a is yapma usulu ogretirsin.
Hook = agent'in uymasi gereken kapi koyarsin.
```

## Hazır MCP kullanma workflow'u

1. Ihtiyaci tanımla:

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

4. Önce read-only kur:

```text
GitHub read-only token, DB read-only user, monitoring read scope.
```

5. Basit test yaptır:

```text
Bu MCP server'da hangi tools var? Sadece listele, aksiyon alma.
```

6. Tool output'unu incele:

- Secret siziyor mu?
- Çok uzun log basiyor mu?
- Structured mi?
- Hata mesajlari kullanisli mi?

7. Sonra write izni düşün:

Write izni gerekiyorsa dry-run, confirmation, audit log ve rollback olmadan kullanma.

## Hazır Skill kullanma workflow'u

1. Skill kaynagini incele.
2. `SKILL.md` frontmatter'ina bak:

```yaml
---
name: express-quality-guard
description: Use when editing Express API code to enforce validation, tests, and error handling.
---
```

3. `scripts/` klasorunu oku.
4. Dış URL veya package install var mi kontrol et.
5. Proje için gerekiyorsa `.claude/skills/` altina koy.
6. Agent'a sor:

```text
Bu projede hangi Skills mevcut? express-quality-guard skill'ini ne zaman kullanirsin?
```

7. Küçük task ile test et.

## Production için MCP güvenlik modeli

MCP guvenligi ciddiye alinmali. MCP server'lar token, DB, email, GitHub, Slack gibi sistemlere erisebilir.

Güvenli baseline:

- Read-only ile başla.
- Least privilege token kullan.
- Ayrı service account ac.
- Secret'lari repo'ya koyma.
- MCP server'i pinlenmis version ile çalıştır.
- Docker/container isolation düşün.
- Network egress'i sinirla.
- Logs ve output'ta redaction yap.
- Write tool'lari ayrı permission'a bağla.
- Audit log tut.

Yüksek riskli MCP'ler:

- Email send
- Calendar modify
- GitHub write/admin
- DB write
- Cloud infra modify
- Payment/billing
- Production deploy

Bu tur MCP'ler development'ta bile kontrollü kullanilmali.

## AI-native projede hangi hazır MCP'ler mantikli?

Başlangıç paketi:

| MCP tipi | Neden? |
| --- | --- |
| GitHub read | Issue/PR/CI context'i için. |
| Filesystem/project | Repo dosyaları için zaten host aracinda olabilir. |
| Docs/search | Internal ve external docs için. |
| Monitoring read | Bug/incident analizi için. |
| DB read-only | Data davranışı doğrulama için. |

Sonra eklenebilir:

| MCP tipi | Ne zaman? |
| --- | --- |
| Figma | UI implementasyonu gerekiyorsa. |
| Slack | İş akışı ve karar context'i gerekiyorsa. |
| Jira/Linear | Issue workflow agent'a baglanacaksa. |
| Browser automation | UI test ve web akışı gerekiyorsa. |
| Cloud read | Infra/deploy loglari gerekiyorsa. |

Write MCP'leri en sona bırak.

## Hazır mi yazmak mi?

Hazır MCP kullan:

- Standart bir sistemse: GitHub, Slack, Figma, Postgres.
- Community/server güvenilir ve aktifse.
- Izinleri daraltabiliyorsan.
- Tool davranışı ihtiyacina uyuyorsa.

Kendi MCP'ni yaz:

- Internal API veya domain sistemi varsa.
- Tool output'unu özel schema ile donmek istiyorsan.
- Security ve audit ihtiyacin yuksekse.
- Hazır server fazla genis izin istiyorsa.
- Workflow'un sadece senin projene ozelse.

Hazır skill kullan:

- Doküman/spreadsheet/presentation gibi genel islerde.
- Ortak workflow'a yakin bir skill varsa.

Kendi skill'ini yaz:

- Repo stili, test stratejisi, domain kuralları, kalite checklist'i varsa.
- Agent'in tekrar tekrar aynı proseduru uygulamasini istiyorsan.

## Kısa oz

- Hazır MCP için ilk bakilacak yer: resmi MCP Registry.
- GitHub `modelcontextprotocol/servers` repo'su daha çok reference/example gibi dusunulmeli.
- Community kataloglar keşif için iyi ama güven için yeterli değil.
- Skill tarafında tek evrensel marketplace yok; Claude pre-built skills, Claude Code project/personal skills ve plugin skills var.
- MCP kurmak yeni bir yazılım ve izin katmani eklemektir; read-only ve least privilege ile başla.
- AI-native projede ideal kombinasyon: read-only MCP + proje skill'i + hook/CI kalite kapisi.

## Kaynaklar

- Official MCP Registry: https://registry.modelcontextprotocol.io/
- MCP Registry docs: https://modelcontextprotocol.io/registry/about
- MCP Registry FAQ: https://modelcontextprotocol.io/registry/faq
- MCP reference servers: https://github.com/modelcontextprotocol/servers
- Claude Code MCP docs: https://docs.anthropic.com/en/docs/claude-code/mcp
- Claude Agent Skills: https://docs.claude.com/en/docs/agents-and-tools/agent-skills
- Claude Code Skills: https://docs.claude.com/en/docs/claude-code/skills
