# Master Karakter WOPH

Final: `WOPH-Master-Karakter.jpeg`, 2400 × 5019 px, RGB JPEG.

Contains the existing vector WOPH logotype, the approved orange reading-Wopi app icon, and four characters with three poses each. This reference sheet does not replace application assets.

## Generation and assembly

Built-in imagegen generated transparent three-pose strips from the actual application references. HTML/Chromium assembled those strips with the original SVG logo and approved PNG icon; the final screenshot was exported directly as JPEG at quality 96. Existing sources remain unchanged.

Final prompt set:

- Shared direction: preserve each reference character's identity, proportions, eye shape, palette and signature clothing. Use the established softly volumetric children's-app rendering. Three separate full-body poses, consistent height/baseline, transparent background, clean cutout edges, no text or logos: friendly wave, learning with a book, delighted celebration. No cropped extremities or overlapping characters.
- Wopi: orange hedgehog professor; cream face/belly/paws, navy eyes, rounded orange quills, teal cropped jacket with yellow button, ivory bow tie. Middle pose holds an open book.
- Bipi: lavender rabbit; long floppy pink-lined ears, cream face/belly/paws, navy eyes, orange cross-body satchel with yellow button in every pose. Middle pose holds a closed orange picture book.
- Mimo: mint-green little bear; round cream-lined ears, cream face/belly/paws, navy eyes, yellow bandana. Middle pose holds an open yellow book. Targeted continuity correction keeps the bandana knot and tails on viewer-right in all three poses.
- Lumi: golden-yellow cat; pink inner ears and nose, cream face/belly/paws, navy eyes with subtle lashes, orange whisker marks, curved yellow tail, purple scarf with ends on viewer-right. Middle pose holds an open purple book.

References:

- `prototype/assets/woph-logotype.svg`
- `design/app-icon-options/professor-wopi-v1/pilihan-wopi-buku-512.png`
- `prototype/assets/wopi-professor-v1.webp`
- `prototype/assets/characters/bipi-animal-v1.webp`
- `prototype/assets/characters/mimo-animal-v1.webp`
- `prototype/assets/characters/lumi-animal-v1.webp`

Local assembly source: `master.html`. The four PNG strips are retained as editable source assets for this sheet.
