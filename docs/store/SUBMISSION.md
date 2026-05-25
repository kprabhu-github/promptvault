# v1.0.0 First-Time Submission Checklist

## Pre-flight (do once)

- [ ] Pay $5 Chrome Web Store developer fee: https://chrome.google.com/webstore/devconsole
- [ ] Register as Edge Add-ons publisher (free): https://partner.microsoft.com/dashboard/microsoftedge

## Build artifact

```bash
npm run build
cd dist && zip -r ../promptvault.zip . && cd ..
```

Verify `promptvault.zip` is under 10 MB and includes `manifest.json` at the root.

## Capture 5 screenshots at 1280×800

Save to `docs/store/screenshots/01.png` through `05.png`:

1. Popup with 5 prompts visible (light mode)
2. Popup with same prompts in dark mode
3. Command palette overlay on chat.openai.com
4. Variable form with `{{topic}}` field
5. Options page with import/export visible

## Chrome Web Store submission

1. Go to https://chrome.google.com/webstore/devconsole/new-item
2. Upload `promptvault.zip`
3. Paste listing copy from `docs/store/chrome-listing.md`
4. Upload 5 screenshots
5. Privacy practices: select "No data collected"
6. Submit for review (typically 1–3 days)
7. After approval, capture `extension-id` from the URL → add as GitHub secret `CWS_EXTENSION_ID`

## Edge Add-ons submission

1. Go to https://partner.microsoft.com/dashboard/microsoftedge → New extension
2. Upload `promptvault.zip`
3. Paste listing copy from `docs/store/edge-listing.md`
4. Upload same 5 screenshots
5. Submit for review (typically 1–7 days)
6. After approval, capture `product-id` → add as GitHub secret `EDGE_PRODUCT_ID`

## Subsequent versions

Bump version in `package.json`, commit, then:

```bash
git tag v1.0.1
git push origin v1.0.1
```

The `release.yml` workflow handles the rest automatically.
