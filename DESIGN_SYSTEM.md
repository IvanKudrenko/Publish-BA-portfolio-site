# baproj.com implementation design system

This file implements the intent in `DESIGN.md`. When the two differ, `DESIGN.md` wins.

# Geometry & Precision Rules

These rules are mandatory across the entire website. They are not suggestions. Do not knowingly introduce components that violate them.

## Locked visual direction

- BA uses one cohesive direction: restrained personal editorial design, informed by late-2000s through mid-2010s Apple-like typographic restraint and made specific through BA identity.
- Photography, typography, and real work are the visual system. The site must feel personal, precise, quiet, thoughtful, product-focused, and human-designed.
- Preserve the current font family until Ivan approves a separate typography change. Apply hierarchy through scale, weight, contrast, spacing, and composition.
- Visual consistency is part of correctness. A page must not invent its own local design language.
- If a future request appears to require breaking a locked rule, preserve the system and ask Ivan before creating the exception.

## Color and hierarchy law

- **Black = meaning.** Use black or near-black for primary headings, meaningful content, and important project names.
- **Pale gray = context.** Use pale gray for years, editorial context, and secondary non-interactive information. Essential body copy, captions, and navigation must remain crisp and readable.
- **BA blue = action.** Use BA blue primarily for links, active navigation, focus, and meaningful interactive states. Never use blue merely to make metadata look designed.
- Aim for one primary focal point and at most one strong supporting focal point in a viewport. Do not make every element demand equal attention.

## Story laws

- Every Story year is large, thin, pale gray, editorial, and part of the composition.
- Never render a Story year as tiny blue text, a small uppercase label, a badge, a pill, a chip, or eyebrow metadata.
- Never put a small decorative eyebrow immediately above a large heading, regardless of color, casing, weight, or component name. Keep genuine date information, captions, control labels, and other functional metadata where they are useful.
- Story copy must add meaning that is not already visible in the photograph: why the moment matters, what changed, or how it connects to the next stage.
- Story language stays short, human, factual, personal, and specific. Entries do not need identical text structures.
- Use [the Story chronology](STORY_HISTORY.md) before assigning dates or rewriting a milestone. A photo date describes the image and does not establish when an interest or activity began.

## Anti-template hard failures

- Reject purple, indigo, or cyan decorative gradients; neon glows; gradient blobs; glass effects; floating islands; generic centered badge/headline/two-button heroes; generic bento grids; repeated feature-card grids; emoji UI icons; sparkle or magic-wand branding; faux terminals; floating beta pills; fake metrics; fake users; fake uptime; fake testimonials; and startup or founder language Ivan did not say.
- Reject repeated icon-tile, slogan, and paragraph groups; decorative pill clouds; huge rounded cards; shadow-heavy premium surfaces; AI-written manifesto cards; fake inspirational quotes; and low-contrast body text.
- A card, border, radius, shadow, gradient, chip, badge, icon tile, background panel, animation, or decorative element must solve a clear problem. If its only justification is that it makes the page look more designed, remove it.
- No card without a reason. No pill without semantic meaning. No shadow without real layering. No decorative gradient without function.
- Ordinary metadata stays plain text. Text must never merely narrate a photo. Never invent an Ivan quote, slogan, philosophy, founder statement, or BA manifesto.
- For every major section, ask whether it could be copied unchanged into another AI-generated portfolio. If so, ground it in Ivan’s real photography, projects, artifacts, writing, BA identity, typography, spacing, or composition.
- Anti-template restraint must not make the site sterile. Personality comes from Ivan, the BA logo, BA blue, photography, projects, artifacts, history, asymmetry, composition, and typography.

## Micro-interactions

- Prefer subtle opacity or color changes, simple transitions, visible focus states, and restrained image response.
- Avoid bouncing, floating, magnetic controls, cursor-follow effects, 3D tilt, excessive springs, and animated gradients.
- Motion must clarify interaction rather than perform for attention, and it must respect `prefers-reduced-motion`.

## Spacing grid and proximity

- Use 4px for micro adjustments and 8px as the primary spacing rhythm.
- Preferred spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, and 128px.
- Avoid arbitrary spacing such as 13, 19, 27, or 37px unless a small optical correction has a clear reason.
- Use 8–16px for strongly related elements, 24–32px within one composition, 48–64px between groups, and 96–144px between major desktop sections.
- Related elements must be visibly closer than unrelated elements. Do not use one identical gap everywhere.

## Containers, borders, and shadows

- Resolve grouping in this order: whitespace → alignment → hairline → background → shadow.
- A box must justify its existence. Never add a container merely to make a section appear designed.
- Default to no border. When separation is necessary, use one restrained neutral 1px hairline near `rgba(0, 0, 0, 0.08–0.12)`.
- Default to no shadow. Reserve shadows for objects that genuinely float over another layer, such as dropdowns, popovers, and modals.
- Do not combine border, background, shadow, and rounding on an ordinary content block without a functional reason.

## Radius geometry

- Rounded corners are an implementation detail, not BA's identity.
- Large page and editorial text sections use 0px radius.
- Standalone editorial photos use approximately 6–10px when rounding improves the image.
- Dropdowns and popovers use approximately 8–12px. Buttons use approximately 6–10px.
- Product artwork keeps its own geometry. Do not wrap it in another decorative rounded card.
- Avoid large 20px+ radii and pill-shaped content blocks unless their semantics require them.
- When one rounded object sits inside another with a visible gap, the inner radius must be smaller: `inner radius ≈ outer radius - gap`. If the result approaches zero, use a square or nearly square inner edge.
- Before nesting rounded surfaces, remove the outer container when an image and nearby caption communicate the relationship on their own.

## Keylines and optical alignment

- Give every composition deliberate shared keylines: image and caption, artwork and project name, related headings, grid columns, navigation baseline, text columns, and image/text pairings.
- Small 1–3px optical corrections may override mathematical centering for icons, logos, arrows, and uneven visual weight. Optical correction must never justify random positioning.

## Hierarchy and text width

- Aim for one primary focal point and at most one strong supporting focal point within a viewport.
- Do not add competing badges, slogans, decorative effects, or oversized calls to action around an established focal point.
- Keep body text near 45–66 characters per line, usually with `max-width` between 55ch and 64ch. Short support copy may be narrower.

## Pills and chips

- Use pills or chips only for filters, selected options, compact toggles, or meaningful status.
- Ordinary features, keywords, and product characteristics use plain text, inline separators, or a simple list.
- Form must match meaning; never build decorative metadata clouds.

## Photography and captions

- Use only three main treatments: standalone editorial photograph, background-removed cutout, or product artwork.
- Editorial photographs use natural dimensions, no outer card, no decorative border, no shadow, and at most a restrained 6–10px radius.
- Cutouts use no artificial frame, rounded container, glow, or shadow halo. Use edge cleanup only when integration requires it.
- Product artwork keeps its own geometry and receives no redundant decorative wrapper.
- Captions align to the image keyline, sit approximately 8–12px below it, use small secondary type, and never occupy a separate card.
- On narrow screens, preserve intrinsic image proportions and important details. Use `display: block`, `max-width: 100%`, `height: auto`, and `min-width: 0` on shrinking grid or flex children. Use `object-fit: cover` only for intentional, safe crops.

## Usability

- Minimal appearance must retain useful navigation and information.
- Simplify presentation instead of removing useful functionality.
- Interactive controls should keep practical touch targets near 44px where appropriate.

## Anti-AI and copy authenticity

- Every decorative choice must solve a specific problem. Do not add a gradient, shadow, border, rounded container, chip, badge, icon tile, glow, panel, or floating element merely to make a section look designed.
- Reject generic startup, SaaS, agency, and vibe-coded portfolio patterns. Avoid repeated card grids, equal icon tiles, fake manifestos, dark gradient slogan cards, decorative blue/purple gradients, repeated eyebrow/heading/paragraph formulas, pill clouds, unjustified bento layouts, glass effects, floating islands, generic inspirational quotes, and over-polished AI copy.
- Ground sections in Ivan's real photography, products, artifacts, typography, BA identity, and authentic content.
- Story headlines must explain why a moment matters, what changed, or how it connects to the next stage. Never use a Story headline merely to describe what the photograph already shows.
- Never invent a quote, slogan, philosophy, personal statement, or manifesto for Ivan. AI may translate, simplify, correct, or shorten Ivan's words without changing their meaning.
- Approved authentic statements are “I build things.” and “I have more ideas than I build.” Additional slogans require Ivan's explicit approval.

## Foundation

- Display type: `Helvetica Neue`, `Inter Tight`, system sans-serif; weight 200–300.
- Body/UI type: system sans-serif; weight 400–600.
- Background: `#ffffff`; text: `#111113`; secondary text: `#6e6e73`; quiet surface: `#f5f5f7`.
- BA blue: `--ba-blue: #1467d9`, used only for links, focus, and small accents.
- Content width: 1280px maximum with fluid gutters from 20px to 64px.
- Section rhythm: 96–128px desktop and 64–80px mobile, varied for editorial pacing.

## Composition

- Whitespace separates sections. Hairlines are used only when they improve orientation.
- Headlines are short, thin, tightly set, and fluid with `clamp()`.
- Body copy stays readable at 17–20px and generally below 620px wide.
- Photography and existing project artwork carry color and personality.
- Images keep their natural proportions; prominent photos may break the text grid.

## Components

- Navigation: one shared header on every page. BA logo/name link home; Projects, Story, About, and Contact share one visual axis. Projects opens a restrained popover on desktop and an inline list on mobile.
- Hero: asymmetric text/photo composition, no card or decorative background. The tightly cropped Ivan/MacBook cutout stays secondary to the headline, with open space around the text and a visual anchor near the bottom of the first viewport.
- Homepage order: Hero → Story → Projects → BA → Contact. “View my work” deliberately skips Story and lands on Projects.
- Projects: a two-column desktop browsing grid and one-column phone layout. The original artwork is the visual; a title, short description, and at most one status follow it. The entire preview is a link.
- Story: factual chapters with real photographs and generous date typography. On roomy desktops, the Time Wheel uses a viewport-edge scale and one large editorial period. An intentional wheel gesture targets the adjacent detent, with room for overshoot and direction changes. Preserve native entry, exit, keyboard, touch, and scrollbar movement. Keep the wheel free of duplicate navigation controls. Use a quiet reading-mode action near the chapter text, and keep every chapter directly linkable. Refer to relevant internal project pages using inline links. Narrow, short, reduced-motion, and script-free views show chronological rows. About remains a separate editorial reading page.
- Buttons: reserved for contact actions; text links are preferred elsewhere.
- Radius: 0 by default. Project artwork keeps its own geometry; photographs/screenshots use 6–10px when needed; functional menus use 8–12px; buttons use 6–10px.
- Shadows: none on layout containers; project artwork may retain shadows already contained in the source image.
- Interaction: color and 1.015 image scale on hover/focus, with 220ms easing.

## Responsive behavior

- At 820px and below, hero, projects, and story become intentionally composed single-column layouts.
- Mobile gutters use 20px; the hero image can extend to the viewport edge.
- Project artwork is full width and never cropped.
- Navigation uses the existing accessible menu toggle at 820px and below.
- `prefers-reduced-motion` removes reveal and hover movement.
- Anchored sections use the real fixed-header height as scroll margin. Fresh pages without a hash begin at the top; direct hashes and browser back retain meaningful destinations.
- Light-page headers keep an opaque white surface so content never shows through the navigation while scrolling.

## Anti-patterns

- No decorative gradients, glass effects, glow, floating islands, card nesting, tag clouds, large pill navigation, repeated CTA rows, invented quotations, or identical feature-card grids.
- Project colors remain solid identity accents. Legacy gradient buttons, pill metadata, large shadows, and older floating navigation treatments are restyled into the shared system.

## Approved craft gates

- **Button Craft:** use the full visible control as the activation target, keep focus visible, and check the rendered optical balance of text and icons. Use 8px vertical and 16px horizontal padding as a starting point for conventional text buttons. Keep touch hit areas near 44px when appropriate.
- **Color Craft:** preserve the portfolio’s palette and semantic roles. Measure readable contrast against the rendered surface, including state changes, and provide a cue beyond color when a selection carries meaning.
- **Forgiving Interactions:** choose stable targets and native semantics. Keep click-open menus available while the pointer crosses gaps. Support Escape, sensible focus return, keyboard activation, and native touch gestures. Introduce hover prediction or drag handling only where needed.
- **Interaction Craft:** acknowledge press promptly and keep geometry stable through hover, press, focus, and activation. Respect reduced motion. Environmental reactions belong in optional, isolated experiments.

The current Story is a portfolio-specific implementation for review. Its motion rationale and external reference records are in [the design plan](DESIGN_PLAN.md). These working motion choices do not add mandatory rules to the central BA system.
