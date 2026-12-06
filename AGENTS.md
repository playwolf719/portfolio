# Prototype Instructions

Run the local server yourself and open the preview in the in-app browser. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

## Confirmed prototype direction

- Use React so portfolio content and animation parameters remain easy to edit.
- Use `tmp/copilot/e-signal.html` as the current visual source of truth (confirmed 2026-11-17), superseding the earlier white "orbital intelligence" direction.
- The signature visual is an interactive Canvas signal field: a 3D particle portrait in the hero (confirmed 2026-11-17: a cool male bust wearing sunglasses — not cartoonish; oversized wayfarer shades with a heavy brow bar and outer corners swept up toward the temples (confirmed 2026-11-18), dark empty lenses with a lime glint, scan-line depth, head turns toward the pointer), morphing into the B/D monogram at metrics, then networks, frames, strata, a river, channels, and a signal ring as sections change. Preserve pointer repulsion and click ripple feedback.
- Keep the portrait large and horizontally centered on large screens, spanning most of the hero height; do not shrink it to fit above the title. Its nose bridge, nose tip and lips must remain recognizable, including behind the title-wide particle fade; enhance real scanned anatomy and shading, not cartoon outlines (confirmed 2026-11-17).
- Use the supplied `tmp/bg.mp3` as looping background music. Start with the header sound toggle off on every page load; the first page click may start music (confirmed 2026-11-18). Once the visitor explicitly turns music off, subsequent page clicks must never restart it; only the sound toggle can re-enable playback. Persist that explicit mute across reloads, and do not automatically restore playback before a click. Handle sound-toggle clicks separately so they do not also trigger page-click playback.
- Every email action copies the address to the clipboard and shows a toast; do not use `mailto:` links.
- Use a near-black background (#07080B), off-white text, muted gray, fine translucent borders, glass surfaces, and a single lime accent (#C6FF3D). Match the reference typography, oversized name, pill buttons, horizontal pinned project gallery, and timeline.
- Include rich but purposeful motion: kinetic hero entrance, continuous particle morphing, scroll reveals, metric counters, pointer spotlights, and an animated career timeline.
- Motion outside the hero must be clearly visible and feel more cinematic: kinetic headings, scroll progress, interactive depth, project scan feedback, pulsing timeline nodes, and animated technology icons. Preserve readability and reduced-motion support.
- Use “Benjamin Deng” everywhere the portfolio displays or describes the owner’s name, and “B/D” for the monogram; do not use the previous Chinese name or monogram.
- Keep the favicon aligned with the current page branding: near-black rounded square, off-white B/D lettering, and a lime slash, matching the header mark. Regenerate PNG, ICO, and Apple icons from `public/favicon.svg` using `sh scripts/build-icons.sh` when changing it (confirmed 2026-11-18).
- Include the owner's Bilibili presence (`https://space.bilibili.com/86627040`) alongside professional contact links. Ground any channel descriptions, featured videos, and audience metrics in supplied or verified information.
- Keep a standalone personal projects showcase with source links where available, separate from résumé projects and employment history. Show every project at once in a two-column desktop layout that stacks on phones. Put Glintab first and give each project its own screenshot carousel without project tabs. Show Glintab's screenshots in this order: Bilibili, YouTube, and web reading. Mention video summaries in its description (confirmed 2026-12-04).
- Give the personal projects showcase its own particle form, a diagonal folding mesh, so it has a distinct animation from the résumé project gallery (confirmed 2026-12-04).
- Label the standalone personal projects section and its navigation entry “成果展示” in Chinese and “Showcase” in English.
- Display the project name as “Face3d” in both languages. Use the four supplied slides in order: overview, 360-degree result, likeness comparison, and facial adjustments. The front and side inputs illustrate the workflow; the demo model was reconstructed from multiple views of an AI-generated portrait.
- Use the supplied resume as the factual source for portfolio content; keep Chinese and English versions aligned. Preserve unspecified employment dates and anonymized company names without guessing. Include the resume-linked YouTube channel (`https://www.youtube.com/@playwolf719`); do not invent channel topics or audience metrics.
