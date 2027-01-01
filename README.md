<h1 align="center">Liquid Glass</h1>

<p align="center">Clear glass, motion like jelly, and light only where something is on.<br>A whole design language in plain HTML and CSS. No build, no dependencies.</p>

<p align="center">
  <a href="https://arsalan06106.github.io/liquid-glass-html-css/"><b>Live showcase</b></a> ·
  <a href="DESIGN.md"><b>Design reference</b></a> ·
  <a href="#use-it"><b>Use it</b></a> ·
  <a href="#see-it-in-real-action"><b>See it in real action</b></a>
</p>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.webp"><img src="docs/images/hero-light.webp" alt="The showcase: a clear drop bends the large white letters behind it, over a lake"></picture>

<p align="center"><img src="docs/motion/icons.gif" width="560" alt="Twenty-one icons on coloured beads. Lids lift, bells swing, pens write"></p>

## One small app, all of it glass

Not pictures of parts. In the [showcase](https://arsalan06106.github.io/liquid-glass-html-css/) you can sort this gallery, draw on the wall, and mix the sound of water, which is made in your browser as you listen.

<p align="center"><img src="docs/motion/app.webp" width="1000" alt="The app in use: pictures are sorted, one becomes the wall, a line of light is drawn, the glass turns dark"></p>

| Draw | Sound |
|:---:|:---:|
| <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/app-draw-dark.webp"><img src="docs/images/app-draw-light.webp" alt="A line of light and a row of drops drawn over a lake, tools on bars of glass above"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/app-sound-dark.webp"><img src="docs/images/app-sound-light.webp" alt="A player of glass with three sliders, and waves of sound behind it"></picture> |

## It bends the light

`LiquidGlass.refract(el)` draws a map for the shape of the glass and bends what lies behind it, most of all at the rim. Chrome and Edge can do it; elsewhere the same glass is frosted.

<p align="center"><img src="docs/motion/lens.webp" width="800" alt="A clear drop is carried over large letters, and they bend in it"></p>

## It moves like jelly

One soft material, described once. It runs a little past, comes back, and is still. Pressed flat it gets wider, pulled along it gets thinner.

<p align="center"><img src="docs/motion/drops.gif" width="560" alt="Two drops are pulled apart until the liquid between them tears, and join again"></p>
<p align="center"><img src="docs/motion/controls.gif" width="560" alt="Switches, colour gems and three waiting drops, all soft"></p>

| Dock | Keys |
|:---:|:---:|
| <img src="docs/motion/dock.webp" alt="A clear drop glides along a dock and opens with the name of each tab"> | <img src="docs/motion/keys.webp" alt="Main keys give where they are pressed and fill with their own light"> |

## The glass

A body, a frost, a rim. In the showcase you can switch each of them off and see what it was doing.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/lab-dark.webp"><img src="docs/images/lab-light.webp" alt="A panel of glass that describes its own layers, and the CSS it is made of"></picture>

## The parts

Every part is a class and an ARIA attribute, in light and in dark. What you see below is your own theme.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/dock-dark.webp"><img src="docs/images/dock-light.webp" alt="The dock, once with every name and once with only the chosen one"></picture>

<table>
<tr><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/keys-dark.webp"><img src="docs/images/keys-light.webp" alt="Main key"></picture><br><b>Main key</b><br><code>.lg-main</code></td><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/bar-dark.webp"><img src="docs/images/bar-light.webp" alt="Bar and clear keys"></picture><br><b>Bar and clear keys</b><br><code>.lg-glass .lg-key</code></td></tr>
<tr><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/options-dark.webp"><img src="docs/images/options-light.webp" alt="Options"></picture><br><b>Options</b><br><code>.lg-seg</code></td><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/tools-dark.webp"><img src="docs/images/tools-light.webp" alt="Tools"></picture><br><b>Tools</b><br><code>.lg-tools</code></td></tr>
<tr><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/card-dark.webp"><img src="docs/images/card-light.webp" alt="Card and tray"></picture><br><b>Card and tray</b><br><code>.lg-card .lg-tray</code></td><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/toast-dark.webp"><img src="docs/images/toast-light.webp" alt="Toast"></picture><br><b>Toast</b><br><code>.lg-toast</code></td></tr>
<tr><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/menu-dark.webp"><img src="docs/images/menu-light.webp" alt="Menu"></picture><br><b>Menu</b><br><code>.lg-menu</code></td><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/field-dark.webp"><img src="docs/images/field-light.webp" alt="Field and flip"></picture><br><b>Field and flip</b><br><code>.lg-field .lg-flip</code></td></tr>
<tr><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/switch-dark.webp"><img src="docs/images/switch-light.webp" alt="Switch"></picture><br><b>Switch</b><br><code>.lg-switch</code></td><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/slider-dark.webp"><img src="docs/images/slider-light.webp" alt="Slider and meter"></picture><br><b>Slider and meter</b><br><code>.lg-range .lg-meter</code></td></tr>
<tr><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/gem-dark.webp"><img src="docs/images/gem-light.webp" alt="Colour gem"></picture><br><b>Colour gem</b><br><code>.lg-gem</code></td><td align="center" width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/label-dark.webp"><img src="docs/images/label-light.webp" alt="Label, tag, tick, waiting"></picture><br><b>Label, tag, tick, waiting</b><br><code>.lg-label .lg-tag .lg-tick .lg-dots</code></td></tr>
</table>

## Seventy icons

White on a bead of its own colour, and each moves for what it is. Fourteen colours, one meaning each.

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/icons-dark.webp"><img src="docs/images/icons-light.webp" alt="All seventy icons with their names"></picture>

## Use it

Copy four files. Only the first is needed.

```html
<link rel="stylesheet" href="liquid-glass.css">
<link rel="stylesheet" href="liquid-glass-icons.css">
<script src="liquid-glass.js" defer></script>
<script src="liquid-glass-icons.js" defer></script>
```

Lay glass on something, because on flat grey there is nothing to bend.

```html
<body class="lg-canvas">
  <div class="lg-glass">
    <button class="lg-main" data-hue="iris"><i class="lg-lens" data-icon="copy"></i><span>Copy</span></button>
    <button class="lg-key is-round" aria-label="Edit" data-tip="Edit"><i class="lg-bead" data-icon="edit"></i></button>
  </div>
</body>
```

- **Theme** follows the system. `data-theme="dark"` pins it, on the page or on one corner of it.
- **Colour** is `data-hue="iris"`, or your own pair: `style="--hue-a: #97a6ff; --hue-b: #5a59f0"`.
- **React, Vue, Svelte**: the same classes and attributes. What is added later comes alive by itself; for a shadow root call `LiquidGlass.start(root)`.

### With a coding agent

[DESIGN.md](DESIGN.md) is the whole language on one page: tokens, recipes, markup, motion, rules and a checklist. Paste this:

```text
Restyle this project in the Liquid Glass design language.
Read https://raw.githubusercontent.com/arsalan06106/liquid-glass-html-css/main/DESIGN.md first and keep to its rules.
Copy liquid-glass.css, liquid-glass.js and the two icon files from that repo, use their classes, and write no glass, shadow or easing of your own.
```

## Six rules that keep it glass

Most liquid glass turns cheap in the same few ways. Each of these was a mistake once.

<table>
<tr><td align="center" width="50%"><b>Only what is on glows</b><br><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/rule-1-dark.webp"><img src="docs/images/rule-1-light.webp" alt="Only what is on glows: right, then wrong"></picture></td><td align="center" width="50%"><b>Where you are is clear</b><br><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/rule-2-dark.webp"><img src="docs/images/rule-2-light.webp" alt="Where you are is clear: right, then wrong"></picture></td></tr>
<tr><td align="center" width="50%"><b>No box in a box</b><br><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/rule-3-dark.webp"><img src="docs/images/rule-3-light.webp" alt="No box in a box: right, then wrong"></picture></td><td align="center" width="50%"><b>The icon becomes the drop</b><br><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/rule-4-dark.webp"><img src="docs/images/rule-4-light.webp" alt="The icon becomes the drop: right, then wrong"></picture></td></tr>
<tr><td align="center" width="50%"><b>Colour lies in the glass</b><br><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/rule-5-dark.webp"><img src="docs/images/rule-5-light.webp" alt="Colour lies in the glass: right, then wrong"></picture></td><td align="center" width="50%"><b>Glass needs something behind it</b><br><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/rule-6-dark.webp"><img src="docs/images/rule-6-light.webp" alt="Glass needs something behind it: right, then wrong"></picture></td></tr>
</table>

## See it in real action

This language was made for **SwiftSelect**, a free Chrome extension that captures, records and keeps anything on a page. There the glass lies on every website there is, light or dark, and has to hold.

<p align="center"><a href="https://chromewebstore.google.com/detail/swiftselect-capture-copy/aboceojignbeaclebdpjjgkocmdldoec"><img src="showcase/swiftselect/copied.webp" alt="SwiftSelect's toolbar over a page, and its message after a capture"></a></p>

| | |
|:---:|:---:|
| <img src="showcase/swiftselect/clipboard.webp" alt="SwiftSelect's clipboard and gallery"> | <img src="showcase/swiftselect/studio.webp" alt="SwiftSelect's studio covering private details"> |

<p align="center">
  <a href="https://chromewebstore.google.com/detail/swiftselect-capture-copy/aboceojignbeaclebdpjjgkocmdldoec"><b>Add SwiftSelect to Chrome</b></a> ·
  <a href="https://github.com/arsalan06106/SwiftSelect-capture-copy-download-screenshots"><b>SwiftSelect on GitHub</b></a>
</p>

## Browsers

Made for Chrome, Edge and Safari, and it works in Firefox. It needs `backdrop-filter`, `color-mix()` and `linear()` easing, which all of them have had since the end of 2023. It was checked in Chrome. Less motion, less transparency and high contrast are respected.

## What is in here

| | |
|---|---|
| `liquid-glass.css` `liquid-glass.js` | the kit |
| `liquid-glass-icons.css` `liquid-glass-icons.js` | the icons |
| `DESIGN.md` | the design reference |
| `index.html` `showcase/` | the showcase |
| `tools/` | checks the kit and takes the pictures above (`npm i && npm run check`) |
| `v1/` | [the first version](v1/liquid-glass-showcase.html) of this repo, one file without a script |

## Licence

[Apache 2.0](LICENSE). Use it, change it, sell what you make with it. SwiftSelect's name, logo and pictures are not part of that. The Inter typeface in `showcase/fonts` has its own licence, which lies beside it.
