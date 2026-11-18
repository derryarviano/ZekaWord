ANIMATION UPDATE (3 November 2026): one immutable body/head plus registered eye/mouth overlays replaces whole-character sprite-frame switching. See docs/PREVIEW-APK-2026-11-03.md.

# WOPH: store art and worn puppet parts — 3 November 2026

Each of the 36 items now has two independent visual representations:

- Store: the existing isolated item icon, referenced by item.image.
- On the hamster: newly drawn on-body art, referenced by item.worn.front, with optional item.worn.back (straps) and item.worn.arms (foreground limb occlusion).

The worn originals were generated with built-in imagegen using the bare registered hamster, the individual product design and an approved dressed-torso construction reference. They were not produced by enlarging the store icons. Exact prompt set: worn-prompts.json. Original outputs: worn-masters. Registered transparent PNG parts: worn-png. Runtime transparent WebP parts: prototype/assets/pet-2d/wardrobe/worn. Catalog metadata: worn-catalog.json.

There are 36 front pieces, 12 foreground-arm pieces and 5 strap pieces, plus two avatar masks. Some torso pieces include the exposed furry forearms and paws as part of the dressed puppet construction, so cuffs and hands remain connected. Four lower-body pieces contain feet; the original bare feet are masked when one of those is selected. Other lower garments preserve the original feet.

Order: lower garment, outfit/top, straps, neck accessory, fitted foreground arms, animated original head, bag pouch/charm, hat and glasses. The original head is drawn through a mask to preserve blinking, sleeping and eating without collars covering the face. Cloth folds and contact shading are painted into the worn artwork. No 3D runtime is involved.

Registration uses the purpose-drawn on-body silhouette on a canonical 512x768 canvas. The two clear spectacle openings are detected and aligned to the actual eye centers (231,180) and (354,165). Store thumbnails are never used by the worn renderer; missing worn art is an error rather than a fallback to a product icon.

Preparation: scripts/prepare-worn-wardrobe.cjs. Visual review: scripts/review-worn-wardrobe.cjs. Review artifacts: artifacts/wardrobe-worn. The older icon-fitted layers remain archived and are no longer used by the avatar renderer.

Validation: all 28 JavaScript test files passed, including asset separation, part ordering, file dimensions and eye registration. All 36 single-item states and four mixed outfits were rendered for visual review. Browser checks confirmed that clicking a store item uses a distinct worn file, that shirt/pants layering loads correctly, that insufficient balance disables buying, and that the store fits 390px portrait and 1024px landscape widths without horizontal overflow. Real Android device review and testing every possible combination remain future work. No APK was built.
