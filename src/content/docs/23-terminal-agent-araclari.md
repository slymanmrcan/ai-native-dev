---
title: "23 - Terminal Agent Araçları"
description: "Terminal-first agent araçlarını local, cloud-first, repo kontrolü, güvenlik ve çalışma döngüsü açısından sınıflandırır."
---

Terminal-first araçlarda ana yüzey editör değil terminaldir. Bu ayrım önemlidir çünkü terminal agent'ı repo dosyalarını, test komutlarını, shell çıktısını, git durumunu ve bazen MCP server'larını aynı döngü içinde kullanır.

Bu sayfa iki alt sınıfa giriş yapar:

- [Local terminal araçları](./25-local-terminal-araclari/)
- [Cloud-first terminal akışları](./26-cloud-first-terminal-araclari/)

## Zihinsel model

Terminal agent'ı "chatbot" gibi değil, repo üzerinde çalışan kontrollü bir yardımcı süreç gibi düşün:

```text
hedef -> repo okuma -> plan -> küçük diff -> test/verify -> rapor
```

İyi terminal workflow'unda agent her adımda kanıt üretir:

- Hangi dosyaları okudu?
- Ne değiştirdi?
- Hangi komutu çalıştırdı?
- Test sonucu ne?
- Nerede emin değil?

Bu sorulara cevap vermeyen terminal agent akışı, pratikte sadece uzun prompt yazmaktır.

## Local ve cloud ayrımı

| Kriter | Local terminal agent | Cloud-first agent |
| --- | --- | --- |
| Çalışma yeri | Senin makinen veya local dev container | Hosted sandbox / uzak worktree |
| Repo erişimi | Local filesystem | Bağlanmış repo, branch veya cloud workspace |
| Geri bildirim | Anlık terminal çıktısı | Task status, diff, PR, summary |
| Güçlü taraf | Hızlı küçük diff, lokal test, shell kontrolü | Uzun görev, paralel iş, arka plan çalışma |
| Risk | Local secret/context sızıntısı, fazla shell yetkisi | Sandbox farkı, branch/PR review ihtiyacı |
| En iyi kullanım | "Bu bug'ı incele, küçük fix yap, test çalıştır" | "Bu modülü refactor et, PR aç, sonucu review'a getir" |

## Hangi durumda hangisi?

| Senaryo | Daha doğru sınıf | Neden |
| --- | --- | --- |
| Lokal DB, local env, hızlı test döngüsü | Local terminal | Agent gerçek runtime'a yakın çalışır. |
| Büyük migration, çok dosyalı refactor | Cloud-first | Uzun görev arka planda yürür, PR üzerinden review edilir. |
| Secret içeren prod-like ortam | Local ama dar izinli | Secret'ı cloud workspace'e taşımadan çalışabilirsin. |
| Çoklu task veya paralel araştırma | Cloud-first | İşleri bağımsız branch/task olarak bölebilirsin. |
| Öğrenme ve adım adım takip | Local terminal | Her komutu ve sonucu anlık görürsün. |

## Terminal agent prompt'u nasıl verilir?

Kötü prompt:

```text
Projeyi düzelt.
```

Daha iyi prompt:

```text
Bu repo için önce read-only analiz yap.

Hedef:
- Login sonrası redirect bazen yanlış sayfaya gidiyor.

Bak:
- auth route/controller
- session middleware
- frontend redirect logic
- ilgili testler

Sınırlar:
- Şimdilik dosya değiştirme.
- Tahmin değil, dosya ve satır kanıtı ver.

Çıktı:
- root cause adayları
- en küçük fix planı
- çalıştırılacak testler
```

Terminal agent ile iyi sonuç almak için prompt'un içinde görev, sınır, doğrulama ve çıktı formatı net olmalı. Bu konu [Prompting: Claude, Codex ve Diğer Modeller](./18-prompting-agent-ai/) sayfasında daha detaylı işlenir.

## Minimum güvenlik ayarı

Terminal agent'a shell ve dosya sistemi veriyorsan başlangıç kuralı şu olmalı:

- Önce read-only analiz.
- Sonra küçük ve açıklanabilir diff.
- Destructive komut yok.
- Secret dosyaları context dışı.
- Test/verify komutu açık.
- Final raporda değişen dosya ve komut sonucu var.

Bu kurallar local agent için de cloud task için de geçerli. Fark sadece yetkinin nerede uygulandığıdır.

## Sık karıştırılan durumlar

| Karışıklık | Doğru okuma |
| --- | --- |
| "Terminalde başlıyor, o zaman localdir" | Terminal sadece kontrol yüzeyi olabilir; asıl iş cloud'da yürüyebilir. |
| "Cloud agent terminal agent değildir" | Terminalden başlatılan ama cloud'da çalışan akış yine terminal-first olabilir. |
| "IDE plugin terminal agent'ın yerini tutar" | IDE plugin hızlı yardım verir; terminal agent repo/test/shell döngüsünde daha derin çalışır. |
| "Model güçlü ise workflow önemsiz" | Güçlü model kötü izin, kötü prompt ve test eksikliğini telafi etmez. |

## Okuma sırası

1. Lokal ve shell ağırlıklı çalışacaksan [Local Terminal Araçları](./25-local-terminal-araclari/) ile devam et.
2. Uzak sandbox, background task veya PR tabanlı akış istiyorsan [Cloud-First Terminal Akışları](./26-cloud-first-terminal-araclari/) sayfasına geç.
3. Editör merkezli deneyim istiyorsan [IDE-First Araçlar](./24-ide-first-araclari/) tarafına bak.

## Bağlantılar

- [IDE-First Araçlar](./24-ide-first-araclari/)
- [Context Hijyeni ve Maliyet](./19-context-hijyeni-maliyet/)
- [Tool Rulesets ve Config Folderları](./20-tool-rulesets-config-folders/)
- [Claude Code](./02-claude-code-mcp-skills-hooks-agents/)
- [OpenAI/Codex Karşılıkları](./03-openai-codex-karsiliklari/)
