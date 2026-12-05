// Classic view (next): the park, flattened into one page. Same districts, same order, same panels:
// Animation, Video, Design, Games (Project Frontier first), Toolkit, then About.
// Content comes from catalog-next.js, so the park and this page never drift apart.
import { BUILDINGS, SITE } from './catalog-next.js';
import { openBuilding, openSite, openGame } from './inspector.js';

const $ = s => document.querySelector(s);
const by = id => BUILDINGS.find(b => b.id === id);
const h = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v; else if (k === 'style') n.style.cssText = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v != null && v !== false) n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c));
  return n;
};

// a card for one piece of work; clicking opens the same panel the park uses
function card(b, item, { label, wide = false, onOpen } = {}) {
  const open = onOpen || (() => openBuilding(b, item.id));
  return h('button', { class: 'card' + (wide ? ' card-wide' : ''), type: 'button', onclick: open, 'aria-label': `${item.title}: open` },
    h('span', { class: 'card-img' }, item.cover ? h('img', { src: item.cover, alt: '', loading: 'lazy' }) : h('span', { class: 'card-glyph' }, item.title.slice(0, 1)),
      label ? h('span', { class: 'card-tag' }, label) : null),
    h('span', { class: 'card-body' }, h('b', {}, item.title), h('span', {}, item.meta || b.title)));
}

function section({ id, n, title, tagline, accent, site, siteLabel }, ...content) {
  return h('section', { id, class: 'district', style: `--accent:${accent}` },
    h('header', { class: 'district-head' },
      h('div', {}, h('span', { class: 'district-n' }, n), h('h2', {}, title), h('p', {}, tagline)),
      site ? h('a', { class: 'btn-gold', href: site.url, target: '_blank', rel: 'noopener', onclick: e => { e.preventDefault(); openSite(site); } }, siteLabel || `Open the ${site.title}`) : null),
    ...content);
}
const grid = (...cards) => h('div', { class: 'cards' }, ...cards);
const sub = text => h('h3', { class: 'sub-head' }, text);

const anim = by('animation'), chars = by('characters'), video = by('video'), design = by('design');
const frontier = by('frontier'), itch = by('itch'), toolkit = by('toolkit'), about = by('about');
const games = BUILDINGS.filter(b => b.type === 'lot');
const shops = BUILDINGS.filter(b => b.type === 'shop');
const fr = frontier.items[0];

const main = $('#main');
main.append(
  section({ id: 'animation', n: '01', title: 'Animation', tagline: anim.tagline, accent: '#3d8fb8', site: anim.site, siteLabel: 'Visit the animation website' },
    grid(...anim.items.map(i => card(anim, i))),
    sub('Characters'),
    grid(...chars.items.map(i => card(chars, i, { label: 'Spin in 3D' })))),
  section({ id: 'video', n: '02', title: 'Video editing', tagline: video.tagline, accent: '#d4577a', site: video.site, siteLabel: 'Visit the video editing website' },
    grid(...video.items.map(i => card(video, i)))),
  section({ id: 'design', n: '03', title: 'Graphic design', tagline: design.tagline, accent: '#0d99ff', site: design.site, siteLabel: 'Visit the design website' },
    grid(...design.items.map(i => card(design, i)))),
  section({ id: 'games', n: '04', title: 'Games', tagline: 'My survival game in Unity, and games you can play right here in the browser.', accent: '#f0a030' },
    h('article', { class: 'feature' },
      h('button', { class: 'feature-img', type: 'button', onclick: () => openBuilding(frontier, fr.id), 'aria-label': 'Open Project Frontier' }, h('img', { src: fr.cover, alt: 'Project Frontier: a river valley captured in the engine' })),
      h('div', { class: 'feature-copy' },
        h('span', { class: 'badge-gold' }, 'In development'),
        h('h3', {}, 'Project Frontier'),
        h('p', {}, frontier.tagline),
        h('p', { class: 'muted' }, fr.meta),
        h('div', { class: 'row' },
          h('button', { class: 'btn-royal', type: 'button', onclick: () => openBuilding(frontier, fr.id) }, 'See the game'),
          h('button', { class: 'btn-line', type: 'button', onclick: () => openBuilding(frontier, 'frontier-vehicles') }, 'See its 3D assets')))),
    sub('Play in the browser'),
    grid(...games.map(g => card(g, g.items[0], { label: 'Play', onOpen: () => (g.opens === 'game' ? openGame(g) : openBuilding(g, g.items[0].id)) })),
      h('a', { class: 'card card-link', href: itch.href, target: '_blank', rel: 'noopener' },
        h('span', { class: 'card-img card-itch' }, h('span', {}, '18'), h('small', {}, 'games on itch.io')),
        h('span', { class: 'card-body' }, h('b', {}, 'DeadHunk on itch.io'), h('span', {}, 'Browser games, including party games for streamers'))))),
  section({ id: 'toolkit', n: '05', title: 'Toolkit', tagline: 'Tools I build for 3D artists: a free web toolkit and Blender add-ons.', accent: '#2f9c95', site: toolkit.site, siteLabel: 'Open the 3D Artist Toolkit' },
    h('ul', { class: 'tools' }, ...shops.map(s => { const it = s.items[0];
      return h('li', {}, h('span', { class: 'tool-dot', style: `background:${s.accent}` }),
        h('span', { class: 'tool-name' }, h('b', {}, s.title), h('span', {}, s.sub)),
        it.href ? h('a', { href: it.href, target: '_blank', rel: 'noopener' }, 'Gumroad ↗') : h('span', { class: 'muted' }, it.badge || 'Soon')); }))),
);

// about
const ab = about.items[0];
$('#about-photo').src = ab.photo;
// the park's About text mentions buildings and plots; on this page it talks about the site instead
$('#about-body').append(...ab.body.filter(t => !/building/i.test(t)).map(t => h('p', {}, t.replace('around this park', 'on this site and in my 3D park'))));
$('#about-mail').href = `mailto:${SITE.email}?subject=Project%20enquiry`; $('#about-mail').textContent = SITE.email;
$('#about-resume').href = SITE.resumeUrl;
$('#about-links').append(...SITE.links.map(([label, href]) => h('a', { href, target: '_blank', rel: 'noopener' }, `${label} ↗`)));
$('#year').textContent = new Date().getFullYear();

// the mobile menu
const menu = $('#menu-btn'), nav = $('#nav');
menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
