---
title: 04 - MCP Tool Yazma
description: MCP server ve tool yazma mantigi, TypeScript iskeleti ve kalite tool tasarimi.
---

Bu sayfa "MCP tool nasil yazilir?" sorusunun pratik cevabidir.

Hazir MCP server bulma, kurma ve degerlendirme icin once [Hazir MCP ve Skills Ekosistemi](./14-hazir-mcp-skills-ekosistemi/) sayfasina bak.

## MCP server ne expose eder?

Bir MCP server uc ana sey sunabilir:

- `tools`: Modelin cagirabilecegi aksiyonlar.
- `resources`: Modelin okuyabilecegi veri/kaynak.
- `prompts`: Client tarafinda slash command veya hazir prompt gibi kullanilabilecek sablonlar.

Tool en riskli parcadir cunku dis dunyada is yapar. Bu yuzden input schema, hata yonetimi ve permission tasarimi kritik.

## Iyi MCP tool tasarimi

Iyi tool:

- Tek bir isi yapar.
- Adi aksiyonu net anlatir: `get_issue`, `run_quality_checks`, `create_pull_request`.
- Input schema dar ve validasyonludur.
- Side effect varsa acikca belirtilir.
- Hata mesajlari modelin duzeltebilecegi kadar bilgi verir ama secret sizdirmaz.
- Gerekirse dry-run destekler.
- Idempotent olmaya calisir.

Kotu tool:

- `execute_anything(command: string)` gibi sinirsiz yetki verir.
- Cok genel input alir.
- Secret/log tumunu modele basar.
- Dosya sistemi veya DB uzerinde kontrolsuz write yapar.

## Minimal TypeScript MCP tool ornegi

Not: MCP TypeScript SDK surumleri degisebildigi icin bunu kavramsal iskelet gibi dusun. Uygulamada resmi SDK ornegine gore package ve import isimlerini kontrol et.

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

Gercek kalite tool'unda komut calistiracaksan dikkat:

- Komutu allowlist'ten sec.
- Kullanici input'unu shell string icine gommekten kacin.
- Timeout koy.
- stdout/stderr'i kisalt.
- Secret pattern'lerini maskele.
- Exit code'u structured sonuc olarak don.

## Tool sonuc formatlama

Tool sonucu modelin aksiyon alabilecegi sekilde olmali:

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

## Express API icin ornek tool listesi

Bir kalite MCP server'i sunlari expose edebilir:

- `run_quality_checks`: lint/test/typecheck kosar.
- `check_openapi_contract`: route ile OpenAPI spec uyumunu kontrol eder.
- `scan_env_usage`: `.env` ve secret sizintisi risklerini arar.
- `list_changed_api_files`: API ile ilgili degisen dosyalari listeler.
- `summarize_failures`: test/lint sonucunu kisa aksiyon listesine cevirir.

## Tool mu hook mu?

Karar:

- Model ihtiyac olunca cagiracaksa: MCP tool.
- Her edit sonrasi kesin calissin istiyorsan: hook.
- Tekrarlanan prosedur ogretilecekse: skill.
- Kullanici elle baslatacaksa: slash command.

Quality Guard gorevinde genelde ucunu beraber kurarsin:

- Skill: "Kalite politikasi budur."
- Hook: "Edit/stop aninda kontrolu zorunlu calistir."
- Tool/script: "Gercek kontrolu calistiran kod budur."

## Claude Code'a MCP server ekleme

Ornek mantik:

```bash
claude mcp add quality-guard -- node ./mcp-server/dist/index.js
claude mcp list
```

Project scope istiyorsan:

```bash
claude mcp add quality-guard --scope project -- node ./mcp-server/dist/index.js
```

Bu durumda repo icinde `.mcp.json` gibi paylasilabilir konfigurasyon olusabilir.

## Test ve debug

MCP server yazinca mutlaka:

- Tool schema dogru mu?
- Eksik input'ta nasil hata veriyor?
- Timeout oluyor mu?
- Cok uzun output kisaltiliyor mu?
- Secret maskeleme var mi?
- Write operasyonlari icin onay/dry-run var mi?

## Kaynaklar

- MCP official SDK docs: https://modelcontextprotocol.io/docs/sdk
- MCP TypeScript SDK: https://github.com/modelcontextprotocol/typescript-sdk
- Claude Code MCP: https://docs.anthropic.com/en/docs/claude-code/mcp
