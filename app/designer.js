// The visual editor: a sign is a background plus a list of shapes, words and pictures. Units are millimetres.
window.Designer = (function () {
  const HEX = /^#[0-9a-f]{6}$/i;
  const IMAGE = /^data:image\/(svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
  const TYPES = { rect: 'Box', ellipse: 'Circle', arrow: 'Arrow', text: 'Words', bike: 'Bicycle', walker: 'Walker', train: 'Train', image: 'Picture' };
  const num = (v, d, min, max) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(max, Math.max(min, +v)) : d);
  const colour = (v, d) => (v === 'none' || HEX.test(v) ? v : d);
  const fontName = (v) => String(v || 'Overpass').replace(/[^\w .-]/g, '').slice(0, 60) || 'Overpass';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function element(type, over) {
    const e = { type, x: 100, y: 35, w: 30, h: 30, rot: 0, fill: '#ffffff', stroke: 'none', sw: 1, round: 0 };
    if (type === 'text') Object.assign(e, { w: 120, h: 16, text: 'Your words', font: 'Overpass', size: 14, bold: true, align: 'center' });
    if (type === 'arrow') Object.assign(e, { w: 34, h: 26 });
    if (type === 'image') Object.assign(e, { w: 50, h: 50, src: '' });
    return Object.assign(e, over);
  }

  // Anything loaded from a file goes through here, so a shared template can't smuggle in markup or links.
  function clean(d) {
    d = d && typeof d === 'object' ? d : {};
    return {
      w: num(d.w, 200, 20, 1000), h: num(d.h, 70, 20, 1000), bg: colour(d.bg, '#ffffff'), round: num(d.round, 4, 0, 100),
      els: (Array.isArray(d.els) ? d.els : []).slice(0, 200).filter((e) => e && Object.hasOwn(TYPES, e.type)).map((e) => {
        const base = element(e.type);
        const out = {
          type: e.type, x: num(e.x, base.x, -1000, 2000), y: num(e.y, base.y, -1000, 2000),
          w: num(e.w, base.w, 1, 1000), h: num(e.h, base.h, 1, 1000), rot: num(e.rot, 0, -180, 180),
          fill: colour(e.fill, base.fill), stroke: colour(e.stroke, 'none'), sw: num(e.sw, 1, 0, 50), round: num(e.round, 0, 0, 500),
        };
        if (e.type === 'text') Object.assign(out, { text: String(e.text ?? '').slice(0, 500), font: fontName(e.font), size: num(e.size, 14, 2, 200),
          bold: e.bold !== false, align: ['left', 'center', 'right'].includes(e.align) ? e.align : 'center' });
        if (e.type === 'image') out.src = IMAGE.test(e.src) ? e.src : '';
        return out;
      }),
    };
  }

  const measurer = document.createElement('canvas').getContext('2d');
  function words(e) {
    const lines = e.text.split('\n'), weight = e.bold ? 700 : 400;
    let size = e.size;
    measurer.font = `${weight} 100px "${e.font}",Arial,sans-serif`;
    const widest = Math.max(1, ...lines.map((l) => measurer.measureText(l).width)) / 100;
    if (widest * size > e.w) size = e.w / widest;
    const x = e.x + (e.align === 'left' ? -e.w / 2 : e.align === 'right' ? e.w / 2 : 0);
    const anchor = { left: 'start', center: 'middle', right: 'end' }[e.align];
    return lines.map((l, i) => `<text x="${x}" y="${(e.y + (i - (lines.length - 1) / 2) * size * 1.15 + size * 0.35).toFixed(2)}" text-anchor="${anchor}" font-family="'${e.font}',Arial,sans-serif" font-size="${size.toFixed(2)}" font-weight="${weight}" fill="${e.fill}" xml:space="preserve">${esc(l)}</text>`).join('');
  }

  function shape(e) {
    const l = e.x - e.w / 2, t = e.y - e.h / 2;
    const paint = `fill="${e.fill}" stroke="${e.stroke}" stroke-width="${e.sw}"`;
    if (e.type === 'rect') return `<rect x="${l}" y="${t}" width="${e.w}" height="${e.h}" rx="${e.round}" ${paint}/>`;
    if (e.type === 'ellipse') return `<ellipse cx="${e.x}" cy="${e.y}" rx="${e.w / 2}" ry="${e.h / 2}" ${paint}/>`;
    if (e.type === 'arrow') {
      const head = Math.min(e.w * 0.55, e.h * 0.7), s = e.h * 0.17, r = l + e.w;
      return `<path d="M${l} ${e.y - s}H${r - head}V${t}L${r} ${e.y}L${r - head} ${t + e.h}V${e.y + s}H${l}Z" ${paint}/>`;
    }
    if (e.type === 'text') return words(e);
    if (e.type === 'bike') return window.Signs.bike(e.x, e.y - 4 * (e.w / 100), e.w / 100, e.fill);
    if (e.type === 'walker') return window.Signs.walker(e.x, e.y + 6 * (e.h / 90), e.h / 90, e.fill);
    if (e.type === 'train') {
      return `<g transform="translate(${e.x} ${e.y}) scale(${e.w / 60} ${e.h / 80})" fill="${e.fill}"><path fill-rule="evenodd" d="M-30-30Q-30-40-18-40H18Q30-40 30-30V16Q30 26 20 26H-20Q-30 26-30 16ZM-22-28V-6H22V-28ZM-18 6a6 6 0 1 0 .1 0ZM18 6a6 6 0 1 0 .1 0Z"/><path d="M-16 28L-28 40H-18L-6 28ZM16 28L28 40H18L6 28Z"/></g>`;
    }
    if (e.type === 'image' && e.src) return `<image x="${l}" y="${t}" width="${e.w}" height="${e.h}" href="${e.src}" preserveAspectRatio="xMidYMid meet"/>`;
    return `<rect x="${l}" y="${t}" width="${e.w}" height="${e.h}" fill="#8884"/>`;
  }

  // selected is only given for the on-screen preview.
  function svg(d, selected) {
    const body = d.els.map((e, i) => {
      let g = `<g data-i="${i}" transform="rotate(${e.rot} ${e.x} ${e.y})">${shape(e)}`;
      if (selected === i) g += `<rect x="${e.x - e.w / 2}" y="${e.y - e.h / 2}" width="${e.w}" height="${e.h}" fill="none" stroke="#ff2d78" stroke-width="${d.w / 300}" stroke-dasharray="${d.w / 80}"/>`;
      return g + '</g>';
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.w} ${d.h}"><clipPath id="edge"><rect width="${d.w}" height="${d.h}" rx="${d.round}"/></clipPath><g clip-path="url(#edge)"><rect width="${d.w}" height="${d.h}" fill="${d.bg}"/>${body}</g></svg>`;
  }

  return { TYPES, element, clean, svg };
})();
