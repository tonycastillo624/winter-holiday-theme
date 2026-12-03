import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Snowy daylight and a pine-tinted winter night.
const { theme, problems } = makeColors({
  label: 'Winter Holiday',
  roles: { accent: '#c0283c', danger: '#d9480f', success: '#2f7d4f', warning: '#c99a2e', pro: '#3b6ea8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e6edef',
        'surface-1': '#eef3f4',
        'surface-2': '#f6f9f9',
        'text-primary': '#13231c',
        'text-secondary': '#33463d',
        'text-muted': '#4d5f56',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e1a17',
        'surface-1': '#14231f',
        'surface-2': '#1a2c27',
        'surface-3': '#1f332d',
        'text-primary': '#eef4f1',
        'text-secondary': '#c9d6d0',
        'text-muted': '#a3b4ac',
      },
    },
  },
})

// Deterministic scatter so the scene is the same every load.
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const W = 1600
const H = 1000

function snowLayer(seed: number, count: number, rMin: number, rMax: number): string {
  const r = rng(seed)
  let out = ''
  for (let i = 0; i < count; i++) {
    const x = Math.round(r() * W)
    const y = Math.round(r() * H)
    const rad = (rMin + r() * (rMax - rMin)).toFixed(1)
    out += `<circle cx="${x}" cy="${y}" r="${rad}"/><circle cx="${x}" cy="${y - H}" r="${rad}"/>`
  }
  return out
}

function pine(x: number, y: number, s: number): string {
  const t = (w: number, top: number, bottom: number) =>
    `M${x} ${y + top * s}L${x + w * s} ${y + bottom * s}L${x - w * s} ${y + bottom * s}Z`
  const snow = (w: number, at: number) =>
    `M${x - w * s} ${y + at * s}Q${x} ${y + (at - 10) * s} ${x + w * s} ${y + at * s}L${x + w * 0.7 * s} ${y + (at + 6) * s}Q${x} ${y + (at - 2) * s} ${x - w * 0.7 * s} ${y + (at + 6) * s}Z`
  return (
    `<rect class="trunk" x="${x - 6 * s}" y="${y + 150 * s}" width="${12 * s}" height="${24 * s}"/>` +
    `<path class="tree" d="${t(46, 0, 70)}${t(60, 40, 115)}${t(74, 80, 155)}"/>` +
    `<path class="cap" d="${snow(34, 62)}${snow(48, 106)}${snow(62, 148)}"/>`
  )
}

const BULB_COLORS = ['#e23b4e', '#f2c14e', '#3fae6a', '#4f8fe0']

// One drooping strand from (x0,y0) to (x2,y2), sagging through control (cx,cy).
function strand(x0: number, y0: number, cx: number, cy: number, x2: number, y2: number, count: number, offset: number): string {
  let bulbs = ''
  for (let i = 1; i < count; i++) {
    const t = i / count
    const u = 1 - t
    const x = u * u * x0 + 2 * u * t * cx + t * t * x2
    const y = u * u * y0 + 2 * u * t * cy + t * t * y2
    const k = i + offset
    const c = BULB_COLORS[k % BULB_COLORS.length]
    bulbs += `<rect class="sock" x="${(x - 2.5).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="5" height="4"/>`
    bulbs += `<ellipse class="bulb b${k % 3}" cx="${x.toFixed(1)}" cy="${(y + 11).toFixed(1)}" rx="5" ry="7.5" fill="${c}"/>`
  }
  return `<path class="wire" d="M${x0} ${y0}Q${cx} ${cy} ${x2} ${y2}"/>${bulbs}`
}

function lights(): string {
  // Tied from the big tree on the left to the big tree on the right,
  // with a short wrap of bulbs around each of the two trees.
  return (
    strand(128, 700, 790, 820, 1447, 690, 24, 0) +
    strand(62, 690, 92, 712, 128, 700, 3, 1) +
    strand(1447, 690, 1500, 704, 1543, 674, 3, 2) +
    strand(52, 768, 92, 790, 140, 772, 4, 3) +
    strand(1442, 744, 1500, 766, 1560, 740, 4, 1)
  )
}

const STARS = (() => {
  const r = rng(7)
  let out = ''
  for (let i = 0; i < 40; i++) {
    out += `<circle class="star s${i % 3}" cx="${Math.round(r() * W)}" cy="${Math.round(60 + r() * 420)}" r="${(0.8 + r() * 1.4).toFixed(1)}"/>`
  }
  return out
})()

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<style>
.sky0{stop-color:#b9cfdc}.sky1{stop-color:#eef4f6}
.hill1{fill:#f4f8fa}.hill2{fill:#ffffff}.hillshade{fill:#dbe6ec}
.tree{fill:#2c6b4b}.trunk{fill:#6b4a33}.cap{fill:#ffffff}
.flake{fill:#ffffff;stroke:#a9bfcc;stroke-width:0.6}.flake.far{fill:#c9d9e3;stroke:none}
.star{fill:#ffffff;opacity:0}
.moon{fill:#fff6dc;opacity:0}
.wire{fill:none;stroke:#2d4a3d;stroke-width:2}.sock{fill:#3b4a44}
.bulb{opacity:0.95}
@media (prefers-color-scheme: dark){
.sky0{stop-color:#060d14}.sky1{stop-color:#132a33}
.hill1{fill:#c4d3db}.hill2{fill:#dde7ec}.hillshade{fill:#9fb3bf}
.tree{fill:#16402e}.trunk{fill:#3d2a1e}.cap{fill:#e6eef2}
.flake.far{fill:#9fb3c2}
.star{opacity:0.8}.moon{opacity:1}
.wire{stroke:#4a6b5b}.flake{stroke:none}
}
.fall1{animation:fall 26s linear infinite}
.fall2{animation:fall 18s linear infinite}
.fall3{animation:fall 12s linear infinite}
.sway{animation:sway 9s ease-in-out infinite alternate}
.sway.slow{animation-duration:13s}
.b1{animation:glow 5s ease-in-out infinite alternate}
.b2{animation:glow 7s ease-in-out infinite alternate}
.s1{animation:tw 6s ease-in-out infinite alternate}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(${H}px)}}
@keyframes sway{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
@keyframes glow{from{opacity:0.95}to{opacity:0.45}}
@keyframes tw{from{opacity:0.8}to{opacity:0.25}}
</style>
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sky0"/><stop offset="1" class="sky1"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${STARS}
<circle class="moon" cx="1330" cy="170" r="46"/>
<g class="fall1 flake far">${snowLayer(11, 40, 1.2, 2.2)}</g>
<path class="hillshade" d="M0 820Q300 740 620 800T1250 780T1600 790V1000H0Z"/>
<path class="hill1" d="M0 860Q380 800 800 860T1600 840V1000H0Z"/>
<svg x="0" y="0" width="${W}" height="${H}" viewBox="0 0 400 1000" preserveAspectRatio="xMinYMax meet">${pine(90, 640, 1.25)}${pine(210, 720, 0.85)}</svg>
<svg x="0" y="0" width="${W}" height="${H}" viewBox="0 0 400 1000" preserveAspectRatio="xMaxYMax meet">${pine(300, 610, 1.4)}${pine(175, 730, 0.8)}</svg>
${lights()}
<path class="hill2" d="M0 920Q420 880 900 925T1600 910V1000H0Z"/>
<g class="sway"><g class="fall2 flake">${snowLayer(23, 28, 2, 3.4)}</g></g>
<g class="sway slow"><g class="fall3 flake">${snowLayer(41, 12, 3.6, 5.2)}</g></g>
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'snowfall' },
}

const STYLED: ThemeSetArgs = {
  ...LOOK,
  style: {
    Heading: { color: 'text-accent' },
    UserMessage: {
      backgroundColor: '#9e1f30',
      color: '#fff8ef',
      borderColor: '#d9b45a',
      borderWidth: 1,
      radius: 16,
      paddingX: 14,
      paddingY: 10,
      shadow: { y: 2, blur: 8, color: '#0003' },
    },
    AssistantMessage: {
      backgroundColor: 'surface-1',
      radius: 14,
      padding: 14,
      borderColor: 'border',
      shadow: { y: 2, blur: 10, color: '#0002' },
    },
    ToolUse: { backgroundColor: 'surface-2', radius: 8, paddingX: 8 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set
    try {
      set = await $.theme.set(STYLED)
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(LOOK)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Snow falling over pine trees and hills beneath a string of holiday lights" isInteractive />
  })
}
