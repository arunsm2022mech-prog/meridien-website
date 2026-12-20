// HTML for every page. scripts/pages.mjs calls render(lang, pageId) for each route.
// `t` is the language dictionary (src/i18n/*.js); text values are trusted HTML written by us.
import { readFileSync } from 'node:fs';
import { routes, SITE } from './routes.js';
import { contact, projects, bureau, departments } from './data.js';
import { photos, photoSizes, photoFile } from './photos.js';

const symbols = readFileSync(new URL('./symbols.html', import.meta.url), 'utf8').trim();

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = (s) => String(s).replace(/<[^>]+>/g, '');
const url = (lang, page) => routes[page][lang];

/* ---------- Small pieces ---------- */
const mark = (cls = '') => `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><use href="#m-body" class="mark-body" /><use href="#m-spark" class="mark-spark" /></svg>`;

const icons = {
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8h4.56v14H.22V8zm7.5 0h4.37v1.92h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 7v7.45h-4.56v-6.6c0-1.58-.03-3.6-2.2-3.6-2.2 0-2.53 1.72-2.53 3.49V22H7.72V8z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.7" cy="6.3" r="1.35"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  chevron: '<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.5s-6.8-6.2-6.8-11.6a6.8 6.8 0 0 1 13.6 0c0 5.4-6.8 11.6-6.8 11.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="9.9" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  check: '<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="m15 27 7 7 15-16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// Card photos (src/site/photos.js). scripts/pages.mjs says which ones were downloaded;
// a card whose photo is missing gets a plain coloured block instead.
let photoOk = () => false;
export function usePhotos(check) { photoOk = check; }

// Decorative (alt=""): the card's own text already says what the photo shows.
const photo = (group, key, sizes, cls, { eager = false } = {}) => {
  if (!photos[group]?.[key] || !photoOk(group, key)) return `<span class="${cls} photo-empty" aria-hidden="true"></span>`;
  const list = photoSizes[group];
  const set = (ext) => list.map((s) => `${photoFile(group, key, s.w, ext)} ${s.w}w`).join(', ');
  const big = list[list.length - 1];
  return `<picture class="${cls}">
            <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}" />
            <img src="${photoFile(group, key, list[0].w, 'webp')}" srcset="${set('webp')}" sizes="${sizes}" width="${big.w}" height="${big.h}" alt=""${photos[group][key].focus ? ` style="object-position:${photos[group][key].focus}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} />
          </picture>`;
};

const heroPreload = () => {
  const list = photoSizes.hero;
  const photoLink = photoOk('hero', 'brandwall')
    ? `\n  <link rel="preload" as="image" type="image/avif" imagesrcset="${list.map((s) => `${photoFile('hero', 'brandwall', s.w, 'avif')} ${s.w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high" />`
    : '';
  return `\n  <link rel="preload" as="image" type="image/avif" imagesrcset="/hero/arc-1400.avif 1400w, /hero/arc-2400.avif 2400w" imagesizes="${ARC_SIZES}" />${photoLink}`;
};

const socials = (cls = 'socials') => `
  <ul class="${cls}">
    <li><a href="${contact.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${icons.linkedin}<span>LinkedIn</span></a></li>
    <li><a href="${contact.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icons.instagram}<span>Instagram</span></a></li>
  </ul>`;

// The horizon: our sunrise arc plus two light streaks that meet at the top (CSS in "Home hero").
// The horizon is drawn wider than a phone screen so the curve stays gentle.
const ARC_SIZES = '(max-width: 700px) 1400px, 100vw';
const horizon = (cls = '') => `
        <div class="hero-horizon ${cls}" aria-hidden="true">
          <picture class="hero-arc">
            <source type="image/avif" srcset="/hero/arc-1400.avif 1400w, /hero/arc-2400.avif 2400w" sizes="${ARC_SIZES}" />
            <img src="/hero/arc-1400.webp" srcset="/hero/arc-1400.webp 1400w, /hero/arc-2400.webp 2400w" sizes="${ARC_SIZES}" width="2400" height="1000" alt="" fetchpriority="high" />
          </picture>
          <span class="hero-sheen is-left"></span>
          <span class="hero-sheen is-right"></span>
          <span class="hero-flare"></span>
        </div>`;

const pageHero = (h) => `
  <section class="page-hero" id="top">
    ${horizon('page-horizon')}
    <div class="wrap page-hero-inner">
      <p class="hero-kicker">${h.eyebrow}</p>
      <h1 class="page-title">${h.title}</h1>
      ${h.lede ? `<p class="page-lede">${h.lede}</p>` : ''}
    </div>
  </section>`;

const personCard = (t, p, color) => {
  const person = typeof p === 'string' ? { name: p } : p;
  return `
    <li class="person" style="--c:${color}" data-reveal>
      <span class="person-mono" aria-hidden="true">${person.name.charAt(0)}</span>
      <span class="person-name">${person.name}</span>
      ${person.role ? `<span class="person-role">${t.roles[person.role]}</span>` : ''}
    </li>`;
};

const formThanks = (t, f) => `
  <div class="thanks" hidden tabindex="-1">
    <span class="thanks-icon">${icons.check}</span>
    <h3>${f.thanksTitle}</h3>
    <p>${f.thanksText}</p>
    <p class="thanks-follow">${t.ui.thanksFollow}</p>
    ${socials('socials socials-buttons')}
    <button type="button" class="thanks-again">${t.ui.sendAnother}</button>
  </div>`;

const privacyLine = (t, lang) => `<p class="form-privacy">${t.ui.privacyLine.replace('{legal}', url(lang, 'legal'))}</p>`;

/* ---------- Layout ---------- */
function layout(t, lang, page, body, { fab } = {}) {
  const p = t.pages[page];
  const other = lang === 'fr' ? 'en' : 'fr';
  const title = page === 'home' ? p.title : `${plain(p.title)} · ${t.siteName}`;
  const navItem = (id) => `<a href="${url(lang, id)}"${id === page ? ' aria-current="page"' : ''}>${t.nav[id]}</a>`;
  const year = 2026;

  return `<!doctype html>
<!-- Generated by scripts/pages.mjs from src/site/ and src/i18n/. Edit those files, not this one. -->
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${attr(title)}</title>
  <meta name="description" content="${attr(p.description)}" />
  <link rel="canonical" href="${SITE}${url(lang, page)}" />
  <link rel="alternate" hreflang="fr" href="${SITE}${url('fr', page)}" />
  <link rel="alternate" hreflang="en" href="${SITE}${url('en', page)}" />
  <link rel="alternate" hreflang="x-default" href="${SITE}${url('fr', page)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${t.siteName}" />
  <meta property="og:title" content="${attr(title)}" />
  <meta property="og:description" content="${attr(p.description)}" />
  <meta property="og:url" content="${SITE}${url(lang, page)}" />
  <meta property="og:locale" content="${t.locale}" />
  <meta property="og:locale:alternate" content="${t.altLocale}" />
  <meta name="color-scheme" content="light dark" />
  <meta name="theme-color" content="#051143" />
  <link rel="icon" type="image/svg+xml" href="/m-mark.svg" />${page === 'home' ? heroPreload() : ''}
  <script>
    /* Before anything paints: page-change curtain, slow-connection mode, and the loader that only shows if loading is slow. */
    (function (d) {
      var r = d.documentElement;
      try { if (sessionStorage.getItem('mbs-nav')) { r.classList.add('arriving'); sessionStorage.removeItem('mbs-nav'); } } catch (e) {}
      var c = navigator.connection;
      if (c && (c.saveData || /(^|-)[23]g$/.test(c.effectiveType || ''))) r.classList.add('lite');
      r.classList.add('pre');
      if (!r.classList.contains('arriving')) window.__mbsSlow = setTimeout(function () { r.classList.add('slow'); }, 900);
      setTimeout(function () { r.classList.remove('slow', 'pre'); }, 9000);
    })(document);
  </script>
</head>
<body data-page="${page}">
  ${symbols}

  <div class="loader" aria-hidden="true">
    <svg class="loader-mark" viewBox="0 0 200 200"><use href="#m-body" class="loader-body" /><use href="#m-spark" class="loader-spark" /></svg>
  </div>
  <div class="curtain" aria-hidden="true">${mark('curtain-mark')}</div>

  <a class="skip" href="#main">${t.ui.skip}</a>
  <div class="progress" role="progressbar" aria-label="${attr(t.ui.progress)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>

  <header class="nav">
    <div class="nav-bar">
      <a class="nav-brand" href="${url(lang, 'home')}" aria-label="${attr(t.ui.home)}">${mark()}<span>Méridien</span></a>
      <nav class="nav-links" aria-label="${attr(t.ui.navLabel)}">
        ${['projects', 'team', 'sessions'].map(navItem).join('\n        ')}
      </nav>
      <div class="nav-end">
        <details class="lang-menu">
          <summary class="nav-pill" aria-label="${attr(t.ui.langLabel)}: ${lang === 'fr' ? 'Français' : 'English'}"><span>${lang.toUpperCase()}</span>${icons.chevron}</summary>
          <div class="lang-panel">
            <a class="lang-opt" href="${url('fr', page)}" hreflang="fr" lang="fr" data-lang="fr"${lang === 'fr' ? ' aria-current="true"' : ''}><span>FR</span>Français</a>
            <a class="lang-opt" href="${url('en', page)}" hreflang="en" lang="en" data-lang="en"${lang === 'en' ? ' aria-current="true"' : ''}><span>EN</span>English</a>
          </div>
        </details>
        <a class="btn btn-glass btn-nav nav-join" href="${url(lang, 'membership')}"${page === 'membership' ? ' aria-current="page"' : ''}>${t.nav.join}</a>
        <a class="btn btn-spark btn-nav nav-work" href="${url(lang, 'work')}"${page === 'work' ? ' aria-current="page"' : ''}>${t.nav.work}</a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="${attr(t.ui.menu)}" data-menu="${attr(t.ui.menu)}" data-close="${attr(t.ui.close)}"><span class="burger" aria-hidden="true"><i></i><i></i></span></button>
      </div>
    </div>
  </header>
  <div class="mobile-menu" id="mobile-menu" hidden>
    <nav aria-label="${attr(t.ui.navLabel)}">
      ${['home', 'projects', 'team', 'sessions', 'membership', 'work'].map(navItem).join('\n      ')}
    </nav>
    ${socials('socials socials-menu')}
  </div>

  <main id="main">
${body}
  </main>

  ${fab ? `<a class="fab" href="${fab.href}"${fab.hideWhen ? ` data-hide-when="${fab.hideWhen}"` : ''}><span>${fab.label}</span>${icons.arrow}</a>` : ''}
  <p class="toast" role="status" hidden>${t.ui.offline}</p>

  <footer class="footer">
    <p class="footer-line" aria-label="${attr(t.footer.line)}">
      <span class="fw"><span>${t.footer.w1}</span></span> <span class="fw"><span>${t.footer.w2}</span></span> <span class="fw"><span><em class="accent">${t.footer.w3}</em></span></span>
    </p>
    <div class="footer-grid">
      <div class="footer-about">
        <a class="nav-brand" href="${url(lang, 'home')}" aria-label="${attr(t.ui.home)}">${mark()}<span>Méridien Brand Society</span></a>
        <p>${t.footer.about}</p>
      </div>
      <nav class="footer-col" aria-label="${attr(t.footer.explore)}">
        <h2>${t.footer.explore}</h2>
        <ul>${['projects', 'team', 'sessions', 'membership', 'work'].map((id) => `<li><a href="${url(lang, id)}">${t.nav[id]}</a></li>`).join('')}</ul>
      </nav>
      <div class="footer-col">
        <h2>${t.footer.follow}</h2>
        ${socials('socials socials-footer')}
      </div>
      <div class="footer-col">
        <h2>${t.footer.contact}</h2>
        <a class="footer-mail" href="mailto:${contact.email}">${icons.mail}<span>${contact.email}</span></a>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ${year} ${t.footer.rights}</p>
      <ul>
        <li><a href="${url(lang, 'legal')}#notice">${t.footer.legal}</a></li>
        <li><a href="${url(lang, 'legal')}#privacy">${t.footer.privacy}</a></li>
        <li><a href="${url(other, page)}" hreflang="${other}" lang="${other}" class="footer-lang" data-lang="${other}">${other === 'fr' ? 'Français' : 'English'}</a></li>
      </ul>
    </div>
  </footer>

  <script type="module" src="/src/main.js"></script>
</body>
</html>
`;
}

/* ---------- Pages ---------- */
function home(t, lang) {
  const h = t.pages.home;
  const panels = projects.map((p) => {
    const it = t.pages.projects.items[p.id];
    const lead = p.team[0];
    return `
        <article class="panel panel-client" style="--c:${p.color}">
          <div class="panel-top">
            <span class="panel-origin">${it.type}</span>
            <span class="panel-lead">${lead.name} · ${t.roles[lead.role]}</span>
          </div>
          ${p.logo
            ? `<h3 class="client-logo client-logo-${p.id}"><img src="${p.logo.src}" alt="${attr(p.name)}" width="${p.logo.w}" height="${p.logo.h}" loading="lazy" /></h3>`
            : `<h3 class="client-logo client-wordmark">${p.wordmark}</h3>`}
          <svg class="route" viewBox="0 0 400 120" aria-hidden="true"><path d="M20 30 C 140 -10, 260 140, 380 90" /><circle cx="20" cy="30" r="6" /><circle cx="380" cy="90" r="9" class="home" /></svg>
          <p class="client-brief">${it.brief}</p>
        </article>`;
  }).join('');

  // Expanding tiles: hover or click one to open it (tap on phones); the open one links to its page.
  const tile = (id) => {
    const e = h.explore[id];
    return `
          <li class="tile">
            <a class="tile-link" href="${url(lang, id)}">
              ${photo('explore', id, '(min-width: 901px) 55vw, 100vw', 'tile-media')}
              <span class="tile-scrim" aria-hidden="true"></span>
              <span class="tile-compact" aria-hidden="true"><span>${e.title}</span>${icons.chevron}</span>
              <span class="tile-detail">
                <span class="tile-kicker">${e.kicker}</span>
                <span class="tile-title">${e.title}</span>
                <span class="tile-text">${e.text}</span>
                <span class="tile-cta">${h.explore.cta}${icons.arrow}</span>
              </span>
            </a>
          </li>`;
  };

  const body = `
    <section class="hero" id="top">
      <div class="hero-stage" aria-hidden="true">
        <div class="hero-photo">${photo('hero', 'brandwall', '100vw', 'hero-photo-pic', { eager: true })}</div>
        <div class="hero-wash"></div>
        ${horizon()}
      </div>
      <div class="hero-inner">
        <p class="hero-kicker">${h.hero.eyebrow}</p>
        <h1 class="hero-title">${h.hero.title}</h1>
        <p class="hero-sub">${h.hero.sub1}</p>
        <div class="hero-ctas">
          <a class="btn btn-glass btn-lg" href="${url(lang, 'membership')}">${h.hero.ctaJoin}</a>
          <a class="btn btn-spark btn-lg magnetic" href="${url(lang, 'work')}">${h.hero.ctaBrief}</a>
        </div>
        <ul class="hero-pills">
          <li><a class="glass-pill" href="${contact.linkedin}" target="_blank" rel="noopener"><span class="pill-icon">${icons.linkedin}</span>LinkedIn</a></li>
          <li><a class="glass-pill" href="${contact.instagram}" target="_blank" rel="noopener"><span class="pill-icon">${icons.instagram}</span>Instagram</a></li>
          <li><a class="glass-pill" href="mailto:${contact.email}"><span class="pill-icon">${icons.mail}</span>${t.ui.email}</a></li>
        </ul>
      </div>
    </section>

    <section class="manifesto" aria-labelledby="manifesto-title">
      <span class="manifesto-line" aria-hidden="true"></span>
      <h2 id="manifesto-title" class="hero-kicker manifesto-kicker">${h.manifesto.title}</h2>
      <p class="manifesto-text">${h.manifesto.text}</p>
    </section>

    <section class="projects" id="projects" data-section aria-labelledby="projects-title">
      <div class="projects-track">
        <div class="panel panel-intro">
          <h2 id="projects-title">${h.projects.title}</h2>
          <p>${h.projects.intro}</p>
          <a class="link-arrow" href="${url(lang, 'projects')}">${h.projects.all}${icons.arrow}</a>
        </div>
        ${panels}
        <article class="panel panel-open">
          <svg class="open-mark" viewBox="22 30 50 50" aria-hidden="true"><use href="#m-spark" /></svg>
          <h3>${h.projects.next.title}</h3>
          <p>${h.projects.next.text}</p>
          <a class="btn btn-ink" href="${url(lang, 'work')}">${h.projects.next.cta}</a>
        </article>
      </div>
    </section>

    <section class="explore" aria-labelledby="explore-title">
      <div class="wrap">
        <div class="explore-head" data-reveal>
          <p class="hero-kicker">${h.explore.kicker}</p>
          <h2 id="explore-title" class="section-title">${h.explore.title}</h2>
          <p class="explore-lede">${h.explore.lede}</p>
        </div>
        <ul class="tiles" data-reveal>${['team', 'sessions', 'membership', 'work'].map(tile).join('')}
        </ul>
      </div>
    </section>`;
  return layout(t, lang, 'home', body, { fab: { href: url(lang, 'membership'), label: t.fab.join, hideWhen: '.explore' } });
}

function projectsPage(t, lang) {
  const P = t.pages.projects;
  const items = projects.map((p, i) => {
    const it = P.items[p.id];
    return `
      <article class="project" id="${p.id}" style="--c:${p.color}" data-section data-reveal>
        <div class="project-visual">
          <span class="project-index">0${i + 1}</span>
          ${p.logo
            ? `<img src="${p.logo.src}" alt="${attr(p.name)}" width="${p.logo.w}" height="${p.logo.h}" loading="lazy" class="project-logo project-logo-${p.id}" />`
            : `<span class="project-wordmark">${p.wordmark}</span>`}
        </div>
        <div class="project-body">
          <p class="project-type">${it.type}</p>
          <h2 class="project-name">${p.name}</h2>
          <p class="project-meta">${it.meta}</p>
          <dl class="project-facts">
            <div><dt>${P.labels.brief}</dt><dd>${it.brief}</dd></div>
            <div><dt>${P.labels.status}</dt><dd>${it.status}</dd></div>
          </dl>
          <h3 class="project-team-title">${P.labels.team}</h3>
          <ul class="people people-compact">${p.team.map((m) => personCard(t, m, p.color)).join('')}</ul>
        </div>
      </article>`;
  }).join('');

  const body = `
    ${pageHero(P.hero)}
    <section class="section">
      <div class="wrap project-list">${items}
      </div>
    </section>
    <section class="cta-band">
      <div class="wrap cta-band-inner" data-reveal>
        <h2>${P.cta.title}</h2>
        <p>${P.cta.text}</p>
        <a class="btn btn-spark" href="${url(lang, 'work')}">${P.cta.button}</a>
      </div>
    </section>`;
  return layout(t, lang, 'projects', body, { fab: { href: url(lang, 'work'), label: t.fab.work } });
}

function teamPage(t, lang) {
  const T = t.pages.team;
  const depts = departments.map((d, i) => `
        <li class="dept" data-reveal>
          ${photo('dept', d.id, '(min-width: 1181px) 20vw, (min-width: 700px) 45vw, 92vw', 'dept-media')}
          <span class="dept-num">0${i + 1}</span>
          <h3><span>${T.departments[d.id].title}</span></h3>
          <p>${T.departments[d.id].text}</p>
          ${d.members.length
            ? `<ul class="dept-members">${d.members.map((m) => `<li>${m}</li>`).join('')}</ul>`
            : `<span class="badge">${t.ui.comingSoon}</span>`}
        </li>`).join('');

  const teams = projects.map((p) => `
        <div class="team-group" data-reveal>
          <h3><span class="dot" style="--c:${p.color}"></span>${p.name}</h3>
          <ul class="people">${p.team.map((m) => personCard(t, m, p.color)).join('')}
            ${p.team.length < 3 ? `<li class="person person-more"><span>${T.teams.more}</span></li>` : ''}
          </ul>
        </div>`).join('');

  const body = `
    ${pageHero(T.hero)}
    <section class="section" id="bureau" data-section>
      <div class="wrap">
        <div class="section-head" data-reveal>
          <h2 class="section-title">${T.bureau.title}</h2>
          <p>${T.bureau.text}</p>
        </div>
        <ul class="people people-large">${bureau.map((m) => personCard(t, m, 'var(--mono-ink)')).join('')}</ul>
        <p class="note" data-reveal>${T.bureau.others}</p>
      </div>
    </section>
    <section class="section section-alt" id="departments" data-section>
      <div class="wrap">
        <div class="section-head" data-reveal>
          <h2 class="section-title">${T.departments.title}</h2>
          <p>${T.departments.text}</p>
        </div>
        <ul class="depts">${depts}
        </ul>
      </div>
    </section>
    <section class="section" id="project-teams" data-section>
      <div class="wrap">
        <div class="section-head" data-reveal>
          <h2 class="section-title">${T.teams.title}</h2>
          <p>${T.teams.text}</p>
        </div>
        <div class="team-groups">${teams}
        </div>
      </div>
    </section>`;
  return layout(t, lang, 'team', body, { fab: { href: url(lang, 'membership'), label: t.fab.join } });
}

function sessionsPage(t, lang) {
  const S = t.pages.sessions;
  const ev = (e) => `
          <li class="event" data-reveal>
            <time>${e.date}</time>
            <div>
              <h3>${e.title}</h3>
              <p>${e.text}</p>
              ${e.venue ? `<p class="event-venue">${icons.pin}<span><span class="visually-hidden">${t.ui.venue} </span>${e.venue}</span></p>` : ''}
            </div>
          </li>`;
  const body = `
    ${pageHero(S.hero)}
    <section class="section" id="sessions" data-section>
      <div class="wrap sessions-grid">
        <div data-reveal>
          <h2 class="section-title">${S.sessions.title}</h2>
          <p class="lead">${S.sessions.text}</p>
          <p class="note">${S.sessions.next}</p>
        </div>
        <div class="topics" data-reveal>
          <h3>${S.sessions.topicsTitle}</h3>
          <ol>${S.sessions.topics.map((x) => `<li>${x}</li>`).join('')}</ol>
        </div>
      </div>
    </section>
    <section class="section section-alt events" id="events" data-section>
      <div class="wrap">
        <h2 class="section-title" data-reveal>${S.upcoming.title}</h2>
        <ol class="timeline timeline-upcoming">${ev(S.upcoming.networking)}
        </ol>
        <h2 class="section-title section-title-gap" data-reveal>${S.past.title}</h2>
        <ol class="timeline timeline-past">${ev(S.past.christmas)}${ev(S.past.halloween)}
        </ol>
      </div>
    </section>`;
  return layout(t, lang, 'sessions', body, { fab: { href: url(lang, 'membership'), label: t.fab.join } });
}

function membershipPage(t, lang) {
  const M = t.pages.membership;
  const f = M.form;
  const benefit = (b) => `
          <li class="benefit" data-reveal>
            <h3>${b.title}</h3>
            <p>${b.text}</p>
          </li>`;
  const body = `
    ${pageHero(M.hero)}
    <section class="membership" id="benefits" data-section aria-labelledby="benefits-title">
      <div class="wrap">
        <h2 id="benefits-title" class="section-title" data-reveal>${M.benefitsTitle}</h2>
        <ul class="benefits">${[M.b1, M.b2, M.b3, M.b4, M.b5].map(benefit).join('')}
        </ul>

        <div class="join" id="join" data-section>
          <div class="join-offer">
            <h2>${M.join}</h2>
            <div class="prices">
              <div class="price"><span class="price-amount">${M.price1}</span><span class="price-label">${M.label1}</span></div>
              <div class="price"><span class="price-amount">${M.price2}</span><span class="price-label">${M.label2}</span></div>
            </div>
            <figure class="hoodie">
              <img src="/hoodie.png" alt="${attr(M.hoodie.alt)}" width="457" height="273" loading="lazy" />
              <figcaption><strong>${M.hoodie.name}</strong><span>${M.hoodie.price}</span></figcaption>
            </figure>
          </div>

          <form class="form" name="membership" method="POST" data-netlify="true" netlify-honeypot="bot-field" data-sending="${attr(t.ui.sending)}" data-error="${attr(t.ui.sendError)}">
            <input type="hidden" name="form-name" value="membership" />
            <input type="hidden" name="language" value="${lang}" />
            <p class="hp"><label>${t.ui.honeypot} <input name="bot-field" tabindex="-1" autocomplete="off" /></label></p>
            <p class="form-note">${f.note}</p>
            <label class="field"><span>${f.name}</span><input name="name" required autocomplete="name" /></label>
            <label class="field"><span>${f.email}</span><input name="email" type="email" required autocomplete="email" /></label>
            <fieldset class="choice">
              <legend>${f.membership}</legend>
              <label><input type="radio" name="membership" value="One semester (€15)" required /> <span>${f.semester}</span></label>
              <label><input type="radio" name="membership" value="Full year (€25)" /> <span>${f.year}</span></label>
            </fieldset>
            <fieldset class="choice">
              <legend>${f.hoodie}</legend>
              <label><input type="radio" name="hoodie" value="Yes" required /> <span>${f.yes}</span></label>
              <label><input type="radio" name="hoodie" value="No" /> <span>${f.no}</span></label>
            </fieldset>
            <label class="field field-size" hidden><span>${f.size}</span>
              <select name="size">
                <option value="">${f.sizeChoose}</option>
                <option>XS</option><option>S</option><option>M</option><option>L</option><option>XL</option><option>XXL</option>
              </select>
            </label>
            <button class="btn btn-spark" type="submit">${f.submit}</button>
            ${privacyLine(t, lang)}
            <p class="form-status" role="status" aria-live="polite"></p>
            ${formThanks(t, f)}
          </form>
        </div>
      </div>
    </section>

    <section class="section section-alt" id="faq" data-section aria-labelledby="faq-title">
      <div class="wrap faq-grid">
        <h2 id="faq-title" class="section-title" data-reveal>${M.faq.title}</h2>
        <div class="faq">${M.faq.items.map((x) => `
          <details class="qa" data-reveal>
            <summary><span>${x.q}</span><i aria-hidden="true"></i></summary>
            <div class="qa-a"><p>${x.a}</p></div>
          </details>`).join('')}
        </div>
      </div>
    </section>`;
  return layout(t, lang, 'membership', body, { fab: { href: '#join', label: t.fab.join, hideWhen: '#join' } });
}

function workPage(t, lang) {
  const W = t.pages.work;
  const f = W.form;
  const step = (s, n) => `
          <li class="step" data-reveal>
            <span class="step-num">${n}</span>
            <h3>${s.title}</h3>
            <p>${s.text}</p>
          </li>`;
  const call = contact.calendly
    ? `<p>${W.call.text}</p><button type="button" class="btn btn-spark" data-calendly="${attr(contact.calendly)}">${W.call.button}</button><div class="calendly-slot" hidden></div>`
    : `<p>${W.call.soon}</p>`;
  const body = `
    ${pageHero(W.hero)}
    <section class="section" id="how" data-section>
      <div class="wrap">
        <h2 class="section-title" data-reveal>${W.steps.title}</h2>
        <ol class="steps">${step(W.steps.s1, 1)}${step(W.steps.s2, 2)}${step(W.steps.s3, 3)}
        </ol>
        <div class="areas" data-reveal>
          <h3>${W.areas.title}</h3>
          <ul>${W.areas.items.map((x) => `<li>${x}</li>`).join('')}</ul>
        </div>
      </div>
    </section>
    <section class="partner" id="partner" data-section aria-labelledby="partner-title">
      <div class="wrap partner-grid">
        <div class="partner-copy">
          <h2 id="call-title">${W.call.title}</h2>
          <div class="call-box">${call}</div>
          <ul class="partner-facts">
            <li>${W.facts.f1}</li>
            <li>${W.facts.f2}</li>
            <li>${W.facts.f3}</li>
          </ul>
        </div>
        <form class="form form-dark" name="partner" method="POST" data-netlify="true" netlify-honeypot="bot-field" data-sending="${attr(t.ui.sending)}" data-error="${attr(t.ui.sendError)}">
          <h2 id="partner-title" class="form-title">${f.title}</h2>
          <input type="hidden" name="form-name" value="partner" />
          <input type="hidden" name="language" value="${lang}" />
          <p class="hp"><label>${t.ui.honeypot} <input name="bot-field" tabindex="-1" autocomplete="off" /></label></p>
          <label class="field"><span>${f.name}</span><input name="name" required autocomplete="name" /></label>
          <label class="field"><span>${f.company}</span><input name="company" required autocomplete="organization" /></label>
          <label class="field"><span>${f.email}</span><input name="email" type="email" required autocomplete="email" /></label>
          <label class="field"><span>${f.challenge}</span><textarea name="challenge" rows="4" required></textarea></label>
          <label class="field"><span>${f.times}</span><input name="call_times" /></label>
          <button class="btn btn-spark" type="submit">${f.submit}</button>
          ${privacyLine(t, lang)}
          <p class="form-status" role="status" aria-live="polite"></p>
          ${formThanks(t, f)}
        </form>
      </div>
    </section>`;
  return layout(t, lang, 'work', body);
}

function legalPage(t, lang) {
  const L = t.pages.legal;
  const n = L.notice;
  const pv = L.privacy;
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const mail = `<a href="mailto:${contact.email}">${contact.email}</a>`;
  const credits = Object.values(photos).flatMap((g) => Object.values(g))
    .map((p) => `<a href="${p.page}" target="_blank" rel="noopener">${p.by}</a>`).join(', ');
  const body = `
    ${pageHero(L.hero)}
    <section class="section legal">
      <div class="wrap legal-grid">
        <div id="notice" data-section>
          <h2 class="section-title">${n.title}</h2>
          <dl class="legal-list">
            ${row(n.publisherTitle, n.publisher)}
            ${row(n.directorTitle, n.director)}
            ${row(n.contactTitle, mail)}
            ${row(n.hostTitle, n.host)}
            ${row(n.ipTitle, n.ip)}
            ${row(n.photosTitle, n.photos.replace('{names}', credits))}
          </dl>
        </div>
        <div id="privacy" data-section>
          <h2 class="section-title">${pv.title}</h2>
          <dl class="legal-list">
            ${row(pv.collectTitle, pv.collect)}
            ${row(pv.whyTitle, pv.why)}
            ${row(pv.whoTitle, pv.who)}
            ${row(pv.keepTitle, pv.keep)}
            ${row(pv.rightsTitle, pv.rights.replace('{mail}', mail))}
            ${row(pv.cookiesTitle, pv.cookies)}
          </dl>
        </div>
      </div>
    </section>`;
  return layout(t, lang, 'legal', body);
}

const pages = { home, projects: projectsPage, team: teamPage, sessions: sessionsPage, membership: membershipPage, work: workPage, legal: legalPage };

export function render(t, lang, page) {
  return pages[page](t, lang);
}
