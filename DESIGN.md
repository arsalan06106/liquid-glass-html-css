# Liquid Glass: the design language

Everything needed to build in this language, on one page, for people and for coding agents. The words here are rules. The files beside it are the same rules as code: [`liquid-glass.css`](liquid-glass.css), [`liquid-glass.js`](liquid-glass.js), [`liquid-glass-icons.css`](liquid-glass-icons.css), [`liquid-glass-icons.js`](liquid-glass-icons.js).

**For an agent, in short:** copy the four files, use their classes, and write no glass, shadow, gradient or easing of your own. If a part is missing, build it from the tokens in section 2. Then check your work against section 9.

1. [The four ideas](#1-the-four-ideas)
2. [The glass](#2-the-glass)
3. [Colour](#3-colour)
4. [Shape, size, type](#4-shape-size-type)
5. [Parts](#5-parts)
6. [Motion](#6-motion)
7. [Icons](#7-icons)
8. [Themes](#8-themes)
9. [Rules, and how to check them](#9-rules-and-how-to-check-them)
10. [Without the kit](#10-without-the-kit)

## 1. The four ideas

| | |
|---|---|
| **Glass** | Every surface is the same material: a clear body, a frost, a lit rim. Nothing is flat and nothing is opaque. |
| **Jelly** | Every motion is one soft body that keeps its volume. It runs a little past, comes back, and is still. |
| **Beads** | Every sign is solid white on a round drop of its own colour. |
| **Light** | Only what is *on* is lit: half a glow of its colour in the foot of clear glass. |

## 2. The glass

Three parts, always together. Take one away and it is a grey box.

| Part | Token | What it does |
|---|---|---|
| Body | `--lg-wash`, `--lg-body` | How much of it is there. 24 % white in light, 46 % deep grey in dark. The wash is a breath of blue, violet and pink, so white glass is never grey. |
| Frost | `--lg-frost` | `blur(20px) saturate(180%)`. The saturation matters as much as the blur: it is what keeps the colours behind alive. |
| Rim | `--lg-rim` | Eight inset shadows. Lit at the top left, caught at the bottom right, a thin dark line where the glass turns. |
| Lift | `--lg-lift` | A soft grey shadow. Never a coloured one. |

```css
.surface {
  background: var(--lg-wash), var(--lg-body);
  -webkit-backdrop-filter: var(--lg-frost);
  backdrop-filter: var(--lg-frost);
  box-shadow: var(--lg-rim), var(--lg-lift);
  border-radius: var(--lg-r-key);
}
```

What lies **on** glass is a *pane*: the same rim, no frost of its own. One live blur for each surface.

| Layer | Fill | Edge | Used for |
|---|---|---|---|
| Surface | `--lg-wash, --lg-body` + `--lg-frost` | `--lg-rim, --lg-lift` | bars, docks, toasts |
| Panel | `--lg-wash, --lg-body-panel` + `--lg-frost-panel` | `--lg-rim, --lg-lift` | panels, menus: words need more body |
| Pane | `--lg-pane` | `--lg-pane-edge` | a key at rest |
| Hot pane | `--lg-pane-hot` | `--lg-pane-edge-hot` | a key under the pointer, and where you are |
| Well | `--lg-well` | `--lg-well-edge` | a groove: fields, slider tracks |
| Drop | `--lg-drop` | `--lg-drop-edge` | what runs in a groove: knobs |
| Tray | `--lg-tray` + `--lg-tray-frost` | `--lg-tray-edge` | small keys on a picture |

**Glass needs something behind it.** Put it on a picture, on a page, or on `.lg-canvas`: five wide pools of colour made for this. On flat grey there is nothing to bend.

### Bent light

`LiquidGlass.refract(el)` bends the picture at the rim of the glass, as a real drop does. Only Chrome, Edge and their kin can; elsewhere it returns `null` and the frost stays, so nothing may depend on it.

```html
<div class="lg-orb" id="drop"></div>
<script>LiquidGlass.refract(document.querySelector("#drop"), { bend: 54, rim: 130, zoom: 0.24, after: "blur(.5px) saturate(1.25)" })</script>
```

Use it on **one** thing in view, a large one. It needs little blur to be seen (0 to 4 px), so words on it need a calm ground or more body. It costs more than frost: never on every card.

## 3. Colour

A colour is a pair: `--hue-a`, its light end, and `--hue-b`, its deep one. Set it with `data-hue`, or set your own pair in `style`. **One meaning each, the same everywhere.**

| `data-hue` | `--hue-a` | `--hue-b` | Use it for |
|---|---|---|---|
| `sky` | `#64cbff` | `#1287e6` | seeing: view, camera, chat |
| `azure` | `#7fb6ff` | `#2f6ff2` | people |
| `blue` | `#74a5ff` | `#2a5cf0` | going somewhere: share, open, search. The default. |
| `iris` | `#97a6ff` | `#5a59f0` | the main thing: copy, layers |
| `indigo` | `#8f9aff` | `#4a4fe4` | pictures, code, night |
| `violet` | `#b79aff` | `#7a45ee` | what is special |
| `pink` | `#ff97c6` | `#ea3a88` | making: pen, palette, pin, heart |
| `red` | `#ff928f` | `#e63844` | delete, error, recording |
| `orange` | `#ffac6b` | `#ef6414` | sound going in, adjusting |
| `amber` | `#ffc95c` | `#ef8a10` | words, folders, warnings |
| `gold` | `#ffd85e` | `#e69a06` | time, light |
| `green` | `#6be3a1` | `#12a55c` | done, save |
| `teal` | `#5fe3cd` | `#0b9f8b` | links, sound coming out |
| `slate` | `#a8b3c8` | `#5d6a86` | neutral: settings, close, lock |

What is made from a pair, ready to use on anything that carries one:

| Token | What it is |
|---|---|
| `--lg-bead` | the solid drop under a sign: `linear-gradient(153deg, a 4%, b 78%)` |
| `--lg-lens`, `--lg-tint` | coloured glass, 76 % and 86 %: the page still comes through |
| `--lg-glow` | the light of what is on, in the foot only |

Words are `--lg-ink` or `--lg-ink-soft`. Words are never coloured to mean something; the bead beside them is.

## 4. Shape, size, type

- **Press it: round. Read in it: soft.** Keys, bars, docks and tabs are `--lg-r-key` (a full pill). Panels 28 px, cards 24 px, menus 22 px, tooltips 14 px.
- A key is 40 px tall, a small one 32 px, a dock 54 px, a main key in a hero 52 px or more.
- A bead is 70 to 75 % of its key. The white sign is 62 % of its bead.
- As much room before a word as after it. A bead at the start of a key sits as far from its end as from its top.
- Gaps: 8 px between keys on a bar, 20 px inside a panel, 12 to 14 px between rows.
- Type is the system's own (`--lg-font`), 13.5 to 16 px, weight 600 on keys. Large headings: weight 700 and more, tracking −0.05em.

## 5. Parts

Every part is a class and an ARIA attribute. The attribute *is* the state: there is no `.active`.

### Bar and keys

```html
<div class="lg-glass">
  <button class="lg-key"><i class="lg-bead" data-icon="camera"></i>Take</button>
  <button class="lg-key is-round" aria-label="Star" aria-pressed="true" data-hue="gold"><i class="lg-bead" data-icon="star"></i></button>
</div>
```

`aria-pressed="true"` lights it. Straight on a page, with no bar under it, a key needs `.is-free` to bring its own frost.

### Main key

One for each view. Glass on glass: a clear pane, and in it a lens of the same glass in its colour.

```html
<button class="lg-main" data-hue="iris"><i class="lg-lens" data-icon="copy"></i><span>Copy</span></button>
```

`.is-large` for a hero. `.lg-tint` is all lens, for a key with only a word or only a sign.

### Dock: the tabs of an app

Every place is a bead in its own colour. Where you are opens with its name, on a clear drop that stands taller than the bar and has a frost of its own.

```html
<nav class="lg-dock" role="tablist" aria-label="App">
  <button role="tab" aria-selected="true" aria-label="Capture"><i class="lg-bead" data-icon="camera"></i><span>Capture</span></button>
  <button role="tab" aria-selected="false" aria-label="Gallery"><i class="lg-bead" data-icon="gallery"></i><span>Gallery</span></button>
</nav>
```

`.is-named` where there is room: then all of them say their names. With links, use `aria-current="page"` in place of `aria-selected`. Three to six places.

### Options: a few words to choose from

```html
<div class="lg-seg" role="radiogroup" aria-label="Period">
  <button role="radio" aria-checked="true">Day</button>
  <button role="radio" aria-checked="false">Week</button>
</div>
```

In a panel it lies in the panel. Straight on a picture or a page it is a bar of its own: add `is-free`, and never wrap it in `.lg-glass`. The chosen drop is cut out of the bar below it to the pixel, so no line of the bar runs through it.

### Tools

They lie free, each in its own colour. The one in use *becomes* a drop.

```html
<div class="lg-tools" data-choose role="radiogroup" aria-label="Tool">
  <button class="lg-tool" role="radio" aria-checked="true" aria-label="Pen"><i data-icon="pen"></i></button>
</div>
```

### Controls

```html
<button class="lg-switch" role="switch" aria-checked="true" aria-label="Sound"></button>
<button class="lg-flip" role="switch" aria-checked="true" data-hue="pink"><i class="lg-bead" data-icon="mic"></i>Voice</button>
<button class="lg-tick" role="checkbox" aria-checked="true" aria-label="Done"></button>
<input class="lg-range" type="range" value="64" aria-label="Volume">
<div class="lg-meter" style="--pct: 72%"><i></i></div>
<button class="lg-gem" role="radio" aria-checked="true" aria-label="Red" style="--gem: #e63844"></button>
<label class="lg-field"><i class="lg-bead" data-icon="search"></i><input type="search" placeholder="Search" aria-label="Search"></label>
```

Put gems in a row with `data-choose`, and one of them is always chosen.

### Panel and menu

```html
<div class="lg-panel">…</div>

<button class="lg-key" popovertarget="more">More</button>
<div class="lg-menu" id="more" popover>
  <button class="lg-row"><i class="lg-bead" data-icon="copy"></i>Copy<kbd>Ctrl C</kbd></button>
</div>
```

### Card, tray, labels

```html
<article class="lg-card" data-hue="violet">
  <img src="photo.webp" alt="…">
  <div class="lg-tray"><button class="lg-tray-key" aria-label="Pin"><i class="lg-bead" data-icon="pin"></i></button></div>
  <div class="lg-card-foot"><i class="lg-bead" data-icon="gallery"></i><b>Evening</b><small>Today</small></div>
</article>
<span class="lg-label" data-hue="iris">1,728 × 1,080</span> <span class="lg-tag" data-hue="blue">PNG</span>
```

### Toast, tooltip, waiting

```js
LiquidGlass.toast({ icon: "check", hue: "green", title: "Copied", text: "1,728 × 1,080",
  actions: [{ icon: "download", label: "Save", run() {} }], stay: 4000 });
```

```html
<button class="lg-key is-round" aria-label="Edit" data-tip="Edit · E">…</button>  <!-- what follows the dot is drawn as a key -->
<span class="lg-dots" role="img" aria-label="Waiting"><i></i><i></i><i></i></span>
```

### Events

`lg-change` bubbles from a dock, a row of options or tools, a switch, a tick or a flip. The value is in `event.detail.value`.

```js
document.addEventListener("lg-change", (e) => console.log(e.target, e.detail.value));
```

## 6. Motion

One material, described once. It **keeps its volume**: pressed flat it gets wider, pulled along it gets thinner.

| Curve | Passes its end by | Use it for |
|---|---|---|
| `--lg-jelly` | about 10 % | keys, knobs, beads, drops |
| `--lg-jelly-big` | about 5 % | cards and panels: the same swing would be too much at that size |
| `--lg-spring` | about 1.5 % | sizes, words, positions: what has to land in place |
| `--lg-flow` | never | surfaces that open or fold. They go there and stop. |
| `--lg-ease` | never | colour and light only |

| Time | |
|---|---|
| `--lg-t-1` 100 ms | press, colour |
| `--lg-t-2` 160 ms | hover |
| `--lg-t-3` 240 ms | toggles |
| `--lg-t-4` 360 ms | panels |
| `--lg-t-jelly` 620 ms | anything on a jelly curve, the swing included |

- Animate `scale`, `translate`, `rotate`. Almost nothing fades: glass loses its blur while its opacity is below 1, and looks broken until it is back.
- Things come from where they belong: a menu out of its key, a tooltip out of its tail, a toast out of the edge, and never over the dock (`toast({ within: app })` keeps it inside).
- Nothing flashes, nothing loops, except three waiting drops.
- What is carried by the pointer is soft: `LiquidGlass.drag(el)`. Drops that come near each other join: `LiquidGlass.neck(a, b)` gives the path between them.
- With `prefers-reduced-motion` all of it stands still, and everything still works.

Everything in the script:

| | |
|---|---|
| `in(el)` `out(el)` | a surface comes, and goes |
| `dropIn(el)` `dropOut(el)` | a small piece swells out of nothing, and back |
| `wobble(el, { x })` | something bumped into it |
| `glide(row, chosen)` | the clear drop runs to what is chosen |
| `drag(el, { within })` `softBody(el)` | carried, and how it stretches |
| `refract(el, { bend, rim, zoom })` | it bends what lies behind it |
| `neck(a, b)` `melt(row)` | the liquid between two drops |
| `toast({…})` `tip(el)` | a message, a tooltip |
| `start(root)` | wire up a shadow root |

## 7. Icons

`<i class="lg-bead" data-icon="copy"></i>` and it is filled in, in the colour of its meaning. Three coats:

| | |
|---|---|
| `<i class="lg-bead" data-icon="copy">` | white on a bead. Nearly always this one. |
| `<i data-icon="copy">` | in two tones of its colour, without a bead: tools at rest |
| `<i data-icon="copy" class="is-ink">` | in the colour of the words beside it |

- Drawn on 24 × 24 in solid shapes with round corners. No outlines, no shine, no shadow on the sign.
- Each moves **for what it is**: the lid of the bin lifts, the arrow travels, the pen writes, the bell swings. Once, when it is pointed at. It never idles.
- Your own: `LiquidGlassIcons.add("name", "teal", "<path class='i1' d='…'/>")`. `i1` is the body, `i2` a mark on it, `i3` a paler piece behind; `i1s`, `i2s`, `i3s` are the same as thick lines.

The names: `copy`, `download`, `upload`, `share`, `search`, `settings`, `trash`, `star`, `heart`, `bell`, `mail`, `chat`, `link`, `external`, `edit`, `pen`, `palette`, `layers`, `camera`, `gallery`, `film`, `record`, `play`, `pause`, `mic`, `voice`, `sound`, `clipboard`, `folder`, `file`, `words`, `text`, `code`, `globe`, `lock`, `unlock`, `visible`, `eyeOff`, `shield`, `check`, `close`, `plus`, `minus`, `more`, `chevron`, `prev`, `next`, `sun`, `moon`, `sparkle`, `pin`, `timer`, `recent`, `reload`, `undo`, `redo`, `grid`, `list`, `sliders`, `person`, `phone`, `wallet`, `key`, `bulb`, `book`, `info`, `alert`, `region`, `convert`, `cursor`.

## 8. Themes

It follows the system. `data-theme="light"` or `"dark"` pins it, on `<html>` or on any element, so a dark bar can lie on a light page.

Dark is not light turned over. It is the same material in a deep tint: the body goes to grey, the frost is dimmed (`brightness(0.9)`), and the light moves to the rim. Nothing glows more because it is dark.

## 9. Rules, and how to check them

| Rule | Wrong | Right |
|---|---|---|
| **Only what is on glows** | every key has its light | one key has, and you can tell |
| **Where you are is clear** | the chosen tab is filled with the accent colour | the brightest glass, without colour, taller than its bar |
| **No box in a box** | a rimmed plate on a card, a rail on a bar | the name lies on the picture's own softened foot |
| **The icon becomes the drop** | a square tile or a ring behind what is chosen | the sign itself swells into a bead |
| **Colour lies in the glass** | a solid fill with a white shine on top | a lens of tinted glass in a clear pane |
| **Glass needs something behind it** | glass on flat grey | a picture, a page, or `.lg-canvas` |

Before you call it done:

- [ ] No `border`, no hand-written `box-shadow`, `backdrop-filter` or easing outside the kit
- [ ] No `opacity` animation on anything with a frost
- [ ] No coloured shadow and no outer glow anywhere
- [ ] One `backdrop-filter` for each surface, none on the keys that lie on it
- [ ] One `.lg-main` for each view
- [ ] Each `data-hue` means one thing in the whole product
- [ ] Every key with only a sign has an `aria-label`, and a `data-tip`
- [ ] Words hold on the lightest and on the darkest thing that can come behind them. If not: more body, never a shadow on the letters
- [ ] Light, dark, and a phone at 390 px have all been looked at

## 10. Without the kit

Another stack, or only one surface? This is the whole material in one rule, in light and in dark.

```css
.glass {
  border-radius: 999px;
  background: linear-gradient(110deg, rgb(91 155 255 / .18), rgb(177 138 255 / .11) 50%, rgb(255 134 186 / .14)), rgb(255 255 255 / .24);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / .1),
    inset 1.8px 3px 0 -2px rgb(255 255 255 / .9),
    inset -2px -2px 0 -2px rgb(255 255 255 / .8),
    inset -3px -8px 1px -6px rgb(255 255 255 / .6),
    inset -.3px -1px 4px 0 rgb(0 0 0 / .12),
    inset -1.5px 2.5px 0 -2px rgb(0 0 0 / .2),
    inset 0 3px 4px -2px rgb(0 0 0 / .2),
    inset 2px -6.5px 1px -4px rgb(0 0 0 / .1),
    0 1px 5px rgb(0 0 0 / .1), 0 6px 16px rgb(0 0 0 / .08);
}
@media (prefers-color-scheme: dark) {
  .glass {
    background: linear-gradient(115deg, rgb(143 162 255 / .1), rgb(164 107 255 / .06) 48%, rgb(79 216 232 / .08)), rgb(40 42 52 / .46);
    -webkit-backdrop-filter: blur(22px) saturate(180%) brightness(.9);
    backdrop-filter: blur(22px) saturate(180%) brightness(.9);
    box-shadow:
      inset 0 0 0 1px rgb(255 255 255 / .08),
      inset 1.8px 3px 1px -2px rgb(255 255 255 / .56),
      inset -2px -2px 1px -2px rgb(255 255 255 / .5),
      inset -3px -8px 2px -6px rgb(255 255 255 / .38),
      inset 0 3px 4px -2px rgb(0 0 0 / .16),
      0 1px 5px rgb(0 0 0 / .24), 0 6px 16px rgb(0 0 0 / .2), 0 18px 40px -16px rgb(0 0 0 / .5);
  }
}
```

The spring, for anything that takes a function: damping 0.6, 0.7 or 0.8.

```js
const springAt = (damping, t) => {
  const root = Math.sqrt(1 - damping ** 2), w = Math.log(1 / (0.004 * root)) / damping;
  return 1 - Math.exp(-damping * w * t) * (Math.cos(w * root * t) + (damping / root) * Math.sin(w * root * t));
};
```
