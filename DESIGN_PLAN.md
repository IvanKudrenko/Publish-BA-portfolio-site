# Homepage redesign plan

## Keep and reuse

- Keep the static HTML/CSS/JavaScript architecture, existing routes, project links, contact links, BA logo, and project artwork.
- Keep the established reveal and mobile-navigation behavior, simplifying its presentation.
- Use the current work as the site's center of gravity and preserve the real project descriptions.

## Main changes

- Replace the gradient, floating navigation, showcase shell, nested cards, pills, and repeated feature grids with a white editorial layout.
- Lead with “I build things.” and the real 2026 working photo.
- Move projects directly below the hero. Let each original artwork act as the preview, with the whole preview clickable.
- Replace the equal numbered timeline with a short, asymmetric photo-led history: early phones, the 2016 cardboard phone, BA, and the 2025 ActiView presentation.
- Remove invented quotation styling and generic “founder portfolio” language. Keep copy short and grounded in Ivan's supplied words.
- Simplify contact into a direct closing section and plain links.

## Responsive priorities

- Compose the mobile hero as text followed by a wide image; keep the headline large without clipping.
- Use one-column project previews on phones with uncropped artwork and generous tap areas.
- Recompose story images and text into a clear vertical sequence below 760px.
- Use fluid type, gutters, and section spacing to avoid breakpoint-heavy CSS.

## Highest-impact order

1. Global type, color, navigation, and hero
2. Artwork-led project previews
3. Editorial photo story and BA statement
4. Mobile composition, focus states, reduced motion, and final visual QA

## December 2026 Story review

The current order is Hero → Story → Projects → BA → Blog → Contact. This pass follows that order. In the baseline, the hero already had a strong left/right composition and recognizably personal photography. The Story restarted on a separate grid with a decorative eyebrow, repeated scroll reveals, and a photo date presented as the beginning of a new activity. Fast anchor navigation could briefly land on transparent content. Scroll tracking also replaced the hash, obscuring which destination a visitor had chosen.

### Reference matrix

All sources are references. The implementation uses original HTML, CSS, JavaScript, and BA-owned or existing credited media. No library code, fonts, or images from the references are included.

| Reference | Interaction and fit for BA | Performance, access, phone and reverse behavior | License and decision |
| --- | --- | --- | --- |
| [Apple AirPods Pro](https://www.apple.com/airpods-pro/) | Large product photography establishes an anchor across changing scenes. Useful principle for Hero and ActiView. | Large commercial media budget. Preserve the anchor with small responsive stills. Text remains independently readable in BA. | Proprietary reference. Adapt the spatial principle. |
| [Codrops Seam Transitions](https://tympanus.net/Demos/SeamTransitions/) | Forest-image seams let story and media develop within one scene. Use the idea to connect the current portrait and the first chapter. | WebGL makes unusually soft seams possible but costs more GPU time and complicates fallback. Prefer opacity/transform and natural mobile reading. | Demo only here. No code or assets taken. Adapt the handoff. |
| [Codrops Scroll-Based Layout Animations](https://github.com/codrops/ScrollBasedLayoutAnimations) | Layout transformations hold the viewer’s eye while the grid changes. Good for comparing shared photographic keylines. | Position changes are reversible with scroll progress. A full grid reflow and animation runtime would add overhead and breakpoint work. | [MIT code](https://github.com/codrops/ScrollBasedLayoutAnimations/blob/main/LICENSE), media not assumed covered. Adapt the principle. |
| [Eduard Bodak’s breakdown](https://tympanus.net/codrops/2025/07/29/built-to-move-a-closer-look-at-the-animations-behind-eduard-bodaks-portfolio/) | A rotating ring gives a tangible sense of progress. The page-turn and rotating card studies exposed why neither photographs nor click targets should rotate here. | Scroll-coupled motion reverses. Moving hit areas are hard to use, especially by touch. Rotate markings and keep link rows stable. | Article and demo reference only. Adapt the index. |
| [Firewatch](https://www.firewatchgame.com/) | Native scrolling draws the viewer through one composed scene. Useful for pacing and having a clear exit. | Many layered images make sense for game art. Similar parallax would pull attention away from faces and cost phone GPU work. | Proprietary art. Reject layered parallax for BA. |
| [Scroll-driven Animations demos](https://scroll-driven-animations.style/) | Scrubbed progress and markers are useful for reversing the Story. | Native timelines can avoid main-thread animation, but chapter semantics and shared selection still need JS. Avoid treating CSS support as universal. | Reference only. Adopt one reversible progress datum using existing browser APIs. |
| [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [Flip](https://gsap.com/docs/v3/Plugins/Flip/) | Scrub and pin offer a proven scene model; Flip helps keep an element recognizable while changing position. | Extra dependency, refresh lifecycle and mobile pin tuning. A bounded sticky scene and transform interpolation cover the selected direction. | [GSAP Standard License](https://gsap.com/community/standard-license/). No dependency. |
| [Motion scroll](https://motion.dev/docs/scroll) | Separates scroll progress from rendering. The useful principle is initializing and updating the same state after an anchor jump or resize. | Possible compositor acceleration for supported native animations. Current project needs a small DOM enhancement with a static fallback. | [MIT core](https://github.com/motiondivision/motion/blob/main/LICENSE.md). No dependency. |
| [Emil Kowalski’s animation tips](https://emilkowal.ski/ui/7-practical-animation-tips) and [Floating UI hover](https://floating-ui.com/docs/useHover) | Immediate press response and tolerance for crossing gaps. Keep the portfolio’s click-open disclosure and give Story links stable full-row targets. | Native click and keyboard behavior are low-cost and controllable on touch. Hover prediction is useful for hover-to-open menus, which BA does not need here. | References only. Use CSS states and native disclosure. |

### Studies and selected approach

The local isolated studies compare the continuous handoff, rotary index, matched cardboard-phone/BA photograph, and video chapter page turn. The seam retained the established layout. The rotary study made chapter progression understandable, but moving the labels would make targeting harder. The matched shot obscured the face and handset at its midpoint. The page turn projected the portrait into perspective and changed its apparent width. The integrated scene keeps the stable photographic plane and rotating markings, with controlled changes in opacity and a short offset between adjacent images. The paired 2022–23 photos are visible together. The final chapter uses the actual BlinkClip artwork, which recurs in the Projects grid.

### Portfolio-specific motion proposal

- Keep motion purposeful and reversible. Use native scrolling through a bounded sticky scene, with one progress value supplying the active year, accessible selection, text, photo and dial. Scroll positions are meaningful instantly after a direct jump.
- Use white space between expressive and calm sections. The existing hero is the starting composition. Photo continuity and year navigation do the expressive work.
- Start with a readable article sequence. Enhance only when the viewport has enough width and height and the visitor allows motion. Keep an explicit reading mode available. Links remain navigable without script and the active scene never locks the scroll.
- Match photos through shared composition when the source material warrants it. Avoid forcing subject morphs. Use responsive derivatives of the originals without stretching or changing what they document.
- Preserve book-like reading on About. Use the real BA-mark artifact and BlinkClip interface as evidence on the related pages. ActiView already tells its hardware, interface and roadmap story through real media. Shadow Box already has a playable explanation, so a second game simulation adds no clear benefit.
- Keep BA Writer and its publishing flow independent of the portfolio scene. Motion and publishing remain separate code paths.

These are working product decisions for Ivan’s review. Advanced spatial responses remain experiments and are not enabled.

## Time Wheel V2

The first wheel sat inside the reading container and showed each period both in a list and as a heading. Its continuous photo overlap could persist after scrolling stopped. The V2 test isolated a neutral disc (A), a bare outlined scale (B), and curved neighboring periods (C) using the same chapter and snapping logic. B kept the full arc and fixed reading point visible while leaving the archival photo as the main subject. A’s neutral fill competed for emphasis. C’s neighboring type crowded the reading controls.

The desktop wheel uses the existing white, neutral grays, BA Blue, and display family. The scene is full width. The center of the disc sits off the left edge and the rightmost tick moves up on forward scroll. Previous, next, and the native chapter picker are stationary controls. Four digit positions share fixed widths in the existing typeface. Only positions whose glyph changes roll up or down. The 2022–23 suffix has its own slot and “Age 8” reads as one label. The accessible chapter retains its complete period text. On mobile, shorter desktops, and reduced-motion setups the original chapter articles remain in flow.

Native document scrolling stays in charge. After a 125 ms quiet period, an intentional movement of roughly 12% of a chapter (minimum 28px) selects the nearest detent in that direction. Smaller movements use the nearest resting point. A bounded ease-out returns the scene to a complete chapter. New input interrupts the move. The range ends at the final chapter and releases into Projects. The first handoff remains tied to the working portrait. Following chapters use one photo plane and one body of text at the same time, with a lighter transition from the cardboard phone to the BA artifact.

### References and reuse

| Reference | Decision |
| --- | --- |
| [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [official skill](https://github.com/greensock/gsap-skills/tree/main/skills/gsap-scrolltrigger) | Directional timeline labels, adjustable delay and duration, and interrupt callbacks informed the detents. The existing sticky scene already provides pinning. Use one bounded idle controller with no velocity extrapolation, which would make a short burst harder to predict. GSAP’s Standard License and the skill’s MIT license are separate. No GSAP runtime or example code copied. |
| [NumberFlow Vanilla](https://number-flow.barvian.me/vanilla) and [source license](https://github.com/barvian/number-flow/blob/main/LICENSE.md) | Per-glyph movement, directional control and stable digit positions fit. NumberFlow animates value changes over time. BA uses the continuous scroll position to scrub forward and backward, including an age label and a range. Local glyph slots keep the site font and avoid a second animation clock. NumberFlow is MIT; no source copied. |
| [Circular Text Animation](https://tympanus.net/Tutorials/3DTextScroll/index2.html), [On-Scroll 3D Carousel](https://tympanus.net/codrops/2025/05/07/on-scroll-3d-carousel/), [Built to Move](https://tympanus.net/codrops/2025/07/29/built-to-move-a-closer-look-at-the-animations-behind-eduard-bodaks-portfolio/), and [Creative Hub](https://tympanus.net/codrops/hub/) | Compared curved placement, visible direction and scene choreography. Use a flat scale and readable horizontal year so text, photo, and controls stay stable. References only. No demo code or assets imported. |
| [CSS scroll snap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-snap-type) and [Chrome carousel examples](https://developer.chrome.com/blog/carousels-with-css) | Useful for an isolated scroller. The Story shares the document scroller and must release freely into Projects. Avoid document-wide snap rules or a second scrollable surface. |
| [Emil Kowalski’s animation tips](https://emilkowal.ski/ui/7-practical-animation-tips), [You Don’t Need Animations](https://emilkowal.ski/ui/you-dont-need-animations), and [Interface Lineage](https://interfacelineage.com/hover-intent) | Acknowledgment on press, faster contact than release and tolerance around menu gaps. The existing click-open disclosure already allows pointer transit. Use a small image-only compression on project previews, tonal feedback on buttons, and underline cues on text links. No animation playbook code imported. |

The central BA Design System and workflow were accessible and consulted read-only. The three sketches supplied for the previous Story pass remain the primary geometry reference.

## Time Wheel V3

Native scrolling is the Time Wheel’s sole chapter control. A quiet action beneath the chapter text opens the static reading layout. A settled chapter updates the address in the current browser-history entry, so standard chapter links and Back and Forward remain available.

The abbreviated range `2022–23` gives both years one baseline and the same type size as ordinary years. Seven stable glyph slots leave clearance for the scale and let individual digits roll. “Age 8” and future text labels use a single fitted line. A full range would need two further positions or smaller type, and a stacked range would introduce a second baseline across the wheel’s center.

Four historical cutouts use responsive crops of transparent margins. The 2022 and 2023 figures share a bottom keyline at deliberately different scales. The childhood portrait, BA artifact, and ActiView presentation retain the geometry of their original photography. BlinkClip uses real Mac, iPad and Android screens in the Story. Its promotional artwork stays with its Projects preview.

## Time Wheel V4

### Interaction

The snapped chapter is chosen from the gesture's origin and signed movement. About 24–32px accepts an adjacent detent on the supported desktop sizes. Visual progress follows input with up to 40px of overshoot allowance. Once a destination is accepted, decaying wheel events retain it. A pause, deliberate reversal, or renewed acceleration can start another gesture, including during settlement. The easing runs for at most 360ms. The final scroll position drives the wheel angle, label, text and image, and the settled chapter updates the current history entry.

Only vertical wheel input within the detents is handled by the wheel controller. Scrollbar movement, touch, keyboard, zoom, native entry and exit, hash links, and browser history keep their native behavior. Keyboard and entry scrolling may settle at their nearest chapter. Small screens, short screens, reduced motion and explicit reading mode keep the article layout.

| Reference | Evaluation |
| --- | --- |
| [CSS Scroll Snap](https://www.w3.org/TR/css-scroll-snap-1/) and [MDN scroll-snap-stop](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-snap-stop) | Mandatory snapping and `always` suit a dedicated scroller. The document also contains Hero and Projects, and the spec leaves exact selection to the browser. A dedicated scroll container here would change existing scrolling and anchor behavior. |
| [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/), [directional snapping](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.snapDirectional()/), and [the supplied example](https://codepen.io/GreenSock/pen/WNjaxKp) | A custom snap callback and `inertia: false` could implement the target and ease. The direction-plus-position example still rounds past the intended point on overshoot. Gesture origin and momentum tracking would still need separate input state. The existing pin and render loop already support interruption. |
| [Momentum Scroll source](https://github.com/anshullaikar/momentum-scroll/blob/db859975941ccf42a9c1616310063522343acaae/src/gestureIntent.ts) | The small MIT project uses time gaps, direction changes and reacceleration after decay. Reviewed the detector source and repository activity. Browser wheel momentum flags remain optional, so timing and delta patterns must be treated as estimates. No dependency or source code imported. |

### Composition

The shared baseline keeps the three Mac windows and the iPad action column unobstructed. The layered study makes the laptop larger but puts the phone edges over two neighboring devices. The selected lineup sizes the Apple and Pixel phones similarly by visible height, uses their original camera geometry, and gives them distinct real screens. The Mac crop removes low-alpha canvas margins. The supporting devices use their visible edges for one to two pixel corrections against the Mac base. At phone and tablet widths, the Mac gets its own row with the tablet and phones below.

[Apple Pages](https://images.apple.com/au/pages/), [Final Cut Pro](https://www.apple.com/final-cut-pro/), and [Photomator](https://www.pixelmator.com/photomator/) informed the choice of real UI, a dominant device, and proportionate secondary devices. No reference artwork was imported. The BlinkClip Story artwork links to the [device credits](https://blinkclip.baproj.com/legal/).
