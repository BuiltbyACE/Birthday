# ✨ Happy Birthday Tracey – Digital Experience

A high-tech, audio-reactive, animated birthday web experience with 6 cinematic scenes.

## Quick Start

1. **Add your music** – Place an MP3 file at `assets/music.mp3`
2. **Add gallery photos** – Place images in `assets/images/` (update `index.html` polaroid `background` styles with `url(assets/images/1.jpg)` etc.)
3. **Serve locally** – `python -m http.server 8080` then open `http://localhost:8080`
4. **Deploy** – Push to GitHub and enable Pages from `main` branch

## Scenes

| # | Scene | Description |
|---|-------|-------------|
| 1 | **The Portal** | Typewriter intro → glowing portal ring → "Enter Your Universe" button |
| 2 | **Beat Drop** | Galaxy background, dancing characters, name reveal with confetti |
| 3 | **Dance Party** | Dancing characters, fireworks, balloons, hearts, bouncing cake |
| 4 | **Emotional Message** | Soft mode, typing animation reveals personal message |
| 5 | **Memory Gallery** | Polaroid cards that flip on tap to reveal captions |
| 6 | **Birthday Cake** | Light candles → Make a wish → Blow out → Final celebration |

## Customization

- **Name**: Search for `TRACEY` in `index.html` to change the name
- **Message**: Edit the `<p class="message-line">` elements in Scene 4
- **Colors**: Edit CSS variables in `:root` of `style.css`
- **Gallery captions**: Edit `data-caption` and `polaroid-caption` text in Scene 5
- **Photos**: Replace gradient backgrounds on `.polaroid-img` with `background-image: url(...)`

## Tech Stack

- HTML5 / CSS3 / Vanilla JS (no build step)
- GSAP (CDN) – animations & transitions
- Web Audio API – frequency analysis & beat detection
- Canvas – particle engine (confetti, sparkles, hearts, fireworks, smoke)
- Falls back to simulated beat mode if no music file is provided

## GitHub Pages Deployment

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/tracey-birthday.git
git push -u origin main
```

Then enable Pages in repo Settings → Pages → Source: `main` branch.
