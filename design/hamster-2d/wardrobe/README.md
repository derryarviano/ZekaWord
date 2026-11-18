LATEST: Separate newly drawn worn art is now active. See design/hamster-2d/wardrobe/WORN-README.md for current construction and files. Older icon-fitted layers described below are archived.

# WOPH — 36 separate illustrated wardrobe assets

Created with the built-in imagegen tool, using the existing illustrated hamster as anatomy reference and the mint tee as texture/lighting reference. Exact generation prompts are preserved in generation-prompts.json. No 3D renderer is used by this wardrobe.

Contents: 8 shirts/vests/cardigans, 6 bottoms/skirts, 4 complete outfits/dresses, 4 neck accessories, 4 head accessories, 4 glasses, 5 bags, 1 bag charm. Each item has its own original PNG master, registered transparent PNG layer, optimized transparent WebP layer and separate PNG shop thumbnail.

Canonical canvas: 512 × 768. Keep every layer at the same size and origin when stacking; do not independently center or crop registered layers. Icons may be cropped for presentation. Depth order: bottom, complete outfit, top, neck, bag, charm, head, glasses, original foreground paws. The forearm occlusion layer restores source hamster fur/hands in front of the garments. Glasses have individually adjusted registration; blue frames also have a pose correction. The four combined pictures are demonstrations only, not the delivery format of the individual items.

The Store now supports illustrated try-on, purchase with earned coins, wearing/removing owned items and persistence. A complete outfit replaces top and bottom. Unpurchased try-on does not change ownership or balance. Glasses cost 10 coins; neck/head accessories/charm 5; bags 10–15; clothes vary 5–20, with the mint tee free. Existing per-profile wallets and ownership remain intact.

Application files: prototype/assets/pet-2d/wardrobe (36 WebP layers, 36 PNG icons, paws-front.webp). Original PNGs: design/hamster-2d/wardrobe/masters. Registered PNGs: design/hamster-2d/wardrobe/layers-png. Catalog and fitted rectangles: catalog.json. Preparation script: scripts/prepare-wardrobe-2d.cjs. Review compositions: scripts/review-wardrobe-2d.cjs. Master artwork remains unchanged; delivery preparation trims padding, fits to the canonical canvas and preserves transparency.

Checks: all 36 registered files have alpha and the correct canvas; each thumbnail is separate; try-on conflict rules and render order are tested. Four combinations were reviewed visually, with corrections to glasses and foreground arms. Browser checks covered garment try-on, replacement of the existing shirt by a dress, insufficient-balance disabling, image loading, and no horizontal overflow at 390 and 320 pixels. Review remains necessary on real Android hardware and for unusual combinations. No APK was built in this session.
