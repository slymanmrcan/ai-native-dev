---
title: "04 - MCP Tool Yazma"
description: "MCP server ve tool yazma mantığı, TypeScript iskeleti ve kalite tool tasarımı."
---

Bu sayfa "MCP tool nasıl yazilir?" sorusunun pratik cevabidir.

Hazır MCP server bulma, kurma ve değerlendirme için önce [Hazır MCP ve Skills Ekosistemi](./14-hazir-mcp-skills-ekosistemi/) sayfasına bak. Kendi server'ını deploy etmek istiyorsan [MCP Server Host Etme](./22-mcp-server-hosting/) sayfasına geç.

## MCP server ne expose eder?

Bir MCP server üç ana sey sunabilir:

- `tools`: Modelin cagirabilecegi aksiyonlar.
- `resources`: Modelin okuyabilecegi veri/kaynak.
- `prompts`: Client tarafında slash command veya hazır prompt gibi kullanilabilecek sablonlar.

Tool en riskli parcadir çünkü dış dunyada iş yapar. Bu yüzden input schema, hata yonetimi ve permission tasarımı kritik.

## Iyi MCP tool tasarımı

Iyi tool:

- Tek bir işi yapar.
- Adi aksiyonu net anlatir: `get_issue`, `run_quality_checks`, `create_pull_request`.
- Input schema dar ve validasyonludur.
- Side effect varsa açıkça belirtilir.
- Hata mesajlari modelin duzeltebilecegi kadar bilgi verir ama secret sizdirmaz.
- Gerekirse dry-run destekler.
- Idempotent olmaya çalışır.

Kötü tool:

- `execute_anything(command: string)` gibi sinirsiz yetki verir.
- Çok genel input alir.
- Secret/log tümünü modele basar.
- Dosya sistemi veya DB üzerinde kontrolsuz write yapar.

## Minimal TypeScript MCP tool örneği

Not: MCP TypeScript SDK surumleri değişebildiği için bunu kavramsal iskelet gibi düşün. Uygulamada resmi SDK ornegine göre package ve import isimlerini kontrol et.

```ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "quality-guard",
  version: "1.0.0",
});

server.tool(
  "run_quality_checks",
  "Run lint and tests for an Express API project",
  {
    includeTests: z.boolean().default(true),
  },
  async ({ includeTests }) => {
    const checks = includeTests
      ? ["npm run lint", "npm test"]
      : ["npm run lint"];

    return {
      content: [
        {
          type: "text",
          text: `Would run: ${checks.join(" && ")}`,
        },
      ],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
```

Gerçek kalite tool'unda komut çalıştıracaksan dikkat:

- Komutu allowlist'ten seç.
- Kullanıcı input'unu shell string içine gommekten kacin.
- Timeout koy.
- stdout/stderr'i kisalt.
- Secret pattern'lerini maskele.
- Exit code'u structured sonuc olarak don.

## Tool sonuc formatlama

Tool sonucu modelin aksiyon alabilecegi şekilde olmali:

```json
{
  "status": "failed",
  "checks": [
    {
      "name": "lint",
      "status": "failed",
      "summary": "2 no-unused-vars errors in src/routes/users.ts"
    },
    {
      "name": "test",
      "status": "passed"
    }
  ],
  "nextAction": "Fix lint errors before final response"
}
```

Bu, sadece raw log dondurmekten daha iyidir.

## Express API için örnek tool listesi

Bir kalite MCP server'i sunlari expose edebilir:

- `run_quality_checks`: lint/test/typecheck kosar.
- `check_openapi_contract`: route ile OpenAPI spec uyumunu kontrol eder.
- `scan_env_usage`: `.env` ve secret sizintisi risklerini arar.
- `list_changed_api_files`: API ile ilgili değişen dosyaları listeler.
- `summarize_failures`: test/lint sonucunu kısa aksiyon listesine cevirir.

## Tool mu hook mu?

Karar:

- Model ihtiyac olunca cagiracaksa: MCP tool.
- Her edit sonrasi kesin çalışsın istiyorsan: hook.
- Tekrarlanan prosedur ogretilecekse: skill.
- Kullanıcı elle baslatacaksa: slash command.

Quality Guard görevinde genelde ucunu beraber kurarsin:

- Skill: "Kalite politikasi budur."
- Hook: "Edit/stop aninda kontrolü zorunlu çalıştır."
- Tool/script: "Gerçek kontrolü çalıştıran kod budur."

## Claude Code'a MCP server ekleme

Örnek mantık:

```bash
claude mcp add quality-guard -- node ./mcp-server/dist/index.js
claude mcp list
```

Project scope istiyorsan:

```bash
claude mcp add quality-guard --scope project -- node ./mcp-server/dist/index.js
```

Bu durumda repo içinde `.mcp.json` gibi paylasilabilir konfigurasyon olusabilir.

## Test ve debug

MCP server yazinca mutlaka:

- Tool schema doğru mu?
- Eksik input'ta nasıl hata veriyor?
- Timeout oluyor mu?
- Çok uzun output kisaltiliyor mu?
- Secret maskeleme var mi?
- Write operasyonlari için onay/dry-run var mi?

## Kaynaklar

- MCP official SDK docs: https://modelcontextprotocol.io/docs/sdk
- MCP TypeScript SDK: https://github.com/modelcontextprotocol/typescript-sdk
- Claude Code MCP: https://docs.anthropic.com/en/docs/claude-code/mcp
