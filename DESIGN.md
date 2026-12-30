# LUFI — Living proof

LUFI's website is the studio's current demonstration of taste. It does not imitate a client portfolio. Typography, composition, visual experiments and interaction show the studio's point of view, while the copy states what LUFI actually offers.

## Visual system

- **Palette:** Ink `#181715`, Bone `#EBE7E0`, Cinnabar `#CD474C` throughout. Bone on Cinnabar is about 3.6:1, so text on the Contact field stays at large-text sizes. The navigation bar adds 15% Ink there to keep its small Bone labels readable.
- **Type:** Funnel Display for statements and capability selection; DM Sans for reading and interface; Zodiak Italic for a restrained editorial accent. All fonts are self-hosted.
- **Grid:** Mobile-first single column with `clamp(1.25rem, 5vw, 5.5rem)` outer gutters. At 700px, selected sections become asymmetric two-column spreads. Content can grow naturally; no section clips to the viewport.
- **Rhythm:** Ink and Bone alternate from the hero to Kind words, with Cinnabar as an accent. Contact is the only full Cinnabar field, so the page ends on its strongest colour.
- **Motif:** Ink reflective material with Cinnabar highlights. The same responsive WebGL material animates in the hero and behind the studio mark; the lower instance initializes only near view. LUFI Lab shows the studio's supplied graphic artwork on a Bone field.

## Interaction

- Native scrolling; no scroll interception or snap.
- First entry opens on Ink. A Cinnabar drop lands, liquid lines race round the outline of the LUFI mark, and the flood inward follows real loading progress. The mark then slides over and the letters pour in. The finished logo flies into its place in the navigation while the hero surfaces behind it, so there is no cut between loader and page. The loader draws `public/img/lufi-logo.svg` directly. Every page image, brand font and material is ready before the flood can finish; nothing on the page is lazy loaded. The Vimeo players start straight after the reveal. Warm reloads run slightly faster. Reduced motion shows the finished logo, then fades. If loading stalls for a full minute, the page opens in a degraded state.
- One primary interactive moment: the folded chrome material from LUFI's earlier live site, with a slow jelly-like response to pointer movement. A long, gradual horizontal mask leaves the headline on Ink while the metal comes forward on the right. The shader tries WebGL2, then WebGL1. If neither can render, the field remains solid Ink without a substitute image.
- Seasonal effects live in `src/seasons`, one folder each, and switch themselves on and off by date in Colombo time. They sit on top of the site and never change its sections. New Year sends up one rocket whose sparks, shaped like the star in the LUFI mark, gather into the year, set in large Zodiak italic with one Bone star resting in the zero; a few calm fireworks follow. Reduced motion shows the greeting still.
- The hero keeps “Make something” fixed and rotates 22 short endings. Each cycle is shuffled; endings with the same starting letter have at least two other endings between them. Reduced-motion visitors see the original static line.
- Capabilities is a Bone deck of five names with one always open. The open form turns Ink and shows its illustrated LUFI card, a short line and a link to the matching section. Phones and tablets open in place; from 1000px the names sit left and the open form right. Without JavaScript every form is shown open.
- LUFI Lab has two continuous artwork streams moving in opposite directions. A visible control pauses both streams; mouse hover and keyboard focus pause them temporarily. Paused and reduced-motion visitors can browse each row manually. Motion stops offscreen and in hidden tabs.
- Fine-pointer devices use a LUFI precision cursor: a tightly tracked 6px core and a 24px follower with slight inertia. It replaces the native arrow only after successful initialization. Ink and Bone are the default section-aware colors; Cinnabar appears for action states, while Cinnabar surfaces use Ink for contrast.
- Link, CTA and media states come from one delegated state system. Presses compress by a few percent, fast movement introduces a maximum 6% directional stretch, and the single animation loop stops once the follower settles. Text restores the native I-beam. Touch, coarse-pointer and reduced-motion devices retain their native cursor.

## Motion language

- Motion uses soft deceleration, controlled inertia, short travel and clean settling. The primary curves are `cubic-bezier(.22, 1, .36, 1)` and `cubic-bezier(.16, 1, .3, 1)`.
- Timings and distances are centralized as CSS tokens. Hero motion is strongest; headings and media use measured reveals; body copy, labels and frequent controls move less and finish sooner.
- Once the entry overlay begins to clear, the hero resolves in one short sequence: navigation, label, two display lines, then secondary controls and material. The two sequences overlap so the site is already alive as it appears.
- Section motion runs once and begins near the lower edge of the viewport. Editorial rules draw across, display lines rise inside masks, copy settles by a few pixels and media is uncovered with a restrained scale correction.
- Mobile uses shorter travel, no staggered lists and no pointer behavior. Capability changes, menu actions and touch feedback remain immediate.
- Reduced motion still calms text and gallery movement. The material shader remains active wherever WebGL runs; unsupported or failed contexts show solid Ink. The Lab rows remain manually scrollable.

## Asset truth

The graphic artwork in LUFI Lab comes from the owner's `Graphic Designs` folder. Its 18 images are optimized for the web and shown without invented client names, dates, metrics or outcomes. Other generated illustrations remain labeled as LUFI studies, not client commissions.

## Content and accessibility rules

Use short, specific language. Keep a generous reading measure, visible focus states, semantic headings and controlled contrast. At 320px, every line and image must reflow within the viewport. No reveal animation may be required to see content. The contact section uses the studio's real email and WhatsApp details.
