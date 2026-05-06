import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  integrations: [
    starlight({
      title: 'AI-Native Dev Hazirlik',
      description: 'Claude Code, MCP, Skills, Hooks ve agentik yazilim gelistirme calisma rehberi.',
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
          label: 'Baslangic',
          items: [{ label: 'Calisma Plani', slug: 'index' }],
        },
        {
          label: 'Temeller',
          items: [
            { label: 'Kavram Haritasi', slug: '01-kavram-haritasi' },
            { label: 'LLM Nasil Calisir?', slug: '09-llm-calisma-egitim' },
            { label: 'Context Hijyeni', slug: '19-context-hijyeni-maliyet' },
            { label: 'AI-Native Developer', slug: '10-ai-native-developer' },
            { label: 'Prompting', slug: '18-prompting-agent-ai' },
            { label: 'Multi-Agent Orchestration', slug: '16-multi-agent-orchestration' },
            { label: 'Yaygin Modeller', slug: '13-yaygin-modeller-ve-secim' },
            { label: 'Gemini ve Gemma', slug: '21-gemini-gemma-ekosistemi' },
            { label: 'Hizli Tekrar', slug: '07-hizli-tekrar-ai-claude-framework' },
          ],
        },
        {
          label: 'Pratik Workflow',
          items: [
            { label: 'Agent ile Projeye Baslama', slug: '11-agent-ile-projeye-baslama' },
            { label: 'Devam Eden Projede LLM', slug: '12-devam-eden-projede-llm' },
            { label: 'Tool Rulesets', slug: '20-tool-rulesets-config-folders' },
            { label: 'Hazir MCP ve Skills', slug: '14-hazir-mcp-skills-ekosistemi' },
            { label: 'Codex Skill Ornegi', slug: '17-codex-skill-ornegi' },
          ],
        },
        {
          label: 'Claude & Codex',
          items: [
            { label: 'Claude Code', slug: '02-claude-code-mcp-skills-hooks-agents' },
            { label: 'OpenAI/Codex Karsiliklari', slug: '03-openai-codex-karsiliklari' },
          ],
        },
        {
          label: 'IDE Gorevi',
          items: [
            { label: 'MCP Tool Yazma', slug: '04-mcp-tool-yazma' },
            { label: 'Quality Guard Playbook', slug: '05-quality-guard-playbook' },
          ],
        },
        {
          label: 'Mulakat',
          items: [
            { label: 'Senaryo Cevap Sablonlari', slug: '06-senaryo-cevap-sablonlari' },
            { label: 'Soru Cevap Pratik Seti', slug: '15-soru-cevap-pratik-seti' },
            { label: 'Sinav Gunu Checklist', slug: '08-sinav-gunu-checklist' },
          ],
        },
      ],
    }),
  ],
});
