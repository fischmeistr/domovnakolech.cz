// Trasa po straně stránky: terénní Toyota po ní jede podle toho, jak návštěvník scrolluje.
// Trasa i krajina se kreslí podle skutečné výšky sekcí, takže se přizpůsobí každé změně obsahu.
(() => {
  const main = document.querySelector('main');
  const sections = [...document.querySelectorAll('[data-teren]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const layer = document.createElement('div');
  layer.className = 'trasa-vrstva';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
    <svg class="krajina"></svg>
    <div class="auto stin"><svg viewBox="-60 -40 120 80"><rect x="-47" y="-23" width="94" height="46" rx="8"/></svg></div>
    <div class="auto vuz"><svg viewBox="-60 -40 120 80">
      <defs>
        <linearGradient id="svetlo"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
        <linearGradient id="lak" x2="0" y2="1"><stop offset="0" stop-color="#e6d3a8"/><stop offset="1" stop-color="#bfa674"/></linearGradient>
      </defs>
      <g class="svetla"><path d="M45-17L190-62V26L45-9ZM45 9L190-26V62L45 17Z" fill="url(#svetlo)"/></g>
      <g class="rozlozeno">
        <path d="M-38 18H18V64H-38Z" fill="#f3e6bf"/><path d="M-38 41H18V64H-38Z" fill="#d3bd8a"/><path d="M-38 41H18" stroke="#8d7950" stroke-width="2"/>
        <path d="M-18 60L-10 46L-2 60Z" fill="#4a4a3c"/>
        <path d="M-15 64V82M-5 64V82M-15 70H-5M-15 76H-5" stroke="#d9dcdc" stroke-width="2" fill="none"/>
      </g>
      <g fill="#1a1b18"><rect x="-39" y="-25" width="20" height="8" rx="3"/><rect x="-39" y="17" width="20" height="8" rx="3"/>
        <rect class="kolo" x="18" y="-25" width="20" height="8" rx="3"/><rect class="kolo" x="18" y="17" width="20" height="8" rx="3"/></g>
      <rect x="-54" y="-8" width="9" height="16" rx="3" fill="#1a1b18"/>
      <rect x="-47" y="-21" width="93" height="42" rx="7" fill="url(#lak)"/>
      <rect x="43" y="-20" width="5" height="40" rx="2" fill="#33352e"/>
      <path d="M24-16H42M24 16H42" stroke="#9c8558" stroke-width="1.5"/>
      <circle cx="33" cy="0" r="7" fill="none" stroke="#33352e" stroke-width="1.5"/><path d="M29 3V-1L33-4L37-1V3Z" fill="#33352e"/>
      <path d="M14-18Q23 0 14 18L20 17Q27 0 20-17Z" fill="#2b3a40"/>
      <path d="M12-25H17V-20H12ZM12 20H17V25H12Z" fill="#33352e"/>
      <rect x="-46" y="-19" width="60" height="38" rx="2" fill="#33352e"/>
      <g class="stany"><rect x="-44" y="-17" width="27" height="34" rx="3" fill="#ecdcae"/><rect x="-14" y="-17" width="27" height="34" rx="3" fill="#ecdcae"/>
        <path d="M-44 6H-17V14Q-17 17-20 17H-41Q-44 17-44 14ZM-14 6H13V14Q13 17 10 17H-11Q-14 17-14 14Z" fill="#cfbb86"/>
        <path d="M-37-17V17M-24-17V17M-7-17V17M6-17V17" stroke="#6b5c3a" stroke-width="1.5"/></g>
      <path d="M-47-18V-12M-47 12V18" stroke="#d33a22" stroke-width="3"/>
      <path d="M48-17V-10M48 10V17" stroke="#fff3c4" stroke-width="3"/>
    </svg></div>`;
  main.append(layer);

  const svg = layer.querySelector('.krajina');
  const car = layer.querySelector('.vuz');
  const shadow = layer.querySelector('.stin');
  const wheels = layer.querySelectorAll('.kolo');

  // ---------- krajina (vše při pohledu shora, slunce svítí zleva nahoře) ----------
  const star = (n, outer, inner, turn = 0) => Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer, a = i * Math.PI / n + turn;
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');

  const pine = (dark, mid, light, shade) => `
    <polygon points="${star(9, 31, 22)}" transform="translate(9 10)" fill="${shade}"/>
    <polygon points="${star(9, 31, 22)}" fill="${dark}"/><polygon points="${star(8, 21, 14, .3)}" transform="translate(-2 -2)" fill="${mid}"/>
    <polygon points="${star(7, 11, 6, .1)}" transform="translate(-4 -4)" fill="${light}"/>`;
  const rock = (base, light, shade) => `
    <path d="M-24 6L-14-16L8-20L27-4L20 17L-8 20Z" transform="translate(7 8)" fill="${shade}"/>
    <path d="M-24 6L-14-16L8-20L27-4L20 17L-8 20Z" fill="${base}"/><path d="M-24 6L-14-16L8-20L10-3L-8 6Z" fill="${light}"/>`;

  const things = {
    kamen: rock('#a08c65', '#c9b58a', '#0002'),
    skala: rock('#8b9296', '#c3cacc', '#5f7f9640'),
    trava: '<g fill="none" stroke="#8a8a45" stroke-width="3" stroke-linecap="round"><path d="M-16 8Q-18-4-26-8M-14 8Q-13-6-14-14M-12 8Q-8-2-2-6"/><path d="M12 20Q10 10 4 6M14 20Q15 8 15 2M16 20Q20 11 26 9"/></g>',
    duna: '<g fill="none" stroke="#b99f6c" stroke-width="3" stroke-linecap="round"><path d="M-34-12Q-12-28 8-14T36-16"/><path d="M-28 4Q-8-10 10 2T38 0"/><path d="M-32 20Q-12 6 6 18T30 17"/></g>',
    les: pine('#33472f', '#456040', '#5d7b52', '#0005'),
    snih: pine('#3f6350', '#7da08d', '#f4f9fa', '#7fa0b84d'),
    ohen: `<circle class="zar" r="46" fill="#ff9a3c" opacity=".22"/><g transform="translate(-20 -20) rotate(-35)"><rect x="-14" y="-10" width="28" height="20" fill="#e0a63a"/><rect x="-14" y="0" width="28" height="10" fill="#b57f22"/></g>
      <g transform="translate(22 -16) rotate(40)"><rect x="-14" y="-10" width="28" height="20" fill="#8fa3ab"/><rect x="-14" y="0" width="28" height="10" fill="#687b83"/></g>
      <g fill="#77776c"><circle cx="-9" cy="6" r="4"/><circle cx="9" cy="6" r="4"/><circle cx="0" cy="15" r="4"/><circle cx="-7" cy="13" r="3"/><circle cx="7" cy="13" r="3"/><circle cx="0" cy="-2" r="4"/></g>
      <polygon class="plamen" points="${star(6, 9, 4)}" transform="translate(0 6)" fill="#ffb02e"/>`,
    dilna: `<path d="M-38-34H36V36H-38Z" transform="translate(10 11)" fill="#0002"/><path d="M-38-34H36V1H-38Z" fill="#b5583a"/><path d="M-38 1H36V36H-38Z" fill="#8c3f28"/>
      <path d="M-38-22H36M-38-10H36M-38 13H36M-38 25H36" stroke="#0002" stroke-width="2"/><path d="M-38 1H36" stroke="#d98a6a" stroke-width="3"/><rect x="12" y="-24" width="11" height="13" fill="#e9e2d6"/><rect x="15" y="-21" width="5" height="7" fill="#333"/>`,
    strom: '<g><circle cx="9" cy="10" r="26" fill="#0002"/><circle r="26" fill="#5d7a3c"/><circle cx="-5" cy="-6" r="18" fill="#7c9a4e"/><circle cx="-9" cy="-10" r="8" fill="#9ab766"/></g>',
  };
  const scenery = {
    pisek: ['trava', 'kamen', 'duna'],
    les: ['les', 'les', 'les'],
    snih: ['snih', 'skala', 'snih'],
    brod: ['kamen', 'jezero', 'trava'],
    tabor: ['ohen', 'les', 'les'],
    dilna: ['strom', 'dilna', 'strom'],
    cil: ['trava'],
  };

  // ---------- výpočet trasy ----------
  let table = [], total = 0, length = 0, endY = 0, scale = 1, zones = [], tracks = [];

  function build() {
    const box = main.getBoundingClientRect();
    const width = main.clientWidth, height = main.offsetHeight;
    const small = innerWidth <= 900;
    // šířky pruhu odpovídají proměnné --pruh ve style.css
    const region = small ? (innerWidth <= 640 ? 56 : 92) : Math.max(150, width * .15, (width - 1240) / 2);
    const road = small ? region * .42 : 46;
    scale = small ? region * .0078 : 1;
    const amp = small ? region * .13 : Math.min(region / 2 - 46, 62);
    const centre = side => side === 'vlevo' && !small ? region / 2 : width - region / 2;

    zones = sections.map(el => {
      const r = el.getBoundingClientRect();
      return { el, top: r.top - box.top, bottom: r.bottom - box.top, land: el.dataset.teren, side: el.dataset.strana };
    });

    const points = [], slots = [];
    zones.forEach((z, i) => {
      const c = centre(z.side), last = i === zones.length - 1;
      const cross = n => n && n.side !== z.side && !small;
      const from = cross(zones[i - 1]) ? z.top + 118 : z.top + (i ? 70 : 24);
      const to = last ? z.bottom - (small ? 60 : 130) : cross(zones[i + 1]) ? z.bottom - 118 : z.bottom - 70;
      const n = Math.max(2, Math.round((to - from) / (small ? 170 : 210)));
      for (let k = 0; k <= n; k++) {
        const y = from + (to - from) * k / n;
        const edge = k === 0 || k === n;
        const dir = k % 2 ? 1 : -1;
        const x = c + (edge ? 0 : dir * amp);
        points.push([x, y]);
        if (!edge && !small) slots.push({ z, k, n, y, x: c - dir * (region / 2 - 40), dir });
      }
    });
    endY = points.at(-1)[1];

    const d = points.reduce((s, [x, y], i) => {
      if (!i) return `M${x} ${y}`;
      // přejezd na druhou stranu má delší táhla, aby zatáčky nebyly ostré
      const [px, py] = points[i - 1], h = (y - py) * (Math.abs(x - px) > 300 ? .85 : .5);
      return `${s}C${px} ${py + h} ${x} ${y - h} ${x} ${y}`;
    }, '');

    // rozmístění krajiny; jezero leží přes cestu a auto jím projede
    const count = new Map();
    let ground = '', objects = '';
    slots.forEach(({ z, x, y, k, dir }) => {
      const i = count.get(z) || 0;
      count.set(z, i + 1);
      const list = scenery[z.land];
      let name = list[i % list.length];
      if (['jezero', 'ohen', 'dilna'].includes(name) && i > 2) name = list[0];
      if (name === 'jezero') {
        const edge = z.side === 'vlevo' ? 0 : width, s = z.side === 'vlevo' ? 1 : -1, w = region + 4;
        const lake = g => `M${edge} ${y - 78 - g}C${edge + s * w * .5} ${y - 92 - g} ${edge + s * (w * .8 + g)} ${y - 60} ${edge + s * (w * .84 + g)} ${y - 8}S${edge + s * w * .62} ${y + 84 + g} ${edge} ${y + 70 + g}Z`;
        ground += `<path d="${lake(9)}" fill="#c4ae7c"/><path d="${lake(0)}" fill="#5f9fb0"/><path d="${lake(-14)}" fill="#478a9f"/>`;
        z.water = [y - 74, y + 66];
      } else {
        const size = [1, .82, 1.1][(i + k) % 3];
        const mate = { les: 'les', snih: 'snih', skala: 'snih', kamen: 'trava', trava: 'kamen', ohen: 'les' }[name];
        if (mate) objects += `<g transform="translate(${x - dir * 14} ${y - 62}) scale(.62)">${things[mate]}</g>`;
        objects += `<g transform="translate(${x} ${y}) scale(${size})">${things[name]}</g>`;
      }
    });

    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.innerHTML = `
      <path d="${d}" fill="none" stroke="#8a6d3f" stroke-opacity=".28" stroke-width="${road + 10}" stroke-linecap="round"/>
      <path class="cesta" d="${d}" fill="none" stroke="#a5834f" stroke-opacity=".5" stroke-width="${road}" stroke-linecap="round"/>
      <g class="voda">${ground}</g><g class="koleje" fill="none" stroke="#33291a" stroke-opacity=".62" stroke-width="${7 * scale}"></g>
      ${objects}`;

    // tabulka bodů trasy: délka, poloha a směr
    const path = svg.querySelector('.cesta');
    total = path.getTotalLength();
    const steps = Math.ceil(total / 6);
    table = Array.from({ length: steps + 1 }, (_, i) => {
      const p = path.getPointAtLength(total * i / steps);
      return { x: p.x, y: p.y, a: 0 };
    });
    table.forEach((p, i) => {
      const a = table[Math.max(0, i - 1)], b = table[Math.min(steps, i + 1)];
      p.a = Math.atan2(b.y - a.y, b.x - a.x);
    });

    // dvě vyjeté koleje se za autem postupně odkrývají
    const group = svg.querySelector('.koleje');
    group.innerHTML = [-1, 1].map(side => `<path d="M${table.map(p =>
      `${(p.x - Math.sin(p.a) * 17 * scale * side).toFixed(1)} ${(p.y + Math.cos(p.a) * 17 * scale * side).toFixed(1)}`).join('L')}"/>`).join('');
    tracks = [...group.children].map(el => {
      const l = el.getTotalLength();
      el.style.strokeDasharray = `${l} ${l}`;
      return { el, l };
    });
    length = calm ? total : target();
    draw();
  }

  // ---------- pohyb ----------
  function target() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const top = main.getBoundingClientRect().top + scrollY;
    const part = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
    const end = (endY + top - max) / innerHeight;
    const y = scrollY + innerHeight * (.5 + (end - .5) * part ** 3) - top;
    let lo = 0, hi = table.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (table[mid].y < y) lo = mid + 1; else hi = mid;
    }
    return lo / (table.length - 1) * total;
  }

  function draw() {
    const f = length / total * (table.length - 1), i = Math.max(0, Math.min(table.length - 2, Math.floor(f))), t = f - i;
    const a = table[i], b = table[i + 1];
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, angle = a.a + (b.a - a.a) * t;
    const ahead = table[Math.min(table.length - 1, i + 8)].a;
    const turn = `rotate(${angle}rad) scale(${scale})`;
    car.style.transform = `translate(${x}px,${y}px) ${turn}`;
    shadow.style.transform = `translate(${x + 9 * scale}px,${y + 11 * scale}px) ${turn}`;
    wheels.forEach(w => { w.style.transform = `rotate(${Math.max(-.5, Math.min(.5, (ahead - angle) * 1.4))}rad)`; });
    tracks.forEach(({ el, l }) => { el.style.strokeDashoffset = l * (1 - length / total); });
    const zone = zones.find(z => y < z.bottom) || zones.at(-1);
    car.classList.toggle('noc', zone.el.classList.contains('dark'));
    car.classList.toggle('brodi', !!zone.water && y > zone.water[0] && y < zone.water[1]);
    layer.classList.toggle('v-cili', length > total - 4);
  }

  let running = false, before = 0;
  function frame(now) {
    const dt = Math.min(.05, Math.max(0, now - before) / 1000);
    before = now;
    const goal = target(), gap = goal - length;
    if (Math.abs(gap) < .5) { length = goal; running = false; } else { length += gap * (1 - Math.exp(-dt * 7)); }
    draw();
    if (running) requestAnimationFrame(frame);
  }
  function go() {
    if (running || calm || !table.length) return;
    running = true;
    before = performance.now();
    requestAnimationFrame(frame);
  }

  addEventListener('scroll', go, { passive: true });
  new ResizeObserver(build).observe(main);
})();
