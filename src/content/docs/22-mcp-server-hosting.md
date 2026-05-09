---
title: "22 - MCP Server Host Etme"
description: "MCP server'ı Streamable HTTP ile deploy etme, Docker ile çalıştırma ve uzaktan bağlanma."
---

Bu sayfa local stdio server yazmayı bildiğini varsayar. Temel için önce [MCP Tool Yazma](./04-mcp-tool-yazma/) sayfasına bak. Hazır server keşfi için [Hazır MCP ve Skills Ekosistemi](./14-hazir-mcp-skills-ekosistemi/) sayfası da iyi eşlik eder. Gemini CLI tarafında MCP kullanıyorsan, bu sayfa o yerel entegrasyonu remote server'a çevirmenin pratik devamıdır.

## Ne zaman kullanılır?

Bu sayfa sana şunlar lazımsa relevant:

- MCP server'ı kendi makinen dışında çalıştırmak istiyorsan.
- Aynı tool'a birden fazla kişi veya proje erişecekse.
- Claude Code dışındaki istemcilerden de aynı server'a bağlanmak istiyorsan.
- Deploy, auth, reverse proxy ve session davranışını kontrol etmek gerekiyorsa.

## Ne zaman kullanılmaz?

Şunlar için bu sayfa fazla ağır kalır:

- Sadece kendi lokal workflow'un için stdio yeterliyse.
- Server process'i client ile birlikte spawn ediliyorsa.
- Remote erişim, auth veya paylaşılan kullanım gerekmiyorsa.

Bu durumda [MCP Tool Yazma](./04-mcp-tool-yazma/) sayfasındaki stdio örneği daha doğru başlangıçtır.

## stdio vs Streamable HTTP farkı

| | stdio | Streamable HTTP |
|---|---|---|
| Bağlantı | process spawn | HTTP endpoint |
| Kullanım yeri | local, Claude Code | remote, paylaşımlı |
| Deploy | gereksiz | gerekli |
| Auth | yok | token/header, OAuth, reverse proxy |

stdio server sadece o makinede, o kullanıcı için çalışır. HTTP transport ile server bir URL'de durur, isteyen bağlanır.

## Streamable HTTP transport nedir?

MCP'nin modern HTTP transport'ında tek bir MCP endpoint'i vardır. Client bu endpoint'e `GET` ve `POST` istekleri yapar; server gerektiğinde SSE akışı veya düz JSON yanıt dönebilir.

- `POST /mcp` — JSON-RPC request/response
- `GET /mcp` — server-to-client mesajlar veya SSE tabanlı akış, SDK ayarına göre

Claude veya başka bir host bu endpoint üzerinden konuşur. Sen standart bir web server deploy eder gibi deploy edersin.

> Not: Legacy HTTP + SSE hâlâ uyumluluk için görülebilir, ama yeni kurulumlarda Streamable HTTP tercih edilir.

## Minimal Streamable HTTP server (TypeScript)

MCP TypeScript SDK tarafında paket isimleri ve import yolları SDK major version'a göre değişebilir. Production'da version pinle ve official SDK örneklerindeki `simpleStreamableHttp` dosyasını baz al.

Kurulumda iki yaygın yol görebilirsin:

```bash
# Stabil v1 tarzı kurulum
npm install @modelcontextprotocol/sdk zod express

# Split-package/v2 tarzı kurulum kullanıyorsan ilgili official docs'a göre:
npm install @modelcontextprotocol/server @modelcontextprotocol/node zod express
```

Aşağıdaki örnek split-package import stilini gösterir. Eğer `@modelcontextprotocol/sdk` kullanıyorsan import path'leri farklı olacaktır; mantık aynı, kopyala-yapıştırdan önce SDK docs ile eşleştir.

```ts
import { randomUUID } from "node:crypto";

import express from "express";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

const app = express();
app.use(express.json());

const server = new McpServer({
  name: "my-remote-server",
  version: "1.0.0",
});

server.tool(
  "ping",
  "Returns pong",
  { message: z.string().optional() },
  async ({ message }) => ({
    content: [{ type: "text", text: `pong: ${message ?? "ok"}` }],
  })
);

const transport = new NodeStreamableHTTPServerTransport({
  sessionIdGenerator: () => randomUUID(),
});

await server.connect(transport);

app.all("/mcp", (req, res) => {
  void transport.handleRequest(req, res, req.body);
});

app.listen(3000, () => console.log("MCP server running on :3000/mcp"));
```

Stateless istiyorsan `sessionIdGenerator: undefined` kullan. Stateful kurulumda ise session'lar client'lar arası devamlılık ve yeniden bağlanma için işe yarar.

> Not: Çok client bağlanacaksa session davranışını ve proxy ayarlarını net düşün. SDK docs'taki `simpleStreamableHttp.ts` ve `simpleStatelessStreamableHttp.ts` örnekleri iyi referanstır.

Health endpoint de ekle:

```ts
app.get("/healthz", (_req, res) => {
  res.json({ ok: true });
});
```

Reverse proxy, container orchestrator veya uptime monitor MCP endpoint'ine JSON-RPC dışı health isteği atmasın; `/healthz` bunun için ayrı dursun.

## Dockerfile

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY dist/ ./dist/
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

Build adımı ayrıysa (`tsc`) multi-stage kullan:

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json tsconfig.json ./
COPY src/ ./src/
RUN npm ci && npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package*.json ./
RUN npm ci --omit=dev
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

## docker-compose.yml

```yaml
services:
  mcp-server:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

Caddy ile reverse proxy arkasına alıyorsan:

```
mcp.siteadresi.com {
    reverse_proxy mcp-server:3000
}
```

## Auth

Remote server'da auth olmalı. En basit yol bearer token:

```ts
app.use((req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (token !== process.env.MCP_SECRET) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }
  next();
});
```

`MCP_SECRET` env'den gelir, kod içine yazılmaz.

Bearer token sadece başlangıçtır. Production'a yaklaşınca şunları düşün:

- TLS zorunlu.
- Token rotation.
- Rate limit.
- IP allowlist veya private network.
- Per-client audit log.
- OAuth gerekiyorsa official MCP auth rehberine uygun akış.

Caddy arkasında header zorunlu kılmak istersen auth'u uygulamada yapmak daha nettir; reverse proxy sadece TLS, host routing ve rate limit katmanını üstlensin.

## Claude'a bağlama

### Claude Code (CLI)

```bash
claude mcp add my-server --transport http https://mcp.siteadresi.com/mcp
```

Header ile auth gerekiyorsa:

```bash
claude mcp add my-server \
  --transport http \
  --header "Authorization: Bearer TOKEN" \
  https://mcp.siteadresi.com/mcp
```

### claude.ai (Settings → Integrations)

claude.ai'de "Add custom integration" → URL gir → header ekle. Bu şekilde chat'te de tool'ların kullanılabilir hale gelir.

### .mcp.json (proje bazlı paylaşım)

```json
{
  "mcpServers": {
    "my-server": {
      "type": "http",
      "url": "https://mcp.siteadresi.com/mcp",
      "headers": {
        "Authorization": "Bearer ${MCP_SECRET}"
      }
    }
  }
}
```

Repo'ya commit edince ekipteki herkes aynı server'ı kullanır, token'ı `.env`'den alır.

## Deploy seçenekleri

| Seçenek | Açıklama |
|---|---|
| VPS (kendi sunucu) | Docker Compose + reverse proxy, tam kontrol |
| Railway / Render | `Dockerfile` varsa direkt deploy, hızlı başlangıç |
| Cloudflare Workers | Edge deploy, ama SDK transport uyumu ayrıca kontrol edilir |
| AWS Lambda | Stateless tool'lar için uygun, HTTP endpoint olarak düşünülür |

Basit başlangıç için VPS + Docker Compose yeterli.

## Operasyon checklist

| Kontrol | Neden |
|---|---|
| `/healthz` | Orchestrator MCP endpoint'ini bozarak sağlık kontrolü yapmasın |
| TLS | Remote MCP plain HTTP ile açılmasın |
| Auth | Tool'lar herkesin erişimine açık kalmasın |
| Rate limit | Yanlış client veya loop maliyeti patlatmasın |
| Log/audit | Hangi client hangi tool'u çağırdı görülsün |
| Session strategy | Stateful/stateless davranışı proxy ve scaling ile uyumlu olsun |
| Version pinning | SDK import path değişimleri deploy'u kırmasın |

## Ne zaman remote MCP server mantıklı?

- Aynı tool'u birden fazla proje veya kişi kullanacaksa.
- CI/CD pipeline'ından da erişim lazımsa.
- Tool'un ihtiyaç duyduğu credential'lar merkezi tutulacaksa (DB bağlantısı, API key vs).
- claude.ai chat'te de aynı tool'ları kullanmak istiyorsan (Claude Code dışı).

Sadece kendi makinen için kullanacaksan stdio daha basit, deploy gereksiz.

## Kaynaklar

- MCP HTTP transport spec: https://modelcontextprotocol.io/docs/concepts/transports
- TypeScript SDK örnekleri: https://github.com/modelcontextprotocol/typescript-sdk/tree/main/src/examples
- Claude Code MCP: https://docs.anthropic.com/en/docs/claude-code/mcp
- claude.ai integrations: https://support.claude.ai/hc/en-us/articles/custom-integrations
