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
    <div class="auto stin"><svg viewBox="-200 -200 400 400"><rect x="-47" y="-23" width="94" height="46" rx="8"/></svg></div>
    <div class="auto vuz"><svg viewBox="-200 -200 400 400">
      <defs>
        <linearGradient id="svetlo"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
        <linearGradient id="lak" x2="0" y2="1"><stop offset="0" stop-color="#e6d3a8"/><stop offset="1" stop-color="#bfa674"/></linearGradient>
      </defs>
      <g class="svetla"><path d="M45-17L190-62V26L45-9ZM45 9L190-26V62L45 17Z" fill="url(#svetlo)"/></g>
      <g class="strik" fill="#6d6a4c">${[[-46, -22], [-52, -27], [-58, -20], [-46, 22], [-53, 27], [-59, 19], [14, -26], [14, 26]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + i % 3}" style="animation-delay:${-i * .13}s"/>`).join('')}</g>
      <g fill="#1a1b18"><rect x="-39" y="-25" width="20" height="8" rx="3"/><rect x="-39" y="17" width="20" height="8" rx="3"/>
        <rect class="kolo" x="18" y="-25" width="20" height="8" rx="3"/><rect class="kolo prave" x="18" y="17" width="20" height="8" rx="3"/></g>
      ${[[28, -21], [-29, -21], [-29, 21], [28, 21]].map(([x, y]) => `<g class="retez${x > 0 ? ' kolo' : ''}" visibility="hidden"><rect x="${x - 10}" y="${y - 4}" width="20" height="8" rx="3" fill="#1a1b18"/><path class="clanky" d="M${x - 8.5} ${y}H${x + 8.5}" stroke="#dfe5e8" stroke-width="8" stroke-dasharray="1.8 3.2"/></g>`).join('')}
      <rect class="rezerva" x="-54" y="-9" width="9" height="18" rx="3" fill="#1a1b18"/>
      <rect x="-47" y="-21" width="93" height="42" rx="7" fill="url(#lak)"/>
      <rect x="43" y="-20" width="5" height="40" rx="2" fill="#33352e"/>
      <path d="M24-16H42M24 16H42" stroke="#9c8558" stroke-width="1.5"/>
      <g transform="translate(33.5 0) rotate(-90) scale(.027) translate(-256 -256)" fill="none" stroke="#2b2c26" stroke-width="17">
        <circle cx="256" cy="256" r="240" fill="#f1e3bb"/><circle cx="256" cy="256" r="158" stroke-width="7"/>
        <path id="logo-oblouk" d="M78 284A180 180 0 1 1 434 284" stroke="none"/>
        <text fill="#2b2c26" stroke="none" font-family="Work Sans, sans-serif" font-weight="600" font-size="62"><textPath href="#logo-oblouk" startOffset="50%" text-anchor="middle">DOMOV NA KOLECH</textPath></text>
        <path d="M192 124L160 240L310 205ZM160 240L190 365M310 205L345 310M240 390L320 372M218 258L276 250L284 300L230 310ZM155 285L108 310L132 420L156 412M345 288Q420 262 426 332"/>
        <circle cx="200" cy="402" r="40"/><circle cx="365" cy="356" r="40"/><g fill="#2b2c26" stroke="none"><circle cx="200" cy="402" r="14"/><circle cx="365" cy="356" r="14"/></g>
      </g>
      <path d="M14-18Q23 0 14 18L20 17Q27 0 20-17Z" fill="#2b3a40"/>
      <path d="M12-25H17V-20H12ZM12 20H17V25H12Z" fill="#33352e"/>
      <rect x="-46" y="-19" width="60" height="38" rx="2" fill="#33352e"/>
      <g class="stany"><rect x="-44" y="-17" width="27" height="34" rx="3" fill="#ecdcae"/><rect x="-14" y="-17" width="27" height="34" rx="3" fill="#ecdcae"/>
        <path d="M-44 6H-17V14Q-17 17-20 17H-41Q-44 17-44 14ZM-14 6H13V14Q13 17 10 17H-11Q-14 17-14 14Z" fill="#cfbb86"/>
        <path d="M-37-17V17M-24-17V17M-7-17V17M6-17V17" stroke="#6b5c3a" stroke-width="1.5"/></g>
      <path d="M-47-18V-12M-47 12V18" stroke="#d33a22" stroke-width="3"/>
      <path d="M48-17V-10M48 10V17" stroke="#fff3c4" stroke-width="3"/>
      <g class="blinkry" fill="#ff9d1c"><circle cx="46" cy="-19" r="4"/><circle cx="46" cy="19" r="4"/><circle cx="-46" cy="-19" r="4"/><circle cx="-46" cy="19" r="4"/></g>
      <g class="servis">
        <g class="syk" fill="#e9e4d4">${[0, 1, 2].map(i => `<circle cx="${22 + i * 6}" cy="29" r="${3 + i}" style="animation-delay:${-i * .3}s"/>`).join('')}</g>
        <path class="hever" d="M6 20H15V26H6ZM9 26H12V38H9Z" fill="#d33a22"/>
        ${['stare', 'nove'].map(n => `<g class="${n}"><circle r="9.5" fill="#1a1b18" stroke="#55574d"/><circle r="5" fill="${n === 'nove' ? '#d9dcdc' : '#8f8a7a'}"/><circle r="1.8" fill="#1a1b18"/></g>`).join('')}
        <g class="smotek" fill="none" stroke="#4d5559" stroke-width="3.4"><ellipse rx="5" ry="8"/><ellipse rx="5" ry="8" stroke="#dfe5e8" stroke-width="2" stroke-dasharray="2.4 2"/></g>
        <g class="ridic"><g class="nohy" fill="#2e3a4a"><rect x="-3" y="-6" width="9" height="5" rx="2.5"/><rect x="-3" y="1" width="9" height="5" rx="2.5"/></g>
          <g class="ruce" stroke="#e3b48c" stroke-width="3.5" stroke-linecap="round"><path d="M1-7L8-5"/><path d="M1 7L8 5"/></g>
          <ellipse rx="5" ry="9" fill="#8f9668"/><path d="M-1-8.5A5 9 0 0 1-1 8.5" fill="none" stroke="#626945" stroke-width="1.5"/><circle cx=".5" r="4.6" fill="#e9bd96"/><circle cx="-.5" cy="-1" r="2.4" fill="#f6d4b4"/></g>
      </g>
      ${[-45, -14].map((x, i) => `<g class="stan" style="--zpozdeni:${i * .35}s" transform="translate(${x} 0)">
        <g class="stan-strecha"><rect y="-19" width="29" height="37" rx="2" fill="#c9b27d"/><path d="M0-19L14.5-9L29-19Z" fill="#a08a58"/></g>
        <g class="stan-vyklop"><path d="M9 54V76M19 54V76M9 60H19M9 66H19M9 72H19" stroke="#dfe3e3" stroke-width="2" fill="none"/>
          <path d="M-2 18H31V58Q14 62-2 58Z" fill="#0003" transform="translate(5 -3)"/>
          <rect y="17" width="29" height="39" rx="2" fill="#f4e8c4"/><path d="M0 56L14.5 43L29 56Z" fill="#d8c48f"/><path d="M8 56L14.5 47L21 56Z" fill="#4a4a3c"/>
          <path d="M0 18H29" stroke="#8d7950" stroke-width="2.5"/></g></g>`).join('')}
      <g class="piknik" visibility="hidden">
        ${['#4f7a5a', '#c2542f', '#3f6d8c'].map(c => `<g class="zidle"><rect x="-10" y="-10" width="23" height="24" rx="4" fill="#0003"/><path d="M-10-8V11M10-8V11" stroke="#2b2d28" stroke-width="2.6" stroke-linecap="round"/><rect x="-9" y="-6" width="18" height="17" rx="2.5" fill="${c}"/><rect x="-11" y="-12" width="22" height="7" rx="3" fill="${c}"/><path d="M-9-5.500H9" stroke="#0004" stroke-width="1.5"/></g>`).join('')}
        <g class="stul"><rect x="-15" y="-7" width="36" height="21" rx="2" fill="#0004"/><rect x="-18" y="-10" width="36" height="20" rx="2" fill="#d9b67c"/><path d="M-18-5H18M-18 0H18M-18 5H18" stroke="#a9834b" stroke-width="1.2"/><rect x="-18" y="-10" width="36" height="20" rx="2" fill="none" stroke="#7d5f35" stroke-width="1.4"/>
          <g class="prostreno"><circle cx="11.500" cy="1" r="3.200" fill="#f3efe4"/><circle cx="11.500" cy="1" r="2" fill="#6b3f22"/><circle cx="-11.500" cy="1" r="3.200" fill="#f3efe4"/><circle cx="-11.500" cy="1" r="2" fill="#6b3f22"/><circle cx="4" cy="-6" r="2.600" fill="#e86a9a"/><circle cx="4" cy="-6" r="1.600" fill="#f7e3b0"/><ellipse cx="0" cy="3.500" rx="5" ry="3.800" fill="#f3efe4"/><path d="M-3 3.500Q0-.5 3 3.500Q0 6.500-3 3.500Z" fill="#c98a3a"/><circle cx="-6" cy="-6" r="2.800" fill="#33564a"/><circle cx="-6" cy="-6" r="1.300" fill="#c9d0d3"/></g></g>
      </g>
      <g class="rodina" fill="#e9bd96">
        <g class="dvere" stroke="#d6c08d" stroke-width="3" stroke-linecap="round"><path d="M17-21L9-35M17 21L9 35M-10-21L-18-35M-10 21L-18 35"/></g>
        <g class="david"><g class="postava">
          <ellipse cx="3" cy="6" rx="11" ry="7" fill="#0003"/><ellipse cy="4" rx="9.5" ry="6.5" fill="#6b7048"/>
          <path d="M-8 4L-12 9" stroke="#e9bd96" stroke-width="3.4" stroke-linecap="round"/><circle cx="-12" cy="9" r="2"/>
          <g class="mava"><path d="M8 3L14-7" stroke="#e9bd96" stroke-width="3.4" stroke-linecap="round"/><circle cx="14.5" cy="-8.5" r="2.8"/></g>
          <circle cy="-2" r="7"/><path d="M-4.6 1.200Q-4 5.4 0 5.400T4.6 1.200Q2.6 3 0 3T-4.6 1.200Z" fill="#7b5a43"/><g fill="#2b2320"><circle cx="-2.4" cy="-2.5" r=".95"/><circle cx="2.4" cy="-2.5" r=".95"/></g><path d="M-2.6 .6Q0 3.4 2.6 .6" fill="#fff" stroke="#8a3b2b" stroke-width=".7"/>
        </g></g>
        <g class="jenka"><g class="postava">
          <ellipse cx="3" cy="6" rx="11" ry="7" fill="#0003"/><ellipse cy="4" rx="9.5" ry="6.5" fill="#b5533c"/>
          <path d="M-8 4L-12 9" stroke="#e9bd96" stroke-width="3.4" stroke-linecap="round"/><circle cx="-12" cy="9" r="2"/>
          <g class="mava"><path d="M8 3L14-7" stroke="#e9bd96" stroke-width="3.4" stroke-linecap="round"/><circle cx="14.5" cy="-8.5" r="2.8"/></g>
          <path d="M-8-2Q-9-11 0-11T8-2Q9 6 6.5 8L-6.5 8Q-9 6-8-2Z" fill="#4a2f22"/><circle cy="-2" r="7"/><path d="M-7-2.500Q-6-9.5 0-9.500T7-2.500Q3-4 1-7Q-2-4-7-2.500Z" fill="#4a2f22"/><g fill="#2b2320"><circle cx="-2.4" cy="-2.5" r=".95"/><circle cx="2.4" cy="-2.5" r=".95"/></g><path d="M-2.6 .6Q0 3.4 2.6 .6" fill="#fff" stroke="#8a3b2b" stroke-width=".7"/>
        </g></g>
        <g class="dcera"><g class="postava">
          <ellipse cx="3" cy="6" rx="11" ry="7" fill="#0003"/><ellipse cy="4" rx="9.5" ry="6.5" fill="#e86a9a"/>
          <path d="M-8 4L-12 9" stroke="#e9bd96" stroke-width="3.4" stroke-linecap="round"/><circle cx="-12" cy="9" r="2"/>
          <g class="mava"><path d="M8 3L14-7" stroke="#e9bd96" stroke-width="3.4" stroke-linecap="round"/><circle cx="14.5" cy="-8.5" r="2.8"/></g>
          <g fill="#9a6a3c"><circle cx="-8.5" cy="-4" r="3.6"/><circle cx="8.5" cy="-4" r="3.6"/><circle cy="-3" r="7.8"/></g><circle cy="-2" r="7"/><path d="M-7-2.500Q-6-9.5 0-9.500T7-2.500Q0-7-7-2.500Z" fill="#9a6a3c"/><g fill="#2b2320"><circle cx="-2.4" cy="-2.5" r=".95"/><circle cx="2.4" cy="-2.5" r=".95"/></g><path d="M-2.6 .6Q0 3.4 2.6 .6" fill="#fff" stroke="#8a3b2b" stroke-width=".7"/>
        </g></g>
        <g class="pes"><g class="telo">
          <ellipse cx="4" cy="1" rx="10" ry="13" fill="#0003"/>
          <g class="ocas"><path d="M0-11Q1-18 0-24" fill="none" stroke="#7c868d" stroke-width="2.6" stroke-linecap="round"/></g>
          <g fill="#7c868d"><ellipse cx="-6.5" cy="-7" rx="3" ry="4.5"/><ellipse cx="6.5" cy="-7" rx="3" ry="4.5"/><ellipse cx="-7" cy="6" rx="2.8" ry="4.5"/><ellipse cx="7" cy="6" rx="2.8" ry="4.5"/></g>
          <path d="M0-13C6-13 7-9 6-4C6 0 9 1 8 5Q5 10 0 10T-8 5C-9 1-6 0-6-4C-7-9-6-13 0-13Z" fill="#98a2a9"/><path d="M-1.500-11Q-3-3-1.500 3" fill="none" stroke="#bcc5ca" stroke-width="2" stroke-linecap="round"/>
          <path d="M-6 3L-10 1.500L-8.500 7ZM6 3L10 1.500L8.500 7Z" fill="#6c757c"/>
          <path d="M-7.500 6Q-7 1 0 1T7.500 6Q7.500 11 4.500 12.500Q3.500 16 0 16T-4.500 12.500Q-7.500 11-7.500 6Z" fill="#a4aeb4"/>
          <path d="M-1.300 2H1.300L2 9.500Q4 11 3.600 13Q2.500 15.600 0 15.600T-3.600 13Q-4 11-2 9.500Z" fill="#eef1f2"/>
          <path d="M-1.700 14.500H1.700V17.500Q0 19.500-1.700 17.500Z" fill="#e2707c"/><ellipse cy="11.800" rx="2" ry="1.400" fill="#2b2f33"/><g fill="#22262a"><circle cx="-3.800" cy="7.200" r="1.100"/><circle cx="3.800" cy="7.200" r="1.100"/></g>
        </g></g>
      </g>
      <rect class="klik" x="-54" y="-28" width="108" height="56" fill="none"/>
    </svg></div>
    <div class="auto zelena"><svg viewBox="-200 -200 400 400">
      <defs><linearGradient id="zelen" x2="0" y2="1"><stop offset="0" stop-color="#5c8a55"/><stop offset="1" stop-color="#31552f"/></linearGradient></defs>
      <rect x="-45" y="-12" width="98" height="46" rx="8" fill="#0004"/>
      <g fill="#1a1b18"><rect x="-41" y="-26" width="21" height="9" rx="3"/><rect x="-41" y="17" width="21" height="9" rx="3"/><rect x="19" y="-26" width="21" height="9" rx="3"/><rect x="19" y="17" width="21" height="9" rx="3"/></g>
      <path d="M-46-22H36Q47-21 48-12V12Q47 21 36 22H-46Q-50 22-50 18V-18Q-50-22-46-22Z" fill="url(#zelen)"/>
      <rect x="46" y="-20" width="6" height="40" rx="2" fill="#23251f"/><rect x="50" y="-5" width="4" height="10" fill="#9aa0a0"/><rect x="-54" y="-19" width="5" height="38" rx="2" fill="#23251f"/>
      <path d="M22-14H43M22 14H43M24-5H42M24 5H42" stroke="#274626" stroke-width="1.5"/>
      <path d="M12-19Q21 0 12 19L19 18Q27 0 19-18Z" fill="#22323a"/><path d="M-44-17Q-48 0-44 17L-40 16V-16Z" fill="#22323a"/>
      <path d="M13-27H18V-21H13ZM13 21H18V27H13Z" fill="#23251f"/><path d="M16-20H30V-23H14Z" fill="#23251f"/>
      <g fill="none" stroke="#1d1f1a" stroke-width="2"><rect x="-38" y="-16" width="46" height="32" rx="2"/><path d="M-30-16V16M-22-16V16M-14-16V16M-6-16V16M2-16V16"/></g>
      <circle cx="-26" cy="0" r="11" fill="#1a1b18"/><circle cx="-26" cy="0" r="5" fill="#8f9694"/><rect x="-10" y="-12" width="14" height="10" rx="1" fill="#c23b22"/><rect x="-10" y="1" width="14" height="10" rx="1" fill="#4b5a3a"/>
      <path d="M-50-19V-12M-50 12V19" stroke="#d33a22" stroke-width="3"/><path d="M48-18V-11M48 11V18" stroke="#fff3c4" stroke-width="3"/>
    </svg></div>`;
  main.append(layer);

  // na mobilu je tábořiště přímo v textu ohlasů a ten ho obtéká (velikost je ve style.css)
  const site = document.createElement('span');
  site.className = 'misto-tabor';
  site.setAttribute('aria-hidden', 'true');
  main.querySelector('[data-teren=tabor] blockquote:nth-of-type(2)')?.prepend(site);

  const svg = layer.querySelector('.krajina');
  const car = layer.querySelector('.vuz');
  const shadow = layer.querySelector('.stin');
  const wheels = layer.querySelectorAll('.kolo');
  const crew = Object.fromEntries(['servis', 'smotek', 'syk', 'hever', 'stare', 'nove', 'ridic', 'nohy', 'ruce', 'prave', 'rezerva'].map(n => [n, car.querySelector(`.${n}`)]));
  const family = ['david', 'jenka', 'dcera', 'pes'].map(n => car.querySelector(`.${n}`));
  const familyBox = car.querySelector('.rodina');
  const helper = layer.querySelector('.zelena');

  // ---------- krajina (vše při pohledu shora, slunce svítí zleva nahoře) ----------
  const star = (n, outer, inner, turn = 0) => Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer, a = i * Math.PI / n + turn;
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');

  // plameny při pohledu shora: jazyky šlehají od středu ven a stáčejí se
  // stín stanu od ohně: od krajních rohů paprskem kousek za okraj záře (střed ohně je v počátku)
  const tentShadow = (x, y, deg) => {
    const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180), mid = Math.atan2(y, x);
    const rays = [[-14, -10], [14, -10], [14, 10], [-14, 10]].map(([u, v]) => {
      const px = x + u * c - v * s, py = y + u * s + v * c;
      return { px, py, a: Math.atan2(py, px), r: Math.hypot(px, py) };
    }).sort((p, q) => (p.a - mid) - (q.a - mid));
    const [p, q] = [rays[0], rays[3]], edge = ({ a }) => `${(51 * Math.cos(a)).toFixed(1)} ${(51 * Math.sin(a)).toFixed(1)}`;
    return `M${p.px.toFixed(1)} ${p.py.toFixed(1)}L${edge(p)}A51 51 0 0 1 ${edge(q)}L${q.px.toFixed(1)} ${q.py.toFixed(1)}Z`;
  };
  const blaze = (n, long, base, twist) => {
    const point = (radius, a) => `${(radius * Math.cos(a)).toFixed(1)} ${(radius * Math.sin(a)).toFixed(1)}`, step = 2 * Math.PI / n;
    return `M${point(base, 0)}${Array.from({ length: n }, (_, i) => {
      const a = i * step, tip = long * [1, .8, .93, .74][i % 4], end = a + step * .5 + twist;
      return `Q${point((base + tip) * .52, a + step * .1 + twist * .3)} ${point(tip, end)}Q${point((base + tip) * .5, a + step * .8 + twist * .5)} ${point(base, a + step)}`;
    }).join('')}Z`;
  };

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
    duna: `<path d="M-46 16Q-30-26 6-24Q38-20 48 14Q24-2 4 0Q-22 2-46 16Z" fill="#efdfb9"/><path d="M-46 16Q-22 2 4 0Q24-2 48 14Q30 8 8 12Q-14 16-46 16Z" fill="#b99d66"/>
      <g fill="none" stroke="#cdb581" stroke-width="2" stroke-linecap="round"><path d="M-22-6Q-6-17 14-14"/><path d="M-10-1Q4-9 24-6"/></g>`,
    zavej: '<path d="M-44 14Q-26-20 6-18Q36-16 46 12Q22 0 2 2Q-22 4-44 14Z" fill="#eef4f8"/><path d="M-44 14Q-22 4 2 2Q22 0 46 12Q26 8 6 11Q-16 14-44 14Z" fill="#bfd2df"/>',
    les: pine('#33472f', '#456040', '#5d7b52', '#0005'),
    snih: pine('#3f6350', '#7da08d', '#f4f9fa', '#7fa0b84d'),
    ohen: `<g class="zare" transform="translate(0 8)"><circle class="zar" r="43" fill="#ff9a3c" opacity=".22"/><path d="${tentShadow(-20, -28, -35)}${tentShadow(22, -24, 40)}" fill="#140c05" opacity=".62"/></g>
      <g transform="translate(-20 -20) rotate(-35)"><rect x="-14" y="-10" width="28" height="20" fill="#e0a63a"/><rect x="-14" y="0" width="28" height="10" fill="#b57f22"/><path class="zare" d="M-14 0H14V10H-14Z" fill="#ffc46b" fill-opacity=".45"/></g>
      <g transform="translate(22 -16) rotate(40)"><rect x="-14" y="-10" width="28" height="20" fill="#8fa3ab"/><rect x="-14" y="0" width="28" height="10" fill="#687b83"/><path class="zare" d="M-14 0H14V10H-14Z" fill="#ffc46b" fill-opacity=".45"/></g>
      <g transform="translate(0 8) scale(.78)">
        <circle r="13" fill="#1d1712"/><g fill="#77776c" stroke="#0004">${Array.from({ length: 9 }, (_, i) => `<circle cx="${(13.5 * Math.cos(i * .698)).toFixed(1)}" cy="${(13.5 * Math.sin(i * .698)).toFixed(1)}" r="${3.6 + i % 3 * .5}"/>`).join('')}</g>
        <path d="M-9-5L9 5M-8 6L8-6M-1-10L1 10" stroke="#4a321f" stroke-width="4" stroke-linecap="round"/><path d="M-9-5L9 5M-8 6L8-6" stroke="#6d4a2c" stroke-width="1.3" stroke-linecap="round"/>
        <g class="kour" fill="#b9b8ae"><circle r="4"/><circle r="5"/><circle r="4.500"/></g>
        <g class="plameny"><path class="plamen" d="${blaze(7, 16, 8, .34)}" fill="#f26a1b"/><path class="plamen" d="${blaze(6, 9, 4.5, -.3)}" fill="#ffc83a"/></g>
      </g>`,
    dilna: `<path d="M-38-34H36V36H-38Z" transform="translate(10 11)" fill="#0002"/><path d="M-38-34H36V1H-38Z" fill="#b5583a"/><path d="M-38 1H36V36H-38Z" fill="#8c3f28"/>
      <path d="M-38-22H36M-38-10H36M-38 13H36M-38 25H36" stroke="#0002" stroke-width="2"/><path d="M-38 1H36" stroke="#d98a6a" stroke-width="3"/><path d="M-38-34H36V-14Q24-8 14-15T-8-12T-26-15T-38-10Z" fill="#f6fafc"/><path d="M-38 36V26Q-24 20-12 27T14 25T36 27V36Z" fill="#dbe7ee"/><rect x="12" y="-24" width="11" height="13" fill="#e9e2d6"/><rect x="15" y="-21" width="5" height="7" fill="#333"/>`,
  };
  // drobnosti rozházené kolem trati a po volných místech stránky
  Object.assign(things, {
    kaminky: '<g fill="#0002"><ellipse cx="-5" cy="3" rx="7" ry="5"/><ellipse cx="10" cy="-3" rx="5" ry="4"/><ellipse cx="7" cy="11" rx="4" ry="3"/></g><g fill="#a89672"><ellipse cx="-7" rx="7" ry="5"/><ellipse cx="8" cy="-5" rx="5" ry="4"/><ellipse cx="5" cy="9" rx="4" ry="3"/></g><path d="M-12-1Q-9-5-3-3M5-7Q8-9 11-6" fill="none" stroke="#cdbd97" stroke-width="2" stroke-linecap="round"/>',
    parez: '<ellipse cx="4" cy="5" rx="15" ry="13" fill="#0005"/><path d="M-13-4L-19-10L-9-11Q0-17 9-10L17-11L13-2Q15 6 7 11L6 18L-1 13Q-12 12-13-4Z" fill="#5a3f27"/><circle r="9.5" fill="#b98f5e"/><g fill="none" stroke="#8c6539" stroke-width="1.5"><circle r="6"/><circle r="2.5"/></g>',
    houby: '<g fill="#0005"><circle cx="-3" cy="4" r="9"/><circle cx="13" cy="10" r="6"/></g><g fill="#c8402c"><circle cx="-6" r="9"/><circle cx="10" cy="7" r="6"/></g><g fill="#f5ead9"><circle cx="-9" cy="-3" r="1.9"/><circle cx="-3" cy="-4" r="1.6"/><circle cx="-5" cy="3" r="2"/><circle cx="-11" cy="3" r="1.3"/><circle cx="8" cy="5" r="1.4"/><circle cx="12" cy="8" r="1.5"/></g>',
    kapradi: '<g fill="none" stroke-linecap="round"><path d="M0 0L-15-9M0 0L-3-18M0 0L13-12M0 0L17 5M0 0L4 17M0 0L-13 11" stroke="#3f5a37" stroke-width="6"/><path d="M0 0L-13-8M0 0L-3-15M0 0L11-10M0 0L14 4M0 0L3 14M0 0L-11 9" stroke="#64834f" stroke-width="2"/></g>',
    // zaječí stopy: vepředu dvě dlouhé vedle sebe, za nimi dvě krátké za sebou
    stopy: `<g fill="#a3bccd" transform="rotate(28)">${[-57, -19, 19, 57].map((y, i) => `<g transform="translate(${[6, -2, -4, 3][i]} ${y}) scale(1.35)"><ellipse cx="-4" cy="-6" rx="2.2" ry="5"/><ellipse cx="4" cy="-7" rx="2.2" ry="5"/><circle cy="4" r="2.2"/><circle cx="1" cy="11" r="2.2"/></g>`).join('')}</g>`,
  });
  const girth = { les: 30, snih: 30, kamen: 26, skala: 26, duna: 46, zavej: 44, trava: 25, kaminky: 14, parez: 19, houby: 15, kapradi: 19, stopy: 70 };
  // u trati jsou hlavně drobné věci, dál od ní i větší
  const litter = {
    pisek: [['trava', 'kaminky', 'kamen', 'kaminky'], ['duna', 'trava', 'kamen', 'duna', 'kaminky']],
    les: [['kapradi', 'houby', 'les', 'parez', 'kapradi'], ['les', 'les', 'kapradi', 'les', 'parez']],
    snih: [['skala', 'snih', 'zavej', 'snih'], ['snih', 'stopy', 'snih', 'zavej', 'stopy']],
    cil: [['trava', 'kaminky', 'kamen'], ['trava', 'kamen', 'trava', 'kaminky']],
  };
  Object.assign(litter, { brod: litter.pisek, tabor: litter.les, dilna: litter.snih });
  const scenery = {
    pisek: ['duna', 'kamen', 'duna'],
    les: ['les', 'les', 'les'],
    snih: ['snih', 'skala', 'snih'],
    brod: ['jezero', 'duna', 'kamen'],
    tabor: ['ohen', 'les', 'les'],
    dilna: ['snih', 'dilna', 'snih'],
    cil: ['trava'],
  };
  const mates = { les: 'les', snih: 'zavej', skala: 'snih', kamen: 'trava', trava: 'kamen', ohen: 'les', duna: 'duna' };

  // Rozhází drobnosti na volná místa: vynechá trať, texty a fotky i prostor, kde se odehrávají scénky.
  // Náhoda má pevný začátek, takže po načtení i změně velikosti okna vyjde krajina pokaždé stejně.
  function scatter(small, slots, highways, region) {
    let seed = 7, out = '';
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const width = main.clientWidth, box = main.getBoundingClientRect(), steps = table.length - 1, gap = small ? 5 : 12;
    const end = table[steps], here = l => pointAt(l), busy = [];
    const keep = (p, r) => p && busy.push({ x: p.x, y: p.y, r: r * scale });
    if (pitStop) keep(here(pitStop.l), 92);
    if (chainStops) chainStops.forEach(c => keep(here(c.l), 92));
    if (camp) keep(here(camp.l), 115);
    if (plan) {
      keep(plan.spot, 75);
      for (let t = 0; t < 1; t += .1) keep(plan.arrive.path.getPointAtLength(plan.arrive.l * t), 45);
      keep(here(plan.stuck + plan.pull), 95);
    }
    keep(end, 115);
    keep({ x: end.x - place.y * scale, y: end.y + place.x * scale }, 85);
    slots.forEach(({ z, x, y, dir }) => {
      busy.push({ x, y, r: z.land === 'tabor' ? 100 : 46 }, { x: x - dir * 14, y: y - 62, r: 28 });
    });

    zones.forEach(z => {
      const texts = [...z.el.querySelectorAll('h2, h3, p, li, dl > div, img, figcaption, blockquote, address, a')].map(el => {
        const t = el.getBoundingClientRect();
        return { l: t.left - box.left, r: t.right - box.left, t: t.top - box.top, b: t.bottom - box.top };
      });
      const road = table.map((p, i) => ({ x: p.x, y: p.y, r: (slide && i > slide[0] && i < slide[1] ? 58 : 32) * scale })).filter((p, i) => i % 3 === 0 && p.y > z.top - 80 && p.y < z.bottom + 80);
      const put = (x, y, name, size, space) => {
        const r = girth[name] * size, low = z.top + (highways.includes(z.top) ? 34 * (small ? .5 : 1) : 0) + r, high = z.bottom - (highways.includes(z.bottom) ? 34 * (small ? .5 : 1) : 0) - r;
        // u kraje stránky smí být věc napůl schovaná
        if (x < 0 || x > width || y < low + 4 || y > high - 4) return;
        if (z.water && y > z.water[0] - r - 24 && y < z.water[1] + r + 24 && (z.side === 'vlevo' ? x < region + r : x > width - region - r)) return;
        if (texts.some(t => Math.hypot(Math.max(t.l - x, 0, x - t.r), Math.max(t.t - y, 0, y - t.b)) < r + space)) return;
        if (road.some(p => Math.hypot(p.x - x, p.y - y) < p.r + r + 4 * scale)) return;
        if (busy.some(p => Math.hypot(p.x - x, p.y - y) < p.r + r + gap)) return;
        busy.push({ x, y, r });
        out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(2)})">${things[name]}</g>`;
        return true;
      };
      const [close, away] = litter[z.land], fit = small ? scale : 1;
      // podél trati po obou stranách
      const along = table.filter(p => p.y > z.top && p.y < z.bottom);
      const step = small ? 5 : 8;
      for (let i = 0; i < along.length; i += step) {
        const p = along[i], size = (.42 + random() * .4) * fit, side = random() < .5 ? -1 : 1, far = (40 + random() * random() * 120) * fit;
        put(p.x - Math.sin(p.a) * side * far, p.y + Math.cos(p.a) * side * far, close[i / step % close.length], size, small ? 9 : 24);
      }
      // a sem tam po zbytku stránky, s většími rozestupy
      const tries = Math.round(width * (z.bottom - z.top) / 26000), spread = small ? 70 : 150, lone = [];
      for (let i = 0; i < tries; i++) {
        const x = random() * width, y = z.top + random() * (z.bottom - z.top), size = small ? .3 + random() * .2 : .55 + random() * .5;
        if (lone.some(p => Math.hypot(p.x - x, p.y - y) < spread)) continue;
        if (put(x, y, away[i % away.length], size, small ? 10 : 36)) lone.push({ x, y });
      }
    });
    svg.querySelector('.drobnosti').innerHTML = out;
  }

  // ---------- povrchy cesty ----------
  const surfaces = {
    pisek: { rough: 3, edge: '#cbb482', road: '#eadab2', track: '#a78b56' },
    blato: { rough: 7, edge: '#3a2b1a', road: '#5b4127', track: '#23170c' },
    snih: { rough: 4, edge: '#c3d5e1', road: '#e3ecf2', track: '#94abbb' },
    hlina: { rough: 4, edge: '#d9661a', road: '#c25a15', track: '#7d3508' },
    asfalt: { track: '#35383a' },
  };
  const surfaceOf = { pisek: 'pisek', les: 'blato', snih: 'snih', brod: 'pisek', tabor: 'blato', dilna: 'snih', cil: 'hlina' };
  const wobble = n => (Math.sin(n * .9) + Math.sin(n * 2.3 + 1) + Math.sin(n * .37 + 4)) / 3;
  const at = (p, side) => `${(p.x - Math.sin(p.a) * side).toFixed(1)} ${(p.y + Math.cos(p.a) * side).toFixed(1)}`;

  // pás cesty s nerovnými okraji
  function ribbon(from, to, half, rough) {
    const left = [], right = [];
    for (let i = from; i <= to; i += 2) {
      left.push(at(course[i], half + rough * wobble(i)));
      right.push(at(course[i], -half - rough * wobble(i + 77)));
    }
    return `M${left.join('L')}L${right.reverse().join('L')}Z`;
  }

  // Rozdělí trasu na body po šesti pixelech. Prohlížečové getPointAtLength počítá pokaždé od začátku
  // a na telefonu by jen tohle zdrželo načtení stránky o vteřiny.
  function measure(d) {
    const line = [];
    let x = 0, y = 0, far = 0;
    const to = (nx, ny) => {
      far += line.length ? Math.hypot(nx - x, ny - y) : 0;
      line.push({ x: nx, y: ny, far });
      x = nx;
      y = ny;
    };
    d.replace(/([MCHV])([^MCHV]+)/g, (_, type, list) => {
      const n = list.trim().split(/[\s,]+/).map(Number);
      if (type === 'M') to(n[0], n[1]);
      if (type === 'H') to(n[0], y);
      if (type === 'V') to(x, n[0]);
      if (type === 'C') {
        const x0 = x, y0 = y;
        for (let i = 1; i <= 64; i++) {
          const t = i / 64, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
          to(a * x0 + b * n[0] + c * n[2] + e * n[4], a * y0 + b * n[1] + c * n[3] + e * n[5]);
        }
      }
    });
    total = far;
    const steps = Math.ceil(total / 6);
    let k = 1;
    return Array.from({ length: steps + 1 }, (_, i) => {
      const goal = total * i / steps;
      while (k < line.length - 1 && line[k].far < goal) k++;
      const p = line[k - 1], q = line[k], t = q.far > p.far ? Math.min(1, (goal - p.far) / (q.far - p.far)) : 1;
      return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, a: 0 };
    });
  }

  // bod trasy i mezi kroky tabulky a kousek za jejím koncem
  function trailAt(i) {
    const j = Math.max(0, Math.min(table.length - 1, i)), a = Math.floor(j), t = j - a, past = (i - j) * 6;
    const p = table[a], q = table[Math.min(table.length - 1, a + 1)];
    return { x: p.x + (q.x - p.x) * t + Math.cos(p.a) * past, y: p.y + (q.y - p.y) * t + Math.sin(p.a) * past, a: p.a + (q.a - p.a) * t };
  }
  // plynulá křivka mezi zadanými body [čas, hodnota]
  function curve(keys, t) {
    const i = Math.max(1, keys.findIndex(k => k[0] >= t)), [t0, v0] = keys[i - 1], [t1, v1] = keys[i], k = (t - t0) / (t1 - t0);
    return v0 + (v1 - v0) * k * k * (3 - 2 * k);
  }
  // stopa kola protažená z jednoho povrchu do druhého: na hranici je široká a plynule se zužuje do špičky
  function smear(end, reach, side, half, start) {
    const left = [], right = [], n = 22;
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = trailAt(end + (-start + (reach + start) * t));
      const w = half * (.52 + .48 * (1 - t) ** 3) * Math.sqrt(1 - t ** 4), sway = half * .16 * Math.sin(t * 7 + side) * t;
      left.push(at(p, side + sway + w));
      right.push(at(p, side + sway - w));
    }
    return `M${left.join('L')}L${right.reverse().join('L')}Z`;
  }

  // ---------- výpočet trasy ----------
  let table = [], total = 0, length = 0, endY = 0, scale = 1, zones = [], tracks = [], ford = null;
  let ride = [], course = [], slide = null, camp = null;
  // rozměry stránky se měří jen při sestavení trasy, ne v každém snímku
  const page = { top: 0, height: 0, header: 0 };
  let scene = {};

  function build() {
    const kept = table.length ? stops.findIndex(s => Math.abs(s.at() - length) < 3) : -1;
    const box = main.getBoundingClientRect();
    const width = main.clientWidth, height = main.offsetHeight;
    page.top = box.top + scrollY;
    page.height = document.documentElement.scrollHeight;
    page.header = document.querySelector('header').offsetHeight;
    const small = innerWidth <= 900;
    // šířky pruhu odpovídají proměnné --pruh ve style.css
    const region = small ? (innerWidth <= 640 ? 56 : 92) : Math.max(150, width * .15, (width - 1240) / 2);
    const road = small ? region * .42 : 46;
    scale = small ? region * .0078 : 1;
    const amp = small ? region * .13 : Math.min(region / 2 - 46, 62);
    const centre = side => side === 'vlevo' ? region / 2 : width - region / 2;

    zones = sections.map(el => {
      const r = el.getBoundingClientRect();
      return { el, top: r.top - box.top, bottom: r.bottom - box.top, land: el.dataset.teren, side: el.dataset.strana };
    });

    // kolik místa zabere odbočení na silnici; stejně velké okraje mají sekce ve style.css
    const turn = small ? (innerWidth <= 640 ? 62 : 80) : 118;
    const points = [], slots = [], crossings = [];
    zones.forEach((z, i) => {
      const c = centre(z.side), last = i === zones.length - 1;
      const cross = n => n && n.side !== z.side;
      const from = cross(zones[i - 1]) ? z.top + turn : z.top + (i ? 70 : -4); // první cesta začíná hned pod fotkou
      const to = last ? z.bottom - (small ? 60 : 130) : cross(zones[i + 1]) ? z.bottom - turn : z.bottom - 70;
      if (cross(zones[i - 1])) crossings.push({ y0: points[points.length - 1][1], y1: from, line: z.top, at: points.length });
      const n = Math.max(z.land === 'brod' ? 3 : 2, Math.round((to - from) / (small ? 170 : 210)));
      for (let k = 0; k <= n; k++) {
        const y = from + (to - from) * k / n;
        const edge = k === 0 || k === n;
        const dir = (k % 2 ? 1 : -1) * (z.land === 'brod' ? -1 : 1);
        const x = c + (edge ? 0 : dir * amp);
        points.push([x, y]);
        if (!edge && (!small || (z.land === 'brod' && k === 1))) {
          // i na velmi široké obrazovce se krajina drží u cesty
          const away = Math.min(region / 2 - 40, 95);
          slots.push({ z, k, n, y, x: c - dir * away, dir, road: x });
        }
      }
    });
    endY = points[points.length - 1][1];

    const d = points.reduce((s, [x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = points[i - 1], c = crossings.find(k => k.at === i);
      if (c) {
        // sjezd na silnici, rovně po ní a zase odbočka dolů
        const r = small ? turn - 20 : 84, e = Math.sign(x - px), k = .45 * r;
        return `${s}V${c.line - r}C${px} ${c.line - k} ${px + e * k} ${c.line} ${px + e * r} ${c.line}H${x - e * r}C${x - e * k} ${c.line} ${x} ${c.line + k} ${x} ${c.line + r}V${y}`;
      }
      const m = (py + y) / 2;
      return `${s}C${px} ${m} ${x} ${m} ${x} ${y}`;
    }, '');

    // rozmístění krajiny; jezero leží přes cestu a auto jím projede
    const count = new Map();
    let ground = '', objects = '', clearing = '', clearWater = '';
    ford = null;
    slots.forEach(({ z, x, y, k, dir, road: roadX }) => {
      const i = count.get(z) || 0;
      count.set(z, i + 1);
      const list = scenery[z.land];
      if (z.land === 'tabor' && !i) clearing += `<path d="M${x - 62} ${y - 6}Q${x - 58} ${y - 62} ${x + 8} ${y - 58}L${roadX} ${y - 66}V${y + 66}L${x + 4} ${y + 60}Q${x - 60} ${y + 56} ${x - 62} ${y - 6}Z" fill="#3f2d1a"/>`;
      let name = list[i % list.length];
      if (z.land === 'brod' && i === 1) return; // tady parkuje zelená
      if (['jezero', 'ohen', 'dilna'].includes(name) && i > 2) name = list[0];
      if (name === 'jezero') {
        const left = z.side === 'vlevo', q = small ? .6 : 1;
        const edge = left ? 0 : width, s = left ? 1 : -1, w = region + 4;
        const lake = g => `M${edge} ${y - (78 + g) * q}C${edge + s * w * .5} ${y - (92 + g) * q} ${edge + s * (w * .8 + g * q)} ${y - 60 * q} ${edge + s * (w * .84 + g * q)} ${y - 8 * q}S${edge + s * w * .62} ${y + (84 + g) * q} ${edge} ${y + (70 + g) * q}Z`;
        ground += `<path d="${lake(9)}" fill="#c4ae7c"/><path d="${lake(0)}" fill="#5f9fb0"/><path d="${lake(-14)}" fill="#478a9f"/>`;
        clearWater = lake(0);
        z.water = [y - 74 * q, y + 66 * q];
        // místo mimo trasu, odkud zelená vytahuje; v úzkém pruhu se drží u okraje stránky
        const c = centre(z.side);
        ford = {
          y, edge, s,
          spot: small ? { x: edge + s * 3 * scale / .44, y: y + 130 * scale / .44, a: -1.54 } : region < 200 ? { x: 30, y: y + 198, a: -1.5 } : { x: Math.max(50, c - 117), y: y + 198, a: -1.31 },
        };
      } else {
        const size = [1, .82, 1.1][(i + k) % 3] * (name === 'duna' ? 1.2 : 1);
        const mate = mates[name];
        if (mate) objects += `<g transform="translate(${x - dir * 14} ${y - 62}) scale(.62)">${things[mate]}</g>`;
        objects += `<g transform="translate(${x} ${y}) scale(${size})">${things[name]}</g>`;
      }
    });

    const spot = site.getBoundingClientRect();
    const siteY = small && spot.height ? spot.top - box.top + spot.height / 2 : 0;
    if (siteY) {
      const x = spot.left - box.left + spot.width / 2, k = spot.width / 118, end = width - region / 2;
      const put = (name, dx, dy, size) => `<g transform="translate(${x + dx * k} ${siteY + dy * k}) scale(${size * k})">${things[name]}</g>`;
      clearing += `<path d="M${x - 44 * k} ${siteY + 4 * k}Q${x - 42 * k} ${siteY - 34 * k} ${x + 8 * k} ${siteY - 33 * k}L${end} ${siteY - 30 * k}V${siteY + 34 * k}L${x + 8 * k} ${siteY + 40 * k}Q${x - 42 * k} ${siteY + 40 * k} ${x - 44 * k} ${siteY + 4 * k}Z" fill="#3f2d1a"/>`;
      objects += put('les', -26, -42, .5) + put('les', 8, -50, .38) + put('les', -40, 40, .42) + put('ohen', 4, 2, .72);
    }

    svg.setAttribute('width', width);
    svg.setAttribute('height', height);

    // tabulka bodů trasy: délka, poloha a směr
    table = measure(d);
    const steps = table.length - 1;
    table.forEach((p, i) => {
      const a = table[Math.max(0, i - 1)], b = table[Math.min(steps, i + 1)];
      p.a = Math.atan2(b.y - a.y, b.x - a.x);
      // úhel navazuje na předchozí bod, aby při jízdě doleva nepřeskakoval mezi 180° a -180°
      if (i) p.a += 2 * Math.PI * Math.round((table[i - 1].a - p.a) / (2 * Math.PI));
      p.v = p.y;
    });
    // na vodorovné silnici se posouvá podle ujeté vzdálenosti, ne podle výšky
    crossings.forEach(({ y0, y1 }) => {
      const from = table.findIndex(p => p.y >= y0), to = table.findIndex(p => p.y >= y1);
      for (let i = from; i <= to; i++) table[i].v = y0 + (y1 - y0) * (i - from) / (to - from);
    });

    // cesta vede dál až na konec stránky, auto na ní ale zastaví dřív
    const goal = table[steps];
    course = [...table];
    for (let y = goal.y + 6; y < height + 12; y += 6) course.push({ x: goal.x, y, a: goal.a });

    prepareChains(small);

    // smyk na sněhu: jednou se utrhne zadek, řidič to přetočí na druhou stranu a srovná
    ride = table;
    slide = null;
    const snow = zones.find(z => z.land === 'snih');
    if (snow) {
      const first = table.findIndex(p => p.y >= snow.top + (small ? 90 : 170)), end = table.findIndex(p => p.y >= snow.bottom - 60);
      const long = Math.min(end - first, Math.round((small ? 330 * Math.max(.6, scale) : 330) / 6)), from = first + Math.round((end - first - long) * .4), to = from + long;
      slide = [from, to];
      ride = table.map((p, i) => {
        if (i <= from || i >= to) return p;
        const t = (i - from) / long;
        // v úzkém pruhu se auto natočí míň a drží se dál od textu
        const o = curve([[0, 0], [.36, small ? 12 : -14], [.68, small ? -3 : 9], [.86, -2], [1, 0]], t) * scale, swing = small ? .82 : 1;
        // stopy náprav se na začátku plynule rozejdou a na konci zase spojí
        return { spread: ease(Math.min(1, t / .16, (1 - t) / .16)), x: p.x - Math.sin(p.a) * o, y: p.y + Math.cos(p.a) * o, a: p.a + swing * curve([[0, 0], [.34, 1.02], [.64, -.5], [.84, .14], [1, 0]], t) };
      });
    }

    // zastávka v tábořišti
    const night = zones.find(z => z.land === 'tabor');
    camp = null;
    if (night) {
      const stop = slots.find(k => k.z === night);
      // v úzkém pruhu zastaví až pod ohništěm, aby ho stany nezakryly
      const y = stop ? stop.y + (region < 200 ? 85 : 0) : siteY || (night.top + night.bottom) / 2;
      camp = { y, l: table.findIndex(p => p.y >= y) / steps * total };
    }

    // úseky cesty podle povrchu: v sekcích podle terénu, přejezdy přes stránku jsou asfaltové
    const indexAt = y => { const i = table.findIndex(p => p.y >= y); return i < 0 ? steps : i; };
    const parts = zones.map((z, i) => ({
      type: surfaceOf[z.land], from: i ? indexAt(z.top) : 0, to: i < zones.length - 1 ? indexAt(z.bottom) : steps, zone: i,
    }));
    const roadHalf = small ? 13 : 28;
    const highways = zones.filter((z, i) => i && zones[i - 1].side !== z.side).map(z => z.top);
    highways.forEach(y => {
      const from = indexAt(y - roadHalf), to = indexAt(y + roadHalf);
      parts.forEach(p => {
        if (p.from < from && p.to >= from && p.to <= to) p.to = from;
        else if (p.from >= from && p.from <= to && p.type !== 'asfalt') p.from = to;
      });
      parts.push({ type: 'asfalt', from, to, line: y });
    });

    // silnice vede vodorovně přes celou stránku přesně na hranici sekcí
    const asphalt = highways.map(y => `<g stroke-width="${small ? 1.5 : 2.5}"><path d="M0 ${y}H${width}" stroke="#8b8674" stroke-width="${roadHalf * 2 + 8}"/><path d="M0 ${y}H${width}" stroke="#575b5d" stroke-width="${roadHalf * 2}"/>
      <path d="M0 ${y - roadHalf + 4}H${width}M0 ${y + roadHalf - 4}H${width}" stroke="#eceae2"/><path d="M0 ${y}H${width}" stroke="#eceae2" stroke-dasharray="${small ? '11 9' : '22 18'}"/></g>`).join('');

    let clips = '', roads = '', dirt = '', spill = '';
    const fades = [];
    parts.forEach(({ type, from, to, zone }) => {
      const s = surfaces[type];
      if (type === 'asfalt') return;
      const z = zones[zone], last = zone === zones.length - 1, a = Math.max(0, from - 9), b = last ? course.length - 1 : Math.min(steps, to + 9);
      clips += `<clipPath id="usek${zone}"><rect y="${z.top - (zone ? 1 : 0)}" width="${width}" height="${z.bottom - z.top + 1}"/></clipPath>`;
      const k = scale, details = [];
      for (let i = a + 5; i < b - 3; i += type === 'blato' ? 11 : 7) {
        const p = course[i], o = wobble(i * 3) * road * .42, deg = p.a * 180 / Math.PI;
        const place = `transform="translate(${at(p, o)}) rotate(${deg.toFixed(0)}) scale(${k})"`;
        if (type === 'pisek') details.push(`<path d="M0-13Q5-6 0 0T0 13" ${place} fill="none" stroke="#cfb985" stroke-width="2"/>`);
        if (type === 'blato') details.push(`<ellipse rx="${11 + 5 * wobble(i)}" ry="5" ${place} fill="${i % 2 ? '#6f7f83' : '#3b2917'}"/>`);
        if (type === 'snih') details.push(`<circle r="${4 + 2 * wobble(i)}" transform="translate(${at(p, (i % 2 ? 1 : -1) * road * .56)}) scale(${k})" fill="#f7fbfd" stroke="#b9ccd9" stroke-width="1.5"/>`);
        if (type === 'hlina') details.push(`<circle r="${3 + wobble(i)}" ${place} fill="#a84c10"/>`);
      }
      roads += `<g clip-path="url(#usek${zone})"><path d="${ribbon(a, b, road / 2 + 6 * k, s.rough * k)}" fill="${s.edge}"/><path d="${ribbon(a, b, road / 2, s.rough * k)}" fill="${s.road}"/>${details.join('')}</g>`;
      if (last) return;
      // kola roznášejí povrch ve směru jízdy do dalšího úseku
      const paved = highways.includes(z.bottom), reach = (paved ? 25 : 17) * (small ? .6 : 1), id = `stopa${zone}`;
      // začíná přesně na hranici sekcí (ta leží mezi dvěma body tabulky) s nepatrným přesahem, aby nevznikla mezera
      const line = paved ? to : to - (table[to].y - z.bottom) / (table[to].y - table[to - 1].y);
      const marks = [-17, 17].map((o, w) => smear(line, reach * (1 + .12 * wobble(to + w * 5)), o * k, 10 * k, paved ? 7 * (small ? .5 : 1) : .3)).join('');
      // barva cestou slábne, takže stopa nekončí ostře
      const p0 = trailAt(to), p1 = trailAt(to + reach);
      clips += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p0.x}" y1="${p0.y}" x2="${p1.x}" y2="${p1.y}"><stop offset=".3" stop-color="${s.road}"/><stop offset="1" stop-color="${s.road}" stop-opacity="0"/></linearGradient>`;
      const mark = `<path d="${marks}" fill="url(#${id})"/>`;
      if (paved) spill += mark; else dirt += mark;
      // koleje auta pokračují i přes roznesený povrch a slábnou spolu s ním
      if (!paved) {
        clips += `<clipPath id="za${zone}"><rect y="${z.bottom - 1.9}" width="${width}" height="400"/></clipPath><linearGradient id="rez${zone}" gradientUnits="userSpaceOnUse" x1="${p0.x}" y1="${p0.y}" x2="${p1.x}" y2="${p1.y}"><stop offset=".3" stop-color="${s.track}" stop-opacity=".85"/><stop offset="1" stop-color="${s.track}" stop-opacity="0"/></linearGradient>`;
        fades.push({ from: to - 1, to: Math.min(steps, to + Math.ceil(reach)), zone });
      }
    });

    svg.innerHTML = `<defs>${clips}<clipPath id="rybnik"><path d="${clearWater}"/></clipPath></defs>${clearing}<g class="drobnosti"></g>${roads}${asphalt}${spill}<g class="koleje" fill="none" stroke-linejoin="round" stroke-width="${7 * scale}"></g>${dirt}<g class="rezy" fill="none" stroke-width="${7 * scale}">${fades.map(f => `<g clip-path="url(#za${f.zone})"><path stroke="url(#rez${f.zone})"/></g>`).join('')}</g>
      <g class="voda">${ground}</g>
      <g clip-path="url(#rybnik)"><g class="brazda" fill="none" stroke="#e4f4f6" stroke-linecap="round" visibility="hidden">
        <rect class="pena" x="-51" y="-27" width="102" height="54" rx="13" fill="#e4f4f6" fill-opacity=".25" stroke-width="2.5" stroke-opacity=".6"/>
        <g class="stopa"><path d="M50-8Q36-30 0-36T-120-77Q-58-42 0-27ZM50 8Q36 30 0 36T-120 77Q-58 42 0 27Z" fill="#e4f4f6" fill-opacity=".38" stroke="none"/>
          <path d="M51-8Q36-31 0-37T-120-77M51 8Q36 31 0 37T-120 77" stroke-width="3"/>${'<path class="vlnka" stroke-width="2.5"/>'.repeat(4)}</g>
      </g></g>${objects}<path class="lano" fill="none" stroke="#f47b20" stroke-width="${4 * scale}" stroke-linecap="round"/>`;

    // Vyjeté koleje jsou z krátkých dílků a vykreslí se jen ty, které už auto projelo.
    // (Odkrývání přes stroke-dashoffset kreslilo v Safari koleje i před autem.)
    // Každý povrch má koleje oříznuté přesně na své hranici, na šikmém nájezdu tak nevznikne mezera.
    const wake = svg.querySelector('.brazda');
    scene = { rope: svg.querySelector('.lano'), wake, trail: wake.querySelector('.stopa'), ripples: [...wake.querySelectorAll('.vlnka')] };
    const ruts = svg.querySelector('.koleje');
    tracks = [];
    ruts.innerHTML = parts.map(({ type, from, to, zone, line }, n) => {
      const verge = roadHalf + 4, z = zones[zone], pieces = [];
      const [top, bottom] = type === 'asfalt' ? [line - verge, line + verge]
        : [z.top + (highways.includes(z.top) ? verge : 0), zone === zones.length - 1 ? height : z.bottom - (highways.includes(z.bottom) ? verge : 0)];
      const a = Math.max(0, from - 9), b = Math.min(steps, to + 9);
      // ve smyku jede každé kolo jinudy, takže tam zůstávají čtyři stopy
      const skid = slide && type !== 'asfalt' && z.land === 'snih';
      (skid ? [[a, slide[0]], [...slide, true], [slide[1], b]] : [[a, b]]).forEach(([start, stop, four]) => {
        for (let i = start; i < stop; i += 40) {
          tracks.push({ from: i, to: Math.min(stop, i + 40), four, shown: -1 });
          pieces.push(`<path stroke="${surfaces[type].track}"/>`);
        }
      });
      // na druhém sněhu nechávají řetězy v kolejích příčné otisky
      if (chainStops && type !== 'asfalt' && z.land === 'dilna') {
        const [start, stop] = chainStops.map(c => Math.round(c.l / total * steps));
        for (let i = start; i < stop; i += 40) {
          tracks.push({ from: i, to: Math.min(stop, i + 40), shown: -1 });
          pieces.push(`<path stroke="#7f98a8" stroke-width="${8 * scale}" stroke-dasharray="${2.2 * scale} ${2.8 * scale}"/>`);
        }
      }
      return `<clipPath id="kolej${n}"><rect y="${top}" width="${width}" height="${bottom - top}"/></clipPath><g clip-path="url(#kolej${n})" opacity="${type === 'asfalt' ? .45 : .85}">${pieces.join('')}</g>`;
    }).join('');
    ruts.querySelectorAll('g > path').forEach((el, i) => { tracks[i].el = el; });
    svg.querySelectorAll('.rezy path').forEach((el, i) => tracks.push({ ...fades[i], el, shown: -1 }));

    prepareRescue();
    preparePit(small);
    endWave();
    parked = calm;
    folding = 0;
    layer.classList.remove('dohorelo');
    prepareStops(small);
    // po změně velikosti okna auto zůstane u stejné akce, jinak začne tam, kde je stránka
    speed = 0;
    length = calm ? total : finishSkid(kept >= 0 && kept < stops.length ? stops[kept].at() : follow());
    foam.last = length;
    if (length > total - 4 || (camp && Math.abs(length - camp.l) < 3)) parked = true;
    // po změně velikosti okna zůstane posádka sedět, při načtení stránky dole teprve vyleze
    const finished = length > total - 4;
    picnic = calm || (finished && picnic >= picnicEnd) ? picnicEnd : 0;
    choosePlace();
    scatter(small, slots, highways, region);
    draw();
    posePicnic();
    go();
  }

  // ---------- pohyb ----------
  // Auto jezdí od akce k akci: vyrazí k další, jakmile je dole celá vidět, a opustí ji, až když mizí nahoře.
  // Když žádná další vidět není, uvolní se dřív a jede zhruba středem obrazovky.
  let stops = [], heading = 1, turnAt = 0, speed = 0;
  const yAt = l => pointAt(l).y;

  function prepareStops(small) {
    const near = 90 * scale;
    stops = [];
    if (pitStop) stops.push({ at: () => pitStop.l, up: near, down: near });
    if (slide) stops.push({ at: () => (slide[1] + 1) / (table.length - 1) * total, up: near, down: near });
    // po vyproštění stojí auto kousek za louží; při prvním příjezdu musí být vidět i místo pro zelenou
    if (plan) stops.push({ at: () => armed ? plan.stuck : plan.stuck + plan.pull, up: near, get down() { return armed ? plan.spot.y - plan.y + 60 * scale : near; } });
    if (camp) stops.push({ at: () => camp.l, up: small ? 60 : 100, down: small ? 60 : 100 });
    if (chainStops) chainStops.forEach(c => stops.push({ at: () => c.l, up: near, down: near }));
    stops.push({ at: () => total, up: 110 * scale, down: main.offsetHeight - endY });
  }

  // viditelná část stránky pod hlavičkou, v souřadnicích trasy
  function view() {
    const top = scrollY - page.top;
    return { top: top + page.header, bottom: top + innerHeight };
  }
  function visible(stop, { top, bottom }) {
    const y = yAt(stop.at()), room = bottom - top;
    return y - Math.min(stop.up, room * .3) >= top && y + Math.min(stop.down, room * .5) <= bottom;
  }

  // kde by auto bylo, kdyby jen sledovalo posouvání stránky
  function follow() {
    const max = page.height - innerHeight, top = page.top;
    const part = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
    const end = (endY + top - max) / innerHeight;
    // na začátku stojí auto celé na cestě, ne na fotce
    const want = Math.max(zones[0].top + 24, scrollY + innerHeight * (.5 + (end - .5) * part ** 3) - top);
    let lo = 0, hi = table.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (table[mid].v < want) lo = mid + 1; else hi = mid;
    }
    return lo / (table.length - 1) * total;
  }

  function target() {
    const max = page.height - innerHeight, seen = view(), y = yAt(length);
    if (heading > 0 && scrollY > max - 4) return total;
    // auto mimo obrazovku se vrací směrem k ní, jinak jede tam, kam návštěvník posouvá stránku
    const way = y < seen.top ? 1 : y > seen.bottom ? -1 : heading;
    const ahead = stops.filter(s => (s.at() - length) * way >= -2).sort((a, b) => (a.at() - b.at()) * way);
    const next = ahead.filter(s => visible(s, seen));
    const place = (y - seen.top) / (seen.bottom - seen.top), here = next[0] && Math.abs(next[0].at() - length) <= 2;
    if (next[0] && !(here && next.length === 1 && (way > 0 ? place < .3 : place > .7))) return next[0].at();
    // volná jízda: necouvá proti směru posouvání a nepředbíhá akci, která ještě není celá vidět
    const blocked = ahead.find(s => !visible(s, seen) && (s.at() - length) * way > 2 && (way > 0 ? yAt(s.at()) > seen.top : yAt(s.at()) < seen.bottom));
    let goal = way > 0 ? Math.max(length, follow()) : Math.min(length, follow());
    if (blocked) goal = way > 0 ? Math.min(goal, blocked.at()) : Math.max(goal, blocked.at());
    return goal;
  }

  // Jízda k cíli: plynulý rozjezd i brzdění a omezená rychlost. Mimo obrazovku auto dojíždí rychle.
  function drive(gap, dt, limit) {
    const { top, bottom } = view(), y = yAt(length), out = Math.max(top - y, y - bottom) - 120 * scale, far = Math.abs(gap), way = Math.sign(gap), k = scale < 1 ? .8 : 1;
    if (out > 0 && (y < top) === (gap > 0)) {
      speed = way * 500 * k; // na obrazovku vjede už rozjeté
      return way * Math.min(far, Math.max(out, 500 * k * dt), 6000 * dt);
    }
    const most = Math.min(limit, k * Math.min(720, 300 + far * .35), Math.sqrt(2 * 800 * k * far) + 15);
    const wish = way * most;
    speed += Math.max(-900 * k * dt, Math.min(900 * k * dt, wish - speed));
    if (Math.abs(speed) > most) speed = Math.sign(speed) * most;
    return way * Math.min(far, Math.max(0, speed * way * dt));
  }

  // v půlce smyku auto nezůstane stát, vždycky ho dojede
  function finishSkid(goal) {
    if (!slide) return goal;
    const [from, to] = slide.map(i => i / (table.length - 1) * total);
    return goal > from && goal < to ? to : goal;
  }

  // atribut přepíše, jen když se opravdu mění, jinak by prohlížeč zbytečně překresloval
  const put = (el, name, value) => { if (el.getAttribute(name) !== value) el.setAttribute(name, value); };

  // Brázda za autem v rybníčku. Leží pod autem, ořezává ji břeh a sílí s rychlostí.
  const foam = { k: 0, phase: 0, dir: 1, last: 0, wet: false, ashore: false };
  function drawWake(x, y, angle, water) {
    const el = scene.wake;
    foam.wet = !!water && y > water[0] - 60 * scale && y < water[1] + 130 * scale;
    foam.ashore = !!water && (y > water[1] + 20 * scale || y < water[0] - 20 * scale);
    put(el, 'visibility', foam.wet ? 'visible' : 'hidden');
    if (!foam.wet) return;
    el.setAttribute('transform', `translate(${x} ${y}) rotate(${angle * 180 / Math.PI}) scale(${scale})`);
    const { trail, ripples } = scene;
    trail.setAttribute('opacity', foam.k.toFixed(3));
    trail.setAttribute('transform', `scale(${foam.dir * (.45 + .55 * foam.k)} ${.8 + .2 * foam.k})`);
    ripples.forEach((p, i) => {
      const d = (i * 20 + foam.phase) % 80, h = 16 + d * .42;
      p.setAttribute('d', `M${-56 - d} ${-h}Q${-68 - d} 0 ${-56 - d} ${h}`);
      p.setAttribute('opacity', ((1 - d / 80) * .8).toFixed(2));
    });
  }
  function flow(dt) {
    const step = length - foam.last, speed = dt ? Math.abs(step) / dt / scale : 0;
    foam.last = length;
    if (Math.abs(step) > .2) foam.dir = Math.sign(step);
    const aim = foam.ashore ? 0 : Math.min(1, speed / 90);
    foam.k += (aim - foam.k) * (1 - Math.exp(-dt * (aim > .1 || foam.ashore ? 6 : 1.8)));
    foam.phase += (speed * .5 + 12) * dt;
  }

  let pose = { x: 0, a: 0 }, steered = '';
  let parked = calm, folding = 0, running = false, before = 0;
  function draw() {
    const f = length / total * (table.length - 1), i = Math.max(0, Math.min(table.length - 2, Math.floor(f))), t = f - i;
    const a = ride[i], b = ride[i + 1];
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, angle = a.a + (b.a - a.a) * t;
    pose = { x, a: angle };
    const ahead = table[Math.min(table.length - 1, i + 8)].a;
    const shake = rescue && rescue.stuck ? Math.sin(performance.now() / 38) * .035 : 0;
    const turn = `rotate(${angle + shake}rad) scale(${scale})`;
    car.style.transform = `translate(${x}px,${y}px) ${turn}`;
    shadow.style.transform = `translate(${x + 9 * scale}px,${y + 11 * scale}px) ${turn}`;
    const steer = Math.max(-.5, Math.min(.5, (ahead - angle) * 1.4)).toFixed(2);
    if (steer !== steered) wheels.forEach(w => { w.style.transform = `rotate(${steer}rad)`; });
    steered = steer;
    tracks.forEach(t => {
      const end = Math.min(t.to, i);
      if (t.shown === (end > t.from ? end : -1)) return;
      t.shown = end > t.from ? end : -1;
      const part = ride.slice(Math.max(0, t.from - 1), end + 1);
      // u smyku zvlášť přední a zadní kola, jinak jedou ve stejné stopě
      const axles = t.four ? [28, -29] : [0];
      t.el.setAttribute('d', t.shown < 0 ? '' : axles.flatMap(ahead => [-17, 17].map(o => `M${part.map(p =>
        at({ x: p.x + Math.cos(p.a) * ahead * scale * (p.spread || 0), y: p.y + Math.sin(p.a) * ahead * scale * (p.spread || 0), a: p.a }, o * scale)).join('L')}`)).join(''));
    });
    showChains();
    const zone = zones.find(z => y < z.bottom) || zones[zones.length - 1];
    car.classList.toggle('noc', zone.el.classList.contains('dark'));
    drawWake(x, y, angle, zone.water);
    const tent = parked && !folding;
    layer.classList.toggle('v-cili', tent);
    const camping = tent && !!camp && Math.abs(length - camp.l) < 3;
    if (camping !== car.classList.contains('kempuje')) {
      car.classList.toggle('kempuje', camping);
      layer.classList.toggle('hori', camping);
      layer.classList.toggle('dohorelo', !camping);
    }
    car.classList.toggle('klouze', running && !!slide && i > slide[0] + 3 && i < slide[1] - 8);
  }

  // ---------- zapadnutí v louži a vyproštění zeleným Land Cruiserem ----------
  let helperParked = false;
  let rescue = null, armed = true, plan = null, hold = 0;
  const rope = () => scene.rope;
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
  const pointAt = l => table[Math.max(0, Math.min(table.length - 1, Math.round(l / total * (table.length - 1))))];

  function arrival({ x, y, a }) {
    // příjezd od okraje stránky na místo vedle trasy
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'), reach = 120 * scale;
    const outX = ford.edge - ford.s * 90 * scale, outY = y + 130 * scale;
    path.setAttribute('d', `M${outX} ${outY}C${outX + ford.s * reach} ${outY} ${x - Math.cos(a) * reach} ${y - Math.sin(a) * reach} ${x} ${y}`);
    return { path, l: path.getTotalLength() };
  }

  function prepareRescue() {
    endRescue();
    plan = null;
    if (!ford) return;
    const stuck = table.findIndex(p => p.y >= ford.y + 4) / (table.length - 1) * total;
    plan = { stuck, pull: 175 * scale, y: ford.y, spot: ford.spot, arrive: arrival(ford.spot) };
    if (helperParked) park();
  }

  function park() {
    // zelená už zůstane stát vedle trasy
    const { x, y, a } = plan.spot;
    helperParked = true;
    helper.classList.add('jede');
    placeHelper(x, y, a);
  }

  function endRescue() {
    if (rescue && plan) park();
    rescue = null;
    car.classList.remove('zapadla', 'ceka');
    if (rope()) rope().setAttribute('d', '');
  }

  function placeHelper(x, y, a) {
    helper.style.transform = `translate(${x}px,${y}px) rotate(${a}rad) scale(${scale})`;
  }
  function onSpur({ path, l }, t) {
    const d = l * t, p = path.getPointAtLength(d), a = path.getPointAtLength(Math.max(0, d - 2)), b = path.getPointAtLength(Math.min(l, d + 2));
    placeHelper(p.x, p.y, Math.atan2(b.y - a.y, b.x - a.x));
  }
  function winch() {
    // konce lana: naviják vpředu na zelené a přední nárazník béžové
    const c = pointAt(length), h = plan.spot, n = 53 * scale;
    return [h.x + Math.cos(h.a) * n, h.y + Math.sin(h.a) * n, c.x + Math.cos(c.a) * n, c.y + Math.sin(c.a) * n];
  }
  function drawRope(t, slack) {
    const [x0, y0, x2, y2] = winch(), x1 = x0 + (x2 - x0) * t, y1 = y0 + (y2 - y0) * t;
    rope().setAttribute('d', t > 0 ? `M${x0} ${y0}Q${(x0 + x1) / 2 + slack * scale} ${(y0 + y1) / 2} ${x1} ${y1}` : '');
  }

  function playRescue(dt) {
    const r = rescue, p = plan;
    r.t += dt;
    // podruhé už zelená stojí na místě, takže se nečeká na její příjezd
    const t = r.t, ready = r.again ? 1.3 : 3, hooked = ready + .7;
    if (t < hooked) {
      length = p.stuck;
      r.stuck = t < (r.again ? 1.1 : 1.5);
      car.classList.add('ceka');
      if (!r.again && t > 1.1) {
        helper.classList.add('jede');
        onSpur(p.arrive, ease(Math.min(1, (t - 1.1) / 1.9)));
      }
      if (t > ready) drawRope((t - ready) / .7, 14 * (1 - (t - ready) / .7));
    } else {
      const k = ease(Math.min(1, (t - hooked) / 2.3));
      length = p.stuck + p.pull * k;
      r.stuck = k < .3;
      // jakmile by se lano začalo zase odvíjet, je auto venku a dál jede samo
      const [x0, y0, x1, y1] = winch(), far = Math.hypot(x1 - x0, y1 - y0);
      if (!r.loose && k > .25 && far > r.far) {
        r.loose = t;
        car.classList.remove('ceka');
      }
      r.far = far;
      drawRope(r.loose ? Math.max(0, 1 - (t - r.loose) / .4) : 1, r.loose ? 12 : 0);
      if (k === 1) {
        hold = length;
        endRescue();
        return;
      }
    }
    car.classList.toggle('zapadla', r.stuck);
  }

  // ---------- píchlé kolo na začátku prvního bláta ----------
  let pit = null, pitArmed = true, pitStop = null;
  // cesty řidiče kolem auta, v souřadnicích auta (dopředu je +x, vpravo je +y)
  const walks = {
    ven: [[6, -26], [0, -36], [-52, -36], [-68, -18], [-66, 0]],
    kKolu: [[-66, 0], [-68, 22], [-50, 36], [16, 40], [34, 38]],
    zpet: [[4, 42], [-50, 36], [-68, 20], [-66, 0]],
    dovnitr: [[-66, 0], [-68, -18], [-52, -36], [0, -36], [6, -26]],
  };
  function along(points, t) {
    const parts = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let rest = parts.reduce((a, b) => a + b) * Math.min(.9999, Math.max(0, t)), i = 0;
    while (rest > parts[i]) rest -= parts[i++];
    const [a, b] = [points[i], points[i + 1]], k = rest / parts[i];
    return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI };
  }
  const show = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));

  function preparePit(small) {
    endPit();
    const mud = zones.find(z => z.land === 'les');
    pitStop = mud ? { y: mud.top + (small ? 75 : 125) } : null;
    if (pitStop) pitStop.l = table.findIndex(p => p.y >= pitStop.y) / (table.length - 1) * total;
  }
  function endPit() {
    pit = null;
    car.classList.remove('ceka');
    show(crew.servis, false);
    ['syk', 'hever', 'stare', 'nove', 'ridic'].forEach(n => show(crew[n], false));
    show(crew.prave, true);
    show(crew.rezerva, true);
  }

  function playPit(dt) {
    const t = pit.t += dt;
    length = pitStop.l;
    car.classList.add('ceka');
    show(crew.syk, t < 1.3);
    show(crew.hever, t > 3.9 && t < 6.1);
    show(crew.rezerva, t < 2.3 || t > 7.7);
    show(crew.prave, t < 4.6 || t > 5.4);

    let man = null, run = true;
    if (t > .8 && t < 2.1) man = along(walks.ven, (t - .8) / 1.3);
    else if (t >= 2.1 && t < 2.4) { man = { x: -66, y: 0, a: 0 }; run = false; }
    else if (t >= 2.4 && t < 3.8) man = along(walks.kKolu, (t - 2.4) / 1.4);
    else if (t >= 3.8 && t < 6.1) { man = { x: 27, y: 37, a: -90 + Math.sin(t * 16) * 14 }; run = false; }
    else if (t >= 6.1 && t < 7.5) man = along(walks.zpet, (t - 6.1) / 1.4);
    else if (t >= 7.5 && t < 7.8) { man = { x: -66, y: 0, a: 0 }; run = false; }
    else if (t >= 7.8 && t < 9.1) man = along(walks.dovnitr, (t - 7.8) / 1.3);
    show(crew.ridic, !!man);
    if (man) {
      crew.ridic.setAttribute('transform', `translate(${man.x} ${man.y}) rotate(${man.a})`);
      const step = run ? Math.sin(t * 24) * 4 : 0;
      crew.nohy.children[0].setAttribute('transform', `translate(${step} 0)`);
      crew.nohy.children[1].setAttribute('transform', `translate(${-step} 0)`);
    }
    // kolo v rukou se nese před tělem a při pohledu shora je vidět jen z hrany
    const carried = () => `translate(${man.x + Math.cos(man.a * Math.PI / 180) * 11} ${man.y + Math.sin(man.a * Math.PI / 180) * 11}) rotate(${man.a}) scale(.5 1)`;
    const lying = p => `translate(${p[0]} ${p[1]})`;
    show(crew.nove, t > 2.3 && t < 5.4);
    if (t > 2.3 && t < 5.4) crew.nove.setAttribute('transform', t < 3.8 ? carried() : lying(mix(mix([42, 40], [50, 36], (t - 3.8) / .2), [28, 22], (t - 5) / .4)));
    show(crew.stare, t > 4.6 && t < 7.7);
    if (t > 4.6 && t < 7.7) crew.stare.setAttribute('transform', t < 6.1 ? lying(mix([28, 22], [4, 42], (t - 4.6) / .4)) : carried());
    if (t > 9.3) endPit();
  }

  // ---------- řetězy: na začátku druhého sněhu je řidič nasadí, na konci zase sundá ----------
  let chainStops = null, chaining = null;
  const chains = [...car.querySelectorAll('.retez')], links = [...car.querySelectorAll('.clanky')];
  // obchůzka kolem auta: chůze mezi koly a u každého kola chvíle práce
  const round = [
    { walk: [[6, -26], [10, -37], [28, -38]] }, { wheel: 0 },
    { walk: [[28, -38], [-29, -38]] }, { wheel: 1 },
    { walk: [[-29, -38], [-54, -36], [-68, -14], [-68, 14], [-54, 36], [-29, 38]] }, { wheel: 2 },
    { walk: [[-29, 38], [28, 38]] }, { wheel: 3 },
    { walk: [[28, 38], [52, 36], [65, 14], [65, -14], [52, -36], [26, -38], [6, -26]] },
  ];
  let clock = .5;
  round.forEach(leg => {
    const far = leg.walk ? leg.walk.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - leg.walk[i][0], p[1] - leg.walk[i][1]), 0) : 0;
    leg.from = clock;
    clock += leg.walk ? far / 140 : .65;
    leg.to = clock;
  });

  function prepareChains(small) {
    endChains();
    const snow = zones.find(z => z.land === 'dilna');
    const stop = (y, off) => ({ y, off, armed: true, l: table.findIndex(p => p.y >= y) / (table.length - 1) * total });
    const old = chainStops;
    chainStops = snow ? [stop(snow.top + (small ? 75 : 125), false), stop(snow.bottom - Math.max(50, 95 * scale), true)] : null;
    // po změně velikosti okna se odehraná scénka neopakuje
    if (old && chainStops) chainStops.forEach((c, i) => { c.armed = old[i].armed; });
  }
  function endChains() {
    if (!chaining) return;
    chaining = null;
    car.classList.remove('ceka');
    show(crew.servis, false);
    ['ridic', 'smotek'].forEach(n => show(crew[n], false));
  }
  const inView = (c, spare) => {
    const y = page.top - scrollY + c.y;
    return y > 90 - spare && y < innerHeight - 30 + spare;
  };

  function showChains() {
    // mimo scénku rozhoduje jen poloha: mezi oběma zastávkami jsou řetězy nasazené
    const on = !!chainStops && length >= chainStops[0].l - .1 && length < chainStops[1].l - .1;
    chains.forEach((el, i) => {
      const work = chaining && round.find(leg => leg.wheel === i), done = work && chaining.t > (work.from + work.to) / 2;
      put(el, 'visibility', (chaining ? done !== chaining.stop.off : on) ? 'visible' : 'hidden');
    });
    // články se odvalují podle ujeté vzdálenosti
    if (on) links.forEach(el => el.setAttribute('stroke-dashoffset', (-length / scale % 5).toFixed(2)));
  }

  function playChains(dt) {
    const t = chaining.t += dt, { off } = chaining.stop;
    length = chaining.stop.l;
    car.classList.add('ceka');
    const leg = round.find(leg => t >= leg.from && t < leg.to);
    let man = null;
    if (leg && leg.walk) man = along(leg.walk, (t - leg.from) / (leg.to - leg.from));
    else if (leg) {
      const left = leg.wheel < 2;
      man = { x: leg.wheel % 3 ? -29 : 28, y: left ? -38 : 38, a: (left ? 90 : -90) + Math.sin(t * 16) * 14 };
    }
    show(crew.ridic, !!man);
    if (man) {
      crew.ridic.setAttribute('transform', `translate(${man.x} ${man.y}) rotate(${man.a})`);
      const step = leg.walk ? Math.sin(t * 24) * 4 : 0;
      crew.nohy.children[0].setAttribute('transform', `translate(${step} 0)`);
      crew.nohy.children[1].setAttribute('transform', `translate(${-step} 0)`);
      crew.smotek.setAttribute('transform', `translate(${man.x + Math.cos(man.a * Math.PI / 180) * 11} ${man.y + Math.sin(man.a * Math.PI / 180) * 11}) rotate(${man.a})`);
    }
    // zbylé řetězy nese v rukou: při nasazování k poslednímu kolu, při sundávání od prvního
    const n = round.indexOf(leg);
    show(crew.smotek, !!man && !!leg.walk && (off ? n > 1 : n < 8));
    if (t > clock + .3) endChains();
  }

  // ---------- klik na auto: David, Jenka, dcera a pes vylezou a zamávají ----------
  let wave = null;
  function poseFamily(t) {
    // každý vyleze ze svých dveří, chvíli mává a zase nastoupí; postavy stojí vždy vzhůru k návštěvníkovi
    const big = scale < .6 ? 1.6 : scale < 1 ? 1.25 : 1, far = big > 1 ? 1.12 : 1, camping = layer.classList.contains('v-cili');
    const places = [
      { from: [8, -20], to: [big > 1 ? 20 : 12, -46 * far], size: 1 },
      camping ? { from: [40, 8], to: [72 * far, 20], size: .95 } : { from: [8, 20], to: [big > 1 ? 20 : 12, 46 * far], size: .95 },
      // dcera sedí za spolujezdcem; když jsou stany rozložené, vyběhne zpod nich dozadu
      camping ? { from: [-48, 28], to: [-70 * far, 30], size: .74 } : { from: [-18, 20], to: [big > 1 ? -34 : -24, 43 * far], size: .74 },
      { from: [-18, -20], to: [big > 1 ? -34 : -26, -45 * far], size: .85 },
    ];
    const angle = pose.a * 180 / Math.PI;
    // kdo by na mobilu stál za okrajem stránky, postaví se před auto
    const room = 18 * big * scale, outside = ([px, py]) => {
      const x = pose.x + (Math.cos(pose.a) * px - Math.sin(pose.a) * py) * scale;
      return x < room || x > main.clientWidth - room;
    };
    places.slice(0, 2).forEach(p => {
      const side = Math.sign(p.to[1]);
      if (outside(p.to)) p.to = [[72 * far, side * 20], [78 * far, 0], [78 * far, -side * 20]].find(to => !outside(to)) || [78 * far, 0];
    });
    places.slice(2).forEach(p => {
      if (outside(p.to)) p.to = [[-72 * far, Math.sign(p.to[1]) * 16], [-74 * far, 0]].find(to => !outside(to)) || [-74 * far, 0];
    });
    familyBox.style.visibility = 'visible';
    car.querySelector('.dvere').style.visibility = camping ? 'hidden' : 'inherit';
    family.forEach((el, i) => {
      const { from, to, size } = places[i], k = Math.max(0, Math.min(1, (t - i * .15) / .5, (4.9 - t - i * .1) / .45)), e = ease(k);
      const hop = Math.abs(Math.sin(k * Math.PI)) * 3 + (k === 1 ? Math.abs(Math.sin(t * 5 + i)) * 1.5 : 0);
      el.setAttribute('transform', `translate(${from[0] + (to[0] - from[0]) * e} ${from[1] + (to[1] - from[1]) * e}) rotate(${-angle}) translate(0 ${-hop}) scale(${size * big * (.3 + .7 * e)})`);
      el.style.opacity = Math.min(1, k * 4);
      if (i === 3) {
        // pes vrtí ocasem i celým zadkem
        el.querySelector('.ocas').setAttribute('transform', `rotate(${Math.sin(t * 21) * 38} 0 -11)`);
        el.querySelector('.telo').setAttribute('transform', `rotate(${Math.sin(t * 21) * 4} 0 8)`);
      } else el.querySelector('.mava').setAttribute('transform', `rotate(${Math.sin(t * 11 + i * 1.3) * 24 - 4} 8 3)`);
    });
  }
  function endWave() {
    wave = null;
    if (picnic >= picnicEnd) posePicnic(); else familyBox.style.visibility = 'hidden';
  }

  // ---------- v cíli posádka vyleze, rozloží stolek a židličky a přisedne si ----------
  let picnic = 0;
  const picnicStart = 1.5, picnicEnd = picnicStart + 4.2; // nejdřív se rozloží střešní stany
  const picnicBox = car.querySelector('.piknik'), board = picnicBox.querySelector('.stul'), chairs = [...picnicBox.querySelectorAll('.zidle')];
  // Místa pro stolek a cesty k nim v souřadnicích auta. Přednost má to vlevo od žebříků;
  // kde by zakrylo kontakty, sedne si posádka vedle kapoty. Sedí se čelem k návštěvníkovi.
  const camps = [
    { x: -60, y: 128, moves: [
      [[0, 2, [[6, -26], [0, -38], [-52, -38], [-68, 0], [-66, 50], [-44, 98]]], [3.2, 3.5, [[-44, 98], [-60, 96]]]],
      [[.2, 1.7, [[24, 22], [30, 50], [26, 84], [-10, 110], [-42, 146]]], [3, 3.4, [[-42, 146], [-60, 160]]]],
      [[1.4, 2.9, [[-48, 26], [-62, 44], [-84, 80], [-86, 112], [-79, 128]]]],
      [[2.2, 4, [[-18, -22], [-22, -40], [-56, -40], [-72, -4], [-70, 58], [-54, 78], [-28, 92], [-26, 128]]]],
    ] },
    { x: 52, y: 75, moves: [
      [[0, 1.6, [[6, -26], [10, -40], [56, -38], [66, 0], [61, 50]]], [3.2, 3.5, [[61, 50], [52, 43]]]],
      [[.2, 1.4, [[24, 22], [27, 36], [60, 56], [61, 94]]], [3, 3.4, [[61, 94], [52, 107]]]],
      [[.7, 3, [[-48, 26], [-60, 40], [-56, 90], [0, 94], [24, 86], [33, 75]]]],
      [[2.1, 3.6, [[-18, -22], [-22, -40], [54, -42], [66, -16], [66, 4]]]],
    ] },
  ];
  const sizes = [.95, .9, .74, .75];
  let place = camps[0];

  function choosePlace() {
    const box = main.getBoundingClientRect(), end = table[table.length - 1], range = document.createRange(), texts = [];
    const walker = document.createTreeWalker(zones[zones.length - 1].el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      texts.push(...range.getClientRects());
    }
    // auto v cíli míří dolů, takže jeho pravý bok je na stránce vlevo
    place = camps.find(c => {
      const x = box.left + end.x - c.y * scale, y = box.top + end.y + c.x * scale, w = 45 * scale + 4, h = 34 * scale + 2;
      return x > w && !texts.some(t => t.width && t.left < x + w && t.right > x - w && t.top < y + h && t.bottom > y - h);
    }) || camps[1];
    picnicBox.setAttribute('transform', `translate(${place.x} ${place.y}) rotate(-90)`);
  }
  const seats = [[32, 0], [-32, 0], [0, -19]]; // místa židlí v souřadnicích stolku
  const phase = (t, from, to) => ease(Math.max(0, Math.min(1, (t - from) / (to - from))));

  function posePicnic(waving = -1) {
    const t = picnic - picnicStart, on = t > 0;
    picnicBox.setAttribute('visibility', t > .15 ? 'visible' : 'hidden');
    familyBox.style.visibility = on ? 'visible' : 'hidden';
    car.classList.toggle('sedi', picnic >= picnicEnd);
    if (!on) return;
    car.querySelector('.dvere').style.visibility = 'hidden';
    const big = scale < .6 ? 1.15 : 1, angle = pose.a * 180 / Math.PI;
    const at = place.moves.map((moves, i) => {
      const [from, to, path] = moves.filter(m => t >= m[0]).pop() || moves[0], k = (t - from) / (to - from), p = along(path, k);
      const out = Math.max(0, Math.min(1, (t - moves[0][0]) / .25)), hop = k > 0 && k < 1 ? Math.abs(Math.sin(t * 13 + i)) * 2 : 0;
      family[i].setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${-angle}) translate(0 ${-hop}) scale(${sizes[i] * big * (.4 + .6 * out)})`);
      family[i].style.opacity = out;
      const arm = family[i].querySelector('.mava');
      if (arm) arm.setAttribute('transform', `rotate(${waving >= 0 ? Math.sin(waving * 11 + i * 1.3) * 24 - 4 : 150} 8 3)`);
      else ['.ocas', '.telo'].forEach(n => family[i].querySelector(n).removeAttribute('transform'));
      return [place.y - p.y, p.x - place.x]; // poloha v souřadnicích stolku
    });
    // David nese složený stolek, Jenka židličky; na místě se rozloží
    const lay = (el, [fromX, fromY], [x, y], k) => el.setAttribute('transform', `translate(${fromX + (x - fromX) * k} ${fromY + (y - fromY) * k}) scale(${.55 + .45 * k} ${.25 + .75 * k})`);
    lay(board, [at[0][0] - 9 * big, at[0][1] + 6], [0, 2], phase(t, 2.05, 2.5));
    board.querySelector('.prostreno').setAttribute('opacity', phase(t, 3.6, 4));
    chairs.forEach((el, i) => {
      const order = [2, 0, 1][i];
      lay(el, [at[1][0] + 8 * big, at[1][1] + 6 + order * 2.5], seats[i], phase(t, 2.2 + order * .3, 2.55 + order * .3));
    });
  }
  car.querySelector('.klik').addEventListener('click', () => {
    if (wave || rescue || pit || chaining || !table.length || (picnic > picnicStart && picnic < picnicEnd)) return;
    wave = { t: 0, y: scrollY };
    if (calm) {
      if (picnic) posePicnic(2); else poseFamily(2);
      setTimeout(endWave, 4000);
    } else go();
  });

  // kdyby se trasa v nějakém prohlížeči nepovedla, zůstane obyčejná stránka bez pruhu pro cestu
  const safely = work => (...args) => {
    try {
      work(...args);
    } catch (error) {
      console.error(error);
      broken = true;
      layer.remove();
      document.documentElement.classList.remove('s-trasou');
    }
  };
  let broken = false;

  const frame = safely(now => {
    const dt = Math.min(.05, Math.max(0, now - before) / 1000);
    before = now;
    let goal = finishSkid(target());
    // kdo odscrolluje pryč, na vyproštění nečeká
    if (rescue && !inView(plan, 120)) endRescue();
    if (rescue) playRescue(dt);
    if (pit && !inView(pitStop, 120)) endPit();
    if (pit) playPit(dt);
    if (chaining && !inView(chaining.stop, 120)) endChains();
    if (chaining) playChains(dt);
    if (wave && Math.abs(scrollY - wave.y) > innerHeight * .5) endWave();
    if (wave) {
      wave.t += dt;
      if (wave.t > 4.9) endWave(); else if (picnic >= picnicEnd) posePicnic(wave.t); else poseFamily(wave.t);
    }
    if (!rescue && !pit && !chaining && !wave) {
      // po vytažení auto necouvá zpátky do louže, dokud návštěvník nescrolluje nad ni
      if (hold && goal < hold && goal > plan.stuck - 60 * scale) goal = hold; else hold = 0;
      // před odjezdem z tábořiště nebo z cíle se nejdřív složí stany
      if (parked && Math.abs(goal - length) > 3) {
        // posádka nejdřív rychle sbalí stolek a nastoupí
        if (picnic) {
          picnic = Math.max(0, picnic - dt * 8);
          posePicnic();
        } else folding += dt;
        if (folding > .4) { parked = false; folding = 0; }
      }
      const gap = goal - length, was = length;
      if (parked && (folding || (picnic && Math.abs(gap) > 3))) running = true;
      else if (Math.abs(gap) < 1) { length = goal; speed = 0; } else {
        // k akci, kterou cestou teprve přehraje, přibrzdí
        const pending = gap > 0 ? [armed && plan && { l: plan.stuck, y: plan.y }, pitArmed && pitStop, ...(chainStops || []).filter(c => c.armed)]
          .filter(c => c && c.l > length + 1 && c.l < goal && inView(c, 0)).map(c => c.l) : [];
        const reach = Math.min(goal, ...pending) - length;
        // smyk má svoje tempo, aby byl vidět, i když návštěvník scrolluje rychle
        const at = length / total * (table.length - 1), drift = slide && at > slide[0] - 4 && at < slide[1];
        const skidding = drift ? (slide[1] - slide[0]) * 6 / 1.5 : Infinity;
        let step = drive(pending.length ? reach : gap, dt, skidding);
        if (drift && step > 0) step = Math.max(step, Math.min(gap, skidding * .5 * dt));
        length += step;
        if (pending.length && reach - step < 1) length += reach - step;
      }
      if (plan && !rescue) {
        if (length < plan.stuck - 150 * scale) armed = true;
        if (armed && was < plan.stuck && length >= plan.stuck && inView(plan, 0)) {
          armed = false;
          length = plan.stuck;
          rescue = { t: 0, stuck: true, again: helperParked };
        }
      }
      if (pitStop) {
        if (length < pitStop.l - 120 * scale) pitArmed = true;
        if (pitArmed && was < pitStop.l && length >= pitStop.l && inView(pitStop, 0)) {
          pitArmed = false;
          length = pitStop.l;
          pit = { t: 0 };
          show(crew.servis, true);
        }
      }
      if (chainStops && !pit && !rescue) chainStops.forEach(c => {
        if (length < c.l - 120 * scale) c.armed = true;
        if (c.armed && was < c.l && length >= c.l && inView(c, 0)) {
          c.armed = false;
          length = c.l;
          chaining = { t: 0, stop: c };
          show(crew.servis, true);
        }
      });
      if (length === goal && (length > total - 4 || (camp && Math.abs(length - camp.l) < 3))) { parked = true; folding = 0; }
      const resting = parked && length === goal && length > total - 4;
      if (resting && picnic < picnicEnd) {
        if (!picnic) choosePlace();
        picnic = Math.min(picnicEnd, picnic + dt);
        posePicnic();
      }
      running = (resting && picnic < picnicEnd) || !!rescue || !!pit || !!chaining || !!wave || length !== goal;
    }
    flow(dt);
    // po zastavení se nechá hladina uklidnit
    if (foam.wet && foam.k > .02) running = true;
    draw();
    if (running) requestAnimationFrame(frame);
  });
  function go() {
    if (running || calm || broken || !table.length) return;
    running = true;
    before = performance.now();
    requestAnimationFrame(frame);
  }

  addEventListener('scroll', () => {
    // směr se obrátí až po kousku cesty zpátky, ne při každém zachvění prstu
    const at = Math.max(0, Math.min(page.height - innerHeight, scrollY));
    if ((at - turnAt) * heading > 0) turnAt = at;
    else if (Math.abs(at - turnAt) > 24) {
      heading = -heading;
      turnAt = at;
    }
    go();
  }, { passive: true });
  // při změně velikosti okna se trasa sestaví znovu, až když se rozměry ustálí
  let size = '', settle = 0;
  const rebuild = safely(build);
  safely(() => {
    const watch = new ResizeObserver(() => {
      const now = [main.clientWidth, main.offsetHeight, main.offsetTop, document.documentElement.scrollHeight].join();
      if (broken || now === size) return;
      clearTimeout(settle);
      settle = setTimeout(rebuild, size ? 120 : 0);
      size = now;
    });
    watch.observe(main);
    watch.observe(document.body);
  })();
})();
