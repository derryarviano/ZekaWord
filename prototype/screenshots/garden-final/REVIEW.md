# Garden and original character review

18 October 2026.

Used the saved wopi.png, bipi.png and garden.png assets. Replaced the rough SVG Wopi on all five screens. Home uses a layered storybook garden, drifting clouds, two slowly moving leaves and restrained character motion. Reduced-motion preference disables these movements. These are CSS animations of existing artwork, not new frame-by-frame character animation.

Pass 1: captured all five screens at 390 × 844. Checked the garden composition, character proportions and readability of the learning screens. The greeting bubble floated too far from Wopi; moved it closer in pass 2. Kept the garden out of question screens to retain focus.

User flagged the inaccurate logotype during this work. Replaced invented letter geometry with vector contours traced from design/woph-logo/07-challenger-mascot.png. Retained the original four letter silhouettes, negative-space ampersand and by zeka. SVG contains vector paths only, no bitmap crop or font dependency. Added asset versions because the browser was retaining an old SVG.

Pass 2: captured all five screens again. Measurements show no overflow at 390 × 844, loaded fonts, and controls at least 72 × 72. Tested Home → choose a → phonics → matching → reward → Home. Wrong choice leaves Continue disabled; correct choice unlocks it. No browser warnings or errors were reported. This verifies prototype behavior, not child usability or final Android performance.

Visual limitation: the source raster logo has hand-drawn irregularities, which the contour trace retains. High-resolution paths can be further manually polished if a mechanically smooth master is wanted. The saved character artwork also has soft shading; this update follows the user's explicit request to use those approved images.
