# PromptVault — Chrome Web Store listing

## Name
PromptVault — Local Prompt Library for ChatGPT, Claude & Gemini

## Summary (132 chars max)
Save, search, and insert AI prompts on any site. No account. No tracking. Your prompts stay yours.

## Description
**PromptVault is a local-first prompt library.** No account. No telemetry. No paywall on the prompts you create.

### What it does
- Press **Cmd+Shift+P / Ctrl+Shift+P** on any page to search and insert prompts
- Use **{{variables}}** for placeholders, filled inline before insert
- **Folders + tags** to organize a growing library
- **Import from AIPRM** CSV exports in one click — migrate in 90 seconds
- **Export to JSON** any time — your data is always yours
- **Dark mode** auto-matches your system

### Why we built it
The most popular prompt managers paywall basic features, hijack the ChatGPT UI, or won't let you cancel.
PromptVault does one thing well: manage your prompts, locally, fast.

### Privacy
We collect nothing. No analytics. No telemetry. No network calls.
All prompts live in your browser's IndexedDB. Read the source on GitHub.

## Category
Productivity

## Permissions justification
- `storage`: store prompts in IndexedDB
- `contextMenus`: "Save as prompt" right-click option
- `activeTab`: insert text into the field you have focused
- `scripting`: read the focused field's content for the save action
- `commands`: the hotkey to open the palette

No host permissions are requested. PromptVault has no servers.

## Single-purpose justification
This extension exists for one purpose: helping users save and reuse AI prompts. All features serve this single goal.
