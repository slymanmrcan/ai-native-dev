---
description: "API route boundary validation, consistent error shapes, and backward compatibility"
globs: "src/routes/**"
---

- Her yeni veya değişen route girişinde explicit schema/input doğrulaması olmalı.
- Mevcut HTTP status code ve JSON error kontratını (`{ error: { code, message } }`) kırma.
- Stack trace veya dahili hata mesajı client response'una asla sızmamalı.
