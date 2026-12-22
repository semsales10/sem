# Finium — A World of Financial Living · hero background integration

Silent, seamless 60-second loop (1800 frames @ 30 fps). No audio tracks in any file. No text, CTA or watermark is burned in; the headline and CTA stay as live HTML on top.

## Files

| File | Use |
|---|---|
| `finium-living-world-desktop-1920x1080.webm` | Desktop source 1 (VP9) |
| `finium-living-world-desktop-1920x1080.mp4` | Desktop source 2 (H.264, Safari and fallback) |
| `finium-living-world-mobile-1080x1920.webm` / `.mp4` | Portrait screens (≤ 767 px wide or portrait orientation) |
| `finium-living-world-poster-1920x1080.jpg` / `-2560x1440.jpg` | `poster` = frame 0, so the swap from image to video is invisible |
| `finium-living-world-poster-mobile-1080x1920.jpg` | Mobile poster |
| `finium-living-world-reduced-motion-*.jpg` | Static image for `prefers-reduced-motion` and Save-Data |
| `finium-living-world-master-2560x1440.mp4` | High-bitrate master (archive and re-encode source, not for the page) |
| `finium-living-world-loop-preview-10s.mp4` | QA only: last 5 s + first 5 s, to check the seam |

## Markup

```html
<section class="hero">
  <div class="hero__media" aria-hidden="true">
    <picture class="hero__still">
      <source media="(orientation: portrait) and (max-width: 767px)" srcset="/media/finium-living-world-reduced-motion-mobile-1080x1920.jpg">
      <img src="/media/finium-living-world-reduced-motion-2560x1440.jpg" alt="" decoding="async">
    </picture>
    <video class="hero__video" autoplay muted loop playsinline preload="metadata" disablepictureinpicture disableremoteplayback
           poster="/media/finium-living-world-poster-1920x1080.jpg"
           data-src-desktop-webm="/media/finium-living-world-desktop-1920x1080.webm"
           data-src-desktop-mp4="/media/finium-living-world-desktop-1920x1080.mp4"
           data-src-mobile-webm="/media/finium-living-world-mobile-1080x1920.webm"
           data-src-mobile-mp4="/media/finium-living-world-mobile-1080x1920.mp4"
           data-poster-mobile="/media/finium-living-world-poster-mobile-1080x1920.jpg"></video>
  </div>
  <div class="hero__content"><!-- live headline + CTA --></div>
</section>
```

## CSS

```css
.hero { position: relative; min-height: 100svh; overflow: hidden; background: #EFE9EE; }
.hero__media, .hero__video, .hero__still, .hero__still img {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover;
  object-position: 50% 62%;      /* keep the action (lower 60%) in frame when cropped */
  pointer-events: none;          /* never intercept clicks */
}
.hero__still { display: none; }
.hero__content { position: relative; z-index: 1; padding-top: 12vh; text-align: center; }
@media (orientation: portrait) and (max-width: 767px) { .hero__video, .hero__still img { object-position: 50% 70%; } }
@media (prefers-reduced-motion: reduce) { .hero__video { display: none; } .hero__still { display: block; } }
```

The top ~40% of every frame is a calm, low-contrast porcelain and lavender zone, meant for dark text (#2A2440 tested). No extra scrim is needed. If the brand uses white text, add a 20–30% dark gradient instead.

## JS (choose sources, respect Save-Data and reduced motion, and pause offscreen)

```js
(() => {
  const v = document.querySelector('.hero__video');
  if (!v) return;
  const still = document.querySelector('.hero__still');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
  if (reduce || saveData) { v.remove(); still.style.display = 'block'; return; }
  const mobile = matchMedia('(orientation: portrait) and (max-width: 767px)').matches;
  const d = v.dataset;
  if (mobile) v.poster = d.posterMobile;
  for (const [src, type] of mobile
      ? [[d.srcMobileWebm, 'video/webm'], [d.srcMobileMp4, 'video/mp4']]
      : [[d.srcDesktopWebm, 'video/webm'], [d.srcDesktopMp4, 'video/mp4']]) {
    const s = document.createElement('source'); s.src = src; s.type = type; v.appendChild(s);
  }
  v.load();
  v.play().catch(() => {});                       // autoplay can be refused; the poster stays
  new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(v);
  document.addEventListener('visibilitychange', () => document.hidden ? v.pause() : v.play().catch(() => {}));
})();
```

Notes:
- `muted` + `playsinline` are required for autoplay on iOS. Keep `loop`. Do not add `controls`.
- Serve with `Accept-Ranges: bytes` and a long cache lifetime. Preload the poster (`<link rel="preload" as="image">`), not the video.
- The loop is seamless by construction: the camera spline is closed (end = start in position and velocity), and every character, car and light is periodic over 60 s.
