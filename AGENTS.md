# Project Rules — Dr. Agrawal's Advance Skin, Hair And Laser Clinic, Akola

## Stack
- Vite, React, TypeScript, Tailwind CSS, React Router
- GSAP (`ScrollTrigger`, `SplitText`, `DrawSVGPlugin`, `Flip`) with `@gsap/react`
- Lenis smooth scroll (synced to the GSAP ticker)
- OGL for one small shader
- No UI kits

## Theme: "Read by Light"
- **Porcelain**: `#F3ECE4`
- **Plum Ink**: `#231419`
- **Clay / Logo Red**: `#A81F32`
- **Apricot**: `#F2B48C`
- **Sage**: `#5F6B58`
- **Headings**: `Gloock`
- **Body**: `Figtree`
- **Layout**: Editorial magazine layout, asymmetric grid, large type, 1px hairlines, generous space.

## Never Use
- Purple or blue gradients
- Glassmorphism cards
- Three equal icon cards in a row
- Emoji
- Stock photos of models
- AI-generated faces or skin
- Centred hero with two pill buttons
- "Elevate", "Unlock", or "Transform" copy

## Screen Rule
- Every home section is one full screen (`height: 100svh`) and all its content is visible at once, with no inner scrolling and nothing cut off.
- Size type and spacing with `clamp()` using both `vw` and `vh`.
- If content does not fit on a small screen, split it into tabs or a horizontal swipe inside that screen.
- Never shrink body text below `16px`.
- Reserve space on mobile for the fixed bottom bar (Call + WhatsApp).

## Medical Content Rule (India NMC Advertising Guidelines)
- No testimonials, star ratings, review counts, before/after images, doctor photograph, patient stories, guarantees, superlatives, or price claims.
- Factual, plain English only.
- Do not invent facts, numbers, or credentials. Mark unknowns as `[CONFIRM]`.

## Motion Rule
- Animate only `transform`, `opacity`, `clip-path`, and SVG `stroke`.
- Easing: `expo.out` for entrances, `power2.inOut` for transitions.
- Respect `prefers-reduced-motion`.
