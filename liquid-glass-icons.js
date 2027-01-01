/*! Liquid Glass icons · 70 drawings that move
 *
 *   <i class="lg-bead" data-icon="copy"></i>      filled in by itself, now and later
 *   LiquidGlassIcons.bead("copy")                 …or as a string, for templates
 *   LiquidGlassIcons.icon("copy"), .ink("copy")
 *   LiquidGlassIcons.play(element)                moves once, as under the pointer
 *   LiquidGlassIcons.add("name", "teal", "<svg parts>")   your own
 *
 * Drawn on 24 × 24 from four kinds of piece: i1 the body, i2 a mark on it, i3
 * a paler piece behind, and each as a thick line: i1s, i2s, i3s. What moves is
 * a group (i-lid, i-arrow …); liquid-glass-icons.css says how.
 * Needs liquid-glass.css and liquid-glass-icons.css.
 */
(() => {
  const SET = {
    copy: ["iris", "<g class='i-back'><rect class='i3' x='2.8' y='2.8' width='12.6' height='12.6' rx='4'/></g><g class='i-front'><rect class='i1' x='8' y='8' width='13.2' height='13.2' rx='4.2'/><path class='i2s' stroke-width='1.9' d='M11.9 12.9h5.4M11.9 16.4h3.4'/></g>"],
    download: ["green", "<g class='i-tray'><path class='i3s' stroke-width='2.8' d='M4 15.8v1.4a3.4 3.4 0 0 0 3.4 3.4h9.2a3.4 3.4 0 0 0 3.4-3.4v-1.4'/></g><g class='i-arrow'><path class='i1s' stroke-width='3' d='M12 3.6v9'/><path class='i1s' stroke-width='3' d='M7.6 9.4l4.4 4.4 4.4-4.4'/></g>"],
    upload: ["blue", "<g class='i-tray'><path class='i3s' stroke-width='2.8' d='M4 15.8v1.4a3.4 3.4 0 0 0 3.4 3.4h9.2a3.4 3.4 0 0 0 3.4-3.4v-1.4'/></g><g class='i-arrow'><path class='i1s' stroke-width='3' d='M12 13.8v-9'/><path class='i1s' stroke-width='3' d='M7.6 8.2 12 3.8l4.4 4.4'/></g>"],
    share: ["blue", "<g class='i-tray'><path class='i3s' stroke-width='2.8' d='M4.4 12.6v4.6a3.4 3.4 0 0 0 3.4 3.4h8.4a3.4 3.4 0 0 0 3.4-3.4v-4.6'/></g><g class='i-arrow'><path class='i1s' stroke-width='3' d='M12 14V4.6'/><path class='i1s' stroke-width='3' d='M7.8 8 12 3.8 16.2 8'/></g>"],
    search: ["blue", "<g class='i-glass'><circle class='i3' cx='10.6' cy='10.6' r='6.2'/><path class='i1s' stroke-width='2.6' d='M10.6 4.4a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 1 1 0-12.4z'/><path class='i1s' stroke-width='3.3' d='M15.5 15.5l4.6 4.6'/></g>"],
    settings: ["slate", "<g class='i-gear'><circle class='i1' cx='12' cy='12' r='7.3'/><circle class='i1' cx='18.56' cy='14.72' r='2.35'/><circle class='i1' cx='14.72' cy='18.56' r='2.35'/><circle class='i1' cx='9.28' cy='18.56' r='2.35'/><circle class='i1' cx='5.44' cy='14.72' r='2.35'/><circle class='i1' cx='5.44' cy='9.28' r='2.35'/><circle class='i1' cx='9.28' cy='5.44' r='2.35'/><circle class='i1' cx='14.72' cy='5.44' r='2.35'/><circle class='i1' cx='18.56' cy='9.28' r='2.35'/><circle class='i2' cx='12' cy='12' r='3.3'/></g>"],
    trash: ["red", "<g class='i-lid'><path class='i1s' stroke-width='1.9' d='M9.4 4.3c.2-.9.9-1.5 1.8-1.5h1.6c.9 0 1.6.6 1.8 1.5'/><rect class='i1' x='3.2' y='4.2' width='17.6' height='3.7' rx='1.85'/></g><g class='i-bin'><path class='i1' d='M5 9.4h14l-.9 8.9a3.4 3.4 0 0 1-3.4 3.1H9.3a3.4 3.4 0 0 1-3.4-3.1z'/><path class='i2s' stroke-width='1.9' d='M10 12.7v5M14 12.7v5'/></g>"],
    star: ["amber", "<g class='i-star'><path class='i1' d='M11.07 3.93Q12 2.1 12.93 3.93L14.49 6.99Q15.12 8.21 16.47 8.43L19.86 8.96Q21.89 9.29 20.44 10.74L18.01 13.17Q17.04 14.14 17.26 15.49L17.79 18.88Q18.11 20.91 16.28 19.98L13.22 18.42Q12 17.8 10.78 18.42L7.72 19.98Q5.89 20.91 6.21 18.88L6.74 15.49Q6.96 14.14 5.99 13.17L3.56 10.74Q2.11 9.29 4.14 8.96L7.53 8.43Q8.88 8.21 9.51 6.99z'/></g>"],
    heart: ["pink", "<g class='i-beat'><path class='i1' d='M12 20.6c-.5 0-1-.2-1.4-.5C6.4 16.7 2.4 13.3 2.4 8.9a5.3 5.3 0 0 1 9.6-3.1 5.3 5.3 0 0 1 9.6 3.1c0 4.4-4 7.8-8.2 11.2-.4.3-.9.5-1.4.5z'/></g>"],
    bell: ["amber", "<g class='i-ring'><path class='i3s' stroke-width='2.4' d='M9.8 20.4a2.5 2.5 0 0 0 4.4 0'/><path class='i1' d='M12 2.6a6.7 6.7 0 0 1 6.7 6.7v2.9c0 .7.2 1.3.5 1.9l.7 1.1a1.7 1.7 0 0 1-1.5 2.6H5.6a1.7 1.7 0 0 1-1.5-2.6l.7-1.1c.3-.6.5-1.2.5-1.9V9.3A6.7 6.7 0 0 1 12 2.6z'/></g>"],
    mail: ["blue", "<rect class='i1' x='2' y='4.4' width='20' height='15.2' rx='4.6'/><g class='i-flap'><path class='i2s' stroke-width='2.1' d='M6 9l4.4 3.5a2.6 2.6 0 0 0 3.2 0L18 9'/></g>"],
    chat: ["sky", "<g class='i-bubble'><path class='i1' d='M7 3.6h10a4.4 4.4 0 0 1 4.4 4.4v5a4.4 4.4 0 0 1-4.4 4.4h-4.3l-4.1 3.5c-.7.6-1.7.1-1.7-.8v-2.8A4.4 4.4 0 0 1 2.6 13V8A4.4 4.4 0 0 1 7 3.6z'/></g><g class='i-a'><circle class='i2' cx='8' cy='10.5' r='1.3'/></g><g class='i-b'><circle class='i2' cx='12' cy='10.5' r='1.3'/></g><g class='i-c'><circle class='i2' cx='16' cy='10.5' r='1.3'/></g>"],
    link: ["teal", "<g class='i-l'><path class='i1s' stroke-width='2.8' d='M10.6 7.4H8.4a4.6 4.6 0 0 0 0 9.2h2.2'/></g><g class='i-r'><path class='i1s' stroke-width='2.8' d='M13.4 7.4h2.2a4.6 4.6 0 0 1 0 9.2h-2.2'/></g><path class='i3s' stroke-width='2.6' d='M9 12h6'/>"],
    external: ["blue", "<path class='i3s' stroke-width='2.6' d='M17.8 14v2.6a3.6 3.6 0 0 1-3.6 3.6H7.4a3.6 3.6 0 0 1-3.6-3.6V9.8a3.6 3.6 0 0 1 3.6-3.6H10'/><g class='i-arrow'><path class='i1s' stroke-width='2.8' d='M14.2 3.8h6v6'/><path class='i1s' stroke-width='2.8' d='M19.6 4.4l-8.2 8.2'/></g>"],
    edit: ["pink", "<g class='i-pen'><path class='i1' d='M15.3 3.9a3 3 0 0 1 4.3 0l.5.5a3 3 0 0 1 0 4.3L9.6 19.2c-.3.3-.6.5-1 .6l-3.9 1.1a1.3 1.3 0 0 1-1.6-1.6l1.1-3.9c.1-.4.3-.7.6-1z'/><path class='i2s' stroke-width='1.8' d='M13.3 6.4l4.3 4.3'/></g>"],
    pen: ["pink", "<g class='i-pen'><path class='i1' d='M15.3 3.9a3 3 0 0 1 4.3 0l.5.5a3 3 0 0 1 0 4.3L9.6 19.2c-.3.3-.6.5-1 .6l-3.9 1.1a1.3 1.3 0 0 1-1.6-1.6l1.1-3.9c.1-.4.3-.7.6-1z'/><path class='i2s' stroke-width='1.8' d='M13.3 6.4l4.3 4.3'/></g>"],
    palette: ["pink", "<g class='i-turn'><path class='i1' d='M12 2.6a9.4 9.4 0 1 0 0 18.8c1.7 0 2.6-1.5 2.1-3-.5-1.6.5-2.9 2.1-2.9h1.9c2 0 3.5-1.6 3.4-3.7C21.2 6.6 17 2.6 12 2.6z'/><circle class='i2' cx='7.2' cy='11.6' r='1.5'/><circle class='i2' cx='10.2' cy='7.3' r='1.5'/><circle class='i2' cx='15.2' cy='7.5' r='1.5'/></g>"],
    layers: ["indigo", "<g class='i-c'><path class='i3' d='M4.1 14.6 12 18.4l7.9-3.8c1.3.6 1.3 2.2.1 2.8l-6.7 3.3a3 3 0 0 1-2.6 0L4 17.4c-1.2-.6-1.2-2.2.1-2.8z'/></g><g class='i-a'><path class='i1' d='M10.7 3a3 3 0 0 1 2.6 0L20 6.3c1.2.6 1.2 2.3 0 2.9l-6.7 3.3a3 3 0 0 1-2.6 0L4 9.2C2.8 8.6 2.8 6.9 4 6.3z'/></g><g class='i-b'><path class='i1 is-mid' d='M4.1 10.2 12 14l7.9-3.8c1.3.6 1.3 2.2.1 2.8l-6.7 3.3a3 3 0 0 1-2.6 0L4 13c-1.2-.6-1.2-2.2.1-2.8z'/></g>"],
    camera: ["sky", "<path class='i1' d='M8.7 4.8 9.4 3.9A2.6 2.6 0 0 1 11.4 3h1.2c.8 0 1.5.3 2 .9l.7.9h1.9A4.4 4.4 0 0 1 21.6 9.2v6.6a4.4 4.4 0 0 1-4.4 4.4H6.8a4.4 4.4 0 0 1-4.4-4.4V9.2a4.4 4.4 0 0 1 4.4-4.4z'/><g class='i-core'><circle class='i2' cx='12' cy='12.4' r='4.1'/><circle class='i1' cx='12' cy='12.4' r='1.9'/></g>"],
    gallery: ["indigo", "<rect class='i1' x='2.4' y='3.4' width='19.2' height='17.2' rx='5'/><g class='i-sun'><circle class='i2' cx='8.2' cy='9' r='2'/></g><g class='i-hills'><path class='i2s' stroke-width='2' d='M5.4 17l3.7-3.9a1.6 1.6 0 0 1 2.3 0l1.7 1.8 1.9-2a1.6 1.6 0 0 1 2.3 0l1.5 1.6'/></g>"],
    film: ["red", "<rect class='i1' x='2' y='5.8' width='14' height='12.4' rx='4.2'/><g class='i-lens'><path class='i1' d='M17.4 10.3l2.9-2.2c.7-.5 1.7 0 1.7.9v6c0 .9-1 1.4-1.7.9l-2.9-2.2z'/></g><g class='i-core'><circle class='i2' cx='6.9' cy='10.3' r='1.7'/></g>"],
    record: ["violet", "<rect class='i1' x='2' y='3.2' width='20' height='14.2' rx='4.6'/><path class='i3s' stroke-width='2.7' d='M8.4 20.7h7.2'/><g class='i-core'><circle class='i2' cx='12' cy='10.3' r='3.1'/></g>"],
    play: ["blue", "<g class='i-play'><path class='i1' d='M7.2 5.7c0-1.7 1.9-2.7 3.3-1.8l9.4 6.3c1.3.8 1.3 2.7 0 3.6l-9.4 6.3c-1.4.9-3.3-.1-3.3-1.8z'/></g>"],
    pause: ["blue", "<g class='i-a'><rect class='i1' x='5.6' y='4' width='4.8' height='16' rx='2.1'/></g><g class='i-b'><rect class='i1' x='13.6' y='4' width='4.8' height='16' rx='2.1'/></g>"],
    mic: ["orange", "<rect class='i1' x='8' y='2.4' width='8' height='12.4' rx='4'/><g class='i-stand'><path class='i3s' stroke-width='2.5' d='M4.8 11.4a7.2 7.2 0 0 0 14.4 0M12 18.6v2.6'/></g><path class='i2s' stroke-width='1.9' d='M12 6.2v2.6'/>"],
    voice: ["sky", "<g class='i-bubble'><path class='i1' d='M7 3.6h10a4.4 4.4 0 0 1 4.4 4.4v5a4.4 4.4 0 0 1-4.4 4.4h-4.3l-4.1 3.5c-.7.6-1.7.1-1.7-.8v-2.8A4.4 4.4 0 0 1 2.6 13V8A4.4 4.4 0 0 1 7 3.6z'/></g><g class='i-a'><path class='i2s' stroke-width='1.9' d='M7.6 9.4v2.4'/></g><g class='i-b'><path class='i2s' stroke-width='1.9' d='M10.6 7.8v5.6'/></g><g class='i-c'><path class='i2s' stroke-width='1.9' d='M13.6 8.8v3.6'/></g><g class='i-d'><path class='i2s' stroke-width='1.9' d='M16.6 9.8v1.6'/></g>"],
    sound: ["teal", "<path class='i1' d='M3 9.8c0-.8.6-1.4 1.4-1.4h2.7l3.7-3.3c.9-.8 2.3-.2 2.3 1v11.8c0 1.2-1.4 1.8-2.3 1l-3.7-3.3H4.4c-.8 0-1.4-.6-1.4-1.4z'/><g class='i-a'><path class='i3s' stroke-width='2.4' d='M16.2 9.4a3.7 3.7 0 0 1 0 5.2'/></g><g class='i-b'><path class='i3s' stroke-width='2.4' d='M19 6.7a7.5 7.5 0 0 1 0 10.6'/></g>"],
    clipboard: ["iris", "<g class='i-sheet'><rect class='i1' x='3.8' y='3.6' width='16.4' height='18' rx='4.8'/><g class='i-lines'><path class='i2s' stroke-width='2' d='M8.4 12h7.2M8.4 16.2h4.4'/></g></g><g class='i-clip'><rect class='i2' x='8' y='1.9' width='8' height='4.9' rx='2.45'/><rect class='i1o' x='8' y='1.9' width='8' height='4.9' rx='2.45'/></g>"],
    folder: ["amber", "<g class='i-back'><path class='i3' d='M3 8V6.6a3 3 0 0 1 3-3h2.9c.8 0 1.6.3 2.1.9l1 1.1H18a3 3 0 0 1 3 3V12H3z'/></g><g class='i-front'><path class='i1' d='M3.9 9.3h16.2a1.8 1.8 0 0 1 1.8 2l-.8 6.4a3.4 3.4 0 0 1-3.4 3H6.3a3.4 3.4 0 0 1-3.4-3l-.8-6.4a1.8 1.8 0 0 1 1.8-2z'/></g>"],
    file: ["slate", "<path class='i1' d='M7.8 2.6h5.3c.7 0 1.4.3 1.9.8l3.9 3.9c.5.5.8 1.2.8 1.9v8.6a3.6 3.6 0 0 1-3.6 3.6H7.8a3.6 3.6 0 0 1-3.6-3.6V6.2a3.6 3.6 0 0 1 3.6-3.6z'/><g class='i-a'><path class='i2s' stroke-width='1.9' d='M8 12.4h7.8'/></g><g class='i-b'><path class='i2s' stroke-width='1.9' d='M8 16.2h4.8'/></g>"],
    words: ["amber", "<rect class='i1' x='3' y='3' width='18' height='18' rx='5'/><g class='i-a'><path class='i2s' stroke-width='1.9' d='M7.6 8.4h8.8'/></g><g class='i-b'><path class='i2s' stroke-width='1.9' d='M7.6 12h8.8'/></g><g class='i-c'><path class='i2s' stroke-width='1.9' d='M7.6 15.6h5'/></g>"],
    text: ["amber", "<g class='i-cap'><path class='i1s' stroke-width='3.1' d='M5 8.2V6.8c0-1 .7-1.7 1.7-1.7h10.6c1 0 1.7.7 1.7 1.7v1.4'/></g><g class='i-stem'><path class='i1s' stroke-width='3.3' d='M12 5.3v13.6'/><path class='i1s' stroke-width='3.1' d='M9.6 19h4.8'/></g>"],
    code: ["indigo", "<g class='i-l'><path class='i1s' stroke-width='2.8' d='M8.4 7.4L3.8 12l4.6 4.6'/></g><g class='i-r'><path class='i1s' stroke-width='2.8' d='M15.6 7.4l4.6 4.6-4.6 4.6'/></g><path class='i3s' stroke-width='2.4' d='M13.4 5.4l-2.8 13.2'/>"],
    globe: ["teal", "<circle class='i1' cx='12' cy='12' r='9.4'/><g class='i-turn'><path class='i2s' stroke-width='1.7' d='M12 2.8c2.7 2.7 4 5.8 4 9.2s-1.3 6.5-4 9.2c-2.7-2.7-4-5.8-4-9.2s1.3-6.5 4-9.2z'/></g><path class='i2s' stroke-width='1.7' d='M3 12h18'/>"],
    lock: ["slate", "<g class='i-shackle'><path class='i1s' stroke-width='2.6' d='M7.6 11V8.2a4.4 4.4 0 0 1 8.8 0V11'/></g><rect class='i1' x='4' y='9.8' width='16' height='11.6' rx='4.2'/><path class='i2s' stroke-width='2.2' d='M12 14.4v2.6'/>"],
    unlock: ["slate", "<g class='i-shackle'><path class='i1s' stroke-width='2.6' d='M7.6 11V8a4.4 4.4 0 0 1 8.3-2.1'/></g><rect class='i1' x='4' y='9.8' width='16' height='11.6' rx='4.2'/><path class='i2s' stroke-width='2.2' d='M12 14.4v2.6'/>"],
    visible: ["sky", "<g class='i-lid'><path class='i1' d='M12 4.9c4.9 0 8.3 3.1 10 6 .4.7.4 1.5 0 2.2-1.7 2.9-5.1 6-10 6s-8.3-3.1-10-6a2.2 2.2 0 0 1 0-2.2c1.7-2.9 5.1-6 10-6z'/></g><g class='i-iris'><circle class='i2' cx='12' cy='12' r='4.3'/><circle class='i1' cx='12' cy='12' r='2.2'/><circle class='i2' cx='13.5' cy='10.6' r='0.95'/></g>"],
    eyeOff: ["slate", "<path class='i3' d='M12 4.9c4.9 0 8.3 3.1 10 6 .4.7.4 1.5 0 2.2-1.7 2.9-5.1 6-10 6s-8.3-3.1-10-6a2.2 2.2 0 0 1 0-2.2c1.7-2.9 5.1-6 10-6z'/><g class='i-slash'><path class='i1s' stroke-width='2.9' d='M4.4 4.4l15.2 15.2'/></g>"],
    shield: ["green", "<g class='i-shield'><path class='i1' d='M10.9 2.7a3 3 0 0 1 2.2 0l5.4 2.1a2.6 2.6 0 0 1 1.7 2.4v3.9c0 4.9-3 8.3-7.1 10.2a2.7 2.7 0 0 1-2.2 0c-4.1-1.9-7.1-5.3-7.1-10.2V7.2a2.6 2.6 0 0 1 1.7-2.4z'/></g><g class='i-check'><path class='i2s' stroke-width='2.3' d='M8.2 11.9l2.7 2.7 4.9-5.2'/></g>"],
    check: ["green", "<g class='i-check'><path class='i1s' stroke-width='3.3' d='M5 12.9l4.6 4.6L19 7.4'/></g>"],
    close: ["slate", "<g class='i-x'><path class='i1s' stroke-width='3' d='M6.9 6.9l10.2 10.2M17.1 6.9 6.9 17.1'/></g>"],
    plus: ["blue", "<g class='i-x'><path class='i1s' stroke-width='3' d='M12 5.4v13.2M5.4 12h13.2'/></g>"],
    minus: ["slate", "<g class='i-x'><path class='i1s' stroke-width='3' d='M5.6 12h12.8'/></g>"],
    more: ["iris", "<g class='i-a'><circle class='i1' cx='4.7' cy='12' r='2.5'/></g><g class='i-b'><circle class='i1' cx='12' cy='12' r='2.5'/></g><g class='i-c'><circle class='i1' cx='19.3' cy='12' r='2.5'/></g>"],
    chevron: ["slate", "<g class='i-go'><path class='i1s' stroke-width='3' d='M6.4 9.4l5.6 5.6 5.6-5.6'/></g>"],
    prev: ["slate", "<g class='i-go'><path class='i1s' stroke-width='3' d='M14.6 6.4 9 12l5.6 5.6'/></g>"],
    next: ["slate", "<g class='i-go'><path class='i1s' stroke-width='3' d='M9.4 6.4 15 12l-5.6 5.6'/></g>"],
    sun: ["gold", "<g class='i-rays'><path class='i3s' stroke-width='2.6' d='M20.7 12L22.2 12'/><path class='i3s' stroke-width='2.6' d='M18.15 18.15L19.21 19.21'/><path class='i3s' stroke-width='2.6' d='M12 20.7L12 22.2'/><path class='i3s' stroke-width='2.6' d='M5.85 18.15L4.79 19.21'/><path class='i3s' stroke-width='2.6' d='M3.3 12L1.8 12'/><path class='i3s' stroke-width='2.6' d='M5.85 5.85L4.79 4.79'/><path class='i3s' stroke-width='2.6' d='M12 3.3L12 1.8'/><path class='i3s' stroke-width='2.6' d='M18.15 5.85L19.21 4.79'/></g><g class='i-core'><circle class='i1' cx='12' cy='12' r='5.2'/></g>"],
    moon: ["indigo", "<g class='i-moon'><path class='i1' d='M20.3 14.7A9 9 0 1 1 9.3 3.7c.9-.3 1.7.7 1.2 1.5a7 7 0 0 0 8.3 8.3c.8-.5 1.8.3 1.5 1.2z'/></g><g class='i-spark'><path class='i3' d='M17.6 3.2Q18.24 5.76 20.8 6.4Q18.24 7.04 17.6 9.6Q16.96 7.04 14.4 6.4Q16.96 5.76 17.6 3.2z'/></g>"],
    sparkle: ["violet", "<g class='i-star'><path class='i1' d='M10.4 4.4Q12.08 11.12 18.8 12.8Q12.08 14.48 10.4 21.2Q8.72 14.48 2 12.8Q8.72 11.12 10.4 4.4z'/></g><g class='i-spark'><path class='i3' d='M18.8 1.8Q19.52 4.68 22.4 5.4Q19.52 6.12 18.8 9Q18.08 6.12 15.2 5.4Q18.08 4.68 18.8 1.8z'/></g>"],
    pin: ["pink", "<g class='i-pin'><path class='i1s' stroke-width='2.4' d='M12 14.6v6.2'/><path class='i1' d='M9.3 2.4h5.4c1.1 0 1.9 1.2 1.4 2.2l-.7 1.5v2.8l2.6 2.7c1.2 1.3.3 3.3-1.4 3.3H7.4c-1.7 0-2.6-2-1.4-3.3l2.6-2.7V6.1l-.7-1.5c-.5-1 .3-2.2 1.4-2.2z'/></g>"],
    timer: ["gold", "<g class='i-knob'><path class='i1s' stroke-width='2.6' d='M9.9 2.6h4.2'/></g><path class='i1s' stroke-width='2.6' d='M18.7 6.2l.9.9'/><circle class='i1' cx='12' cy='13.3' r='8.3'/><g class='i-hand'><path class='i2s' stroke-width='2.1' d='M12 8.9v4.4l2.8 1.9'/></g>"],
    recent: ["green", "<circle class='i1' cx='12' cy='12' r='9.4'/><g class='i-hand'><path class='i2s' stroke-width='2.2' d='M12 7v5.2l3.3 2.1'/></g>"],
    reload: ["azure", "<g class='i-spin'><path class='i1s' stroke-width='2.8' d='M19 12.4a7.2 7.2 0 1 1-2.3-5.5'/><path class='i1' d='M20.5 4.3c0-.9-1-1.3-1.7-.7l-4.2 4c-.7.7-.2 1.8.7 1.8h4.1c.6 0 1.1-.5 1.1-1.1z'/></g>"],
    undo: ["slate", "<g class='i-turn'><path class='i1s' stroke-width='2.9' d='M8.8 4.6 4.2 9.2l4.6 4.6'/><path class='i1s' stroke-width='2.9' d='M4.6 9.2h9.8a5 5 0 0 1 0 10h-3'/></g>"],
    redo: ["slate", "<g class='i-turn'><path class='i1s' stroke-width='2.9' d='M15.2 4.6l4.6 4.6-4.6 4.6'/><path class='i1s' stroke-width='2.9' d='M19.4 9.2H9.6a5 5 0 0 0 0 10h3'/></g>"],
    grid: ["blue", "<g class='i-a'><rect class='i1' x='3' y='3' width='8' height='8' rx='2.8'/></g><g class='i-b'><rect class='i3' x='13' y='3' width='8' height='8' rx='2.8'/></g><g class='i-c'><rect class='i3' x='3' y='13' width='8' height='8' rx='2.8'/></g><g class='i-d'><rect class='i1' x='13' y='13' width='8' height='8' rx='2.8'/></g>"],
    list: ["blue", "<g class='i-a'><circle class='i1' cx='5' cy='6' r='1.9'/><path class='i3s' stroke-width='3' d='M10.4 6h9.2'/></g><g class='i-b'><circle class='i1' cx='5' cy='12' r='1.9'/><path class='i3s' stroke-width='3' d='M10.4 12h9.2'/></g><g class='i-c'><circle class='i1' cx='5' cy='18' r='1.9'/><path class='i3s' stroke-width='3' d='M10.4 18h9.2'/></g>"],
    sliders: ["orange", "<path class='i3s' stroke-width='2.8' d='M3.8 7.6h16.4M3.8 16.4h16.4'/><g class='i-a'><circle class='i1' cx='15.2' cy='7.6' r='3.5'/><circle class='i2' cx='15.2' cy='7.6' r='1.25'/></g><g class='i-b'><circle class='i1' cx='8.8' cy='16.4' r='3.5'/><circle class='i2' cx='8.8' cy='16.4' r='1.25'/></g>"],
    person: ["azure", "<circle class='i1' cx='12' cy='7.6' r='4.6'/><path class='i3' d='M4 19.4c0-3.6 3.6-5.8 8-5.8s8 2.2 8 5.8c0 1.2-1 2-2.2 2H6.2c-1.2 0-2.2-.8-2.2-2z'/>"],
    phone: ["green", "<g class='i-ring'><path class='i1' d='M7.4 2.9c.9-.4 2-.1 2.6.8l1.4 2.2c.6.9.4 2-.3 2.7l-1 1a12 12 0 0 0 4.3 4.3l1-1c.7-.7 1.8-.9 2.7-.3l2.2 1.4c.9.6 1.2 1.7.8 2.6-.9 2.2-2.8 4-5.3 3.7C8.9 19.6 4.4 15.1 3.7 8.2 3.4 5.7 5.2 3.8 7.4 2.9z'/></g>"],
    wallet: ["teal", "<rect class='i1' x='1.8' y='4.6' width='20.4' height='14.8' rx='4.6'/><g class='i-a'><rect class='i2' x='1.8' y='8.2' width='20.4' height='3' rx='0'/></g><path class='i2s' stroke-width='2' d='M6.2 15.4h4'/>"],
    key: ["amber", "<g class='i-turn'><path class='i1s' stroke-width='2.9' d='M12.4 12.4 20 4.8M17.2 7.6l2.6 2.6'/><circle class='i1' cx='8' cy='16' r='5.6'/><circle class='i2' cx='8' cy='16' r='2'/></g>"],
    bulb: ["gold", "<g class='i-lamp'><path class='i1' d='M12 2.4a7.2 7.2 0 0 1 4.3 13c-.5.4-.8.9-.8 1.5v.1h-7v-.1c0-.6-.3-1.1-.8-1.5A7.2 7.2 0 0 1 12 2.4z'/><path class='i2s' stroke-width='1.7' d='M9.8 9.6l2.2 2 2.2-2M12 11.6V16'/></g><path class='i3s' stroke-width='2.6' d='M9.8 20.4h4.4'/>"],
    book: ["teal", "<g class='i-l'><path class='i1' d='M11.1 6.2C9.5 4.9 7.3 4.2 4.9 4.2A2.5 2.5 0 0 0 2.4 6.7v9.6c0 1.3 1 2.4 2.4 2.5 2.3.1 4.5.7 6.3 1.9z'/></g><g class='i-r'><path class='i1' d='M12.9 6.2c1.6-1.3 3.8-2 6.2-2a2.5 2.5 0 0 1 2.5 2.5v9.6c0 1.3-1 2.4-2.4 2.5-2.3.1-4.5.7-6.3 1.9z'/><path class='i2s' stroke-width='1.7' d='M16 9.2l2.4-.4M16 12.8l2.4-.4'/></g>"],
    info: ["blue", "<circle class='i1' cx='12' cy='12' r='9.4'/><g class='i-dot'><path class='i2s' stroke-width='2.4' d='M12 11.4v4.8'/><path class='i2s' stroke-width='2.8' d='M12 7.6v.01'/></g>"],
    alert: ["amber", "<circle class='i1' cx='12' cy='12' r='9.4'/><g class='i-shake'><path class='i2s' stroke-width='2.4' d='M12 7.2v5.6'/><path class='i2s' stroke-width='2.8' d='M12 16.5v.01'/></g>"],
    region: ["blue", "<g class='i-tl'><path class='i1s' stroke-width='2.7' d='M3.6 8.6V7a3.4 3.4 0 0 1 3.4-3.4h1.6'/></g><g class='i-tr'><path class='i1s' stroke-width='2.7' d='M15.4 3.6H17A3.4 3.4 0 0 1 20.4 7v1.6'/></g><g class='i-br'><path class='i1s' stroke-width='2.7' d='M20.4 15.4V17a3.4 3.4 0 0 1-3.4 3.4h-1.6'/></g><g class='i-bl'><path class='i1s' stroke-width='2.7' d='M8.6 20.4H7A3.4 3.4 0 0 1 3.6 17v-1.6'/></g><g class='i-core'><rect class='i3' x='8.1' y='8.1' width='7.8' height='7.8' rx='2.6'/></g>"],
    convert: ["teal", "<g class='i-r'><path class='i1s' stroke-width='2.8' d='M3.9 8h11.6'/><path class='i1s' stroke-width='2.8' d='M13 4.2 16.8 8 13 11.8'/></g><g class='i-l'><path class='i3s' stroke-width='2.8' d='M20.1 16H8.5'/><path class='i3s' stroke-width='2.8' d='M11 12.2 7.2 16l3.8 3.8'/></g>"],
    cursor: ["slate", "<g class='i-tip'><path class='i1' d='M4.3 5.7C3.9 4.6 5 3.5 6.1 3.9l14 5.3c1.2.5 1.2 2.2 0 2.6l-5.2 1.8a2 2 0 0 0-1.3 1.3l-1.8 5.2c-.4 1.2-2.1 1.2-2.6 0z'/></g>"],
  };
  let count = 0;
  const body = (name) => (SET[name] || SET.info)[1];
  const hueOf = (name) => (SET[name] || SET.info)[0];
  const open = (name, coat) => `<svg class="lg-icon${coat}" data-i="${name}" viewBox="0 0 24 24" aria-hidden="true"`;

  /** In its own colours. Each brings its own gradient: one borrowed from a hidden icon is not drawn. */
  const icon = (name) => {
    const id = `lg-i${(count++).toString(36)}`;
    const drawn = body(name)
      .replace(/class='i1( is-mid)?'/g, `class='i1$1' fill='url(#${id})'`)
      .replace(/class='i1(s|o|o2)'/g, `class='i1$1' stroke='url(#${id})'`);
    return `${open(name, "")} data-hue="${hueOf(name)}"><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="6" y1="2" x2="15" y2="23"><stop class="ga"/><stop class="gb" offset="1"/></linearGradient>${drawn}</svg>`;
  };
  const white = (name) => `${open(name, " is-white")}>${body(name)}</svg>`;
  const ink = (name) => `${open(name, " is-ink")}>${body(name)}</svg>`;
  const bead = (name, hue = hueOf(name)) => `<i class="lg-bead" data-hue="${hue}" aria-hidden="true">${white(name)}</i>`;

  function fill(el) {
    const name = el.dataset.icon;
    if (el.dataset.drawn === name || !SET[name]) return;
    el.dataset.drawn = name;
    if (el.matches(".lg-bead") && !el.dataset.hue) el.dataset.hue = hueOf(name);
    if (!el.hasAttribute("aria-label")) el.setAttribute("aria-hidden", "true");
    el.innerHTML = el.matches(".lg-bead, .lg-lens") ? white(name) : el.matches(".is-ink") ? ink(name) : icon(name);
    // In a tool the drawing stands straight in its key
    if (el.parentElement?.matches(".lg-tool")) {
      el.parentElement.dataset.hue ||= hueOf(name);
      el.replaceWith(el.firstElementChild);
    }
  }
  const start = (root) => root.querySelectorAll("[data-icon]").forEach(fill);

  function play(el, ms = 900) {
    el.classList.remove("is-playing");
    void el.getBoundingClientRect();
    el.classList.add("is-playing");
    setTimeout(() => el.classList.remove("is-playing"), ms);
  }

  window.LiquidGlassIcons = { icon, ink, bead, white, play, start, hueOf, names: () => Object.keys(SET), add: (name, hue, parts) => void (SET[name] = [hue, parts.replace(/class="/g, "class='").replace(/(class='[^"']*)"/g, "$1'")]) };

  const go = () => {
    start(document);
    new MutationObserver((list) => {
      for (const { type, target, addedNodes } of list) {
        if (type === "attributes") fill(target);
        else for (const n of addedNodes) if (n.nodeType === 1) n.matches("[data-icon]") ? fill(n) : start(n);
      }
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-icon"] });
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
