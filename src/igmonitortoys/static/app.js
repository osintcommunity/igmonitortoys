/* IG Monitor Toys web panel. Vanilla JS, no build step. Account content is always rendered as text, never as HTML. */
(() => {
'use strict';
const SVGNS = 'http://www.w3.org/2000/svg';
const ICONS = {
  dashboard: 'M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z',
  live: 'M22 12h-4l-3 9L9 3l-3 9H2',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.9 1.9 0 0 0 3.4 0',
  profile: 'M6 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M2 21v-1a7 7 0 0 1 10-6.3 M15 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M21.5 21.5l-1.8-1.8',
  search: 'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0 M21 21l-4.3-4.3',
  history: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z M8 8h8 M8 12h5',
  sweep: 'M3 7V5a2 2 0 0 1 2-2h2 M17 3h2a2 2 0 0 1 2 2v2 M21 17v2a2 2 0 0 1-2 2h-2 M7 21H5a2 2 0 0 1-2-2v-2 M7 12h10',
  tracker: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M22 12h-4 M6 12H2 M12 6V2 M12 22v-4',
  hash: 'M4 9h16 M4 15h16 M10 3L8 21 M16 3l-2 18',
  db: 'M3 5a9 3 0 1 0 18 0a9 3 0 1 0-18 0 M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5 M3 12c0 1.7 4 3 9 3s9-1.3 9-3',
  sliders: 'M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6',
  panel: 'M3 5h18v14H3z M9 5v14',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  x: 'M6 6l12 12 M18 6L6 18',
  plus: 'M12 5v14 M5 12h14',
  check: 'M20 6L9 17l-5-5',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  userplus: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M19 8v6 M22 11h-6',
  swap: 'M16 3l4 4-4 4 M20 7H4 M8 21l-4-4 4-4 M4 17h16',
  chevrons: 'M7 15l5 5 5-5 M7 9l5-5 5 5',
  play: 'M7 4l13 8-13 8z',
  stop: 'M6 6h12v12H6z',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  trash: 'M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6',
  edit: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  alert: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z M12 9v4 M12 17h.01',
  info: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M12 16v-4 M12 8h.01',
  clock: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M12 7v5l3 2',
  clip: 'M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
  monitor: 'M2 5h20v12H2z M8 21h8 M12 17v4',
  lock: 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
  qr: 'M3 7V5a2 2 0 0 1 2-2h2 M17 3h2a2 2 0 0 1 2 2v2 M21 17v2a2 2 0 0 1-2 2h-2 M7 21H5a2 2 0 0 1-2-2v-2 M8 8h3v3H8z M13 13h3v3h-3z',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  power: 'M18.4 6.6a9 9 0 1 1-12.8 0 M12 2v10',
  ext: 'M15 3h6v6 M10 14L21 3 M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6',
  refresh: 'M21 12a9 9 0 1 1-3-6.7L21 8 M21 3v5h-5',
  eyeoff: 'M3 3l18 18 M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.1 3.9 M6.6 6.6C3.9 8.4 2 12 2 12s4 7 10 7a9.7 9.7 0 0 0 5.4-1.6 M9.9 9.9a3 3 0 0 0 4.2 4.2',
};
Object.assign(ICONS, {
  camera: 'M3 8a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
  target: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  list: 'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
  image: 'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15.5 9a1.5 1.5 0 1 0 0-.01',
  venn: 'M3 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M9 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
  key: 'M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z',
  report: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z M14 3v6h6 M8 13h8 M8 17h5',
  terminal: 'M4 17l6-5-6-5 M12 19h8',
  note: 'M4 4h16v12l-4 4H4z M16 20v-4h4',
});

function icon(name, size = 18, sw = 1.8) {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', sw);
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', ICONS[name] || ICONS.info);
  s.appendChild(p);
  return s;
}
function svg(tag, attrs, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  for (const k of kids.flat()) if (k != null) el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  return el;
}
function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  let value;
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'value') value = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  append(el, kids);
  if (value !== undefined) el.value = value;
  return el;
}
const $ = (sel, root = document) => root.querySelector(sel);
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }

// Screen-share mode hides your own Instagram login, for demos and recordings.
const privacy = () => lsGet('igt.privacy') === '1';
function setPrivacy(v) {
  lsSet('igt.privacy', v ? '1' : '0');
  toast(v ? 'Screen-share mode on: your own login is hidden.' : 'Screen-share mode off.', 'info');
  updateChrome();
  if (['session', 'settings'].includes(currentView())) renderView();
}

// ---------------------------------------------------------------- formatting
const pad = (n) => String(n).padStart(2, '0');
const num = (n) => (n == null ? '—' : Number(n).toLocaleString('en-US'));
const signed = (n) => (n == null ? '—' : (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n).toLocaleString('en-US'));
const deltaClass = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : 'flat');
function compact(n) {
  if (n == null) return '—';
  const a = Math.abs(n);
  if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M';
  if (a >= 1e4) return (n / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
  return num(n);
}
function fmtTs(ts, sec) {
  if (!ts) return '—';
  const d = new Date(ts * 1000);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}${sec ? ':' + pad(d.getSeconds()) : ''}`;
}
function rel(ts) {
  if (!ts) return 'never';
  const s = Date.now() / 1000 - ts;
  if (s < 0) { const f = -s; return f < 3600 ? `in ${Math.max(1, Math.round(f / 60))} min` : `in ${Math.round(f / 3600)} h`; }
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.round(s / 86400)} d ago`;
  return fmtTs(ts).slice(0, 10);
}
const KIND = {
  post: ['New post', 'accent'], reel: ['New reel', 'accent'], story: ['Story', 'accent'],
  followers: ['Followers', 'info'], gained: ['New follower', 'clean'], lost: ['Lost follower', 'high'],
  following: ['Following', 'info'], followed: ['Started following', 'clean'], unfollowed: ['Unfollowed', 'watch'],
  posts: ['Post count', 'info'], bio: ['Bio', 'watch'], photo: ['Profile photo', 'watch'], visibility: ['Visibility', 'watch'], error: ['Error', 'high'],
};
const GROUPS = [
  ['', 'All'], ['post,reel,story', 'Content'], ['followers,gained,lost', 'Followers'],
  ['following,followed,unfollowed', 'Following'], ['bio,photo,visibility', 'Profile'], ['error', 'Errors'],
];

// ---------------------------------------------------------------- server
async function api(path, opts = {}) {
  const method = opts.method || (opts.body !== undefined ? 'POST' : 'GET');
  const init = { method, headers: {} };
  // The engine accepts state changes only as JSON from this page
  if (method !== 'GET') { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body || {}); }
  let r;
  try { r = await fetch(path, init); } catch (e) { throw new Error('The IG Monitor Toys server is not reachable.'); }
  let data = {};
  try { data = await r.json(); } catch (e) { /* not JSON */ }
  if (!r.ok || data.success === false) throw new Error(data.error || data.message || `Request failed (${r.status}).`);
  return data;
}
const qs = (o) => Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

// ---------------------------------------------------------------- building blocks
function wordmark(xl) { return h('img', { class: 'wordmark' + (xl ? ' xl' : ''), src: xl ? '/static/logo.png' : '/static/logo-wide.png', alt: 'IG Monitor Toys' }); }
function poweredBy() {
  return h('a', { class: 'powered', href: 'https://osint.community/', target: '_blank', rel: 'noopener', title: 'OSINT Community' },
    h('span', null, 'Powered by'), h('img', { src: '/static/osint-community.png', alt: 'OSINT Community' }));
}
function toast(msg, kind = 'info', title) {
  const ic = { ok: 'check', err: 'alert', warn: 'clock', info: 'info' }[kind] || 'info';
  const el = h('div', { class: `toast ${kind}`, role: kind === 'err' ? 'alert' : 'status' },
    h('span', { class: 'ic' }, icon(ic, 16, 2.2)), h('div', null, title ? h('b', null, title) : null, msg));
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), kind === 'err' ? 7000 : 4500);
}
function confirmBox({ title, text, ok = 'Confirm', danger = false }) {
  return new Promise((resolve) => {
    const prev = document.activeElement;
    const close = (v) => { bg.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    const okBtn = h('button', { class: `btn ${danger ? 'danger' : 'primary'}`, type: 'button', onclick: () => close(true) }, ok);
    const bg = h('div', { class: 'modal-bg', onclick: (e) => { if (e.target === bg) close(false); } },
      h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modal-t' },
        h('h2', { id: 'modal-t' }, title), text ? h('p', null, text) : null,
        h('div', { class: 'acts' }, h('button', { class: 'btn', type: 'button', onclick: () => close(false) }, 'Cancel'), okBtn)));
    document.body.appendChild(bg);
    document.addEventListener('keydown', onKey);
    okBtn.focus();
  });
}
async function busy(btn, fn) {
  if (!btn || btn.disabled) return undefined;
  const old = [...btn.childNodes];
  btn.disabled = true;
  btn.prepend(h('span', { class: 'spinner' }));
  try { return await fn(); } catch (e) { toast(e.message, 'err'); return undefined; } finally { btn.disabled = false; clear(btn); old.forEach((n) => btn.appendChild(n)); }
}
const card = (...kids) => h('section', { class: 'card' }, ...kids);
function cardHead(title, ...right) { return h('div', { class: 'card-head' }, h('h2', null, title), right.length ? h('div', { class: 'head-acts' }, ...right) : null); }
function tile(k, v, n, cls) { return h('div', { class: 'tile' }, h('span', { class: 'k' }, k), h('span', { class: 'v' }, v), n != null ? h('span', { class: 'n ' + (cls || '') }, n) : null); }
const badge = (cls, text) => h('span', { class: `badge ${cls}` }, text);
const kindBadge = (k) => badge((KIND[k] || ['', 'info'])[1], (KIND[k] || [k])[0]);
function empty(text, iconName = 'info', action) { return h('div', { class: 'empty' }, icon(iconName, 26), h('div', null, text), action || null); }
const loading = (text = 'Loading…') => h('div', { class: 'empty', style: 'border-style:solid' }, h('span', { class: 'spinner' }), text);
function errorBox(text, retry) { return h('div', { class: 'banner err' }, icon('alert', 16), h('span', { style: 'flex:1' }, text), retry ? h('button', { class: 'btn sm', type: 'button', onclick: retry }, 'Retry') : null); }
function pills(options, current, onPick, label) {
  return h('div', { class: 'pills', role: 'group', 'aria-label': label },
    options.map(([k, text, count]) => h('button', { class: 'pill', type: 'button', 'aria-pressed': String(k === current), onclick: () => onPick(k) }, text, count != null ? h('span', { class: 'c' }, num(count)) : null)));
}
function seg(options, current, onPick, label) {
  return h('div', { class: 'seg', role: 'group', 'aria-label': label },
    options.map(([k, text]) => h('button', { type: 'button', 'aria-pressed': String(k === current), onclick: () => onPick(k) }, text)));
}
function field(label, el, cls) {
  el.id = el.id || 'f-' + Math.random().toString(36).slice(2, 9);
  return h('div', { class: 'field' + (cls ? ' ' + cls : '') }, h('label', { for: el.id }, label), el);
}
const input = (attrs) => h('input', Object.assign({ class: 'input', type: 'text', autocomplete: 'off', spellcheck: 'false' }, attrs));
function select(options, value) { return h('select', { class: 'input' }, options.map(([k, t]) => h('option', { value: k, selected: String(k) === String(value) }, t))); }
function switchBtn(checked, label, onChange) {
  const b = h('button', { class: 'switch', type: 'button', role: 'switch', 'aria-checked': String(!!checked), 'aria-label': label });
  b.addEventListener('click', () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); onChange(v, b); });
  return b;
}
function settingRow(label, hint, control) { return h('div', { class: 'setting' }, h('div', { class: 't' }, h('span', null, label), hint ? h('span', null, hint) : null), control); }
const AV_BG = ['#1E3F5A', '#3A2430', '#1F3A33', '#3A3320', '#2A2A40', '#173438', '#3A2A1E', '#24304A'];
function avatar(user, size = 36) {
  let seed = 0;
  for (const c of user) seed = (seed * 31 + c.charCodeAt(0)) % 997;
  const el = h('span', { class: 'avatar ring', 'aria-hidden': 'true', style: `width:${size}px;height:${size}px;background:${AV_BG[seed % AV_BG.length]};font-size:${Math.round(size * 0.38)}px` },
    user.replace(/^demo_|^[._]+/, '').slice(0, 1).toUpperCase());
  const img = h('img', { alt: '', loading: 'lazy', decoding: 'async', src: '/api/x/avatar/' + encodeURIComponent(user) });
  img.addEventListener('error', () => img.remove());
  el.appendChild(img);
  return el;
}
// Demo names are made up but could belong to real people, so demo mode links nowhere
const igLink = (user) => S.demo ? null : h('a', { class: 'ig-link', href: `https://www.instagram.com/${encodeURIComponent(user)}/`, target: '_blank', rel: 'noreferrer', title: 'Open on Instagram' }, icon('ext', 13));
function who(user, size = 34, sub) {
  return h('div', { class: 'who' }, avatar(user, size), h('div', { class: 'nm' }, h('b', null, '@' + user), sub ? h('span', null, sub) : null));
}
function profileChip(n) { return S.demo ? h('span', { class: 'chip' }, '@' + n) : h('a', { class: 'chip', href: `https://www.instagram.com/${encodeURIComponent(n)}/`, target: '_blank', rel: 'noreferrer' }, '@' + n); }
function safeUrl(u) { return !S.demo && typeof u === 'string' && /^https:\/\/(www\.)?instagram\.com\//.test(u) ? u : null; }

// ---------------------------------------------------------------- charts
function sparkline(points, w = 120, hgt = 34) {
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, class: 'spark', 'aria-hidden': 'true' });
  if (points.length < 2) return s;
  const lo = Math.min(...points), hi = Math.max(...points), r = Math.max(1, hi - lo);
  const xy = points.map((v, i) => [(i / (points.length - 1)) * w, hgt - 3 - ((v - lo) / r) * (hgt - 6)]);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const up = points[points.length - 1] >= points[0];
  s.appendChild(svg('path', { d: `${d} L${w} ${hgt} L0 ${hgt} Z`, fill: up ? 'rgba(76,134,255,.16)' : 'rgba(242,113,122,.14)' }));
  s.appendChild(svg('path', { d, fill: 'none', stroke: up ? '#6d9bff' : 'var(--red)', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
  return s;
}
function lineChart(rows, key, label) {
  const pts = rows.filter((r) => r[key] != null).map((r) => [r.ts, r[key]]);
  if (pts.length < 2) return empty('Not enough history yet. Each check adds a point.', 'clock');
  const W = 900, H = 240, L = 62, B = 26, T = 10;
  const t0 = pts[0][0], t1 = pts[pts.length - 1][0];
  let lo = Math.min(...pts.map((p) => p[1])), hi = Math.max(...pts.map((p) => p[1]));
  if (hi === lo) { hi += 1; lo -= 1; }
  const padv = (hi - lo) * 0.08; lo -= padv; hi += padv;
  const X = (t) => L + ((t - t0) / Math.max(1, t1 - t0)) * (W - L - 8);
  const Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'line-chart', role: 'img', 'aria-label': `${label} over time` });
  for (let i = 0; i <= 4; i++) {
    const v = lo + ((hi - lo) * i) / 4, y = Y(v);
    s.appendChild(svg('line', { x1: L, x2: W - 8, y1: y, y2: y, class: 'grid' }));
    s.appendChild(svg('text', { x: L - 8, y: y + 4, 'text-anchor': 'end', class: 'tick' }, compact(Math.round(v))));
  }
  for (let i = 0; i <= 4; i++) {
    const t = t0 + ((t1 - t0) * i) / 4;
    s.appendChild(svg('text', { x: X(t), y: H - 6, 'text-anchor': i === 0 ? 'start' : i === 4 ? 'end' : 'middle', class: 'tick' }, fmtTs(t).slice(5, 10)));
  }
  const d = pts.map(([t, v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  s.appendChild(svg('path', { d: `${d} L${X(t1)} ${H - B} L${L} ${H - B} Z`, class: 'area' }));
  s.appendChild(svg('path', { d, class: 'stroke' }));
  const dot = svg('circle', { r: 4.5, class: 'dot', visibility: 'hidden' });
  const tip = h('div', { class: 'chart-tip', hidden: true });
  s.appendChild(dot);
  const wrap = h('div', { class: 'chart-wrap' }, s, tip);
  s.addEventListener('mousemove', (e) => {
    const box = s.getBoundingClientRect();
    const t = t0 + ((((e.clientX - box.left) / box.width) * W - L) / (W - L - 8)) * (t1 - t0);
    let best = pts[0];
    for (const p of pts) if (Math.abs(p[0] - t) < Math.abs(best[0] - t)) best = p;
    dot.setAttribute('cx', X(best[0])); dot.setAttribute('cy', Y(best[1])); dot.setAttribute('visibility', 'visible');
    tip.hidden = false;
    tip.textContent = `${fmtTs(best[0])} · ${num(best[1])} ${label.toLowerCase()}`;
    tip.style.left = `${(X(best[0]) / W) * 100}%`;
    tip.style.top = `${(Y(best[1]) / H) * 100}%`;
  });
  s.addEventListener('mouseleave', () => { dot.setAttribute('visibility', 'hidden'); tip.hidden = true; });
  return wrap;
}
function stackedBars(series) {
  const mx = Math.max(1, ...series.map((s) => s.content + s.audience + s.profile));
  const bars = h('div', { class: 'bars', role: 'img', 'aria-label': 'Detected changes per day' }, series.map((s) => {
    const n = s.content + s.audience + s.profile;
    const b = h('div', { class: 'bar stack' + (n ? '' : ' zero'), style: `height:${n ? Math.max(4, (n / mx) * 100) : 2}%`, title: `${s.day}: ${s.content} content, ${s.audience} follower changes, ${s.profile} profile changes` });
    for (const [k, c] of [['profile', 'var(--orange)'], ['audience', '#45B4F0'], ['content', '#3b6fe0']]) if (s[k]) b.appendChild(h('i', { style: `height:${(s[k] / n) * 100}%;background:${c}` }));
    return b;
  }));
  const step = Math.max(1, Math.floor(series.length / 5));
  return [bars, h('div', { class: 'axis' }, series.filter((_, i) => i % step === 0).map((s) => h('span', null, s.day.slice(5))), h('span', null, 'Today'))];
}
function heatStrip(hours) {
  const mx = Math.max(1, ...hours);
  return [h('div', { class: 'heat' }, hours.map((n, i) => h('div', { title: `${pad(i)}:00 · ${n} posts or stories`, style: n ? `background:rgba(255,139,31,${0.15 + (n / mx) * 0.85})` : null }))),
    h('div', { class: 'axis' }, ['00', '06', '12', '18', '23'].map((x) => h('span', null, x + ':00')))];
}

// ---------------------------------------------------------------- media
function mediaTile(m, showUser) {
  const url = safeUrl(m.post_url);
  const art = m.thumb ? h('img', { src: m.thumb, alt: '', loading: 'lazy' }) : h('div', { class: 'ph' }, icon(m.type.startsWith('Story') ? 'clock' : 'image', 26));
  return h(url ? 'a' : 'div', { class: 'media', href: url, target: url ? '_blank' : null, rel: url ? 'noreferrer' : null },
    h('div', { class: 'art' }, art, h('span', { class: 'mtype' }, m.type.replace('Story ', 'Story · '))),
    h('div', { class: 'mcap' }, showUser ? h('b', null, '@' + m.username) : null, h('span', null, m.caption || 'No caption'), h('time', null, rel(m.ts))));
}

// ---------------------------------------------------------------- state & routing
const S = { status: null, view: null, demo: false, timer: null, live: {} };
const NAV = [
  { title: 'Overview', items: [['dashboard', 'Dashboard', 'dashboard'], ['targets', 'Targets', 'target'], ['activity', 'Live Activity', 'live']] },
  { title: 'Investigate', items: [['account', 'Account', 'profile'], ['changes', 'Changes', 'list'], ['media', 'Media', 'image'], ['compare', 'Compare', 'venn']] },
  { title: 'System', items: [['session', 'Instagram Login', 'key'], ['settings', 'Settings', 'sliders'], ['reports', 'Reports', 'report']] },
];
const TITLES = {
  dashboard: ['Dashboard', 'What changed across every account you watch.'],
  targets: ['Targets', 'Accounts being monitored, with live status and controls.'],
  activity: ['Live Activity', 'Everything the monitor is doing, as it happens.'],
  account: ['Account', 'Full history of one account: counts, changes, posts and habits.'],
  changes: ['Changes', 'Every detected change, newest first, searchable.'],
  media: ['Media', 'Posts, reels and stories captured by the monitor.'],
  compare: ['Compare', 'Shared followers and followings of two accounts.'],
  session: ['Instagram Login', 'Sign in with a password, a cookie or a browser session for stories and follower lists.'],
  settings: ['Settings', 'Check interval, what to fetch, notifications and safety.'],
  reports: ['Reports', 'Export the collected history as a report, CSV or JSON.'],
};
const VIEWS = {};
function route() { const [v, arg] = location.hash.replace(/^#\/?/, '').split('/'); return { view: VIEWS[v] ? v : 'dashboard', arg: arg ? decodeURIComponent(arg) : '' }; }
const currentView = () => route().view;
function go(view, arg) { location.hash = '#/' + view + (arg ? '/' + encodeURIComponent(arg) : ''); }
window.addEventListener('hashchange', () => renderView());

function buildShell(root) {
  const navBtns = {};
  const side = h('aside', { class: 'side', 'aria-label': 'Sidebar' });
  const nav = h('nav', { class: 'nav', 'aria-label': 'Main' }, NAV.map((g) => h('div', { class: 'nav-group' }, h('div', { class: 'nav-title' }, g.title),
    g.items.map(([key, label, ic]) => {
      const extra = h('span', { style: 'display:inline-flex' });
      const b = h('button', { class: 'nav-btn', type: 'button', title: label, onclick: () => { go(key); shellEl.classList.remove('nav-open'); } }, icon(ic), h('span', { class: 'lbl' }, label), extra);
      b.extra = extra;
      navBtns[key] = b;
      return b;
    }))));
  const acct = h('div', { class: 'acct' });
  append(side, [h('div', { class: 'side-head' }, h('a', { class: 'brand', href: '#/dashboard', title: 'IG Monitor Toys' }, h('img', { src: '/static/logo-sm.png', alt: '' }), wordmark())), nav, poweredBy(), acct]);
  const title = h('h1'); const desc = h('p');
  const conn = h('span', { class: 'conn', title: 'Monitor state' }, h('i'), h('span', null, '…'));
  const quickInput = h('input', { type: 'search', placeholder: '@username or profile link', 'aria-label': 'Open or add an account', autocomplete: 'off' });
  const quick = h('form', { class: 'quick', role: 'search', onsubmit: (e) => { e.preventDefault(); openAccount(quickInput.value); quickInput.value = ''; } },
    icon('search', 16), quickInput, h('span', { class: 'kbd', 'aria-hidden': 'true' }, '/'));
  const priv = h('button', { class: 'priv-chip', type: 'button', title: 'Screen-share mode hides your own Instagram login. Click to switch.', onclick: () => setPrivacy(!privacy()) }, icon('eyeoff', 14), h('span'));
  const demo = h('span', { class: 'demo-chip', hidden: true, title: 'Made-up accounts and history. Nothing is sent to Instagram.' }, 'Demo data');
  const topbar = h('header', { class: 'topbar' },
    h('div', { class: 'top-left' }, h('button', { class: 'icon-btn side-toggle', type: 'button', 'aria-label': 'Menu', onclick: () => shellEl.classList.toggle('nav-open') }, icon('menu')), h('div', null, title, desc)),
    h('div', { class: 'top-right' }, quick, demo, priv, conn));
  const view = h('div', { class: 'view', id: 'view' });
  const shellEl = h('div', { class: 'shell' }, side, h('main', { class: 'main' }, topbar, view));
  root.appendChild(shellEl);
  S.shell = { navBtns, title, desc, view, acct, conn, quickInput, priv, demo };
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); quickInput.focus(); }
  });
}
function normUser(v) {
  const m = String(v || '').trim().match(/(?:instagram\.com\/)?@?([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/);
  return m ? m[1].toLowerCase() : '';
}
async function openAccount(v) {
  const user = normUser(v);
  if (!user) { toast('Enter an Instagram username or profile link.', 'warn'); return; }
  if (S.status && S.status.targets[user]) { go('account', user); return; }
  if (await confirmBox({ title: `Add @${user}?`, text: 'This account is not monitored yet. Add it to your targets and start monitoring now?', ok: 'Add and start' })) {
    try { await api('/api/targets', { body: { username: user, start: true } }); toast(`@${user} added.`, 'ok'); await poll(); go('account', user); } catch (e) { toast(e.message, 'err'); }
  }
}
function updateChrome() {
  if (!S.shell) return;
  const st = S.status || { targets: {}, session: {} };
  const { view } = route();
  for (const [k, b] of Object.entries(S.shell.navBtns)) {
    if (k === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    clear(b.extra);
  }
  const running = Object.values(st.targets).filter((t) => isRunning(t)).length;
  const total = Object.keys(st.targets).length;
  if (total) S.shell.navBtns.targets.extra.appendChild(h('span', { class: 'count soft' }, `${running}/${total}`));
  if (running) S.shell.navBtns.activity.extra.appendChild(h('span', { class: 'dot-live' }));
  S.shell.conn.className = 'conn' + (running ? '' : ' off');
  S.shell.conn.lastChild.textContent = running ? `Monitoring ${running}` : 'Idle';
  S.shell.priv.classList.toggle('on', privacy());
  S.shell.priv.lastChild.textContent = privacy() ? 'Screen-share on' : 'Screen-share';
  S.shell.demo.hidden = !S.demo;
  const s = st.session || {};
  const login = s.username && !s.skip_session;
  clear(S.shell.acct).appendChild(h('button', { class: 'acct-btn', type: 'button', onclick: () => go('session') },
    h('span', { class: 'avatar', style: 'width:34px;height:34px;background:#1E3F5A;font-size:13px' }, icon(login ? 'key' : 'eyeoff', 16)),
    h('span', { class: 'acct-meta' }, h('span', { class: 'acct-name' }, login ? (privacy() ? 'Analyst' : '@' + s.username) : 'No login'),
      h('span', { class: 'acct-sub' }, h('i', { class: 'dot-s ' + (login && s.active ? 'ok' : 'idle') }), login ? (s.active ? 'Session active' : 'Session saved') : 'Public data only'))));
}
// Pending means added but not started; every other state except these comes from a running monitor
const isRunning = (t) => !!(t && t.status && !/^(Stopped|Pending|Error|Paused)/.test(t.status));
function statusBadge(t) {
  const st = (t && t.status) || 'Stopped';
  const cls = /^Error|breaker/i.test(st) ? 'high' : /^Paused|Retrying/.test(st) ? 'watch' : /^Stopped$/.test(st) ? '' : /^(Waiting|OK)$/.test(st) ? 'clean' : 'accent';
  return badge(cls, st.length > 34 ? st.slice(0, 33) + '…' : st);
}

async function poll() {
  try {
    S.status = await api('/api/status');
    updateChrome();
    for (const fn of Object.values(S.live)) fn(S.status);
  } catch (e) { if (S.shell) { S.shell.conn.className = 'conn off'; S.shell.conn.lastChild.textContent = 'Offline'; } }
}
let gen = 0;
async function renderView() {
  if (!S.shell) return;
  const { view, arg } = route();
  const my = ++gen;
  const alive = () => my === gen;
  S.live = {};
  const [t, d] = TITLES[view];
  S.shell.title.textContent = t; S.shell.desc.textContent = d;
  updateChrome();
  const el = clear(S.shell.view);
  window.scrollTo(0, 0);
  try { await VIEWS[view](el, alive, arg); } catch (e) { if (alive()) { clear(el); el.appendChild(errorBox(e.message, renderView)); } }
}

// ================================================================ dashboard
VIEWS.dashboard = async (el, alive) => {
  el.appendChild(loading());
  const d = await api('/api/x/overview?days=21');
  if (!alive()) return;
  clear(el);
  const st = S.status || { targets: {} };
  const targets = Object.entries(st.targets);
  const running = targets.filter(([, t]) => isRunning(t)).length;
  const reach = targets.reduce((a, [, t]) => a + (t.followers || 0), 0);
  const week = d.targets.reduce((a, t) => a + (t.d7 || 0), 0);
  if (!d.targets.length) {
    el.appendChild(h('section', { class: 'card hero' }, wordmark(true), h('h2', null, 'Watch an Instagram account for changes'),
      h('p', null, 'Add a public username. IG Monitor Toys checks it on a schedule and keeps a history of followers, posts, reels, stories, bio and profile photo changes.'),
      addForm(), h('p', { class: 'hint' }, 'No login needed for public accounts. A browser session adds stories and follower lists.')));
    return;
  }
  el.appendChild(h('div', { class: 'tiles' },
    tile('Accounts', num(d.targets.length), running ? `${running} monitored right now` : 'monitoring is stopped', running ? 'up' : ''),
    tile('Changes · 24 h', num(d.changes24), 'posts, followers, profile'),
    tile('New content', num(d.content), `posts, reels, stories · ${d.days} days`),
    tile('Combined followers', compact(reach), `${signed(week)} this week`, deltaClass(week)),
    tile('Checks', num(st.check_count || 0), st.uptime ? `panel up ${st.uptime}` : 'since start')));

  const watch = h('div', { class: 'watch' }, d.targets.map((t) => {
    const live = st.targets[t.username] || {};
    return h('button', { class: 'watch-row', type: 'button', onclick: () => go('account', t.username) },
      who(t.username, 36, live.followers != null ? `${compact(live.followers)} followers` : 'not checked yet'),
      sparkline(t.spark), h('span', { class: 'delta ' + deltaClass(t.d7), title: 'Followers, last 7 days' }, signed(t.d7)), statusBadge(live));
  }));
  el.appendChild(h('div', { class: 'row' },
    h('section', { class: 'card grow-2' }, cardHead(`Detected changes · last ${d.days} days`, h('div', { class: 'legend' },
      h('span', null, h('i', { style: 'background:#3b6fe0' }), 'Content'), h('span', null, h('i', { style: 'background:#45B4F0' }), 'Followers'), h('span', null, h('i', { style: 'background:var(--orange)' }), 'Profile'))),
    stackedBars(d.series)),
    h('section', { class: 'card grow-1' }, cardHead('Watchlist', h('button', { class: 'btn ghost sm', type: 'button', onclick: () => go('targets') }, 'Manage')), watch)));

  const feed = d.events.length ? d.events.map(eventRow) : [empty('Changes appear here after the first checks.', 'clock')];
  el.appendChild(h('div', { class: 'row' },
    h('section', { class: 'card grow-2' }, cardHead('Latest changes', h('button', { class: 'btn ghost sm', type: 'button', onclick: () => go('changes') }, 'All changes')), h('div', { class: 'events' }, feed)),
    h('section', { class: 'card grow-1' }, cardHead('Recent captures', h('button', { class: 'btn ghost sm', type: 'button', onclick: () => go('media') }, 'Gallery')),
      d.media.length ? h('div', { class: 'gallery sm' }, d.media.map((m) => mediaTile(m, true))) : empty('Downloaded posts and stories show up here.', 'image'))));
};
function eventRow(e) {
  const url = safeUrl(e.url);
  return h('div', { class: 'event' }, kindBadge(e.kind),
    h('div', { class: 'grow' }, h('button', { class: 'linkish', type: 'button', onclick: () => go('account', e.username) }, '@' + e.username), h('span', { class: 'msg' }, e.message)),
    url ? h('a', { class: 'ig-link', href: url, target: '_blank', rel: 'noreferrer', title: 'Open on Instagram' }, icon('ext', 13)) : null,
    h('time', { title: fmtTs(e.ts, true) }, rel(e.ts)));
}
function addForm(after) {
  const name = input({ placeholder: 'username or instagram.com/username', 'aria-label': 'Instagram username' });
  const start = h('input', { type: 'checkbox', checked: true, id: 'add-start' });
  const btn = h('button', { class: 'btn primary', type: 'submit' }, icon('plus', 16), 'Add target');
  return h('form', { class: 'add-form', onsubmit: (e) => {
    e.preventDefault();
    const user = normUser(name.value);
    if (!user) { toast('Enter an Instagram username or profile link.', 'warn'); return; }
    busy(btn, async () => {
      await api('/api/targets', { body: { username: user, start: start.checked } });
      toast(`@${user} added${start.checked ? ' and started' : ''}.`, 'ok');
      name.value = '';
      await poll();
      if (after) after(); else renderView();
    });
  } }, name, h('label', { class: 'check' }, start, 'Start now'), btn);
}

// ================================================================ targets
VIEWS.targets = async (el) => {
  const body = h('tbody');
  const all = h('div', { class: 'head-acts' },
    h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/monitoring/start', { body: {} }); toast('Starting every target, spread over the check interval.', 'ok'); poll(); }) }, icon('play', 14), 'Start all'),
    h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/trigger-check', { body: {} }); toast('Recheck requested.', 'ok'); }) }, icon('refresh', 14), 'Recheck all'),
    h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/monitoring/stop', { body: {} }); toast('Monitoring stopped.', 'ok'); poll(); }) }, icon('stop', 14), 'Stop all'));
  el.appendChild(card(cardHead('Add an account'), addForm(), h('p', { class: 'hint' }, 'Accounts are checked one after another so Instagram sees a steady, human pace. Change the interval in Settings.')));
  el.appendChild(card(cardHead('Monitored accounts', all), h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl' },
    h('thead', null, h('tr', null, ['Account', 'Status', 'Followers', 'Following', 'Posts', 'Reels', 'Last check', 'Next check', ''].map((c) => h('th', null, c)))), body))));
  const action = (label, ic, fn, cls = '') => h('button', { class: 'icon-btn ' + cls, type: 'button', title: label, 'aria-label': label, onclick: (e) => busy(e.currentTarget, fn) }, icon(ic, 16));
  const draw = (st) => {
    clear(body);
    const rows = Object.entries(st.targets).sort(([a], [b]) => a.localeCompare(b));
    if (!rows.length) { body.appendChild(h('tr', null, h('td', { colspan: 9 }, empty('No accounts yet. Add one above.', 'target')))); return; }
    for (const [user, t] of rows) {
      const on = isRunning(t);
      body.appendChild(h('tr', null,
        h('td', null, h('button', { class: 'who-btn', type: 'button', onclick: () => go('account', user) }, who(user, 32, t.is_private ? 'private' : t.is_private === false ? 'public' : ''))),
        h('td', null, statusBadge(t)),
        ...['followers', 'following', 'posts', 'reels'].map((k) => h('td', { class: 'mono' }, num(t[k]))),
        h('td', { class: 'date' }, t.last_checked_ts ? rel(t.last_checked_ts) : '—'),
        h('td', { class: 'date' }, t.next_check_ts && t.next_check_ts * 1000 > Date.now() ? rel(t.next_check_ts) : (t.next_check || '—')),
        h('td', { class: 'acts' },
          on ? action('Recheck now', 'refresh', async () => { await api('/api/trigger-check', { body: { target: user } }); toast(`Rechecking @${user}.`, 'ok'); }) : null,
          on ? action('Stop', 'stop', async () => { await api('/api/monitoring/stop', { body: { target: user } }); poll(); })
            : action('Start', 'play', async () => { await api('/api/monitoring/start', { body: { target: user } }); poll(); }),
          action('Remove', 'trash', async () => {
            if (!(await confirmBox({ title: `Remove @${user}?`, text: 'Monitoring stops. The collected history stays until you clear it on the Account page.', ok: 'Remove', danger: true }))) return;
            await api('/api/targets/' + encodeURIComponent(user), { method: 'DELETE' }); toast(`@${user} removed.`, 'ok'); poll();
          }, 'danger'))));
    }
  };
  draw(S.status || { targets: {} });
  S.live.targets = draw;
};

// ================================================================ activity
VIEWS.activity = async (el) => {
  const feed = h('div', { class: 'log' });
  let filter = '';
  const box = input({ type: 'search', placeholder: 'Filter, e.g. a username or "follower"', 'aria-label': 'Filter activity' });
  box.addEventListener('input', () => { filter = box.value.trim().toLowerCase(); draw(S.status); });
  el.appendChild(card(cardHead('Monitor log', box,
    h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/activity/clear', { body: {} }); poll(); }) }, icon('trash', 14), 'Clear')), feed,
  h('p', { class: 'hint' }, 'The newest 100 lines of this run. Lasting changes are also saved to Changes.')));
  const draw = (st) => {
    if (!st) return;
    clear(feed);
    const rows = (st.activities || []).filter((a) => !filter || a.message.toLowerCase().includes(filter));
    if (!rows.length) { feed.appendChild(empty(filter ? 'Nothing matches.' : 'Quiet for now. Start a target to see what the monitor does.', 'terminal')); return; }
    for (const a of rows) feed.appendChild(h('div', { class: 'log-line ' + (a.level || 'system') }, h('time', null, a.time), h('span', null, a.message)));
  };
  draw(S.status);
  S.live.activity = draw;
};

// ================================================================ account
VIEWS.account = async (el, alive, arg) => {
  const st = S.status || { targets: {} };
  const names = Object.keys(st.targets).sort();
  const user = arg || names[0];
  if (!user) { el.appendChild(empty('Add an account on the Targets page first.', 'target', h('button', { class: 'btn sm', type: 'button', onclick: () => go('targets') }, 'Open Targets'))); return; }
  const picker = select(names.map((n) => [n, '@' + n]), user);
  picker.addEventListener('change', () => go('account', picker.value));
  el.appendChild(loading());
  const d = await api('/api/x/target/' + encodeURIComponent(user));
  if (!alive()) return;
  clear(el);
  const live = st.targets[user] || {};
  const last = d.snapshots[d.snapshots.length - 1] || {};
  const v = (k) => (live[k] != null ? live[k] : last[k]);
  el.appendChild(h('section', { class: 'card profile' },
    h('div', { class: 'profile-head' }, avatar(user, 84),
      h('div', { class: 'names' }, h('b', null, '@' + user, igLink(user)),
        h('span', { class: 'row-chips' }, statusBadge(live), live.is_private ? badge('watch', 'Private') : live.is_private === false ? badge('', 'Public') : null,
          h('span', { class: 'muted small' }, `watched since ${fmtTs(d.target.added).slice(0, 10)}`))),
      h('div', { class: 'grow-space' }), picker,
      isRunning(live) ? h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/trigger-check', { body: { target: user } }); toast('Recheck requested.', 'ok'); }) }, icon('refresh', 14), 'Recheck')
        : h('button', { class: 'btn sm primary', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/monitoring/start', { body: { target: user } }); await poll(); renderView(); }) }, icon('play', 14), 'Start'),
      h('button', { class: 'btn sm', type: 'button', onclick: () => window.open('/api/x/export?' + qs({ user, format: 'html' }), '_blank') }, icon('report', 14), 'Report')),
    h('div', { class: 'tiles in' }, [['followers', 'Followers'], ['following', 'Following'], ['posts', 'Posts']].map(([k, label]) => {
      const c = d.change[k];
      return h('div', { class: 'tile' }, h('span', { class: 'k' }, label), h('span', { class: 'v' }, num(v(k))),
        h('span', { class: 'n' }, h('b', { class: deltaClass(c.d1) }, signed(c.d1)), ' 24 h · ', h('b', { class: deltaClass(c.d7) }, signed(c.d7)), ' 7 d · ', h('b', { class: deltaClass(c.d30) }, signed(c.d30)), ' 30 d'));
    }), tile('Reels', num(v('reels')), live.has_story ? 'story up now' : 'no story right now', live.has_story ? 'up' : ''))));

  let metric = 'followers';
  const chartBox = h('div');
  const drawChart = () => { clear(chartBox).appendChild(lineChart(d.snapshots, metric, metric[0].toUpperCase() + metric.slice(1))); };
  const metricSeg = h('span');
  const drawSeg = () => clear(metricSeg).appendChild(seg([['followers', 'Followers'], ['following', 'Following'], ['posts', 'Posts']], metric, (m) => { metric = m; drawSeg(); drawChart(); }, 'Metric'));
  drawSeg(); drawChart();
  const note = h('textarea', { class: 'input', rows: 4, placeholder: 'Why you watch this account, what to look for…', 'aria-label': 'Case note' });
  note.value = d.target.note || '';
  const saveNote = h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/x/note', { body: { username: user, note: note.value } }); toast('Note saved.', 'ok'); }) }, icon('check', 14), 'Save note');
  el.appendChild(h('div', { class: 'row' },
    h('section', { class: 'card grow-2' }, cardHead('History', metricSeg), chartBox),
    h('section', { class: 'card grow-1' }, cardHead('Posting hours', h('span', { class: 'muted small' }, 'local time')), heatStrip(d.hours),
      h('p', { class: 'hint' }, d.hours.some(Boolean) ? `Most active around ${pad(d.hours.indexOf(Math.max(...d.hours)))}:00.` : 'Fills in as posts and stories are captured.'),
      cardHead('Case note'), note, h('div', null, saveNote))));

  const evBox = h('div', { class: 'events' }, d.events.length ? d.events.map(eventRow) : empty('No changes recorded yet.', 'clock'));
  const follow = h('div', null, h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, () => loadFollow(user, follow)) }, icon('users', 14), 'Analyse saved follower lists'));
  el.appendChild(h('div', { class: 'row' },
    h('section', { class: 'card grow-2' }, cardHead(`Changes · ${num(d.events_total)}`, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { S.changesUser = user; go('changes'); } }, 'Open all')), evBox),
    h('section', { class: 'card grow-1' }, cardHead('Follow analysis'), h('p', { class: 'hint' }, 'Works offline on the follower and following lists saved by a logged-in check.'), follow)));
  el.appendChild(card(cardHead('Captured posts and stories'), d.media.length ? h('div', { class: 'gallery' }, d.media.map((m) => mediaTile(m))) : empty('Nothing captured yet.', 'image')));
  el.appendChild(h('div', { class: 'danger-zone' }, h('span', null, 'Clear the stored history of this account. Monitoring settings stay.'),
    h('button', { class: 'btn sm danger', type: 'button', onclick: async () => {
      if (!(await confirmBox({ title: `Clear history of @${user}?`, text: 'Counts, changes and the capture list are deleted from the history file. Downloaded files stay on disk.', ok: 'Clear history', danger: true }))) return;
      try { await api('/api/x/history/' + encodeURIComponent(user), { method: 'DELETE' }); toast('History cleared.', 'ok'); renderView(); } catch (e) { toast(e.message, 'err'); }
    } }, icon('trash', 14), 'Clear history')));
};
async function loadFollow(user, box) {
  const r = await api('/api/follow-analysis/' + encodeURIComponent(user));
  const a = r.analysis;
  clear(box);
  if (!a.available) { box.appendChild(h('div', { class: 'banner info' }, icon('info', 16), h('span', null, (a.notes || []).join(' ') || 'No saved lists yet.'))); return; }
  const list = (title, names, total) => h('details', { class: 'help' }, h('summary', null, `${title} · ${num(total)}`),
    h('div', { class: 'chips' }, names.map((n) => profileChip(n))));
  append(box, [h('div', { class: 'kv' },
    h('div', null, h('span', null, 'Followers saved'), h('span', null, num(a.followers_fetched))), h('div', null, h('span', null, 'Following saved'), h('span', null, num(a.followings_fetched))),
    h('div', null, h('span', null, 'Mutual'), h('span', null, num(a.mutual_count))), h('div', null, h('span', null, 'Fans (one way in)'), h('span', null, num(a.fans_count)))),
  list('Not following back', a.not_following_back, a.not_following_back_count), list('Fans', a.fans, a.fans_count),
  ...(a.notes || []).map((n) => h('p', { class: 'hint' }, n))]);
}

// ================================================================ changes
VIEWS.changes = async (el, alive) => {
  const st = S.status || { targets: {} };
  const f = { kinds: '', user: S.changesUser || '', q: '', offset: 0 };
  S.changesUser = '';
  const list = h('div', { class: 'events' });
  const more = h('div', { class: 'pager' });
  const kindBox = h('div');
  const userSel = select([['', 'All accounts'], ...Object.keys(st.targets).sort().map((n) => [n, '@' + n])], f.user);
  const q = input({ type: 'search', placeholder: 'Search text, e.g. a username or a word from a bio', 'aria-label': 'Search changes' });
  let timer;
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { f.q = q.value.trim(); f.offset = 0; load(); }, 250); });
  userSel.addEventListener('change', () => { f.user = userSel.value; f.offset = 0; load(); });
  const drawKinds = () => clear(kindBox).appendChild(pills(GROUPS.map(([k, t]) => [k, t]), f.kinds, (k) => { f.kinds = k; f.offset = 0; drawKinds(); load(); }, 'Change type'));
  drawKinds();
  el.appendChild(card(h('div', { class: 'filters' }, kindBox, h('div', { class: 'form' }, field('Account', userSel, 'narrow-2'), field('Search', q, 'wide'))), list, more));
  async function load() {
    const r = await api('/api/x/events?' + qs({ kinds: f.kinds, user: f.user, q: f.q, limit: 50, offset: f.offset }));
    if (!alive()) return;
    clear(list);
    if (!r.events.length) list.appendChild(empty('No changes match.', 'list'));
    r.events.forEach((e) => list.appendChild(eventRow(e)));
    clear(more).appendChild(h('span', { class: 'muted small' }, r.total ? `${num(f.offset + 1)}–${num(f.offset + r.events.length)} of ${num(r.total)}` : ''));
    more.appendChild(h('div', { class: 'head-acts' },
      h('button', { class: 'btn sm', type: 'button', disabled: f.offset === 0, onclick: () => { f.offset = Math.max(0, f.offset - 50); load(); } }, 'Newer'),
      h('button', { class: 'btn sm', type: 'button', disabled: f.offset + 50 >= r.total, onclick: () => { f.offset += 50; load(); } }, 'Older')));
  }
  await load();
};

// ================================================================ media
VIEWS.media = async (el, alive) => {
  const st = S.status || { targets: {} };
  const userSel = select([['', 'All accounts'], ...Object.keys(st.targets).sort().map((n) => [n, '@' + n])], '');
  const grid = h('div', { class: 'gallery' });
  userSel.addEventListener('change', load);
  el.appendChild(card(cardHead('Captures', userSel), grid, h('p', { class: 'hint' }, 'Files are saved under the captures folder. Stories expire on Instagram after 24 hours; the saved copy stays.')));
  async function load() {
    const r = await api('/api/x/media?' + qs({ user: userSel.value, limit: 120 }));
    if (!alive()) return;
    clear(grid);
    if (!r.media.length) grid.appendChild(empty('Nothing captured yet.', 'image'));
    r.media.forEach((m) => grid.appendChild(mediaTile(m, !userSel.value)));
  }
  await load();
};

// ================================================================ compare
VIEWS.compare = async (el) => {
  const names = Object.keys((S.status || { targets: {} }).targets).sort();
  if (names.length < 2) { el.appendChild(empty('Add at least two accounts to compare them.', 'venn')); return; }
  const a = select(names.map((n) => [n, '@' + n]), names[0]);
  const b = select(names.map((n) => [n, '@' + n]), names[1]);
  const out = h('div', { class: 'stack' });
  const btn = h('button', { class: 'btn primary', type: 'submit' }, icon('venn', 16), 'Compare');
  el.appendChild(card(h('form', { class: 'form', onsubmit: (e) => { e.preventDefault(); busy(btn, run); } }, field('First account', a), field('Second account', b), btn),
    h('p', { class: 'hint' }, 'Uses the saved follower and following lists of both accounts. Shared followers often point to the same circle, a sock puppet network or one person behind two profiles.')));
  el.appendChild(out);
  async function run() {
    const r = await api('/api/x/compare?' + qs({ a: a.value, b: b.value }));
    clear(out);
    if (!r.available) { out.appendChild(h('div', { class: 'banner info' }, icon('info', 16), `No saved follower lists for ${r.missing.map((m) => '@' + m).join(' and ')} yet. They are saved by a check with an Instagram login.`)); return; }
    const venn = (title, x) => h('section', { class: 'card grow-1' }, cardHead(title, h('span', { class: 'muted small' }, `${(x.union ? (x.count / x.union) * 100 : 0).toFixed(1)}% overlap`)),
      vennSvg(x, '@' + a.value, '@' + b.value),
      h('details', { class: 'help', open: true }, h('summary', null, `Shared · ${num(x.count)}`), h('div', { class: 'chips' }, x.names.length ? x.names.map((n) => profileChip(n)) : h('span', { class: 'muted' }, 'None'))));
    append(out, [h('div', { class: 'banner ' + (r.a_follows_b || r.b_follows_a ? 'warn' : 'info') }, icon('users', 16),
      r.a_follows_b && r.b_follows_a ? `@${a.value} and @${b.value} follow each other.` : r.a_follows_b ? `@${a.value} follows @${b.value}.` : r.b_follows_a ? `@${b.value} follows @${a.value}.` : 'Neither account follows the other.'),
    h('div', { class: 'row' }, venn('Followers', r.followers), venn('Following', r.following))]);
  }
};
function vennSvg(x, la, lb) {
  const s = svg('svg', { viewBox: '0 0 360 170', class: 'venn', role: 'img', 'aria-label': `${la} ${x.a}, ${lb} ${x.b}, shared ${x.count}` });
  s.appendChild(svg('circle', { cx: 130, cy: 85, r: 72, fill: 'rgba(76,134,255,.28)', stroke: '#6d9bff', 'stroke-width': 2 }));
  s.appendChild(svg('circle', { cx: 230, cy: 85, r: 72, fill: 'rgba(255,139,31,.24)', stroke: 'var(--orange)', 'stroke-width': 2 }));
  for (const [tx, ty, t, cls] of [[96, 80, num(x.a - x.count), 'big'], [180, 80, num(x.count), 'big'], [264, 80, num(x.b - x.count), 'big'], [96, 102, la, 'lab'], [180, 102, 'shared', 'lab'], [264, 102, lb, 'lab']]) {
    s.appendChild(svg('text', { x: tx, y: ty, 'text-anchor': 'middle', class: cls }, t.length > 16 ? t.slice(0, 15) + '…' : t));
  }
  return s;
}

// ================================================================ session
VIEWS.session = async (el, alive) => {
  const s = await api('/api/session');
  if (!alive()) return;
  const login = s.username && !s.skip_session;
  const shown = privacy() ? 'Analyst' : '@' + s.username;
  el.appendChild(card(cardHead('Current mode'),
    h('div', { class: 'mode-row' }, h('span', { class: 'avatar', style: 'width:48px;height:48px;background:#1E3F5A' }, icon(login ? 'key' : 'eyeoff', 22)),
      h('div', { class: 'grow' }, h('b', null, login ? `Logged in as ${shown}` : 'No login: public data only'),
        h('span', { class: 'muted small' }, login ? (s.file_exists ? `Session file saved ${s.last_modified_relative ? s.last_modified_relative + ' ago' : ''}` : 'Session file not found yet') : 'Counts, bio, posts and profile photo of public accounts. No stories, no follower lists.')),
      login ? h('div', { class: 'head-acts' },
        h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/session/test', { body: {} }); toast('The session works.', 'ok'); poll(); }) }, icon('check', 14), 'Test'),
        h('button', { class: 'btn sm danger', type: 'button', onclick: async () => {
          if (!(await confirmBox({ title: 'Sign out?', text: 'The saved session file is deleted and monitoring continues without a login.', ok: 'Sign out', danger: true }))) return;
          try { await api('/api/session/clear', { body: {} }); await api('/api/x/save-settings', { body: {} }).catch(() => {}); toast('Signed out.', 'ok'); poll(); renderView(); } catch (e) { toast(e.message, 'err'); }
        } }, icon('logout', 14), 'Sign out')) : null)));
  el.appendChild(signInCard());
  el.appendChild(h('div', { class: 'banner warn' }, icon('alert', 16), h('span', null, 'Instagram may challenge or limit accounts that look automated. Keep the check interval long, turn on Be human in Settings, and watch few targets per account.')));
};

function signInCard() {
  let tab = lsGet('igt.signin') || 'password';
  const body = h('div', { class: 'stack' });
  const tabsBox = h('div');
  const done = async (r) => { toast(privacy() ? 'Signed in.' : `Signed in as @${r.username}.`, 'ok'); await poll(); renderView(); };
  const pane = {
    password() {
      const user = input({ placeholder: 'research_account', autocomplete: 'username', 'aria-label': 'Instagram username' });
      const pass = input({ type: 'password', autocomplete: 'current-password', 'aria-label': 'Password' });
      const code = input({ inputmode: 'numeric', autocomplete: 'one-time-code', placeholder: '123456', 'aria-label': 'Two-factor code' });
      const codeRow = field('Two-factor code', code);
      codeRow.style.display = 'none';
      const btn = h('button', { class: 'btn primary', type: 'submit' }, icon('key', 16), 'Sign in');
      let who = '';
      const form = h('form', { class: 'form', autocomplete: 'on', onsubmit: (e) => {
        e.preventDefault();
        busy(btn, async () => {
          if (who) { await done(await api('/api/x/login/code', { body: { username: who, code: code.value } })); return; }
          const r = await api('/api/x/login/password', { body: { username: normUser(user.value), password: pass.value } });
          pass.value = '';
          if (r.need_code) { who = r.username; codeRow.style.display = ''; user.disabled = pass.disabled = true; btn.lastChild.textContent = 'Confirm code'; code.focus(); toast('Instagram sent a code. Enter it to finish.', 'info'); return; }
          await done(r);
        });
      } }, field('Username', user), field('Password', pass), codeRow, btn);
      return [form, h('p', { class: 'hint' }, 'The password is sent to Instagram once and never stored. Only the session file is kept, in ~/.config/instaloader.')];
    },
    cookie() {
      const box = h('textarea', { class: 'input mono', rows: 3, spellcheck: 'false', placeholder: 'sessionid value, or the whole Cookie header: sessionid=…; ds_user_id=…; csrftoken=…', 'aria-label': 'Instagram cookie' });
      const btn = h('button', { class: 'btn primary', type: 'submit' }, icon('check', 16), 'Use cookie');
      return [h('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); busy(btn, async () => { const r = await api('/api/x/login/cookie', { body: { cookie: box.value } }); box.value = ''; await done(r); }); } }, box, h('div', null, btn)),
        h('details', { class: 'help' }, h('summary', null, 'Where do I find the cookie?'), h('ol', null,
          h('li', null, 'Sign in at instagram.com in your browser.'), h('li', null, 'Open the developer tools (F12) and go to Application (Chrome) or Storage (Firefox), then Cookies, then https://www.instagram.com.'),
          h('li', null, 'Copy the value of sessionid. Adding ds_user_id and csrftoken helps. A JSON cookie export also works.'), h('li', null, 'Logging out of Instagram in that browser ends this session too, so stay signed in there.')))];
    },
    browser() {
      const browser = select([['firefox', 'Firefox'], ['chrome', 'Chrome'], ['brave', 'Brave'], ['chromium', 'Chromium']], 'firefox');
      const profBox = h('div', { class: 'stack' });
      const find = h('button', { class: 'btn', type: 'button' }, icon('search', 16), 'Find browser profiles');
      find.addEventListener('click', () => busy(find, async () => {
        const ff = browser.value === 'firefox';
        const r = await api(ff ? '/api/session/firefox/profiles' : '/api/session/chromium/profiles?browser=' + browser.value);
        clear(profBox);
        if (!r.profiles.length) { profBox.appendChild(h('p', { class: 'hint' }, r.note || 'No profiles found. Sign in to instagram.com in that browser first.')); return; }
        for (const p of r.profiles) {
          const imp = h('button', { class: 'btn sm primary', type: 'button', disabled: !p.signed_in }, 'Use this session');
          imp.addEventListener('click', () => busy(imp, async () => done(await api('/api/session/browser/import', { body: ff ? { browser: 'firefox', path: p.path } : { browser: browser.value, profile: p.dir } }))));
          profBox.appendChild(h('div', { class: 'list-item' }, icon('monitor', 18), h('div', { class: 'grow' }, h('b', null, p.name || p.dir), h('span', null, p.signed_in ? 'Signed in to Instagram' : 'Not signed in to Instagram')), imp));
        }
      }));
      return [h('div', { class: 'form' }, field('Browser', browser), find), profBox, h('p', { class: 'hint' }, 'Reads the Instagram cookie of a browser profile on this computer. Close Instagram in that browser while monitoring.')];
    },
  };
  const draw = () => {
    clear(tabsBox).appendChild(seg([['password', 'Username & password'], ['cookie', 'Cookie'], ['browser', 'From a browser']], tab, (t) => { tab = t; lsSet('igt.signin', t); draw(); }, 'Sign-in method'));
    append(clear(body), pane[tab]());
  };
  draw();
  return card(cardHead('Sign in to Instagram', tabsBox), h('p', { class: 'hint' }, 'Use a separate research account, never your personal one. A login adds stories, follower lists and follower churn.'), body);
}

// ================================================================ settings
VIEWS.settings = async (el, alive) => {
  const s = await api('/api/settings');
  if (!alive()) return;
  const changes = {};
  const saveBtn = h('button', { class: 'btn primary', type: 'button', disabled: true }, icon('check', 16), 'Apply');
  const mark = (k, v) => { changes[k] = v; saveBtn.disabled = false; };
  const sw = (k, label, hint) => settingRow(label, hint, switchBtn(s[k], label, (v) => mark(k, v)));
  const numIn = (k, min, max, step = 1) => { const i = input({ type: 'number', min, max, step, value: s[k] }); i.addEventListener('change', () => mark(k, parseInt(i.value, 10))); return i; };
  const steps = [[900, '15 minutes'], [1800, '30 minutes'], [3600, '1 hour'], [5400, '1.5 hours'], [7200, '2 hours'], [14400, '4 hours'], [43200, '12 hours']];
  if (!steps.some(([v]) => v === s.check_interval)) steps.push([s.check_interval, `${Math.round(s.check_interval / 60)} minutes`]);
  const interval = select(steps, s.check_interval);
  interval.addEventListener('change', () => mark('check_interval', parseInt(interval.value, 10)));
  saveBtn.addEventListener('click', () => busy(saveBtn, async () => {
    const r = await api('/api/settings', { body: changes });
    toast(r.changes.length ? `${r.changes.length} setting(s) applied to this run.` : 'Nothing changed.', 'ok');
    Object.keys(changes).forEach((k) => delete changes[k]); saveBtn.disabled = true;
  }));
  const keep = h('button', { class: 'btn', type: 'button' }, icon('download', 16), 'Keep for next start');
  keep.addEventListener('click', () => busy(keep, async () => {
    if (!saveBtn.disabled) await api('/api/settings', { body: changes });
    const r = await api('/api/x/save-settings', { body: {} });
    toast(`Saved to ${privacy() ? 'igmonitortoys.conf' : r.path}.`, 'ok');
  }));
  el.appendChild(h('div', { class: 'save-bar' }, h('span', { class: 'muted' }, 'Changes apply to the running monitor at once.'), keep, saveBtn));
  const sess = (S.status || {}).session || {};
  el.appendChild(sess.username && !sess.skip_session
    ? card(cardHead('Instagram account', h('button', { class: 'btn ghost sm', type: 'button', onclick: () => go('session') }, 'Manage')), settingRow(privacy() ? 'Signed in' : `Signed in as @${sess.username}`, sess.active ? 'Session active' : 'Session saved, not tested yet', h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/session/test', { body: {} }); toast('The session works.', 'ok'); poll(); }) }, icon('check', 14), 'Test')))
    : signInCard());
  el.appendChild(h('div', { class: 'row' },
    h('section', { class: 'card grow-1' }, cardHead('Schedule'),
      settingRow('Check every', 'Plus a random offset, so checks never come at exact times.', interval),
      settingRow('Random offset, seconds earlier', null, numIn('random_low', 0, 3600)),
      settingRow('Random offset, seconds later', null, numIn('random_high', 0, 3600)),
      sw('check_posts_in_hours_range', 'Only check in set hours', 'Quiet at night, like a person.'),
      settingRow('Hours', 'First and second window, 0 to 23.', h('div', { class: 'hours' }, numIn('min_h1', 0, 23), '–', numIn('max_h1', 0, 23), ' · ', numIn('min_h2', 0, 23), '–', numIn('max_h2', 0, 23)))),
    h('section', { class: 'card grow-1' }, cardHead('What to fetch'),
      sw('fetch_reels', 'Reels', 'Count and detect new reels.'),
      sw('profile_pic_changes', 'Profile photo changes', 'Saves every new photo.'),
      sw('detect_collab_posts', 'Collab posts of private accounts', 'Seen through public collaborators.'),
      sw('skip_stories', 'Skip story details', 'Fewer requests, no story downloads.'),
      sw('skip_followers', 'Skip follower lists', 'Only the count, no names.'),
      sw('skip_followings', 'Skip following lists', 'Only the count, no names.'),
      sw('followers_churn', 'Follower churn', 'Names of who followed and unfollowed. Needs a login; costs many requests.'))));
  el.appendChild(h('div', { class: 'row' },
    h('section', { class: 'card grow-1' }, cardHead('Stay under the radar'),
      sw('be_human', 'Be human', 'Random harmless actions between checks.'),
      sw('enable_jitter', 'Jitter', 'Human-like pauses between requests.'),
      settingRow('HTTP client', s.curl_cffi_available ? 'curl_cffi looks like a real browser to Instagram.' : 'curl_cffi is not installed.',
        (() => { const x = select([['curl_cffi', 'Browser TLS (curl_cffi)'], ['requests', 'Plain requests']], s.http_backend); x.addEventListener('change', () => mark('http_backend', x.value)); return x; })()),
      sw('proxy_enabled', 'Use proxy', s.proxy_url_set ? 'A proxy URL is set.' : 'Set PROXY_URL in the config first.')),
    h('section', { class: 'card grow-1' }, cardHead('Notifications'),
      sw('email_notifications', 'Email on new content and profile changes', s.smtp_host && !/^your_/.test(s.smtp_host) ? `SMTP: ${s.smtp_host}` : 'Set the SMTP_* settings in igmonitortoys.conf to send email.'),
      sw('follower_notifications', 'Email on follower changes'),
      sw('error_notifications', 'Email on errors'),
      sw('webhook_enabled', 'Webhook (Discord or ntfy)', s.webhook_url_set ? `Provider: ${s.webhook_provider || 'auto'}` : 'Run: igmonitortoys engine --set-webhook-url'),
      h('div', { class: 'head-acts' },
        h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/test-email', { body: {} }); toast('Test email sent.', 'ok'); }) }, icon('mail', 14), 'Send test email'),
        h('button', { class: 'btn sm', type: 'button', onclick: (e) => busy(e.currentTarget, async () => { await api('/api/test-webhook', { body: {} }); toast('Test webhook sent.', 'ok'); }) }, icon('bell', 14), 'Send test webhook')))));
  el.appendChild(card(cardHead('Interface'),
    settingRow('Screen-share mode', 'Hides your own Instagram login in the panel. Shortcut: Shift+H.', switchBtn(privacy(), 'Screen-share mode', (v) => setPrivacy(v))),
    settingRow('Data folder', 'History, captures, logs and the saved config.', h('span', { class: 'mono small muted' }, privacy() ? '~/.local/share/igmonitortoys' : (s.output_dir || '').replace(/\/captures$/, '')))));
};

// ================================================================ reports
VIEWS.reports = async (el) => {
  const names = Object.keys((S.status || { targets: {} }).targets).sort();
  const user = select([['', 'All accounts'], ...names.map((n) => [n, '@' + n])], '');
  const open = (format, download) => window.open('/api/x/export?' + qs({ user: user.value, format, download: download ? 1 : '' }), '_blank');
  el.appendChild(card(cardHead('Export'), h('div', { class: 'form' }, field('Account', user)),
    h('div', { class: 'export-grid' },
      h('button', { class: 'export', type: 'button', onclick: () => open('html') }, icon('report', 26), h('b', null, 'Report'), h('span', null, 'Printable page with counts, a follower chart and every change. Save as PDF from the browser.')),
      h('button', { class: 'export', type: 'button', onclick: () => open('csv', 1) }, icon('list', 26), h('b', null, 'CSV'), h('span', null, 'One row per change, for spreadsheets and timelines.')),
      h('button', { class: 'export', type: 'button', onclick: () => open('json', 1) }, icon('db', 26), h('b', null, 'JSON'), h('span', null, 'Targets, every count snapshot and every change, for your own tools.')))));
};

// ================================================================ boot
async function boot() {
  const root = clear($('#app'));
  try { S.demo = !!(await api('/api/x/ping')).demo; } catch (e) { /* older engine */ }
  buildShell(root);
  await poll();
  renderView();
  S.timer = setInterval(poll, 3000);
  document.addEventListener('keydown', (e) => { if (e.shiftKey && e.key === 'H' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) setPrivacy(!privacy()); });
}
boot();
})();
