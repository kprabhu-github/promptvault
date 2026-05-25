# PromptVault

Local-first prompt library for ChatGPT, Claude, Gemini, and any text field on the web.

- Cmd+Shift+P (Mac) / Ctrl+Shift+P (Win) → fuzzy search → insert at cursor
- No account, no telemetry, no paywall on your prompts
- Variables: `{{topic}}`, `{{audience}}` filled inline before insert
- Import from AIPRM CSV export
- Open source, MIT

## Release setup

To enable the `release.yml` workflow, set these GitHub Actions secrets:

**Chrome Web Store** (one-time setup via https://developer.chrome.com/docs/webstore/using-api):
- `CWS_EXTENSION_ID`
- `CWS_CLIENT_ID`
- `CWS_CLIENT_SECRET`
- `CWS_REFRESH_TOKEN`

**Microsoft Edge Add-ons** (via https://learn.microsoft.com/microsoft-edge/extensions-chromium/publish/api/using-addons-api):
- `EDGE_PRODUCT_ID`
- `EDGE_CLIENT_ID`
- `EDGE_API_KEY`

To cut a release: `git tag v1.0.0 && git push origin v1.0.0` — the workflow builds, zips, and publishes to both stores.
