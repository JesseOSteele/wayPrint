(function () {
  const $ = (id) => document.getElementById(id);
  const Signs = window.Signs, Designer = window.Designer;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const FONTS = ['Overpass', 'Hammersmith One', 'Zilla Slab', 'Nunito Sans', 'Oswald', 'Bebas Neue', 'Montserrat'];
  const TEMPLATES = window.TEMPLATES || [];

  /* ---------- state ---------- */
  let mode = 'sign', tab = 'templates', sel = -1, whole = false;
  let sign = clone(Signs.PRESETS[0]);
  let design = Designer.clean((TEMPLATES[0] || {}).data);
  let SET = { sign: { width: 60, copies: 0 }, design: { width: 0, copies: 0 }, cut: true };
  const userFonts = {};

  // Saved and shared sign files only keep the fields and types a preset has.
  function cleanSign(s) {
    s = s && typeof s === 'object' ? s : {};
    const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : undefined);
    const routes = (l) => (Array.isArray(l) ? l : []).slice(0, 4).filter((r) => r && typeof r === 'object')
      .map((r) => ({ t: ['c', 'n', 'l', 'p'].includes(r.t) ? r.t : 'c', code: String(r.code ?? '').slice(0, 22) }));
    const out = { layout: s.layout === 'split' ? 'split' : 'single', routes: routes(s.routes), routes2: routes(s.routes2), bike: !!s.bike };
    for (const k of ['dest', 'dest2', 'foot']) out[k] = str(s[k], 80) || '';
    for (const k of ['diagram', 'head', 'mark', 'jside', 'jthen', 'arrow1', 'arrow2', 'icon1', 'icon2']) if (str(s[k], 20) !== undefined) out[k] = str(s[k], 20);
    out.jn = Math.min(3, Math.max(1, Math.round(+s.jn) || 1));
    return out;
  }
  const cleanData = (kind, data) => (kind === 'sign' ? cleanSign(data) : Designer.clean(data));
  const current = () => (mode === 'sign' ? sign : design);
  const baseSize = () => (mode === 'sign' ? { w: 300, h: 600 } : { w: design.w, h: design.h });
  const currentSVG = (preview) => (mode === 'sign' ? Signs.svg(sign) : Designer.svg(design, preview && sel >= 0 ? sel : undefined));

  /* ---------- the A4 sheet ---------- */
  const PAGE = { w: 210, h: 297, margin: 8, gap: 4 };
  function layout() {
    const set = SET[mode], b = baseSize(), inner = { w: PAGE.w - 2 * PAGE.margin, h: PAGE.h - 2 * PAGE.margin };
    let w = set.width || b.w, h = w * b.h / b.w;
    const fit = Math.min(1, inner.w / w, inner.h / h);
    w *= fit; h *= fit;
    const cols = Math.floor((inner.w + PAGE.gap) / (w + PAGE.gap) + 1e-6), rows = Math.floor((inner.h + PAGE.gap) / (h + PAGE.gap) + 1e-6);
    const max = cols * rows, n = Math.min(max, set.copies || max);
    const left = (PAGE.w - cols * w - (cols - 1) * PAGE.gap) / 2;
    const at = [];
    for (let i = 0; i < n; i++) at.push([left + (i % cols) * (w + PAGE.gap), PAGE.margin + Math.floor(i / cols) * (h + PAGE.gap)]);
    return { w, h, max, at, shrunk: fit < 0.999 };
  }

  /* ---------- drawing ---------- */
  const say = (m) => { $('status').textContent = m; };
  function sheetSVG() {
    const l = layout(), art = currentSVG();
    const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(withFonts(art));
    const tiles = l.at.map(([x, y]) => `<image x="${x}" y="${y}" width="${l.w}" height="${l.h}" href="${uri}"/>` +
      (SET.cut ? `<rect x="${x}" y="${y}" width="${l.w}" height="${l.h}" fill="none" stroke="#999" stroke-width=".2"/>` : '')).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${tiles}</svg>`;
  }
  let queued = false;
  function draw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const st = $('stage'), b = whole ? { w: 210, h: 297 } : baseSize();
      st.innerHTML = whole ? sheetSVG() : currentSVG(true);
      const fit = Math.min((st.clientWidth - 20) / b.w, (st.clientHeight - 20) / b.h), s = st.firstElementChild;
      s.style.width = b.w * fit + 'px';
      s.style.height = b.h * fit + 'px';
    });
  }

  /* ---------- storage (this computer only) ---------- */
  let dbp;
  function db() {
    return dbp || (dbp = new Promise((ok, no) => {
      const r = indexedDB.open('wayPrint', 1);
      r.onupgradeneeded = () => ['designs', 'fonts', 'current'].forEach((n) => r.result.createObjectStore(n, { keyPath: 'id' }));
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    }));
  }
  async function tx(store, op, arg) {
    const d = await db();
    return new Promise((ok, no) => {
      const t = d.transaction(store, op === 'getAll' || op === 'get' ? 'readonly' : 'readwrite'), q = t.objectStore(store)[op](arg);
      t.oncomplete = () => ok(q.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  }
  let timer, loaded = false;
  function changed() {
    draw();
    if (!loaded) return;
    clearTimeout(timer);
    timer = setTimeout(() => tx('current', 'put', { id: 'now', mode, sign, design, SET }).catch(() => {}), 400);
  }

  /* ---------- fonts ---------- */
  const dataURL = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  async function addFont(name, data) {
    const face = new FontFace(name, data.slice(0));
    await face.load();
    document.fonts.add(face);
    const url = await dataURL(new Blob([data], { type: 'font/ttf' }));
    userFonts[name] = `@font-face{font-family:"${name}";src:url(${url})}`;
    if (!FONTS.includes(name)) FONTS.push(name);
  }
  // Pictures of an SVG can't see the page's fonts, so put the ones it uses inside it.
  function withFonts(svg) {
    const all = { ...(window.FONTDATA || {}), ...userFonts };
    const css = Object.keys(all).filter((n) => svg.includes(n)).map((n) => all[n]).join('');
    return svg.replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`);
  }

  /* ---------- export and print ---------- */
  function raster(svg, wpx, hpx) {
    svg = svg.replace('<svg ', `<svg width="${wpx}" height="${hpx}" `);
    return new Promise((ok, no) => {
      const img = new Image(), url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      img.onload = async () => {
        await img.decode().catch(() => {});
        const c = document.createElement('canvas');
        c.width = wpx; c.height = hpx;
        c.getContext('2d').drawImage(img, 0, 0, wpx, hpx);
        ok(c);
      };
      img.onerror = no;
      img.src = url;
    });
  }
  async function sheetCanvas(test) {
    const k = 300 / 25.4, c = document.createElement('canvas');
    c.width = Math.round(210 * k); c.height = Math.round(297 * k);
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    const l = layout();
    const art = await raster(withFonts(currentSVG()), Math.round(l.w * k), Math.round(l.h * k));
    x.strokeStyle = '#999'; x.lineWidth = 2;
    for (const [px, py] of l.at) {
      x.drawImage(art, px * k, py * k);
      if (SET.cut) x.strokeRect(px * k, py * k, art.width, art.height);
    }
    return c;
  }
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'sign';
  const title = () => (mode === 'sign' ? sign.dest : (design.els.find((e) => e.type === 'text') || {}).text) || 'sign';
  function offer(filename, blob) {
    const a = el('a', { href: URL.createObjectURL(blob), download: filename });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    say('Choose where to save ' + filename + '.');
  }
  async function savePDF() {
    say('Making the PDF…');
    try {
      const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
      pdf.addImage((await sheetCanvas()).toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, 210, 297);
      offer(slug(title()) + '.pdf', pdf.output('blob'));
    } catch (e) { say("Couldn't make the PDF."); }
  }
  async function savePNG() {
    try {
      const b = baseSize(), wpx = mode === 'sign' ? 900 : Math.min(3000, Math.round(b.w * 300 / 25.4));
      const c = await raster(withFonts(currentSVG()), wpx, Math.round(wpx * b.h / b.w));
      c.toBlob((blob) => offer(slug(title()) + '.png', blob), 'image/png');
    } catch (e) { say("Couldn't make the PNG."); }
  }
  function saveSVG() {
    const b = baseSize(), size = mode === 'sign' ? 'width="600" height="1200"' : `width="${b.w}mm" height="${b.h}mm"`;
    offer(slug(title()) + '.svg', new Blob([withFonts(currentSVG()).replace('<svg ', `<svg ${size} `)], { type: 'image/svg+xml' }));
  }
  let printing = false;
  async function print() {
    if (printing) return;
    if (!window.wayPrintNative) { say('Use Save PDF, then print it at 100% / Actual size.'); return; }
    printing = true;
    say('Opening the print window…');
    try {
      const r = await window.wayPrintNative.print((await sheetCanvas()).toDataURL('image/jpeg', 0.94));
      say(r.ok ? 'Sent to the printer.' : /cancel/i.test(r.reason) ? 'Printing cancelled.' : "Couldn't print. Save the PDF and print that instead.");
    } catch (e) { say("Couldn't print. Save the PDF and print that instead."); } finally { printing = false; }
  }

  /* ---------- controls ---------- */
  function el(tag, props, ...kids) { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; }
  function btn(text, pressed, fn, cls) {
    const b = el('button', { type: 'button', textContent: text, className: cls || '', onclick: fn });
    if (pressed != null) b.setAttribute('aria-pressed', pressed);
    return b;
  }
  let uid = 0;
  function field(box, label, input) { input.id = 'f' + (uid++); box.append(el('label', { htmlFor: input.id, textContent: label }), input); return input; }
  function bind(box, label, o, k, type, extra) {
    const i = type === 'textarea' ? el('textarea', { rows: 3 }) : el('input', { type });
    Object.assign(i, extra);
    i.value = o[k] ?? '';
    i.oninput = () => { o[k] = type === 'range' || type === 'number' ? +i.value || 0 : i.value; changed(); };
    return field(box, label, i);
  }
  function choose(box, label, o, k, opts, fallback, rebuild) {
    const s = el('select');
    opts.forEach(([v, t]) => s.append(el('option', { value: v, textContent: t })));
    s.value = o[k] ?? fallback;
    s.onchange = () => { o[k] = s.value; if (rebuild) build(); else changed(); };
    return field(box, label, s);
  }
  function two(box) { const a = el('div'), b = el('div'); box.append(el('div', { className: 'two' }, a, b)); return [a, b]; }
  const h2 = (box, t) => box.append(el('h2', { textContent: t }));
  const note = (box, t) => box.append(el('p', { textContent: t }));
  const row = (box, ...kids) => { const r = el('div', { className: 'row' }, ...kids); box.append(r); return r; };
  const thumb = (svg) => el('img', { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), alt: '' });
  function gallery(box, list, render, pick) {
    const g = el('div', { className: 'gallery' });
    list.forEach((item) => {
      const b = el('button', { type: 'button', onclick: () => pick(item) }, thumb(render(item)), item.name);
      g.append(b);
    });
    box.append(g);
  }
  function load(kind, data, name) {
    mode = kind; sel = -1;
    if (kind === 'sign') sign = cleanSign(data); else design = Designer.clean(data);
    build();
    say(name + ' loaded.');
  }

  const ARROWS = [['left', 'Left'], ['ahead', 'Ahead'], ['right', 'Right'], ['bearleft', 'Bear left'], ['bearright', 'Bear right'], ['none', 'None']];
  const PICTURES = [['bike', 'Bicycle'], ['shared', 'Walker and bicycle'], ['sheffield', 'Sheffield stand'], ['parking', 'Cycle parking'], ['none', 'None']];
  const DIAGRAMS = [['stagger', 'Staggered crossing (shifts left)'], ['staggerR', 'Staggered crossing (shifts right)'], ['straight', 'Straight crossing'],
    ['ahead', 'Arrow ahead'], ['bearleft', 'Bear left'], ['bearright', 'Bear right'], ['junctions', 'Cross side roads, then continue'], ['left', 'Turn left'],
    ['right', 'Turn right'], ['fork', 'Route splits'], ['uturn', 'U-turn'], ['sheffield', 'Sheffield stands (row of three)'],
    ['sheffield1', 'Sheffield stand (single)'], ['parking', 'Cycle parking'], ['none', 'None']];

  function routes(box, key) {
    note(box, 'Routes');
    const list = sign[key] = sign[key] || [];
    list.forEach((r, i) => {
      const type = el('select', { ariaLabel: 'Route type' });
      [['c', 'Cycleway'], ['n', 'National (NCN)'], ['l', 'London (LCN)'], ['p', 'Path name']].forEach(([v, t]) => type.append(el('option', { value: v, textContent: t })));
      type.value = r.t;
      type.onchange = () => { r.t = type.value; changed(); };
      const code = el('input', { type: 'text', value: r.code, maxLength: 22, ariaLabel: 'Route code' });
      code.oninput = () => { r.code = code.value; changed(); };
      box.append(el('div', { className: 'route' }, type, code, btn('Remove', null, () => { list.splice(i, 1); build(); })));
    });
    if (list.length < 4) row(box, btn('Add route', null, () => { list.push({ t: 'c', code: '' }); build(); }));
  }

  const SIGN_VIEW = {
    templates(box) {
      note(box, 'Pick a cycle sign to start from, then change it under Words and Layout.');
      gallery(box, Signs.PRESETS, Signs.svg, (p) => load('sign', p, p.name));
    },
    words(box) {
      const split = sign.layout === 'split';
      h2(box, split ? 'Left destination' : 'Destination');
      bind(box, 'Name', sign, 'dest', 'text', { maxLength: 28 });
      routes(box, 'routes');
      if (split) {
        h2(box, 'Right destination');
        bind(box, 'Name', sign, 'dest2', 'text', { maxLength: 28 });
        routes(box, 'routes2');
      }
      h2(box, 'Bottom panel');
      const w = el('select');
      w.append(el('option', { value: '', textContent: 'Choose a wording' }));
      Signs.WORDING.forEach((t, i) => w.append(el('option', { value: i, textContent: t.replace(/\n/g, ' ') })));
      w.onchange = () => { if (w.value !== '') { sign.foot = Signs.WORDING[+w.value]; build(); } };
      field(box, 'Quick wording', w);
      bind(box, 'Words, one line per row', sign, 'foot', 'textarea', { maxLength: 60 });
    },
    layout(box) {
      choose(box, 'Layout', sign, 'layout', [['single', 'One destination'], ['split', 'Path splits (two destinations)']], 'single', true);
      choose(box, 'Top panel', sign, 'head', [['cycle', 'Cyclist'], ['walk', 'Walker'], ['both', 'Walker and cyclist']], 'cycle');
      if (sign.layout === 'split') {
        const [a, b] = two(box);
        choose(a, 'Left arrow', sign, 'arrow1', ARROWS, 'left'); choose(b, 'Right arrow', sign, 'arrow2', ARROWS, 'right');
        const [c, d] = two(box);
        choose(c, 'Left picture', sign, 'icon1', PICTURES, 'bike'); choose(d, 'Right picture', sign, 'icon2', PICTURES, 'bike');
        return;
      }
      choose(box, 'Diagram', sign, 'diagram', DIAGRAMS, 'none', true);
      if (['stagger', 'staggerR', 'straight'].includes(sign.diagram)) choose(box, 'Crossing type', sign, 'mark', [['dashes', 'Parallel crossing'], ['zebra', 'Zebra stripes'], ['signal', 'Traffic signals'], ['none', 'No marks']], 'dashes');
      if (sign.diagram === 'junctions') {
        choose(box, 'Side roads to cross', sign, 'jn', [['1', '1 road'], ['2', '2 roads'], ['3', '3 roads']], '1');
        choose(box, 'Side roads join from', sign, 'jside', [['left', 'Left'], ['right', 'Right'], ['both', 'Both sides']], 'left');
        choose(box, 'Then the route', sign, 'jthen', [['ahead', 'Goes ahead'], ['left', 'Turns left'], ['right', 'Turns right']], 'ahead');
      }
      row(box, btn('Small bicycle', sign.bike, () => { sign.bike = !sign.bike; build(); }));
      h2(box, 'Go further');
      note(box, 'Open this sign in the Designer to add your own words, shapes or SVGs on top.');
      row(box, btn('Open in Designer', null, async () => {
        const src = 'data:image/svg+xml;base64,' + (await dataURL(new Blob([withFonts(Signs.svg(sign))]))).split(',')[1];
        load('design', { w: 100, h: 200, bg: 'none', round: 4, els: [Designer.element('image', { x: 50, y: 100, w: 100, h: 200, src })] }, 'Sign');
      }));
    },
  };

  function addElement(type, over) {
    design.els.push(Designer.element(type, { x: design.w / 2, y: design.h / 2, ...over }));
    sel = design.els.length - 1;
    tab = 'edit';
    build();
  }
  const DESIGN_VIEW = {
    templates(box) {
      note(box, 'Starting points in the style of different networks. They use no operator logos; add your own under Add.');
      gallery(box, TEMPLATES, (t) => Designer.svg(Designer.clean(t.data)), (t) => load('design', t.data, t.name));
    },
    add(box) {
      h2(box, 'Add to the sign');
      row(box, ...Object.entries(Designer.TYPES).filter(([k]) => k !== 'image').map(([k, t]) => btn(t, null, () => addElement(k, k === 'bike' || k === 'walker' || k === 'train' ? { fill: '#101418' } : k === 'text' ? { fill: '#101418', w: design.w * 0.8 } : { fill: '#0b57d6' }))));
      const f = el('input', { type: 'file', accept: '.svg,.png,.jpg,.jpeg,.webp,image/*' });
      field(box, 'Import an SVG or picture', f);
      f.onchange = async () => {
        const file = f.files[0];
        if (!file) return;
        try {
          const kind = /\.svg$/i.test(file.name) ? 'image/svg+xml' : file.type;
          const src = `data:${kind};base64,` + (await dataURL(file)).split(',')[1];
          const img = new Image();
          img.src = src;
          await img.decode();
          const ratio = (img.naturalHeight || 1) / (img.naturalWidth || 1);
          const w = Math.min(design.w * 0.8, design.h * 0.8 / ratio);
          addElement('image', { w, h: w * ratio, src });
        } catch (e) { say("That file couldn't be opened. Try an SVG, PNG or JPEG."); }
      };
      h2(box, 'The sign itself');
      const [a, b] = two(box);
      bind(a, 'Width, mm', design, 'w', 'number', { min: 20, max: 1000, onchange: build });
      bind(b, 'Height, mm', design, 'h', 'number', { min: 20, max: 1000, onchange: build });
      const [c, d] = two(box);
      bind(c, 'Background', design, 'bg', 'color');
      bind(d, 'Corner rounding', design, 'round', 'range', { min: 0, max: 30, step: 0.5 });
      row(box, btn('Start blank', null, (e) => {
        if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Tap again to clear'; return; }
        load('design', { w: 200, h: 70, els: [] }, 'Blank sign');
      }));
    },
    edit(box) {
      if (!design.els.length) { note(box, 'Nothing on the sign yet. Use Add.'); return; }
      const pick = el('select');
      design.els.forEach((e, i) => pick.append(el('option', { value: i, textContent: `${i + 1}. ${Designer.TYPES[e.type]}${e.text ? ': ' + e.text.slice(0, 20) : ''}` })));
      pick.append(el('option', { value: -1, textContent: 'Nothing selected' }));
      pick.value = sel;
      pick.onchange = () => { sel = +pick.value; build(); };
      field(box, 'Selected', pick);
      const e = design.els[sel];
      if (!e) { note(box, 'Tap something on the sign to change it, then drag to move it.'); return; }
      if (e.type === 'text') {
        bind(box, 'Words', e, 'text', 'textarea');
        choose(box, 'Font', e, 'font', FONTS.map((f) => [f, f]));
        const f = el('input', { type: 'file', accept: '.ttf,.otf,.woff,.woff2' });
        field(box, 'Add your own font file', f);
        f.onchange = async () => {
          const file = f.files[0];
          if (!file) return;
          const name = file.name.replace(/\.\w+$/, '').replace(/[^\w .-]/g, '');
          try {
            const data = await file.arrayBuffer();
            await addFont(name, data);
            e.font = name;
            tx('fonts', 'put', { id: name, data }).catch(() => {});
            build();
          } catch (x) { say("That font couldn't be opened. Use a TTF, OTF or WOFF file."); }
        };
        bind(box, 'Size', e, 'size', 'range', { min: 3, max: 80, step: 0.5 });
        const [a, b] = two(box);
        choose(a, 'Alignment', e, 'align', [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]);
        bind(b, 'Colour', e, 'fill', 'color');
        row(box, btn('Bold', e.bold, () => { e.bold = !e.bold; build(); }));
      } else if (e.type !== 'image') {
        const [a, b] = two(box);
        bind(a, 'Colour', e, 'fill', 'color');
        if (['rect', 'ellipse', 'arrow'].includes(e.type)) {
          bind(b, 'Outline colour', e, 'stroke', 'color');
          row(box, btn('Outline', e.stroke !== 'none', () => { e.stroke = e.stroke === 'none' ? '#101418' : 'none'; build(); }),
            btn('Filled', e.fill !== 'none', () => { e.fill = e.fill === 'none' ? '#0b57d6' : 'none'; if (e.fill === 'none' && e.stroke === 'none') e.stroke = '#101418'; build(); }));
          if (e.stroke !== 'none') bind(box, 'Outline thickness', e, 'sw', 'range', { min: 0.2, max: 20, step: 0.2 });
        }
        if (e.type === 'rect') bind(box, 'Corner rounding', e, 'round', 'range', { min: 0, max: 50, step: 0.5 });
      }
      const big = Math.max(design.w, design.h) * 1.2;
      bind(box, 'Left or right', e, 'x', 'range', { min: 0, max: design.w, step: 0.5 });
      bind(box, 'Up or down', e, 'y', 'range', { min: 0, max: design.h, step: 0.5 });
      bind(box, 'Width', e, 'w', 'range', { min: 2, max: big, step: 0.5 });
      bind(box, 'Height', e, 'h', 'range', { min: 2, max: big, step: 0.5 });
      bind(box, 'Turn', e, 'rot', 'range', { min: -180, max: 180, step: 5 });
      const move = (d) => { const j = sel + d; if (j < 0 || j >= design.els.length) return; design.els.splice(j, 0, design.els.splice(sel, 1)[0]); sel = j; build(); };
      row(box, btn('Bring forward', null, () => move(1)), btn('Send back', null, () => move(-1)),
        btn('Duplicate', null, () => addElement(e.type, { ...clone(e), x: e.x + 5, y: e.y + 5 })),
        btn('Delete', null, () => { design.els.splice(sel, 1); sel = -1; build(); }));
    },
  };

  function savedView(box) {
    const name = el('input', { type: 'text', value: title().replace(/\n/g, ' ').slice(0, 40) });
    field(box, 'Name', name);
    const list = el('div');
    const file = () => JSON.stringify({ waytemplate: 1, name: name.value.trim() || 'My sign', kind: mode, data: current() }, null, 1);
    row(box, btn('Save here', null, async () => {
      const id = name.value.trim() || 'My sign';
      try {
        await tx('designs', 'put', { id, kind: mode, data: clone(current()), thumb: thumb(withFonts(currentSVG())).src, when: Date.now() });
        say('Saved. Saving under the same name replaces it.');
        fill();
      } catch (x) { say("Couldn't keep it. Save a template file instead."); }
    }, 'primary'), btn('Save template file', null, () => offer(slug(name.value) + '.waytemplate.json', new Blob([file()], { type: 'application/json' }))));
    const f = el('input', { type: 'file', accept: '.json' });
    field(box, 'Open a template file', f);
    f.onchange = async () => {
      try {
        const t = JSON.parse(await f.files[0].text());
        if (t.waytemplate !== 1 || !['sign', 'design'].includes(t.kind)) throw new Error('not a template');
        load(t.kind, t.data, String(t.name).slice(0, 60));
      } catch (x) { say("That file isn't a wayPrint template."); }
    };
    h2(box, 'Share it');
    note(box, 'Templates are public. Take out personal details first, and only send artwork you made or are free to share.');
    row(box, el('a', { href: 'https://github.com/JesseOSteele/wayPrint/issues/new?template=template-submission.yml', target: '_blank', rel: 'noopener', textContent: 'Submit it on GitHub' }));
    h2(box, 'Your signs');
    box.append(list);
    async function fill() {
      let all = [];
      try { all = await tx('designs', 'getAll'); } catch (x) { /* storage unavailable */ }
      list.textContent = '';
      if (!all.length) list.append(el('p', { textContent: 'Nothing saved yet. Saved signs stay on this computer.' }));
      all.sort((a, b) => b.when - a.when).forEach((r) => {
        let sure = false;
        list.append(el('div', { className: 'saved' }, el('img', { src: r.thumb, alt: '' }), el('span', { textContent: r.id }),
          btn('Open', null, () => load(r.kind, r.data, r.id)),
          btn('Delete', null, async (e) => { if (!sure) { sure = true; e.target.textContent = 'Sure?'; return; } await tx('designs', 'delete', r.id); fill(); })));
      });
    }
    fill();
  }

  function printView(box) {
    const set = SET[mode], l = layout();
    h2(box, 'A4 sheet');
    const [a, b] = two(box);
    bind(a, 'Printed width, mm', { v: +l.w.toFixed(1) }, 'v', 'number', { min: 10, max: 281, onchange: (e) => { set.width = +e.target.value || 0; build(); } }).oninput = null;
    bind(b, `Copies (up to ${l.max})`, { v: set.copies || l.max }, 'v', 'number', { min: 1, max: l.max, onchange: (e) => { set.copies = Math.max(0, Math.round(+e.target.value)); build(); } }).oninput = null;
    row(box, btn('Fill the page', !set.copies, () => { set.copies = 0; build(); }), btn('Cut lines', SET.cut, () => { SET.cut = !SET.cut; build(); }));
    note(box, `Each one prints ${l.w.toFixed(0)} × ${l.h.toFixed(0)} mm.${l.shrunk ? ' It was shrunk to fit A4.' : ''}`);
    note(box, 'Print at 100% / Actual size. For stickers, use printable vinyl or A4 label paper; for outdoors, laminate.');
  }

  const TABS = {
    sign: [['templates', 'Templates'], ['words', 'Words'], ['layout', 'Layout'], ['saved', 'Saved'], ['print', 'Print']],
    design: [['templates', 'Templates'], ['add', 'Add'], ['edit', 'Edit'], ['saved', 'Saved'], ['print', 'Print']],
  };
  function build() {
    if (!TABS[mode].some(([v]) => v === tab)) tab = 'templates';
    const box = $('controls');
    box.textContent = '';
    $('mSign').setAttribute('aria-pressed', mode === 'sign');
    $('mDesign').setAttribute('aria-pressed', mode === 'design');
    $('tabs').replaceChildren(...TABS[mode].map(([v, t]) => btn(t, v === tab, () => { tab = v; setWhole(v === 'print'); say(''); build(); })));
    if (tab === 'saved') savedView(box);
    else if (tab === 'print') printView(box);
    else (mode === 'sign' ? SIGN_VIEW : DESIGN_VIEW)[tab](box);
    changed();
  }

  function setWhole(v) { whole = v; $('whole').setAttribute('aria-pressed', v); }
  $('mSign').onclick = () => { mode = 'sign'; say(''); build(); };
  $('mDesign').onclick = () => { mode = 'design'; say(''); build(); };
  $('whole').onclick = () => { setWhole(!whole); draw(); };
  $('exports').append(btn('PNG', null, savePNG), btn('SVG', null, saveSVG));
  $('save').onclick = savePDF;
  $('print').onclick = print;
  addEventListener('resize', draw);

  /* drag things on the preview */
  let drag;
  const point = (ev) => {
    const r = $('stage').firstElementChild.getBoundingClientRect();
    return [(ev.clientX - r.left) / r.width * design.w, (ev.clientY - r.top) / r.height * design.h];
  };
  $('stage').onpointerdown = (ev) => {
    if (mode !== 'design' || whole) return;
    const hit = ev.target.closest('[data-i]');
    sel = hit ? +hit.dataset.i : -1;
    if (hit) {
      const [x, y] = point(ev), e = design.els[sel];
      drag = { e, x, y, ox: e.x, oy: e.y };
      $('stage').setPointerCapture(ev.pointerId);
      tab = 'edit';
    }
    $('stage').focus({ preventScroll: true });
    build();
  };
  $('stage').onpointermove = (ev) => {
    if (!drag) return;
    const [x, y] = point(ev), snap = (v) => Math.round(v * 2) / 2;
    drag.e.x = snap(drag.ox + x - drag.x);
    drag.e.y = snap(drag.oy + y - drag.y);
    draw();
  };
  $('stage').onpointerup = $('stage').onpointercancel = () => { if (drag) { drag = null; build(); } };
  $('stage').onkeydown = (ev) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], e = design.els[sel];
    if (mode !== 'design' || !e) return;
    if (step) { ev.preventDefault(); e.x += step[0]; e.y += step[1]; build(); }
    if (ev.key === 'Delete' || ev.key === 'Backspace') { design.els.splice(sel, 1); sel = -1; build(); }
  };

  build();
  (async () => {
    try {
      for (const f of await tx('fonts', 'getAll')) await addFont(f.id, f.data).catch(() => {});
      const now = await tx('current', 'get', 'now');
      if (now) {
        sign = cleanSign(now.sign);
        design = Designer.clean(now.design);
        mode = now.mode === 'design' ? 'design' : 'sign';
        Object.assign(SET, now.SET);
      }
    } catch (e) { /* first run or storage unavailable */ }
    loaded = true;
    if (document.fonts) await Promise.all(FONTS.map((f) => document.fonts.load(`700 20px "${f}"`).catch(() => {})));
    build();
  })();
})();
document.getElementById('obver').textContent=window.APP_VERSION?'Version '+window.APP_VERSION+'.':'';
