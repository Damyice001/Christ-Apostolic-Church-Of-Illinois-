# Spline scenes for the church website

The website has one 3D scene slot, on the About page. Until a scene is added, it shows an
animated vortex of gold lights, so the page never looks unfinished. Build each
scene in Spline (spline.design), then paste its public link into the website
as described at the end.

These are the "go big" versions: real particle systems, bloom glow, camera
moves and click moments. Each scene is a short story with a beginning, a
climax and a calm loop, so it stays reverent instead of chaotic.

## Shared setup

Colors (match the website):

| Role | Color |
| --- | --- |
| Void / background | `#071a30` |
| Navy | `#0b2340` |
| Gold (main light) | `#d4af5a` |
| Hot gold (brightest cores) | `#ffe3a3` |
| Soft gold glow | `#f5dfaa` |
| Cream (paper) | `#faf5e8` |

Scene settings for both:

- Canvas 1200 x 900. Background `#071a30`.
- **Post-processing** (right panel, with nothing selected): turn on **Bloom**
  (intensity about 1.2, threshold about 0.6), a light **Vignette**, and a very
  small **Chromatic aberration** (0.1 to 0.2). Bloom is what makes every gold
  material blaze, so give the gold materials emissive or "Glow" layers.
- **Fog** on, color `#071a30`, so distant objects melt into the dark and the
  scene feels endless.
- Under **Play settings**, leave page scroll enabled so visitors can still
  scroll past.
- Performance budget: particle emitters under about 600 live particles total,
  under 60 objects, no textures over 2K. Test with **Preview on mobile**
  before exporting. If phones stutter, halve the particle counts first.

---

## Scene 1: Homepage, "The gathering storm"

Where: no slot yet. The homepage's "Many stories, one family" section now
has an animated illustrated story instead. Ask for a slot (for example in the
homepage hero) when this scene is built. (One fold, one Shepherd, John 10:16.)

The story: two hundred scattered lights (one for each member) whirl in a
galaxy-sized vortex, get pulled into the centre, collapse into a blazing core,
then detonate into a shockwave that leaves behind a glowing shepherd's crook
and a calm, slowly orbiting halo of lights. One fold, one Shepherd.

### Build

1. **The core:** sphere, 140 units. Material layers: Color `#ffe3a3`,
   Fresnel `#d4af5a` (strong), Glow. Add a second, larger sphere around it
   (240 units) with a **Noise** layer in gold at about 30% opacity, slowly
   animated, so the core looks like a living sun.
2. **The vortex (particles):** add a **Particles** emitter at the centre.
   - Shape: ring or disc, radius about 900.
   - Count about 200, size 6 to 18, color gradient `#f5dfaa` to `#d4af5a`.
   - Speed low, with an inward pull (negative radial force or attractor
     toward the centre) and a swirl (tangential force), so particles spiral
     inward like water down a drain.
   - Lifetime 4 to 6 seconds, so the spiral keeps refilling.
3. **Shockwave ring:** a thin torus (radius 100, tube 2), gold Glow material,
   opacity 0, lying flat facing the camera.
4. **Shepherd's crook:** half a torus on top of a thin cylinder, gold with
   Glow and Fresnel, scale 0 to start, standing behind the core.
5. **Halo:** 24 small gold spheres arranged in a ring around the crook, scale
   0 to start.
6. **Camera:** starts far back and tilted 25 degrees, looking down into the
   vortex like into a galaxy.

### Animate (States and Events)

- **Start event, timeline over about 9 seconds:**
  1. 0 to 4 s: particles spiral in; the camera slowly dollies forward and
     levels out; the core grows from 140 to 200 and pulses brighter.
  2. 4 s: the core snaps down to 60 (ease in, 0.3 s), the "breath in".
  3. 4.3 s: **the burst.** The shockwave ring scales from 1 to 15 while
     fading from 100% to 0% opacity (0.8 s, ease out). At the same moment,
     raise bloom by switching to a camera state with a slight shake (two quick
     offset states, 0.05 s each).
  4. 4.5 to 6 s: the crook scales from 0 to 1 with a spring ease, and the halo
     spheres pop in one after another (stagger 0.04 s each).
  5. After 6 s: loop. The halo orbits the crook slowly (one turn every
     20 seconds), the core breathes gently, and the particle swirl continues
     softly in the background.
- **Mouse hover:** the whole group tilts up to 12 degrees toward the cursor
  (use a **Look At** / follow-cursor event on the parent group, with damping).
- **Mouse down (click or tap) on the core:** replay the burst (shockwave plus
  halo pop), so visitors can set it off themselves.

---

## Scene 2: About page, "The Word ignites"

Where: bottom of the About page, beside "The Word, our foundation".

The story: a closed Bible hangs in the dark, slowly turning. It bursts open,
pages riffle at speed, a pillar of light erupts to the sky, and golden letters
of John 1:1 ("In the beginning was the Word") rise out of the pages, orbit
the beam, and settle into a ring. Click the book, and it happens again.

### Build

1. **The Bible:** a cover made of two thin boxes (front and back) in deep navy
   `#0b2340` with a gold Fresnel edge, joined by a spine box. Inside, a stack
   of 8 to 12 thin curved planes in cream `#faf5e8` for pages. Group pages so
   each can rotate around the spine.
2. **Pillar of light:** a tall cylinder (radius 80, height 2000) with a gold
   gradient material fading to transparent at the top, Glow on, opacity 0 to
   start. Add a second, wider and fainter cylinder around it for a soft halo.
3. **Embers (particles):** emitter at the pages. Upward velocity, slight
   random spread, size 3 to 10, gold, lifetime 3 to 5 s, about 250 count,
   fading out at end of life. Turned off (count 0) until the book opens.
4. **The verse:** 3D Text, one object per word: "In", "the", "beginning",
   "was", "the", "Word". Gold with Glow, extrusion small. Start each word
   hidden inside the book (scale 0).
5. **Ground reflection (optional):** a large dark plane under the book with a
   glossy/reflective material, so the light pillar reflects.
6. **Camera:** three-quarter view from slightly below, so the pillar towers.

### Animate

- **Start event, timeline over about 10 seconds:**
  1. 0 to 2 s: the closed book floats and turns slowly, a faint glow leaking
     from its edges.
  2. 2 s: the cover flips open (0.6 s, spring ease).
  3. 2.3 to 3.5 s: the pages riffle: each page rotates from right to left with
     a stagger of 0.06 s, like a gust of wind.
  4. 3 s: **the eruption.** The pillar scales up from height 0 and fades in
     (0.7 s, ease out); embers switch on; camera tilts up to follow the light.
  5. 4 to 7 s: the words fly out of the pages one by one (stagger 0.3 s),
     spiral up around the pillar, and settle into a ring that slowly orbits
     the beam.
  6. After 7 s: loop. The ring of words orbits, embers keep rising, and the
     pillar shimmers (animate a Noise layer).
- **Mouse hover:** the pillar brightens and the embers speed up slightly.
- **Mouse down on the book:** close it and replay the whole sequence.

---

## Optional Scene 3: "Open Heaven" (for a future spot)

The church holds an Open Heaven Service on the first Sunday of each month.
This one would fit the top of the Ministries page, or the homepage hero, if
you want it later (ask, and a slot can be added).

The story: a ceiling of dark, slow-rolling clouds (several large, soft
spheres with Noise and low opacity). On start, the clouds part from the
centre, a beam of gold light pours down through the gap, and a dove made of
particles takes shape in the beam and glides toward the camera. Click to part
the clouds again.

---

## Adding a finished scene to the website

1. In Spline, click **Export**, choose **Public URL**, and copy the link. It
   looks like `https://my.spline.design/your-scene-name-abc123/`.
2. Open the page in VS Code:
   - Scene 1: ask for a slot to be added first
   - Scene 2: `about.html`
3. Find `data-spline-url=""` on the `spline-slot` and paste the link between
   the quotes, for example:
   `data-spline-url="https://my.spline.design/your-scene-name-abc123/"`
4. Save, commit and push. The scene loads on its own when a visitor scrolls
   near it.

Only `https://my.spline.design/...` links are accepted, and the site's
security settings (`_headers`) already allow them on Netlify.
