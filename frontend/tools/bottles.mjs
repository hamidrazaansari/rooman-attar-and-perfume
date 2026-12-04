// Generates the decorative perfume-bottle artwork used by the storefront (hero, category cards,
// photo placeholders) as SVG, then renders each to a transparent PNG with headless Edge/Chrome.
// Usage: node tools/bottles.mjs   ->  public/bottles/<name>.svg + <name>.png  (800x1280)
import { mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const OUT = fileURLToPath(new URL('../public/bottles/', import.meta.url));
const W = 400, H = 640;

const goldStops = `<stop offset="0" stop-color="#4a3512"/><stop offset=".16" stop-color="#9c7a34"/><stop offset=".38" stop-color="#ecd294"/>
  <stop offset=".5" stop-color="#fff6d8"/><stop offset=".6" stop-color="#d9b462"/><stop offset=".84" stop-color="#7f6128"/><stop offset="1" stop-color="#3e2c0f"/>`;

const defs = (liquid) => `
  <linearGradient id="gold" x1="0" x2="1">${goldStops}</linearGradient>
  <linearGradient id="goldV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c8" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1c06" stop-opacity=".45"/></linearGradient>
  <radialGradient id="goldBall" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff8e0"/><stop offset=".25" stop-color="#f0d38d"/><stop offset=".6" stop-color="#b58d3c"/><stop offset="1" stop-color="#4d3711"/></radialGradient>
  <linearGradient id="lacquer" x1="0" x2="1"><stop offset="0" stop-color="#050505"/><stop offset=".3" stop-color="#2b2926"/><stop offset=".45" stop-color="#6a655d"/><stop offset=".55" stop-color="#26241f"/><stop offset="1" stop-color="#040404"/></linearGradient>
  <linearGradient id="glass" x1="0" x2="1">
    <stop offset="0" stop-color="#fffaf0" stop-opacity=".42"/><stop offset=".1" stop-color="#fffaf0" stop-opacity=".12"/>
    <stop offset=".55" stop-color="#fffaf0" stop-opacity=".05"/><stop offset=".88" stop-color="#fffaf0" stop-opacity=".18"/><stop offset="1" stop-color="#fffaf0" stop-opacity=".4"/>
  </linearGradient>
  <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">${liquid.map((c, i) => `<stop offset="${i / (liquid.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>
  <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>
  <linearGradient id="streak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff" stop-opacity=".75"/><stop offset=".8" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;

// Glass body with liquid, edge shading, inner glow and highlight streaks.
function glassBody({ shape, liquidTop, streaks = [], extra = '' }) {
  return `
  <clipPath id="body"><path d="${shape}"/></clipPath>
  <g clip-path="url(#body)">
    <rect x="0" y="${liquidTop}" width="${W}" height="${H}" fill="url(#liquid)"/>
    <ellipse cx="200" cy="${liquidTop}" rx="190" ry="9" fill="#fff" opacity=".28"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#shade)"/>
    <ellipse cx="200" cy="${liquidTop + 140}" rx="120" ry="150" fill="url(#glow)"/>
    ${extra}
    ${streaks.map(([x, y, w, h, o = 1]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="url(#streak)" opacity="${o}"/>`).join('')}
  </g>
  <path d="${shape}" fill="url(#glass)" stroke="#fff6e2" stroke-opacity=".7" stroke-width="2.5"/>`;
}

const label = (x, y, w, h, title, sub) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#140d06" fill-opacity=".35" stroke="url(#gold)" stroke-width="2"/>
  <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" fill="none" stroke="#f3dca3" stroke-opacity=".45" stroke-width="1"/>
  <text x="200" y="${y + h * 0.54}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="${Math.min(h * 0.26, (w - 30) / (title.length * 1.05)).toFixed(1)}" letter-spacing="3" fill="#f7e4b0">${title}</text>
  <text x="200" y="${y + h * 0.78}" text-anchor="middle" font-family="Georgia,serif" font-size="${Math.min(h * 0.1, (w - 26) / (sub.length * 0.95)).toFixed(1)}" letter-spacing="2" fill="#f7e4b0" fill-opacity=".85">${sub}</text>`;

const metal = (el, fill = 'url(#gold)') => `${el.replace('/>', ` fill="${fill}"/>`)}${el.replace('/>', ' fill="url(#goldV)"/>')}`;

const BOTTLES = {
  // Tall rectangular flacon, faceted gold cap: the house "signature".
  signature: {
    liquid: ['#ffd98a', '#e9a640', '#a8621a', '#5a2e08'],
    draw: () => `
      ${glassBody({ shape: 'M96 236 H304 Q330 236 330 262 V574 Q330 604 300 604 H100 Q70 604 70 574 V262 Q70 236 96 236 Z', liquidTop: 292,
        streaks: [[92, 262, 14, 300], [112, 270, 5, 260, .6], [300, 270, 8, 280, .7]],
        extra: '<rect x="70" y="560" width="260" height="50" fill="#fff" opacity=".12"/>' })}
      <rect x="172" y="200" width="56" height="40" fill="url(#glass)" stroke="#fff6e2" stroke-opacity=".6" stroke-width="2"/>
      ${metal('<rect x="158" y="182" width="84" height="24" rx="3"/>')}
      ${metal('<path d="M132 66 L152 40 H248 L268 66 V180 Q268 188 260 188 H140 Q132 188 132 180 Z"/>')}
      <path d="M132 66 L152 40 H248 L268 66 Z" fill="#fff7dc" opacity=".35"/>
      <rect x="146" y="72" width="7" height="104" fill="#fff" opacity=".35"/>
      ${label(126, 372, 148, 104, 'ROOMAN', 'EXTRAIT DE PARFUM')}`,
  },
  // Faceted crystal attar bottle with a long gold dauber stopper.
  'attar-crystal': {
    liquid: ['#ff8a9a', '#d8324d', '#8e0f29', '#3f0410'],
    draw: () => {
      const pts = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; return [200 + Math.cos(a) * 150, 460 + Math.sin(a) * 150]; });
      const shape = `M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')} Z`;
      const facets = pts.map(([x, y]) => `<line x1="200" y1="460" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/>`).join('');
      return `
      ${glassBody({ shape, liquidTop: 370, streaks: [[78, 390, 12, 150], [292, 400, 7, 130, .6]],
        extra: `${facets}<polygon points="${pts.map(([x, y]) => `${(200 + (x - 200) * .45).toFixed(1)},${(460 + (y - 460) * .45).toFixed(1)}`).join(' ')}" fill="#fff" opacity=".08" stroke="#fff" stroke-opacity=".25"/>` })}
      <rect x="180" y="290" width="40" height="28" fill="url(#glass)" stroke="#fff6e2" stroke-opacity=".6" stroke-width="2"/>
      ${metal('<rect x="166" y="272" width="68" height="24" rx="4"/>')}
      ${metal('<path d="M176 274 L188 150 L200 74 L212 150 L224 274 Z"/>')}
      ${metal('<rect x="172" y="206" width="56" height="12" rx="6"/>')}
      ${metal('<rect x="181" y="150" width="38" height="9" rx="4.5"/>')}
      <circle cx="200" cy="58" r="18" fill="url(#goldBall)"/>
      <path d="M194 90 L198 260" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>`;
    },
  },
  // Smoked dark glass, chunky black lacquer cap with a gold band.
  'oud-noir': {
    liquid: ['#d89a4a', '#8b4a16', '#3d1a06', '#170802'],
    draw: () => `
      <path d="M94 222 H306 Q320 222 320 236 V590 Q320 606 304 606 H96 Q80 606 80 590 V236 Q80 222 94 222 Z" fill="#1a1410" opacity=".55"/>
      ${glassBody({ shape: 'M94 222 H306 Q320 222 320 236 V590 Q320 606 304 606 H96 Q80 606 80 590 V236 Q80 222 94 222 Z', liquidTop: 268,
        streaks: [[98, 250, 10, 320, .8], [296, 250, 6, 320, .5]] })}
      ${metal('<rect x="166" y="194" width="68" height="30" rx="3"/>')}
      <rect x="118" y="40" width="164" height="158" rx="8" fill="url(#lacquer)"/>
      <rect x="118" y="40" width="164" height="158" rx="8" fill="url(#goldV)" opacity=".5"/>
      <rect x="136" y="50" width="8" height="138" rx="4" fill="#fff" opacity=".18"/>
      ${metal('<rect x="118" y="160" width="164" height="18"/>')}
      ${label(140, 382, 120, 96, 'OUD', 'ROOMAN')}`,
  },
  // Rounded rose bottle with a polished gold sphere cap.
  rose: {
    liquid: ['#ffd3dc', '#f2879f', '#c4405f', '#6d1430'],
    draw: () => `
      ${glassBody({ shape: 'M200 262 C300 262 352 352 352 438 C352 540 290 606 200 606 C110 606 48 540 48 438 C48 352 100 262 200 262 Z', liquidTop: 340,
        streaks: [[86, 360, 13, 170], [104, 330, 5, 120, .5], [306, 380, 7, 140, .6]] })}
      <rect x="178" y="226" width="44" height="44" fill="url(#glass)" stroke="#fff6e2" stroke-opacity=".6" stroke-width="2"/>
      ${metal('<rect x="164" y="208" width="72" height="26" rx="5"/>')}
      <circle cx="200" cy="140" r="74" fill="url(#goldBall)"/>
      <ellipse cx="176" cy="112" rx="22" ry="14" fill="#fff" opacity=".45"/>
      <text x="200" y="470" text-anchor="middle" font-family="Georgia,serif" font-size="46" fill="#fff4e6" fill-opacity=".85">R</text>
      <text x="200" y="500" text-anchor="middle" font-family="Georgia,serif" font-size="11" letter-spacing="5" fill="#fff4e6" fill-opacity=".8">ROSE</text>`,
  },
  // Tall faceted hexagonal bottle with an Arabic-style dome cap and finial.
  'emerald-dome': {
    liquid: ['#9af2c8', '#2bb57f', '#0b6b44', '#022a19'],
    draw: () => `
      ${glassBody({ shape: 'M200 236 L322 292 V546 L200 606 L78 546 V292 Z', liquidTop: 320,
        streaks: [[92, 306, 11, 230], [302, 306, 6, 230, .5]],
        extra: '<path d="M200 236 V606 M78 292 L200 350 L322 292 M78 546 L200 490 L322 546" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none"/>' })}
      <rect x="180" y="204" width="40" height="36" fill="url(#glass)" stroke="#fff6e2" stroke-opacity=".6" stroke-width="2"/>
      ${metal('<path d="M138 200 C138 130 170 102 200 84 C230 102 262 130 262 200 Z"/>')}
      ${metal('<rect x="132" y="190" width="136" height="18" rx="3"/>')}
      <path d="M160 190 C160 140 180 116 200 102" stroke="#fff" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${metal('<rect x="196" y="40" width="8" height="48" rx="3"/>')}
      <circle cx="200" cy="38" r="10" fill="url(#goldBall)"/>
      ${label(138, 392, 124, 88, 'ROOMAN', 'ARABIAN')}`,
  },
  // Slim spray bottle with a gold atomizer.
  spray: {
    liquid: ['#fff6db', '#f0cf86', '#c99a3e', '#7a5214'],
    draw: () => `
      ${glassBody({ shape: 'M160 206 H240 Q284 206 284 250 V578 Q284 612 250 612 H150 Q116 612 116 578 V250 Q116 206 160 206 Z', liquidTop: 262,
        streaks: [[132, 236, 12, 340], [268, 240, 6, 330, .6]],
        extra: '<rect x="197" y="206" width="5" height="396" fill="#fff" opacity=".35"/>' })}
      ${metal('<rect x="146" y="166" width="108" height="44" rx="6"/>')}
      ${[176, 186, 196].map(y => `<rect x="146" y="${y}" width="108" height="2" fill="#3e2c0f" opacity=".35"/>`).join('')}
      ${metal('<rect x="174" y="98" width="52" height="70" rx="10"/>')}
      <rect x="184" y="104" width="7" height="58" rx="3.5" fill="#fff" opacity=".4"/>
      <circle cx="226" cy="122" r="6" fill="#1b140a"/>
      ${label(150, 400, 100, 84, 'R', 'ROOMAN')}`,
  },
};

const svg = ({ liquid, draw }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs(liquid)}</defs>${draw()}</svg>\n`;

function findBrowser() {
  const candidates = process.platform === 'win32'
    ? ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe']
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return candidates.find(existsSync);
}

mkdirSync(OUT, { recursive: true });
const browser = findBrowser();
const profile = join(tmpdir(), `rooman-bottles-${process.pid}`);
for (const [name, bottle] of Object.entries(BOTTLES)) {
  const svgPath = join(OUT, `${name}.svg`);
  writeFileSync(svgPath, svg(bottle));
  if (!browser) continue;
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`,
    '--default-background-color=00000000', '--force-device-scale-factor=2', `--window-size=${W},${H}`,
    `--screenshot=${join(OUT, `${name}.png`)}`, `file:///${svgPath.replace(/\\/g, '/')}`], { stdio: 'ignore' });
  console.log(`wrote bottles/${name}.png`);
}
rmSync(profile, { recursive: true, force: true });
if (!browser) console.log('SVGs written. Install Edge or Chrome to render PNGs.');
