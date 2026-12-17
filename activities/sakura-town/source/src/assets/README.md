# Title character portraits

`character-portraits.webp` is a transparent 2172 × 724 WebP atlas. Each 724 × 724
column is one portrait, in the same order as the character buttons and models:

| Column | Character | User-supplied model reference |
| --- | --- | --- |
| Left | 遥 / `009` | `G-009.jpg` |
| Middle | 澪 / `005` | `G-005-03.jpg` |
| Right | 花音 / `003` | `G-003-01.jpg` |

The built-in imagegen tool generated the atlas from those three references with
`transparent_background: true`. The UI crops its columns using CSS background
positions; the planet is the existing live scene, not part of this image.
Original model attribution remains in `public/models/unfallen/README.md`.

Generation prompt:

```text
Use case: identity-preserve.
Asset type: production-ready horizontal portrait sprite atlas for an existing Japanese cozy game's character-selection UI. A single image with THREE EXACTLY EQUAL WIDTH COLUMNS edge to edge, landscape ratio 3:1, each column a square portrait tile, transparent background throughout. No gutters, no divider lines, no frames, no labels, no text, no watermarks.
Image 1 reference is the left character G-009: faithful young masculine VRoid anime face, short BLACK hair with middle part and cheek-length strands, reddish brown eyes, pale skin, reserved calm expression, black high stand collar, modern BLACK and GRAY techwear jacket with white piping and small red zip accent, arms crossed at lower chest. Preserve face and outfit.
Image 2 reference is the middle character G-005-03: faithful gentle anime female face, very dark navy straight short bob with bangs, small RED hair clip on viewer's upper right, dark eyes, small warm smile. White short-sleeve school shirt with light-blue trim, blue plaid bow tie and CREAM cable-knit sleeveless sweater vest. Hand gently by bow as in reference. Preserve hairstyle and uniform.
Image 3 reference is the right character G-003-01: faithful cheerful female anime face, warm brown rounded short BOB and straight bangs with a small upper hair tuft, head slightly tilted to viewer left, eyes happily closed and wide joyful open smile. Lime GREEN dress straps, cream puff-sleeve blouse and cream button-front bodice with three prominent BROWN round buttons and green waistband. Preserve clothing, hairstyle and expression.
Style: polished gentle Japanese anime cel-shaded busts, faithful to actual models and their facial features, refined clean linework and subtle warm soft lighting. Suitable for a small character selection portrait. No costume replacements, no kimono, no fantasy clothing, no new accessories.
CRITICAL ALIGNMENT: character 1 entirely inside the LEFT third, character 2 entirely inside MIDDLE third, character 3 entirely inside RIGHT third. Center heads at x=1/6, x=1/2, x=5/6 of the canvas. Same head size and eye-line height across the three. Tight bust composition from just ABOVE each head (comfortable 6% headroom) to below chest at bottom edge; bottom edge naturally crops body. Each is a separate isolated transparent-background portrait; do not overlap adjacent thirds. Entirely transparent outside character silhouettes, including between heads and around shoulders. No paper rectangle, no colored background or scenery. Use the input models as the identity authority.
```
