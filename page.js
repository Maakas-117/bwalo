{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const part = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => t * t * (3 - 2 * t);
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');

/* ---- which picture and which line a scene is on ---- */
const show = (imgs, n) => imgs.forEach((e, i) => e.classList.toggle('on', i === n));
function beats(section, n) {
  if (section.dataset.beat === String(n)) return false;
  section.dataset.beat = n;
  $$('.beats li', section).forEach((e, i) => { e.classList.toggle('on', i === n); e.classList.toggle('gone', i < n); });
  return true;
}

/* ---- the scenes: each is given how far through it the reader is, 0 to 1 ---- */
const HOMES = ['u1', 'u7', 'u3', 'u2', 'u4'], RENT = [0, 3500, 10000, 14200, 17700, 21900, 21900];
let counted = 0, counting = 0;
function count(to) {
  cancelAnimationFrame(counting);
  const from = counted, t0 = performance.now();
  const tick = (t) => {
    const k = ease(clamp((t - t0) / 600));
    counted = from + (to - from) * k;
    $('#tally').textContent = `K${Math.round(counted / 100) * 100 >= 1000 ? (Math.round(counted / 100) * 100).toLocaleString('en-US') : Math.round(counted / 100) * 100}`;
    if (k < 1) counting = requestAnimationFrame(tick);
  };
  counting = requestAnimationFrame(tick);
}
const put = (e, x, y = 0, s = 1, r = 0) => { e.style.transform = `translate3d(${x}px,${y}px,0) scale(${s}) rotate(${r}deg)`; };

const scenes = {
  hero(p, el) {
    const y = p * innerHeight, k = narrow.matches ? 0.5 : 1;
    put($('.l-sun', el), 0, y * 0.42 * k);
    put($('.l-hills', el), 0, y * 0.2 * k);
    put($('.hero-phone', el), 0, -y * 0.22 * k);
    put($('.l-homes', el), 0, y * 0.06 * k);
  },
  month(p, el) {
    const n = Math.min(6, Math.floor(part(p, 0.02, 0.86) * 7));
    if (beats(el, n)) {
      show($$('.screen img', el), n);
      $$('.lit', el).forEach((w) => w.classList.toggle('on', HOMES.indexOf(w.dataset.home) > -1 && HOMES.indexOf(w.dataset.home) < n));
      count(RENT[n]);
    }
    if (!narrow.matches) put($('.court', el), 0, (1 - ease(part(p, 0, 0.12))) * 70);
    $('.dawn', el).style.opacity = ease(part(p, 0.93, 1));
  },
  pay(p, el) {
    const n = p < 0.2 ? 0 : p < 0.42 ? 1 : p < 0.7 ? 2 : 3;
    const [a, b] = $$('.duo .phone', el), duo = $('.duo', el), note = $('.note', el), rec = $('.receipt', el);
    if (beats(el, n)) {
      show($$('.screen img', a), n);
      show($$('.screen img', b), n < 2 ? 0 : n - 1);
    }
    const w = a.offsetWidth, gap = b.getBoundingClientRect().left - a.getBoundingClientRect().left;
    const fly = part(p, 0.38, 0.5), t = ease(fly);
    note.style.opacity = fly > 0 && fly < 1 ? Math.min(1, fly * 8, (1 - fly) * 8) : 0;
    put(note, w * 0.35 + gap * t, -Math.sin(t * Math.PI) * 110, 1, -8 + t * 14);
    if (narrow.matches) duo.style.transform = `translate3d(${-gap * ease(part(p, 0.4, 0.5))}px,0,0)`;
    else duo.style.transform = '';
    const r = ease(part(p, 0.74, 0.88));
    rec.style.opacity = clamp(r * 3);
    rec.style.transform = `translate(-50%,${(1 - r) * 160}px) rotate(${-10 + r * 7}deg)`;
  },
  fix(p, el) {
    const n = p < 0.32 ? 0 : p < 0.55 ? 1 : p < 0.77 ? 2 : 3;
    if (beats(el, n)) show($$('.screen img', el), n);
    $('.beats', el).style.setProperty('--p', part(p, 0.02, 0.9));
    /* The photo starts as a photo and lands where the app shows it. */
    const leak = $('.leak', el), scr = $('.screen', el), t = ease(part(p, 0.12, 0.32));
    const ph = $('.phone', el);
    const pad = parseFloat(getComputedStyle(ph).paddingLeft), k = scr.offsetWidth / 412;
    const x = ph.offsetLeft + pad + 16 * k - leak.offsetLeft, y = ph.offsetTop + pad + 330 * k - leak.offsetTop;
    const s = 1 + ((104 * k) / leak.offsetHeight - 1) * t;
    put(leak, x * t, y * t, s, 0);
    leak.style.opacity = 1 - part(p, 0.3, 0.34);
  },
  let(p, el) {
    const n = p < 0.42 ? 0 : p < 0.74 ? 1 : 2;
    if (beats(el, n)) show($$('.screen img', el), n < 2 ? 0 : 1);
    const ph = $('.phone', el), imgs = $$('.rooms img', el), w = imgs[0].offsetWidth, h = imgs[0].offsetHeight;
    const small = narrow.matches, W = innerWidth, H = el.firstElementChild.offsetHeight;
    const say = $('.say', el), words = say.offsetTop + say.offsetHeight + 36;
    const scrW = $('.screen', el).offsetWidth, pad = (ph.offsetWidth - scrW) / 2, k = scrW / 412;
    const into = [ph.offsetLeft + pad, ph.offsetTop + pad + 86 * k, scrW / w];
    ph.style.opacity = ease(part(p, 0.24, 0.36));
    imgs.forEach((im, i) => {
      const t = ease(part(p, 0.26 + i * 0.045, 0.42 + i * 0.045));
      const from = small
        ? [W * 0.11 + (i - part(p, -0.1, 0.24) * 2) * (w + 14), H * 0.46]
        : [W * 0.5 + (i - part(p, -0.12, 0.28) * 1.9) * (w + 28), Math.max(H * 0.5 - h / 2 + 60, words)];
      put(im, from[0] + (into[0] - from[0]) * t, from[1] + (into[1] - from[1]) * t, 1 + (into[2] - 1) * t);
      im.style.opacity = t > 0.94 ? (1 - t) / 0.06 : 1;
      im.style.zIndex = 3 - i;
    });
  },
  night(p, el) {
    const y = (1 - p) * 120;
    put($('.l-hills', el), 0, -y * 0.5);
    put($('.l-homes', el), 0, -y * 0.15 + 0);
  },
};

/* ---- scrolling moves the scenes ---- */
if (root.classList.contains('go')) {
  const els = $$('[data-scene]').map((el) => ({ el, run: scenes[el.dataset.scene], shown: -1 }));
  const coarse = matchMedia('(pointer: coarse)').matches;
  let last = 0, busy = false;
  const frame = (now) => {
    const dt = Math.min(now - last, 60); last = now;
    const h = innerHeight; let moving = false;
    const at = els.map((s) => s.el.getBoundingClientRect());
    els.forEach((s, i) => {
      const r = at[i];
      if (s.shown >= 0 && (r.bottom < -h || r.top > h * 2)) return;
      const long = r.height > h * 1.8;
      const want = long ? clamp(-r.top / (r.height - h)) : s.el.dataset.scene === 'hero' ? clamp(-r.top / h) : clamp((h - r.top) / r.height);
      const d = want - s.shown;
      if (s.shown < 0 || coarse || Math.abs(d) < 0.0004) s.shown = want;
      else { s.shown += d * (1 - Math.exp(-dt / 85)); moving = true; }
      s.run(s.shown, s.el);
    });
    busy = moving;
    if (moving) requestAnimationFrame(frame);
  };
  const wake = () => { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(frame); } };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  addEventListener('load', wake);
  reduce.addEventListener('change', () => location.reload());
  wake();
}

/* ---- the signal ---- */
const net = $('#net');
net.onclick = () => {
  const on = net.getAttribute('aria-checked') !== 'true';
  net.setAttribute('aria-checked', on);
  $('span', net).textContent = on ? 'Signal is on' : 'Signal is off';
  show($$('.signal .screen img'), on ? 0 : 1);
  $('#netSay').textContent = on
    ? 'Natasha’s payment has reached Chanda, who still has to confirm it.'
    : 'Natasha’s payment is saved on her phone. It sends itself when the signal is back.';
};

/* ---- look around ---- */
const SCREENS = {
  landlord: [
    ['home', 'Home', 'What came in this month, what still needs you, and every property.', 2300],
    ['ledger', 'Rent', 'Every month and every home: paid, due or late. Send a reminder on WhatsApp from the row.', 3000],
    ['collection', 'Who has paid', 'The same month, added up by property.'],
    ['property', 'A property', 'Its flats, who is in them and which one is empty.', 2800],
    ['lease', 'A lease', 'The rent, the deposit, the dates and a written agreement you can share.', 2800],
    ['issues', 'Repairs', 'Everything tenants have reported, by where it has got to.'],
    ['chat', 'Messages', 'One conversation for each tenancy, so nothing gets lost.'],
    ['reports', 'Reports', 'Arrears, the month’s collection, and a full record for each tenant to share.', 2400],
  ],
  tenant: [
    ['tenant-paid', 'Home', 'What you owe, when it is due, and what happened lately.', 2300],
    ['tenant-payments', 'Payments', 'Your own copy of every payment, and who agreed to it.'],
    ['my-lease', 'My home', 'The terms you agreed to, your deposit, and your landlord’s number.', 2400],
    ['report', 'Report a problem', 'Say what is wrong and add photos.'],
    ['browse', 'Find a place', 'Look by area, price and kind of place. Tenants never pay for Bwalo.'],
    ['listing', 'A place', 'Photos, the rent and whether the owner’s papers were checked.'],
  ],
};
let side = 'landlord', at = SCREENS.landlord[0], dark = false;
const peek = $('#peek'), peekImg = $('#peekImg'), list = $('#list');
function look(s) {
  const same = s === at; at = s;
  const [id, name, say, h = 1784] = s;
  peekImg.src = `shots/${id}${dark ? '-dark' : ''}.webp`; peekImg.height = h; peekImg.alt = `${side === 'tenant' ? 'Tenant' : 'Landlord'}: ${name}. ${say}`;
  if (!same) peek.scrollTop = 0;
  $('#peekName').textContent = name; $('#peekSay').textContent = say;
  [...list.children].forEach((b, i) => b.setAttribute('aria-pressed', SCREENS[side][i] === s));
}
function fill() {
  list.replaceChildren(...SCREENS[side].map((s) => { const b = document.createElement('button'); b.textContent = s[1]; b.onclick = () => look(s); return b; }));
  list.scrollLeft = 0;
}
$$('[data-side]').forEach((b) => b.onclick = () => {
  side = b.dataset.side;
  $$('[data-side]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  fill(); look(SCREENS[side][0]);
});
$('#dark').onclick = () => { dark = !dark; $('#dark').setAttribute('aria-checked', dark); look(at); };
fill(); look(at);

/* ---- names the version actually on offer, so the page never needs editing
   for a release. Any failure leaves the fixed line in place. ---- */
const meta = $('#meta');
if (/iPhone|iPad|iPod/.test(navigator.userAgent)) meta.textContent = 'Bwalo is Android only for now, so this file will not open on an iPhone.';
else fetch('https://api.github.com/repos/Maakas-117/bwalo/releases/latest')
  .then((r) => { if (!r.ok) throw 0; return r.json(); })
  .then((d) => {
    const apk = d.assets.find((a) => a.name === 'bwalo.apk');
    if (!apk) return;
    meta.textContent = `Free test version ${d.tag_name.replace(/^v/, '').split('-')[0]}, ${Math.round(apk.size / 1e6)} MB, updated ${new Date(d.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  })
  .catch(() => {});
}
