---
title: "16 - Multi-Agent ve Orchestration"
description: "Agentic AI, multi-agent systems, LLM orchestration, ReAct, planner/worker/reviewer mimarisi ve agent workflow tasarımı."
---

Bu sayfa agent mimarisini tek modelin cevap vermesinden cikarip birden fazla agent'in planladigi, tool kullandığı, birbirini denetledigi workflow'lara tasir.

Kısa tanım:

> Agent orchestration, bir hedefi parçalara bolen, hangi agent/tool'un ne zaman calisacagini belirleyen, ara sonuclari toplayan ve kalite kapilarindan geciren koordinasyon katmanidir.

## Neden bu konu önemli?

İş ilanlarinda su terimler aynı aileye isaret eder:

- Agentic AI
- AI Agents
- Multi-agent systems
- LLM orchestration
- Agentic workflows
- Autonomous agents
- AI pipeline
- Workflow orchestration
- Tool use / function calling

Hepsi aynı sey değil ama ortak fikir su:

```text
Model sadece cevap vermiyor.
Hedef aliyor.
Plan yapiyor.
Tool kullaniyor.
Ara sonuc goruyor.
Gerekirse alt agent'a is veriyor.
Sonucu dogruluyor.
```

## Temel kavramlar

| Kavram | Kısa anlam |
| --- | --- |
| Agentic AI | Hedefe ulasmak için plan/tool/feedback loop kullanan AI sistemi. |
| AI Agent | Belirli hedef için otonom veya yari-otonom çalışan model + tool + state yapısı. |
| Multi-agent system | Birden fazla agent'in rol paylasimi yaparak çalışması. |
| Orchestration | Agent, tool ve workflow adimlarini koordine etme. |
| Planner / Orchestrator | Görevi parçalara bolen ve akışı yoneten üst agent. |
| Worker / Subagent | Belirli alt işi yapan agent. |
| Reviewer / Critic | Ciktilari kontrol eden agent. |
| Tool use / Function calling | Modelin API veya fonksiyon cagirmasi. |
| ReAct | Reasoning + Acting döngüsü: düşün, aksiyon al, gozlemle. |
| Memory | Kısa veya uzun vadeli gecmis/kayit/state. |
| Human-in-the-loop | Belirli adimlarda insan karar/onay mekanizmasi. |
| RAG | Agent'in dış bilgi kaynagi ile context toplama yontemi. |

## Single-agent vs multi-agent

### Single-agent

```text
User goal
  -> Agent plan yapar
  -> Tool kullanir
  -> Sonucu okur
  -> Final cevap verir
```

Avantaj:

- Basit.
- Daha az koordinasyon maliyeti.
- Debug etmek daha kolay.

Dezavantaj:

- Tek context kirlenebilir.
- Review ve implementasyon aynı bakis acisinda kalir.
- Uzmanlik ayrimi zayif olabilir.

### Multi-agent

```text
User goal
  -> Planner agent gorevi boler
  -> Researcher context toplar
  -> Coder implement eder
  -> Reviewer kontrol eder
  -> Tester test kosar
  -> Orchestrator sonucu birlestirir
```

Avantaj:

- Roller ayrilir.
- Context daha temiz tutulur.
- Paralel çalışma mumkun olur.
- Review daha bağımsız olabilir.

Dezavantaj:

- Koordinasyon maliyeti artar.
- Agent'lar birbirini yanlışış anlayabilir.
- Token/maliyet artar.
- Çok agent her zaman daha iyi demek değildir.

## En basit multi-agent mimarisi

Kod geliştirme için klasik üç rol:

```text
Planner
  -> isi parcalara boler, riskleri ve dosyalari belirler

Coder
  -> dar kapsamli implementasyon yapar

Reviewer
  -> diff'i correctness, test, security ve backward compatibility acisindan inceler
```

Akış:

```text
User: "Email validation bug'ini duzelt"

Planner:
  - ilgili route ve testleri bul
  - en kucuk degisiklik planini yaz

Coder:
  - plani uygula
  - regression test ekle

Reviewer:
  - diff'i kontrol et
  - missing test veya edge case var mi bul

Tester/CI:
  - lint/test/typecheck kos
```

Bu mimari agent sayisini abartmadan fayda verir.

## ReAct döngüsü

ReAct, Reasoning + Acting demektir. Agent su donguyu izler:

```text
Thought:
  Ne biliyorum, neye ihtiyacim var?

Action:
  Bir tool cagir veya adim at.

Observation:
  Tool sonucu ne dedi?

Repeat:
  Yeni bilgiyle planimi guncelle.
```

Basit örnek:

```text
Thought: Hata hangi testte cikiyor bilmiyorum.
Action: npm test -- users
Observation: users.test.ts invalid email case fail.

Thought: Validation schema eksik.
Action: src/validation/users.ts dosyasini oku.
Observation: email update schema'si optional ama format kontrolu yok.
```

ReAct'in gucu modelin sadece tahmin etmemesi, dış dunyadan kanıt alip planını guncellemesidir.

## Orchestrator / planner ne yapar?

Orchestrator agent'in görevi kod yazmak olmak zorunda değil. Asıl görevi akışı yonetmektir.

Sorumluluklari:

- Hedefi anlamak.
- İşi alt gorevlere bolmek.
- Hangi agent/tool çalışacak karar vermek.
- Bagimliliklari siralamak.
- Paralel calisabilecek işleri ayirmak.
- Ara sonuclari birlestirmek.
- Kalite kapilarini kontrol etmek.
- Çıkış kriterine ulasilip ulasilmadigini denetlemek.

Orchestrator prompt'u:

```text
Sen orchestrator agentsin. Kod yazma. Gorevi alt islere bol, her is icin sorumlu agent rolunu, gerekli context'i, beklenen ciktiyi ve dogrulama adimini belirle. Gereksiz paralellik yaratma.
```

## Worker / subagent ne yapar?

Worker agent dar bir işi yapar.

Iyi worker task:

```text
Sorumluluk: src/routes/users.ts ve tests/users.test.ts
Gorev: email update validation bug'ini duzeltmek
Sinir: alakasiz refactor yok
Cikti: diff + test sonucu
```

Kötü worker task:

```text
Projeyi duzelt.
```

Worker'a iyi task vermek için:

- Sorumlu dosyaları belirt.
- Beklenen davranışı belirt.
- Sinirlari belirt.
- Test komutunu belirt.
- Final output formatini belirt.

## Reviewer / critic agent

Reviewer agent implementasyon yapmamalı; önce bulgu uretmelidir.

Reviewer prompt'u:

```text
Bu diff'i review et. Oncelik:
- correctness
- missing tests
- security
- backward compatibility
- alakasiz degisiklik

Stil yorumlarini sadece davranis veya maintainability riskine donusuyorsa yaz.
Her bulgu dosya/satir ve davranis riski icersin.
```

Neden farklı agent?

- Implement eden agent kendi varsayimini savunabilir.
- Ayrı context daha temiz review sağlar.
- Reviewer'a farklı tool izinleri verilebilir.
- Reviewer sadece okuma yetkisiyle çalışabilir.

## Tool use / function calling

Tool use, agent'in dış dunyada iş yapmasidir.

Örnek tool'lar:

- `read_file`
- `write_file`
- `run_tests`
- `search_docs`
- `get_github_issue`
- `query_database`
- `create_pr`

Tool design kuralları:

- Tool adi net olmali.
- Input schema dar olmali.
- Output structured olmali.
- Write tool'larda dry-run iyi olur.
- Secret/log redaction olmali.
- Timeout olmali.
- Hata mesaji duzeltilebilir bilgi vermeli.

Kötü tool:

```json
{
  "name": "run_any_command",
  "input": {
    "command": "string"
  }
}
```

Iyi tool:

```json
{
  "name": "run_project_check",
  "input": {
    "check": "lint | typecheck | unit-test | api-test",
    "target": "optional test file or package"
  }
}
```

## Memory

Agent memory ikiye ayrilir:

### Short-term memory

O anki context:

- Konuşma
- Tool sonuclari
- Plan
- Ara kararlar
- Dosya icerikleri

Bu context window ile sinirlidir.

### Long-term memory

Oturumlar arasi kalici bilgi:

- Proje kuralları
- Kullanıcı tercihleri
- Önceki kararlar
- Bilinen issue'lar
- Domain sozlugu

Pratikte long-term memory su şekilde olabilir:

- `AGENTS.md`
- `CLAUDE.md`
- `.claude/skills/`
- Vector database
- Issue/ADR dokümanları
- Internal wiki
- Agent state database

Memory riski:

- Eski bilgi stale olabilir.
- Yanlışış bilgi kalici hale gelebilir.
- Sensitive data saklanabilir.
- Context'e alakasız memory eklenirse model sapabilir.

Bu yüzden memory "her şeyi hatırla" değil, "doğrulanmış ve kullanisli bilgiyi sakla" olmali.

## RAG ve agent mimarisi

RAG agent mimarisinde bilgi toplama katmanidir.

```text
Agent soru alir
  -> retriever dokuman arar
  -> ilgili parcalar context'e girer
  -> agent cevap/plan uretir
  -> gerekirse tool kullanir
```

RAG multi-agent sistemde farklı rollerle kullanılabilir:

- Researcher agent docs arar.
- Planner agent RAG sonucuna göre plan yapar.
- Coder agent sadece ilgili dokümanları görür.
- Reviewer agent kaynakla diff'i karsilastirir.

RAG dikkat:

- Retriever yanlışış doküman getirirse agent yanlışış karar verir.
- Çok fazla doküman context'i kirletir.
- Rerank kaliteyi artirabilir.
- Kaynak gosterme ve alinti siniri önemlidir.

## Workflow orchestration pattern'leri

### 1. Sequential pipeline

Adimlar sirayla çalışır.

```text
Research -> Plan -> Implement -> Test -> Review
```

Ne zaman?

- Bağımlılık coksa.
- Her adim oncekinin sonucuna ihtiyac duyuyorsa.
- Basit ve debug edilebilir akış isteniyorsa.

### 2. Parallel fan-out

Aynı anda birden fazla agent çalışır.

```text
        -> Frontend analysis
Goal -> -> Backend analysis
        -> Test analysis
```

Ne zaman?

- Alt işler bagimsizsa.
- Zaman kazanmak istiyorsan.
- Write set'ler ayrilabiliyorsa.

Dikkat:

- Aynı dosyaya iki worker yazmasin.
- Sonuclari orchestrator birlestirsin.

### 3. Planner-executor

Planner plan yapar, executor uygular.

```text
Planner -> Executor -> Planner review -> Executor fix
```

Ne zaman?

- İş belirsizse.
- Önce plan gorup sonra uygulama istiyorsan.

### 4. Critic loop

Bir agent üretir, digeri elestirir.

```text
Coder -> Reviewer -> Coder fix -> Reviewer recheck
```

Ne zaman?

- Kod review, doküman kalite, security check.

Dikkat:

- Sonsuz loop'a izin verme.
- Max iteration koy.

### 5. Router

Bir classifier/router hangi agent'in calisacagini secer.

```text
User request
  -> router
     -> coding agent
     -> docs agent
     -> data agent
     -> support agent
```

Ne zaman?

- Farklı task tipleri varsa.
- Her task'a aynı pahali modeli kullanmak istemiyorsan.

### 6. Blackboard pattern

Agent'lar ortak state/board üzerinden çalışır.

```text
Shared task board:
  - findings
  - open questions
  - proposed changes
  - test results
```

Ne zaman?

- Uzun sureli kompleks islerde.
- Birden fazla agent'in ortak bilgiye ihtiyaci varsa.

Dikkat:

- Shared state kirlenebilir.
- Kim neyi dogruladi belli olmali.

## Human-in-the-loop

Human-in-the-loop, insanın her adimi manuel yapmasi değil; kritik karar noktalarinda devreye girmesidir.

Iyi insan kontrol noktası:

- Production deploy
- DB migration
- Payment/billing değişikliği
- Auth/security kritik kod
- Büyük refactor onayi
- Public communication
- Silme/güncelleme gibi geri donusu zor işler

Kötü insan kontrol noktası:

- Her token'da onay istemek.
- Basit read-only tool cagrisinda durmak.
- CI zaten yakalayacak şeyi manuel sormak.

AI-native workflow'da insan:

- Hedefi belirler.
- Risk toleransini belirler.
- Çıkış kriterini belirler.
- Kritik karari verir.
- Son kalite ve urun kararini verir.

## Multi-agent kod workflow'u

Örnek: mevcut projede bug fix.

```text
1. Orchestrator
   - bug hedefini anlar
   - rol ve adimlari belirler

2. Researcher
   - log, test, ilgili dosyalari bulur
   - kod yazmaz

3. Planner
   - root cause hipotezi ve fix plani cikarir

4. Coder
   - regression test ekler
   - minimal fix yapar

5. Tester
   - hedefli test + lint/typecheck kosar

6. Reviewer
   - diff'i correctness/security/test acisindan inceler

7. Orchestrator
   - final sonucu, kaniti ve kalan riski birlestirir
```

Bu yapida her agent'in çıktı tipi farklidir.

## Örnek agent tanimlari

### Planner

```markdown
---
name: planner
description: Break software tasks into safe, testable implementation steps.
tools: Read, Grep, Glob
---

You do not edit files. Analyze scope, risks, affected files, and produce a small implementation plan with test strategy.
```

### Coder

```markdown
---
name: coder
description: Implement small, scoped code changes according to an approved plan.
tools: Read, Edit, Bash
---

Implement only the approved plan. Keep diffs small. Preserve existing patterns. Run relevant tests and report evidence.
```

### Reviewer

```markdown
---
name: reviewer
description: Review diffs for bugs, missing tests, security, and backward compatibility.
tools: Read, Grep, Bash
---

Do not rewrite code unless asked. Report findings first with file references and behavior risk.
```

## Orchestration pseudo-code

Basit bir orchestration mantığı:

```ts
type AgentResult = {
  status: "ok" | "needs_fix" | "blocked";
  summary: string;
  evidence: string[];
  next?: string;
};

async function runBugfix(goal: string) {
  const research = await runAgent("researcher", { goal });
  if (research.status === "blocked") return research;

  const plan = await runAgent("planner", { goal, research });
  if (plan.status !== "ok") return plan;

  const implementation = await runAgent("coder", { goal, plan });
  const tests = await runTool("run_project_check", { check: "unit-test" });

  const review = await runAgent("reviewer", {
    goal,
    diff: implementation.summary,
    tests,
  });

  if (review.status === "needs_fix") {
    return await runAgent("coder", { goal, plan, review });
  }

  return {
    status: "ok",
    summary: implementation.summary,
    evidence: [...implementation.evidence, ...tests.evidence, ...review.evidence],
  };
}
```

Bu gerçek framework kodu olmak zorunda değil; mantığı gösterir:

- Her agent'in input'u sinirli.
- Her adim structured sonuc donuyor.
- Review bulgusu varsa fix loop var.
- Kanıt toplanıyor.

## Tool + agent + hook birlikte

Agent orchestration tek başına kalite garantisi değildir.

Iyi sistem:

```text
Planner agent
  -> Coder agent
  -> Reviewer agent
  -> Hook: lint/test/typecheck
  -> CI: required checks
  -> Human behavior review
```

Hook/CI olmadan multi-agent sistem su hataya dusebilir:

```text
Coder yanlis kod yazar.
Reviewer yanlis kabul eder.
Orchestrator final verir.
```

Deterministik kontrol lazim.

## Multi-agent ne zaman kullanılmaz?

Kullanma:

- Basit tek dosya değişikliği.
- Hedef çok net ve kucukse.
- Agent'lar aynı context'i tekrar tekrar okuyacaksa.
- Coordination maliyeti isten buyukse.
- Test/CI zaten hızlı geri bildirim veriyorsa.

Tek agent yeterli olabilir:

```text
Typo fix
Small test update
Basit docs change
Tek fonksiyon refactor
```

Multi-agent kullan:

- Kapsam belirsizse.
- Review kritikse.
- Paralel analiz faydaliysa.
- Security/test/migration gibi uzman bakis gerekiyorsa.
- Context'i bolmek gerekiyorsa.

## Failure modes

| Problem | Ne olur? | Onlem |
| --- | --- | --- |
| Role confusion | Reviewer kod yazmaya baslar, coder plan yapmaya sapar. | Role prompt ve tool izinlerini daralt. |
| Context drift | Agent'lar farklı varsayimlarla çalışır. | Shared summary ve explicit handoff kullan. |
| Infinite loop | Reviewer-coder sürekli birbirine doner. | Max iteration koy. |
| Groupthink | Tüm agent'lar aynı yanlışış varsayimi tekrarlar. | Farklı prompt/model veya deterministic test kullan. |
| Tool overuse | Gereksiz tool call maliyeti artar. | Tool budget ve step limit. |
| Conflicting edits | Worker'lar aynı dosyayi degistirir. | Disjoint write sets belirle. |
| Unverified final | Agent'lar kanitsiz "done" der. | Evidence requirement + hook/CI. |
| Security leak | Tool output sensitive data tasir. | Redaction, least privilege, audit. |

## İş ilanlarinda terim okuma

| Terim | Genelde ne bekliyorlar? |
| --- | --- |
| AI Agents | Tool kullanan LLM workflow'u bilmek. |
| Agentic AI | Planlama, tool use, memory, eval, guardrail. |
| LLM orchestration | Birden fazla model/tool/adimi yönetmek. |
| Function calling | Structured tool schema ve API cagrisi. |
| Multi-agent systems | Planner/worker/reviewer gibi rol ayrimi. |
| Autonomous agents | Daha az manuel yonlendirme ile hedefe ilerleyen sistem. |
| AI pipeline | Ingestion, retrieval, model call, post-processing, eval. |
| ReAct | Thought/action/observation döngüsü. |
| RAG | Dış bilgiyi retrieval ile context'e eklemek. |
| Human-in-the-loop | Kritik karar veya onay noktası. |

Mulakatta en somut üç terim:

```text
AI agent
LLM orchestration
function calling / tool use
```

## Kısa cevap formulu

Bir multi-agent sorusu gelirse:

```text
Once tek agent yeterli mi bakarim. Kapsam buyukse orchestrator/planner ile isi parcalara bolerim. Worker agent'lara dar sorumluluk ve ayrik dosya kapsamı veririm. Reviewer veya critic agent ile diff'i kontrol ettiririm. Tool/function calling tarafinda schema ve izinleri dar tutarim. Memory/RAG'i sadece ilgili context icin kullanirim. Sonsuz dongu ve maliyet icin step limit koyarim. Son kaliteyi test, hook, CI ve kanitla dogrularim.
```

## Kısa oz

- Agentic AI: model + hedef + tool + feedback loop.
- Orchestration: agent/tool/adim koordinasyonu.
- Multi-agent: rolleri ayırır ama maliyet ve koordinasyon ekler.
- Planner kod yazmak zorunda değil; işi yönetir.
- Worker dar kapsamlı iş yapar.
- Reviewer bağımsız bulgu üretir.
- ReAct: düşün, aksiyon al, gozlemle, tekrar et.
- Memory faydalı ama stale/sensitive risk tasir.
- RAG agent'a dış bilgi verir ama retrieval kalitesi kritiktir.
- Hook/CI olmadan multi-agent kalite garantisi değildir.

## İlgili pratik

- [Framework Haritası](./35-framework-haritasi/)
- [Cloud-First Terminal Akışları](./26-cloud-first-terminal-araclari/)
- [Mülakat Simülasyonu](./36-mulakat-simulasyonu/)
