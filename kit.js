// Small helpers: dates, saving, pop-ups and messages.
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;       // local date, not UTC
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const workdays = (from, to) => { let n = 0; for (let s = from; s <= to; s = plus(s, 1)) if (day(s).getDay() % 6) n++; return n; };
const overlaps = (a, b) => a.from <= b.to && b.from <= a.to;
const lum = ([r, g, b]) => [r, g, b].map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
// Quotes every cell, and defuses text that a spreadsheet would run as a formula.
const csv = rows => rows.map(r => r.map(c => `"${String(typeof c === 'string' && /^[=+\-@\t\r]/.test(c) ? "'" + c : c).replace(/"/g, '""')}"`).join(',')).join('\n');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const show = (s, o = { day: 'numeric', month: 'short' }) => day(s).toLocaleDateString('en-IN', o);

if (typeof document !== 'undefined') {
  window.$ = (s, r = document) => r.querySelector(s);
  window.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  window.TODAY = iso(new Date());
  window.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // Saved in this browser only. If storage is blocked, the app still runs until the page closes.
  window.load = (key, seed) => { try { const v = JSON.parse(localStorage.getItem(key)); if (v) return v; } catch {} return seed(); };
  window.save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
  window.toast = msg => { let t = $('#toast'); if (!t) document.body.append(t = Object.assign(document.createElement('div'), { id: 'toast' })), t.setAttribute('role', 'status'); t.textContent = msg; requestAnimationFrame(() => t.classList.add('on')); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('on'), 2600); };
  window.modal = (html, cls = '') => {
    const d = document.createElement('dialog'); d.className = cls; d.innerHTML = `<button class="x" data-close aria-label="Close">&times;</button>${html}`;
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return d;
  };
  window.ask = (question, yes, then) => modal(`<h2>${esc(question)}</h2><p style="margin:18px 0 0;display:flex;gap:10px"><button class="btn" data-yes>${esc(yes)}</button><button class="btn quiet" data-close>Keep it</button></p>`).querySelector('[data-yes]').addEventListener('click', e => { e.target.closest('dialog').close(); then(); });
}
