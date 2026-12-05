// Classic view (next): Happy's studio on one page. Websites are cartridges for a console, games sit on a shelf,
// single pieces are pinned to a studio wall. Content comes from catalog-next.js, so the park and this page never drift apart.
import { BUILDINGS, SITE, SITES } from './catalog-next.js';
import { openBuilding, openSite, openGame } from './inspector.js';

const $ = s => document.querySelector(s);
const by = id => BUILDINGS.find(b => b.id === id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const h = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v; else if (k === 'style') n.style.cssText = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c));
  return n;
};

// ---------- the console: four website cartridges and a screen that previews the live site ----------
const CARTS = [
  { site: SITES.portfolio3d, name: 'Animation', sub: 'Rigs, character motion and real-time effects', art: 'assets/web/rig.webp', color: '#3d8fb8' },
  { site: SITES.video, name: 'Video editing', sub: 'Television edits, motion graphics and short film', art: 'assets/web/judge-edit.webp', color: '#d4577a' },
  { site: SITES.graphic, name: 'Graphic design', sub: 'Brand identity, packaging and typography', art: 'assets/web/brand.webp', color: '#2f8fe0' },
  { site: SITES.toolkit, name: '3D Artist Toolkit', sub: 'Free browser tools for 3D artists', art: 'assets/web/toolkit.webp', color: '#2f9c95' },
];
const rack = $('#rack'), screenEl = $('#tv-screen'), poster = $('#tv-poster'), frame = $('#tv-frame'), title = $('#tv-title'), played = new Set();
let current = null;
function slot(c, btn) {
  current = c;
  rack.querySelectorAll('.cart').forEach(b => { const on = b === btn; b.classList.toggle('is-in', on); b.setAttribute('aria-selected', String(on)); });
  poster.src = c.art; poster.alt = `${c.name} website`;
  title.firstChild.textContent = c.name; title.lastChild.textContent = c.sub;
  screenEl.style.setProperty('--glow', c.color);
  // a live, scaled-down view of the actual website; the poster stays underneath until it loads
  frame.replaceChildren(); frame.classList.remove('is-loaded');
  const f = h('iframe', { src: c.site.url, title: `${c.name} website preview`, loading: 'lazy', tabindex: '-1', 'aria-hidden': 'true', scrolling: 'no' });
  f.addEventListener('load', () => frame.classList.add('is-loaded'));
  frame.append(f); fit();
  screenEl.classList.remove('flash'); void screenEl.offsetWidth; if (!reduced) screenEl.classList.add('flash');
}
CARTS.forEach((c, i) => {
  const btn = h('button', { class: 'cart', type: 'button', role: 'option', 'aria-selected': 'false', style: `--c:${c.color}`, onclick: () => slot(c, btn), ondblclick: () => start() },
    h('span', { class: 'cart-label' }, h('img', { src: c.art, alt: '', loading: 'lazy' })),
    h('span', { class: 'cart-name' }, c.name));
  rack.append(btn);
  if (i === 0) queueMicrotask(() => slot(c, btn));
});
function start() {
  if (!current) return; played.add(current.name);
  $('#tv-played').textContent = played.size === CARTS.length ? 'Played all 4. Nice.' : `Played ${played.size} of ${CARTS.length}`;
  openSite(current.site);
}
$('#tv-start').addEventListener('click', start);
screenEl.addEventListener('click', start);
function fit() { const w = frame.clientWidth; if (w) frame.style.setProperty('--s', (w / 1280).toFixed(4)); }
new ResizeObserver(fit).observe(frame);

// ---------- the game shelf: Project Frontier as the big box, then the browser games ----------
const frontier = by('frontier'), fr = frontier.items[0], itch = by('itch');
$('#frontier').append(h('article', { class: 'bigbox' },
  h('button', { class: 'bigbox-art', type: 'button', onclick: () => openBuilding(frontier, fr.id), 'aria-label': 'Open Project Frontier' },
    h('img', { src: fr.cover, alt: 'Project Frontier: a river valley from the earlier Unity build' })),
  h('div', { class: 'bigbox-copy' },
    h('p', { class: 'bigbox-state' }, 'In development'),
    h('h3', {}, 'Project Frontier'),
    h('p', {}, 'A first-person survival game. The war ended; the instructions didn’t.'),
    h('p', { class: 'bigbox-now' }, 'Now being rebuilt in Unreal Engine 5: a 2 × 2 km world from a snowy mountain range down three rivers to the sea, with tiered base building in thatch, wood, stone and concrete.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn-marigold', type: 'button', onclick: () => openBuilding(frontier, fr.id) }, 'See the game'),
      h('button', { class: 'btn-thread', type: 'button', onclick: () => openBuilding(frontier, 'frontier-vehicles') }, 'See its 3D assets')))));
const shelf = $('#shelf');
for (const g of BUILDINGS.filter(b => b.type === 'lot')) {
  const it = g.items[0];
  shelf.append(h('button', { class: 'gamebox', type: 'button', style: `--c:${g.accent}`, onclick: () => (g.opens === 'game' ? openGame(g) : openBuilding(g, it.id)) },
    h('span', { class: 'gamebox-art' }, h('img', { src: it.cover, alt: '', loading: 'lazy' }), h('span', { class: 'gamebox-play' }, 'Play')),
    h('span', { class: 'gamebox-name' }, g.title), h('span', { class: 'gamebox-sub' }, g.tagline)));
}
shelf.append(h('a', { class: 'gamebox gamebox-itch', href: itch.href, target: '_blank', rel: 'noopener' },
  h('span', { class: 'gamebox-art' }, h('b', {}, '18'), h('small', {}, 'more on itch.io')),
  h('span', { class: 'gamebox-name' }, 'DeadHunk on itch.io'), h('span', { class: 'gamebox-sub' }, 'Browser games, including party games for streamers')));

// ---------- the studio wall: single pieces pinned up like prints, with a filter per craft ----------
const anim = by('animation'), chars = by('characters'), video = by('video'), design = by('design');
const PIECES = [
  ...anim.items.map(i => ({ b: anim, i, craft: 'Animation' })),
  ...chars.items.map(i => ({ b: chars, i, craft: 'Characters' })),
  ...video.items.map(i => ({ b: video, i, craft: 'Video' })),
  ...design.items.map(i => ({ b: design, i, craft: 'Design' })),
].filter(p => p.i.cover);
const wall = $('#wall'), filters = $('#wall-filters');
const tilt = k => ((k * 37) % 7 - 3) * 0.8; // a fixed, slightly different angle per print
PIECES.forEach((p, k) => wall.append(h('button', { class: 'print', type: 'button', 'data-craft': p.craft, style: `--t:${tilt(k)}deg`, onclick: () => openBuilding(p.b, p.i.id) },
  h('span', { class: 'print-pic' }, h('img', { src: p.i.cover, alt: '', loading: 'lazy' })),
  h('span', { class: 'print-cap' }, h('b', {}, p.i.title), h('span', {}, p.craft)))));
for (const name of ['Everything', 'Animation', 'Characters', 'Video', 'Design']) {
  const b = h('button', { type: 'button', 'aria-pressed': String(name === 'Everything'), onclick: () => {
    filters.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    wall.querySelectorAll('.print').forEach(el => { el.hidden = !(name === 'Everything' || el.dataset.craft === name); });
  } }, name);
  filters.append(b);
}

// ---------- about and contact ----------
const ab = by('about').items[0];
$('#about-body').append(...ab.body.filter(t => !/building/i.test(t)).map(t => h('p', {}, t.replace('around this park', 'on this site and in my 3D park'))));
const mail = $('#mail'); mail.href = `mailto:${SITE.email}?subject=Hello%20Happy`; mail.textContent = SITE.email;
$('#links').append(...SITE.links.map(([label, href]) => h('a', { href, target: '_blank', rel: 'noopener' }, label)));
$('#year').textContent = new Date().getFullYear();

// the lantern: three taps light it, like the lanterns at each gate in the park
const lantern = $('#lantern'); let taps = 0;
lantern.addEventListener('click', () => {
  taps = Math.min(3, taps + 1); lantern.style.setProperty('--lit', taps / 3);
  if (taps === 3) { lantern.classList.add('is-lit'); $('#lantern-hint').textContent = 'Lit. My inbox is open: write to me below.'; }
  else $('#lantern-hint').textContent = `${3 - taps} more ${3 - taps === 1 ? 'tap' : 'taps'}.`;
});
