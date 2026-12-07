# Подключение Skills

Источник: .ai-core/academy/skills. Codex использует .agents/plugins/marketplace.json и манифест .codex-plugin/plugin.json; Claude Code — .ai-core/.claude-plugin/marketplace.json и .claude/settings.json. В Claude Code CLAUDE.md импортирует корневой AGENTS.md.

Codex: добавьте локальный marketplace проекта в интерфейсе плагинов, установите babylon-academy и проверьте список доступных skills (например, curriculum-architect). Claude Code: подтвердите доверие проекту, проверьте /plugin и доступность /babylon-academy:curriculum-architect. При необходимости добавьте marketplace вручную командой /plugin marketplace add ./.ai-core и установите babylon-academy@babylon-academy-local. После изменения skills перезагрузите плагины или сессию. Если автоматическое обнаружение не работает, читайте SKILL.md напрямую.

Справка: https://developers.openai.com/plugins/build/plugins и https://code.claude.com/docs/en/plugins. Реальная загрузка в обоих клиентах ещё не проверена.
