import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  integrations: [
    starlight({
      title: 'AI-Native Dev Hazırlık',
      description: 'Claude Code, MCP, Skills, Hooks ve agentik yazılım geliştirme çalışma rehberi.',
      social: [
        {
          icon: 'github',
          label: 'Workspace',
          href: 'https://developers.openai.com/',
        },
      ],
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Başlangıç',
          items: [{ label: 'Çalışma Planı', slug: 'index' }],
        },
        {
          label: 'Temeller',
          items: [
            { label: 'Kavram Haritası', slug: '01-kavram-haritasi' },
            { label: 'LLM Nasıl Çalışır?', slug: '09-llm-calisma-egitim' },
            { label: 'Context Hijyeni', slug: '19-context-hijyeni-maliyet' },
            { label: 'AI-Native Developer', slug: '10-ai-native-developer' },
            { label: 'Prompting', slug: '18-prompting-agent-ai' },
            { label: 'Multi-Agent Orchestration', slug: '16-multi-agent-orchestration' },
            { label: 'Yaygın Modeller', slug: '13-yaygin-modeller-ve-secim' },
            { label: 'Framework Haritası', slug: '35-framework-haritasi' },
            { label: 'Gemini ve Gemma', slug: '21-gemini-gemma-ekosistemi' },
            { label: 'Hızlı Tekrar', slug: '07-hizli-tekrar-ai-claude-framework' },
          ],
        },
        {
          label: 'Pratik Workflow',
          items: [
            { label: 'Agent ile Projeye Başlama', slug: '11-agent-ile-projeye-baslama' },
            { label: 'Devam Eden Projede LLM', slug: '12-devam-eden-projede-llm' },
            { label: 'Tool Rulesets', slug: '20-tool-rulesets-config-folders' },
            { label: 'Hazır MCP ve Skills', slug: '14-hazir-mcp-skills-ekosistemi' },
            { label: 'MCP Server Host Etme', slug: '22-mcp-server-hosting' },
            { label: 'Terminal Agent Araçları', slug: '23-terminal-agent-araclari' },
            { label: 'IDE-First Araçlar', slug: '24-ide-first-araclari' },
            { label: 'Local Terminal Araçları', slug: '25-local-terminal-araclari' },
            { label: 'Cloud-First Terminal', slug: '26-cloud-first-terminal-araclari' },
            { label: 'Vendor IDE Araçları', slug: '27-vendor-ide-araclari' },
            { label: 'Plugin IDE Araçları', slug: '28-plugin-tabanli-ide-araclari' },
            { label: 'Codex Skill Örneği', slug: '17-codex-skill-ornegi' },
          ],
        },
        {
          label: 'Claude & Codex',
          items: [
            { label: 'Claude Code', slug: '02-claude-code-mcp-skills-hooks-agents' },
            { label: 'OpenAI/Codex Karşılıkları', slug: '03-openai-codex-karsiliklari' },
          ],
        },
        {
          label: 'IDE Görevi',
          items: [
            { label: 'MCP Tool Yazma', slug: '04-mcp-tool-yazma' },
            { label: 'Quality Guard Playbook', slug: '05-quality-guard-playbook' },
          ],
        },
        {
          label: 'Kalite & Güvenlik',
          items: [
            { label: 'LLM Eval & Testing', slug: '29-llm-eval-testing' },
            { label: 'LLM Güvenliği & OWASP', slug: '30-llm-guvenlik-owasp' },
          ],
        },
        {
          label: 'Production Guardrails',
          items: [
            { label: 'Production Guardrails', slug: '31-production-guardrails' },
            { label: 'Observability & Tracing', slug: '32-observability-tracing' },
            { label: 'CI/CD & Git Entegrasyonu', slug: '33-ci-cd-git-entegrasyonu' },
            { label: 'Model Routing & Cost Optimization', slug: '34-model-routing-cost-optimization' },
          ],
        },
        {
          label: 'Mülakat',
          items: [
            { label: 'Senaryo Cevap Şablonları', slug: '06-senaryo-cevap-sablonlari' },
            { label: 'Soru Cevap Pratik Seti', slug: '15-soru-cevap-pratik-seti' },
            { label: 'Mülakat Simülasyonu', slug: '36-mulakat-simulasyonu' },
            { label: 'Sınav Günü Checklist', slug: '08-sinav-gunu-checklist' },
          ],
        },
      ],
    }),
  ],
});
