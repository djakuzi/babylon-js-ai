---
slug: /project/agents/setup
---

# Подключение Skills

Источник: .ai-core/academy/skills; области применения — .ai-core/skill-ownership.json. Исторический plugin ID и marketplace ID сохраняются для совместимости, несмотря на название 3D Academy. Codex использует .agents/plugins/marketplace.json и манифест .codex-plugin/plugin.json; Claude Code — .ai-core/.claude-plugin/marketplace.json и .claude/settings.json. В Claude Code CLAUDE.md импортирует корневой AGENTS.md.

Codex: добавьте локальный marketplace проекта в интерфейсе плагинов, установите babylon-academy и проверьте список доступных skills (например, curriculum-architect). Claude Code: подтвердите доверие проекту, проверьте /plugin и доступность /babylon-academy:curriculum-architect. При необходимости добавьте marketplace вручную командой /plugin marketplace add ./.ai-core и установите babylon-academy@babylon-academy-local. После изменения skills перезагрузите плагины или сессию. Если автоматическое обнаружение не работает, читайте SKILL.md напрямую.

Справка: https://developers.openai.com/plugins/build/plugins и https://code.claude.com/docs/en/plugins. Реальная загрузка в обоих клиентах ещё не проверена.

## Автоматический контроль

`npm test` в apps/academy проверяет наличие 12 канонических SKILL.md, совпадение имён с каталогами, обязательные метаданные, существование ссылок на канонические правила, единственного владельца каждого skill, существование курса и его AGENTS.md и согласованность локальных marketplace/manifest/settings. Это проверка структуры репозитория, не имитация загрузки в Codex/Claude Code. Реальную активацию необходимо подтвердить в соответствующем клиенте.
