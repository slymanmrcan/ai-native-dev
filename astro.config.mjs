import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  integrations: [
    starlight({
      title: 'AI-Native Field Guide & Harness',
      description:
        'Coding agent failure modes, çalışan guardrail/hook tarifleri, brownfield refactor protokolü ve multi-tool config sync CLI.',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/slymanmrcan/ai-native-dev',
        },
      ],
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Başlangıç',
          items: [{ label: 'Genel Bakış', slug: 'index' }],
        },
        {
          label: '1. Agent Failure Modes',
          items: [
            { label: 'Patlama Kataloğu', slug: 'failure-modes' },
            { label: 'Reward Hacking & Kapsam Kayması', slug: 'failure-modes/reward-hacking-ve-kapsam-kaymasi' },
            { label: 'Context Rot, Loop & Injection', slug: 'failure-modes/context-rot-loop-ve-injection' },
          ],
        },
        {
          label: '2. Guardrail Cookbook',
          items: [
            { label: 'PreToolUse & Loop-Safe Stop Hook', slug: 'cookbook/hooks' },
            { label: 'PR Anti-Cheat & Context Audit', slug: 'cookbook/diff-ve-context-denetimi' },
            { label: 'Güvenli Stdio MCP Server', slug: 'cookbook/guvenli-mcp-server' },
          ],
        },
        {
          label: '3. Legacy / Brownfield',
          items: [
            { label: '5 Adımlı Brownfield Protokolü', slug: 'brownfield/protokol' },
            { label: 'Vaka Çalışması: Checkout API', slug: 'brownfield/vaka-calismasi' },
          ],
        },
        {
          label: '4. Multi-Tool Harness',
          items: [
            { label: 'Tek Kaynaklı Config Mimarisi', slug: 'harness/mimari' },
            { label: 'harness-sync CLI & CI Kapısı', slug: 'harness/cli-ve-ci' },
          ],
        },
      ],
    }),
  ],
});
