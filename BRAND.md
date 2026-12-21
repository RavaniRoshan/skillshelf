# SkillShelf Brand Notes

Reference study of Vercel and OpenAI (plus Linear, Raycast, and Product Hunt) and the identity it informs.

## What the references do

### Vercel

- Pure black product canvas (`#000`), ink `#ededed`, hairline borders `#1f1f1f`, Geist Sans.
- One blue for links (`#52a8ff`); everything else is gray scale.
- Small radii: 6px controls, 8px marketing surfaces. Shadows and focus rings are tokens, not one-offs.
- A huge token system (`--ds-*` primitives, `--geist-*` legacy) keeps surfaces consistent.
- Identity lives in the triangle and the brand gradients, never in the everyday UI.
- Lesson: **monochrome product surfaces, color only where it means something.**

### OpenAI

- Black canvas, white ink, a custom sans (OpenAI Sans), very tight tracking (-0.16px body, -0.35px at 20px).
- Huge headlines at weight 500, up to 7rem, built from `clamp()` type tokens.
- Pill CTAs (40px radius), a prompt-first hero, and generous whitespace.
- A full primitive palette (gray 0-1000, blue, green, orange, pink, purple, red, teal, yellow) is defined, but the landing stays nearly monochrome.
- Lesson: **scale and restraint carry the brand; the palette is a library, not a mandate.**

### Linear, Raycast, Product Hunt

- Linear: dark marketing panel on a light page, Inter, 44px/590 headline, pill buttons, product screenshot as hero.
- Raycast: `#07080A` canvas, centered 64px/600 statement with -1.28px tracking, almost no other elements.
- Product Hunt: light, system font, coral brand, pill controls, list rows with vote actions. Launch success relies on a thumbnail, a 60-character tagline, gallery images, and a first comment.

## SkillShelf identity

**Positioning:** the personal shelf and ledger for agent skills. Vercel sells a platform, OpenAI sells intelligence; SkillShelf keeps a record of what you tried, kept, or avoided.

**Tagline:** A shelf for the skills you keep.

**One-liner (Product Hunt, under 60 characters):** The personal shelf for agent skills.

**Pillars**

1. **Monochrome first.** Black canvas, `#ededed` ink, `#1a1a1a` surfaces, `#292929` borders. Gray does the layout.
2. **One accent.** Registry blue `#0090ff` marks only what is live: links, focus, active state, the caret, one book spine.
3. **Mono for facts.** Geist Sans for voice; Geist Mono for IDs, counts, dates, commands, and labels. Labels are lowercase.
4. **Ledger, not dashboard.** The receipt is the signature object: dashed tear line, ticket notches, barcode, serial number.
5. **Terminal-native.** The boxed ASCII wordmark and the blinking caret are part of the brand, not decoration.
6. **Quiet motion.** Decode-in text, staggered rows, count-up totals. All disabled under `prefers-reduced-motion`.

**Mark:** the boxed ASCII `SKILLSHELF` on dark surfaces; at icon sizes, a shelf glyph with three book spines, one blue.

**Palette:** see `src/styles/theme.css` and `landing/styles.css`. Never introduce a second accent.

**Voice:** short sentences, no exclamation marks, no emoji. Unknown values read as a dash.

## Launch kit

- [x] Favicon (`landing/favicon.svg`, `src/app/icon.svg`)
- [x] Open Graph image (`landing/og.png`, 1200x630, regenerate with `landing/og-card.html`)
- [x] OG/Twitter meta, canonical URL, theme color on the Pages landing
- [ ] Product Hunt thumbnail (240x240) from the shelf glyph
- [ ] Gallery images (1270x760): landing, library, save, compare
- [ ] First comment: what it is, why skills.sh needs a shelf, what v1 does
- [ ] Topics: Developer Tools, Productivity, Artificial Intelligence, Open Source
