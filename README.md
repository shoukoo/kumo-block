# Kumo Block 🕷️

蜘蛛 (kumo) is Japanese for spider. Kumo Block is a Firefox/Zen extension that blocks distracting sites for a chosen time ("lockdown").

## Develop

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and pick `manifest.json`.
3. After you edit a file, click **Reload** there.

```sh
npm install
npm run lint    # check the manifest and code
npm run build   # creates dist/kumo-block-<version>.xpi
```

## Install permanently

### Zen: unsigned

Zen allows unsigned add-ons once signature checks are off.

1. Go to `about:config` and set `xpinstall.signatures.required` to `false`.
2. Run `npm run build`.
3. Go to `about:addons`, click ⚙, then **Install Add-on From File…**, and pick `dist/kumo-block-<version>.xpi`.

This turns signature checks off for **all** add-ons, not only Kumo Block.

### Firefox or Zen: signed (unlisted on AMO)

1. Create API keys at https://addons.mozilla.org/developers/addon/api/key/
2. Run:
   ```sh
   WEB_EXT_API_KEY=... WEB_EXT_API_SECRET=... npm run sign
   ```
3. Install the signed `.xpi` from `dist/` as in step 3 above.

Bump `version` in `manifest.json` before each new build you install or sign.
