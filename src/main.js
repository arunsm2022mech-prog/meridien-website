import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource-variable/playfair-display/wght-italic.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { routes } from './site/routes.js';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const lang = root.lang === 'en' ? 'en' : 'fr';
const page = document.body.dataset.page || 'home';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const arriving = root.classList.contains('arriving');
if (reduced) root.classList.add('reduced');

// The page is ready to animate: cancel the "slow loading" timer from <head>.
clearTimeout(window.__mbsSlow);
const loaderWasShown = root.classList.contains('slow');
const navH = () => parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')) || 68;

/* ---------- Old one-page links (/#membership etc.) now live on their own pages ---------- */
if (page === 'home') {
  const moved = { membership: 'membership', join: 'membership', events: 'sessions', partner: 'work' };
  const target = moved[location.hash.slice(1)];
  if (target) location.replace(routes[target][lang] + (location.hash === '#join' ? '#join' : ''));
}

// Section to land on after load (e.g. /en/membership/#join).
const landing = location.hash.slice(1);
if (landing && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

/* ---------- Smooth scroll ---------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToEl = (el, immediate = false) => {
  if (lenis) lenis.scrollTo(el === document.body ? 0 : el, { offset: -(navH() + 12), immediate, force: true });
  else el.scrollIntoView();
};

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(el);
  });
});

/* ---------- Page-change animation: a navy curtain covers the page, then lifts on the next one ---------- */
const curtain = document.querySelector('.curtain');
function leave(href) {
  if (reduced || !curtain) { location.href = href; return; }
  try { sessionStorage.setItem('mbs-nav', '1'); } catch {}
  curtain.classList.add('leaving');
  setTimeout(() => { location.href = href; }, 480);
}
function isPageLink(a) {
  if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return false;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname === location.pathname) return false;
  return !/\.(pdf|jpe?g|png|svg|zip)$/i.test(u.pathname);
}
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || !isPageLink(a)) return;
  e.preventDefault();
  leave(a.href);
});
// Coming back with the browser's Back button restores the old page as it was: lift the curtain.
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  curtain?.classList.remove('leaving');
  root.classList.remove('arriving', 'slow');
  try { sessionStorage.removeItem('mbs-nav'); } catch {}
});
if (arriving) setTimeout(() => root.classList.remove('arriving'), 1000);

/* ---------- Mobile menu ---------- */
const toggle = document.querySelector('.nav-toggle');
const menu = document.getElementById('mobile-menu');
function closeMenu() {
  if (!menu || menu.hidden) return;
  menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', toggle.dataset.menu);
  lenis?.start();
  updateFab();
}
toggle?.addEventListener('click', () => {
  const open = menu.hidden;
  menu.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? toggle.dataset.close : toggle.dataset.menu);
  if (open) lenis?.stop(); else lenis?.start();
  updateFab();
});
// Language dropdown: closes on a click elsewhere or Escape
const langMenu = document.querySelector('.lang-menu');
document.addEventListener('click', (e) => { if (langMenu?.open && !langMenu.contains(e.target)) langMenu.open = false; });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (langMenu?.open) { langMenu.open = false; langMenu.querySelector('summary').focus(); }
  closeMenu();
});

/* ---------- Language switch: remember the choice and keep the visitor's place ---------- */
// Netlify sends non-French browsers to the English pages. The nf_lang cookie overrides that.
function currentSection() {
  let found = '';
  document.querySelectorAll('[data-section][id]').forEach((el) => {
    if (el.getBoundingClientRect().top <= innerHeight * 0.35) found = el.id;
  });
  return found;
}
document.querySelectorAll('.lang-opt, .footer-lang').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (a.hasAttribute('aria-current')) { if (langMenu) langMenu.open = false; return; }
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `nf_lang=${a.dataset.lang}; path=/; max-age=31536000; SameSite=Lax${secure}`;
    const section = currentSection();
    leave(a.getAttribute('href') + (section ? `#${section}` : ''));
  });
});

/* ---------- Mobile reading progress bar ---------- */
const bar = document.querySelector('.progress span');
const barWrap = document.querySelector('.progress');
let barTick = false;
function updateProgress() {
  barTick = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  if (bar) bar.style.transform = `scaleX(${p})`;
  barWrap?.setAttribute('aria-valuenow', String(Math.round(p * 100)));
}
window.addEventListener('scroll', () => { if (!barTick) { barTick = true; requestAnimationFrame(updateProgress); } }, { passive: true });

/* ---------- Floating button ---------- */
const fab = document.querySelector('.fab');
const footer = document.querySelector('.footer');
let fabBlocked = false;
let footerSeen = false;
function updateFab() {
  if (!fab) return;
  const show = scrollY > innerHeight * 0.6 && !fabBlocked && !footerSeen && (!menu || menu.hidden);
  fab.classList.toggle('show', show);
  fab.toggleAttribute('inert', !show);
}
if (fab) {
  const hideEl = fab.dataset.hideWhen && document.querySelector(fab.dataset.hideWhen);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.target === footer) footerSeen = en.isIntersecting;
      else fabBlocked = en.isIntersecting;
    });
    updateFab();
  });
  if (hideEl) io.observe(hideEl);
  if (footer) io.observe(footer);
  window.addEventListener('scroll', updateFab, { passive: true });
  updateFab();
}

/* ---------- Home hero: the horizon rises, then the text comes into focus ---------- */
const hero = document.querySelector('.hero');

function introHome() {
  const kicker = document.querySelector('.hero-kicker');
  if (reduced) { kicker?.classList.add('is-in'); root.classList.remove('slow', 'pre'); return; }
  const text = ['.hero-kicker', '.hero-title', '.hero-sub', '.hero-ctas', '.hero-pills'];
  gsap.set(text, { autoAlpha: 0, y: 26, filter: 'blur(8px)' });
  gsap.set('.hero-photo', { autoAlpha: 0, scale: 1.08 });
  gsap.set('.hero-horizon', { autoAlpha: 0, yPercent: 14 });
  root.classList.remove('pre');
  const tl = gsap.timeline({ delay: arriving ? 0.3 : 0.05 });
  if (loaderWasShown) tl.add(() => root.classList.remove('slow')).to({}, { duration: 0.3 });
  tl.to('.hero-photo', { autoAlpha: 1, scale: 1, duration: 2.4, ease: 'power2.out' })
    .to('.hero-horizon', { autoAlpha: 1, yPercent: 0, duration: 2, ease: 'expo.out' }, '<0.1')
    .add(() => kicker?.classList.add('is-in'), '<0.3')
    .to(text, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, stagger: 0.12, ease: 'power3.out', clearProps: 'filter' }, '<');
}

// Inner pages: same entrance as the home hero, without the photo
function introPage() {
  root.classList.remove('slow');
  const kicker = document.querySelector('.page-hero .hero-kicker');
  if (reduced) { kicker?.classList.add('is-in'); root.classList.remove('pre'); return; }
  const text = ['.page-hero .hero-kicker', '.page-title', '.page-lede'];
  gsap.set(text, { autoAlpha: 0, y: 26, filter: 'blur(8px)' });
  gsap.set('.page-horizon', { autoAlpha: 0, yPercent: 14 });
  root.classList.remove('pre');
  gsap.timeline({ delay: arriving ? 0.3 : 0.05 })
    .to('.page-horizon', { autoAlpha: 1, yPercent: 0, duration: 1.8, ease: 'expo.out' })
    .add(() => kicker?.classList.add('is-in'), '<0.2')
    .to(text, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.1, ease: 'power3.out', clearProps: 'filter' }, '<');
}

const start = () => (hero ? introHome() : introPage());
if (document.fonts?.ready) document.fonts.ready.then(start); else start();

/* ---------- Home: expanding tiles ----------
   Mouse: the tile under the pointer opens; leaving the row closes it. Click, tap or keyboard focus also opens a tile;
   a click on a tile that is already open follows its link. On phones the first tile starts open. */
const tileRow = document.querySelector('.tiles');
if (tileRow) {
  const tiles = [...tileRow.querySelectorAll('.tile')];
  const stacked = matchMedia('(max-width: 900px)');
  const open = (tile) => {
    tiles.forEach((t) => t.classList.toggle('is-active', t === tile));
    tileRow.classList.toggle('has-active', Boolean(tile));
  };
  let openAtPress = null; // the tile that was already open when the finger or mouse went down
  tiles.forEach((tile) => {
    const link = tile.querySelector('.tile-link');
    tile.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !stacked.matches) open(tile); });
    tile.addEventListener('pointerdown', () => { openAtPress = tile.classList.contains('is-active') ? tile : null; });
    link.addEventListener('focus', () => open(tile));
    link.addEventListener('click', (e) => {
      // A tap focuses the link (which opens it) just before the click, so judge by the state at press time.
      // Keyboard Enter (detail 0) has no press: it opens on focus, so Enter follows the link.
      const wasOpen = e.detail > 0 ? openAtPress === tile : tile.classList.contains('is-active');
      if (wasOpen) return; // already open: go to the page
      e.preventDefault();
      open(tile);
    });
  });
  tileRow.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !stacked.matches) open(null); });
  tileRow.addEventListener('focusout', (e) => { if (!tileRow.contains(e.relatedTarget) && !stacked.matches) open(null); });
  const reset = () => open(stacked.matches ? tiles[0] : null);
  reset();
  stacked.addEventListener('change', reset);
}

/* ---------- Scroll reveals for cards and sections ---------- */
const revealEls = gsap.utils.toArray('[data-reveal]');
if (!reduced && revealEls.length) {
  const els = revealEls;
  // Card photos start zoomed in and settle as their card appears (hover zoom uses CSS `scale`, so the two don't clash).
  const photosIn = (list) => list.flatMap((el) => [...el.querySelectorAll('.tile-media img, .dept-media img')]);
  gsap.set(els, { autoAlpha: 0, y: 40 });
  gsap.set(photosIn(els), { scale: 1.18 });
  ScrollTrigger.batch(els, {
    start: 'top 90%', once: true,
    onEnter: (batch) => {
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out', overwrite: true });
      const imgs = photosIn(batch);
      if (imgs.length) gsap.to(imgs, { scale: 1, duration: 1.6, stagger: 0.07, ease: 'expo.out', clearProps: 'transform' });
    },
  });
}

/* ---------- Scroll scenes ---------- */
const mm = gsap.matchMedia();
mm.add({ desktop: '(min-width: 901px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
  const { desktop, motion } = ctx.conditions;
  if (!motion) return;

  if (hero) {
    // depth on scroll: text lifts away, the horizon climbs, the photo lags behind
    const scrub = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero-inner', { yPercent: -18, autoAlpha: 0.2, ease: 'none', scrollTrigger: scrub });
    gsap.to('.hero-horizon', { y: () => -innerHeight * 0.1, scale: 1.06, ease: 'none', scrollTrigger: { ...scrub, invalidateOnRefresh: true } });
    gsap.to('.hero-photo-pic', { yPercent: 12, ease: 'none', scrollTrigger: { ...scrub } });
  }

  const pageHero = document.querySelector('.page-hero');
  if (pageHero) {
    gsap.to('.page-hero-inner', { yPercent: -12, autoAlpha: 0.35, ease: 'none', scrollTrigger: { trigger: pageHero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.page-horizon', { y: () => -innerHeight * 0.08, scale: 1.05, ease: 'none', scrollTrigger: { trigger: pageHero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  }

  // home projects: horizontal journey on desktop
  const track = document.querySelector('.projects-track');
  if (desktop && track) {
    const distance = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: '.projects', start: 'top top', end: () => '+=' + distance(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    document.querySelectorAll('.panel-client .route path').forEach((p) => {
      const len = p.getTotalLength();
      gsap.fromTo(p, { strokeDashoffset: len, strokeDasharray: '6 8' }, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: p.closest('.panel'), containerAnimation: tween, start: 'left 80%', end: 'left 20%', scrub: true },
      });
    });
    document.querySelectorAll('.client-logo').forEach((n) => {
      gsap.from(n, { xPercent: 12, ease: 'none', scrollTrigger: { trigger: n.closest('.panel'), containerAnimation: tween, start: 'left right', end: 'left left', scrub: true } });
    });
    gsap.from('.open-mark', { rotate: -200, scale: 0.4, ease: 'none', scrollTrigger: { trigger: '.panel-open', containerAnimation: tween, start: 'left right', end: 'left 30%', scrub: true } });
  }

  if (document.querySelector('.hoodie img')) {
    gsap.from('.hoodie img', { rotate: -4, scale: 0.92, ease: 'none', scrollTrigger: { trigger: '.hoodie', start: 'top bottom', end: 'center center', scrub: true } });
  }
});

// Footer line: each word rises into place once the footer comes into view (all screen sizes).
if (!reduced) {
  gsap.from('.footer-line .fw > span', {
    yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'expo.out',
    scrollTrigger: { trigger: '.footer', start: 'top 85%', once: true },
  });
}

/* ---------- Manifesto: the meridian line draws down from the hero, then words ink in as you read ----------
   Key phrases (in <em>) are set in the italic serif and light up orange. */
const mText = document.querySelector('.manifesto-text');
if (mText) {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const wrap = (text, cls) => text.split(/(\s+)/).map((t) => (!t || /^\s+$/.test(t) ? t : `<span class="${cls}">${esc(t)}</span>`)).join('');
  mText.innerHTML = [...mText.childNodes].map((n) => wrap(n.textContent, n.nodeType === 3 ? 'w' : 'w acc')).join('');
  const spans = mText.querySelectorAll('.w');
  const kicker = document.querySelector('.manifesto-kicker');
  if (reduced) {
    spans.forEach((s) => s.classList.add('on'));
    kicker?.classList.add('is-in');
  } else {
    gsap.fromTo('.manifesto-line', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.manifesto', start: 'top 92%', end: 'top 40%', scrub: true },
    });
    ScrollTrigger.create({ trigger: '.manifesto', start: 'top 55%', once: true, onEnter: () => kicker?.classList.add('is-in') });
    ScrollTrigger.create({
      trigger: mText, start: 'top 78%', end: 'bottom 55%', scrub: true,
      onUpdate: (self) => {
        const n = Math.round(self.progress * spans.length);
        spans.forEach((s, i) => s.classList.toggle('on', i < n));
      },
    });
  }
}

/* ---------- Magnetic primary button ---------- */
if (!reduced && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.3);
      yTo((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}

/* ---------- Forms (Netlify Forms) with a thank-you message ---------- */
const sizeField = document.querySelector('.field-size');
document.querySelectorAll('input[name="hoodie"]').forEach((r) => r.addEventListener('change', () => {
  const yes = document.querySelector('input[name="hoodie"]:checked')?.value === 'Yes';
  sizeField.hidden = !yes;
  sizeField.querySelector('select').required = yes;
  ScrollTrigger.refresh();
}));

document.querySelectorAll('form[data-netlify]').forEach((form) => {
  const status = form.querySelector('.form-status');
  const thanks = form.querySelector('.thanks');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    status.className = 'form-status';
    status.textContent = form.dataset.sending;
    btn.disabled = true;
    try {
      // Post to this page's own address: it has no language redirect in front of it.
      const res = await fetch(location.pathname, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      if (sizeField && form.contains(sizeField)) sizeField.hidden = true;
      status.textContent = '';
      form.classList.add('is-sent');
      thanks.hidden = false;
      thanks.focus({ preventScroll: true });
      scrollToEl(form);
      ScrollTrigger.refresh();
    } catch {
      status.classList.add('err');
      status.textContent = form.dataset.error;
    } finally {
      btn.disabled = false;
    }
  });
  thanks?.querySelector('.thanks-again')?.addEventListener('click', () => {
    form.classList.remove('is-sent');
    thanks.hidden = true;
    form.querySelector('input:not([type=hidden]):not([name=bot-field])')?.focus();
    ScrollTrigger.refresh();
  });
});

/* ---------- Booking calendar (loads only when a company asks for it, so no third-party cookies before) ---------- */
document.querySelectorAll('[data-calendly]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const slot = btn.parentElement.querySelector('.calendly-slot');
    slot.hidden = false;
    btn.hidden = true;
    const s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.onload = () => window.Calendly?.initInlineWidget({ url: btn.dataset.calendly, parentElement: slot });
    document.head.appendChild(s);
  });
});

/* ---------- Weak or lost connection ---------- */
const toast = document.querySelector('.toast');
const setOffline = () => { if (toast) toast.hidden = navigator.onLine; };
window.addEventListener('offline', setOffline);
window.addEventListener('online', setOffline);
setOffline();

/* ---------- Printing: open every answer so nothing is cut off ---------- */
let closedQa = [];
window.addEventListener('beforeprint', () => {
  closedQa = [...document.querySelectorAll('details:not([open])')];
  closedQa.forEach((d) => { d.open = true; });
});
window.addEventListener('afterprint', () => { closedQa.forEach((d) => { d.open = false; }); });

window.addEventListener('load', () => {
  ScrollTrigger.refresh();
  updateProgress();
  const el = landing && document.getElementById(landing);
  if (el) { scrollToEl(el, true); ScrollTrigger.update(); }
});
