# Brawley — landing page

Marketing landing page for **Brawley**, a focus/productivity app for serial starters.
Static site: hand-written HTML/CSS/JS, no build step.

## Structure

```
index.html      · page markup
styles.css      · styles + design tokens
script.js       · cursor + scroll interactions
assets/         · logo (icon) + footer mark
server.mjs      · tiny Node static server for local preview
```

## Preview locally

```bash
node server.mjs        # serves on http://localhost:4321
```

## Sections

Nav · Hero (cursor-reactive task chips) · Story (chaos → order, pinned) ·
Marquee · **The method** (pinned stacking panels 01–04) · Product demo ·
Quotes · Pricing · Download CTA · Footer.

## To wire up later

- **Download links** — the Mac / Windows buttons use `href="#"` with
  `data-os="mac|windows"` (hero + final CTA). Point them at the real installers.
- **Demo media** — the product section has a placeholder at `#demo-media`.
  Drop in an `<img>`/`<video>` (frame aspect ratio 2940 × 1912).

## Design

Cream `#F5F3EE` · ink `#141412` · accent orange `#E1490F` · dark `#121210`.
Type: Anton (display) + Archivo (body).
