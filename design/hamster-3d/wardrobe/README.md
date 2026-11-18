CURRENT DIRECTION: illustrated 2D pet. See docs/MY-PET-2D-2026-11-02.md. The 3D wardrobe implementation below is historical; store purchases are paused pending 2D layers.

# WOPH pet wardrobe — 2 November 2026

My Discovery Stickers becomes My Pet and retains the existing book/123 artwork. The rounded-square Stickers shortcut becomes Store. New learning sessions award coins instead of stickers; older saved sticker data is retained.

36 separate wearable GLBs and 36 PNG thumbnails share one canonical hamster body: 8 shirts, 6 bottoms, 4 outfits, 4 neck accessories, 4 head accessories, 4 glasses, 5 bags, 1 charm.

Mint tee: free. Other shirts/bottoms: 5–15 coins. Complete outfits: 15–20. Neck/head accessories and charm: 5. Glasses: 10. Bags: 10–15.

Each completed supported learning session earns 5 coins once. Assisted practice qualifies. Wrong answers do not consume coins. Wallet, ownership and clothing are saved locally per child profile. No cash purchases or cloud sync.

Store supports try-on before purchase; insufficient funds disable purchase. Owned items can be worn or removed. Complete outfits replace shirts/bottoms. Removing a bag removes its charm. Head-mounted goggles replace hats. Boy/girl labels share the same body and catalog; all clothing is available to everyone.

## Quality status
These are initial static modular geometry models, not final production character art. Earlier generated outfit PNGs remain art-direction references; these meshes do not match their visual fidelity. Artist review is needed for silhouette, textures, clipping, animation and actual Android performance. There is no skeletal rig. Feeding, sleep, washing and play are not implemented by this wardrobe work.

Browser checks covered earning, buying, equipping, persistence, try-on, insufficient funds and orbit. Layout was checked at 390 and 320 pixels. No new APK was built or tested for this change.

## Sources
Runtime: prototype/wardrobe-{core,3d,player}.js and wardrobe-player.css.
Assets: prototype/assets/wardrobe. Catalog: catalog-v2.json.
Geometry generator: scripts/build-wardrobe-assets.py; it requires the repository source hamster GLB.
Renderer: Google model-viewer 4.4.0, vendored for offline loading from https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js . Project license: https://github.com/google/model-viewer/blob/v4.4.0/LICENSE . License and bundled notices are retained under prototype/assets/vendor.

