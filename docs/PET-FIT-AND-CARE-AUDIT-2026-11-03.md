# Pet wardrobe and care audit — 3 November 2026

User paused AAB preparation for this audit. No APK/AAB, server deployment or Play upload performed.

## Wardrobe findings and changes
Audited 36 items: 8 tops, 6 bottoms, 4 outfits, 4 neck accessories, 4 head accessories,
4 glasses, 5 bags and 1 charm. Checked individual fittings and 8 complete outfit combinations
in the browser; 4 additional bare-body/accessory combinations are available in the review page.

- Backpacks previously used front-pouch layering, producing a large bag over the belly and detached
  strap fragments. Pack now renders behind the body, with separately fitted rounded straps over
  clothing and beneath paws. Three new native SVG strap assets share the 512x768 stage.
- Satchels are scaled around the shoulder attachment, with front and back pieces transformed together.
  Charms inherit the selected bag's transform instead of floating at the old fixed position.
- Fixed responsive stage ratio: width and height remain 2:3, including narrow containers. Body,
  clothing and facial overlays stay registered. Idle/sleep/eat wearable DOM rectangles matched.
- Glasses keep their existing eye registration; headwear/goggles and outfit/top/bottom exclusions
  remain enforced. Store artwork and worn artwork remain separate. Original masters retained.
- Shared sprite renderer now serves both the app and audit gallery, removing an independent QA
  assembly that could conceal real runtime errors. Original standalone review script was updated.

Evidence: artifacts/pet-fit-audit/all-36-items.jpg, combinations-idle.jpg, combinations-sleep.jpg,
combinations-eating.jpg, before-four-outfits.png; current contact sheets under artifacts/wardrobe-worn.
Gallery: /pet-fit-review.html. It never buys, equips or modifies real profiles.

## Requested care changes
Only carrot remains as food, costing the existing 2 earned coins. Correct mouth drop restores
20 stamina and 30 fullness up to 100. Outside drops, full tummy, sleep or insufficient coins do
not consume coins. A tap-select then tap-pet alternative is retained; pointer dragging is primary.

Greens control replaced by a free soft ROUND grooming brush. Native dirt elements are separate
from the immutable hamster art. Anchors: cheek (157,275), paw (190,424), ear (130,75) on 512x768.
If headwear covers the ear, the third spot uses the exposed other cheek (420,270). Dirt renders
above facial animation/clothes but below headwear/glasses, preserving existing alpha layering.

Dirt begins after 6 hours without a completed brushing, increases at 12 and 18 hours, caps at three
spots and is cosmetic. There is no offline stamina/hunger penalty or illness. Existing pets start
with a clean timestamp on first migration. Each spot needs four deliberate directional passes;
stationary contact and a single pass cannot clean it. Partial passes fade a spot gradually.
Finishing all spots saves lastBrushedAt per child, freely. Interrupted partial gestures remain in
this visit; only completed care is persisted. Clock rollback never produces negative dust levels.

Sleep changes lighting and adds a subtle moon over the SAME session scene; wake restores daylight.
No scene re-selection occurs on feed, brush, wardrobe redraw or sleep/wake. Action dock keeps
carrot/brush/rest within reach of the mouth target on mobile; controls do not cover the feet.

## Verification
- Native browser pointer drags: wrong carrot drop preserved 20 synthetic coins/fullness40;
  correct mouth drop resulted in 18 coins, stamina65 and fullness70.
- Native brushing: one pass left visible dirt; four passes removed each spot; after all three
  spots there were zero dirt/ghost elements and coins remained18.
- Sleep/wake used the same picnic-park scene URL before and after, with both visual states checked.
- All manipulation tests used the synthetic in-memory care review, not the user's wallet. Original
  account retained8coins and its Sky tee. No purchases were performed during audit.
- 33 JavaScript test files passed in isolated processes; 52 backend regression tests plus a separate care-timestamp backup test passed.
- Additional test page: /pet-care-review.html, both EN/ID. QA pages excluded from APK preview packing.
- New care narration generated locally in both languages: 1,695 total material speech keys now.
  These remain PREVIEW voices; the Indonesian noncommercial-source blocker is still unresolved.
- Phone/tablet gallery checks found 2:3 ratios and no horizontal overflow. Physical Android gesture
  and touch-cancel tests remain necessary before a release candidate.

## New image asset
Built-in imagegen skill, no CLI fallback. Master: design/pet-ux/round-soft-brush-v1.png.
Runtime: prototype/assets/pet-2d/controls/brush-v1.webp. The hamster/clothing images were not repainted;
wardrobe corrections use code-native layer ordering, transforms and editable SVG straps.

Final brush prompt:
Create ONE polished production inventory illustration for WOPH, a preschool pet-care app. A very soft
ROUND pet grooming brush, with a circular mint-green cushioned head, a dense domed circle of short
fluffy ivory bristles visible from a friendly three-quarter angle, and a short rounded honey-colored
wooden handle. The brush is gentle and tactile, inviting for ages 2–5, no sharp corners, not rectangular,
not square, not a slicker brush, no metal pins. Premium warm semi-3D rendered storybook toy style,
subtle soft volume and clean highlights, matching a cute warm realistic-cartoon hamster game. One
isolated brush, fully visible and centered, generous transparent padding, true transparent background,
no scene, no hands, no hamster, no words, no border, no logos. Readable silhouette as a 72px touch icon.
The ROUND soft bristle head is the main emphasis.
