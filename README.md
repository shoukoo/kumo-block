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
2. Run `cp .env.example .env` and fill in the keys. `.env` is gitignored.
3. Run `npm run sign`.
4. Install the signed `.xpi` from `dist/` as in step 3 above.

## Publish to addons.mozilla.org (listed)

With `.env` set up as above:

```sh
npm run publish
```

- This uploads the extension for public listing, using `store/amo-metadata.json` (summary, category, license).
- It returns right after the upload; Mozilla's review can take hours or days. Check its status in the Developer Hub.
- Add the icon (`store/kumo-block-128.png`), a description and screenshots in the Developer Hub.
- For updates, bump `version` in `manifest.json` and run `npm run publish` again.

### All in one

```sh
npm run release            # release the current version
npm run release -- 0.2.0   # bump to 0.2.0 first
```

This checks that `.env` exists and the working tree is clean, optionally bumps and commits the version, then lints, builds and publishes, and tags `v<version>`.

Bump `version` in `manifest.json` before each new build you install or sign.
