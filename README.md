# Personal Portfolio Website

A cinematic, scroll-driven personal portfolio built purely with **HTML5**, **CSS3**, and **Vanilla JavaScript** — zero frameworks, zero build steps, zero external runtime dependencies.

## Features

- **Opening Preloader**: Thin progress line, `000 → 100` counter, clipped initials reveal, and smooth curtain transition.
- **Custom Animated Cursor**: Glowing ring + dynamic labels (`VIEW`, `ZOOM`, `EMAIL`, `SCRAMBLE`), disabled automatically on touch devices.
- **Hero Showcase**: Full-screen oversized typography (`DESIGNING. DEVELOPING. CREATING.`), pure CSS 3D orbital sculpture with rotating circular text, perspective grid, and scroll-linked exit transition.
- **Pinned Scroll-Driven About Storytelling**: Four monumental acts with character-by-character blur-to-focus reveals, portrait clip-path reveal, and animated stats.
- **5-Scene 3D Morph Section**: CSS 3D geodesic wireframe sphere that emerges, rotates, fractures into 32 depth shards, reassembles into the letters of your name, and expands across the screen into the Skills section.
- **Interactive Skills Constellation**: Live Canvas connecting lines, 3D tilt cards with radial pointer glow, category filters, and orbital SVG mastery rings (no generic progress bars).
- **Pinned Horizontal Projects Showcase**: Full-screen sticky rail that pans horizontally on vertical scroll with parallax media and subtle 3D depth.
- **Asymmetric Masonry Creative Gallery**: Category filters, scroll parallax, and a keyboard-accessible full-screen Lightbox viewer.
- **Interactive Experience Timeline**: Scroll-filled glowing spine, node ignition, and animated year counters.
- **Cinematic Contact Ending**: Monumental entrance typography, cursor spotlight, functional `mailto:` button, one-click email copy with toast feedback, social links, and CV download.
- **Extras**: Dark/Light theme toggle (`localStorage`), optional scroll-triggered Web Audio toggle (OFF by default), full-screen overlay menu, magnetic buttons, text scramble effect, circular-progress Back-to-Top button, and a hidden **Easter egg** (click the logo `5×` or press the Konami code).

## Project Structure

```text
portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   │   ├── profile.jpg
│   │   ├── project-velocity.jpg
│   │   ├── project-portfolio.jpg
│   │   ├── project-events.jpg
│   │   ├── creative-poster.jpg
│   │   ├── creative-branding.jpg
│   │   ├── creative-photo-city.jpg
│   │   └── creative-video.jpg
│   ├── videos/
│   │   └── README.txt
│   ├── icons/
│   │   └── favicon.svg
│   └── cv.pdf
└── README.md
```

## How to Customize

1. **Name & Initials**: Search for `YOUR NAME` and `YN` in `index.html` (including `data-owner-name`, `data-morph-name`, and `data-scramble`). Updating `data-morph-name` automatically updates the 3D sphere-to-name morph section!
2. **Contact & Social Links**: Update `hello@yourname.com`, `+1 (555) 123-4567`, GitHub, LinkedIn, and Instagram URLs in `index.html`.
3. **Projects & Timeline**: Edit project titles, descriptions, tech tags, demo/source URLs, and timeline entries directly inside `index.html`.
4. **Images & CV**: Replace the images in `assets/images/` (keeping filenames or updating `src` paths) and replace `assets/cv.pdf` with your actual resume PDF.
5. **Colors**: Adjust CSS custom properties in `:root` (dark theme) and `[data-theme="light"]` at the top of `css/style.css`.

## Running Locally

Open `c:\portfolio` in VS Code and click **Go Live** using the **Live Server** extension, or open `index.html` in any modern browser.
