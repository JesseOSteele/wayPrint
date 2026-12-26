// Copies the PDF library and fonts out of node_modules so the app works offline.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, 'app', 'vendor');
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, 'node_modules/jspdf/dist/jspdf.umd.min.js'), path.join(out, 'jspdf.umd.min.js'));

const fonts = ['overpass', 'hammersmith-one', 'zilla-slab', 'nunito-sans', 'oswald', 'bebas-neue', 'montserrat'];
let css = '';
const data = {}; // the same fonts as data URLs, to put inside exported pictures
for (const name of fonts) {
  const dir = path.join(root, 'node_modules/@fontsource', name);
  for (const weight of [400, 600, 700]) {
    const sheet = path.join(dir, `latin-${weight}.css`);
    if (!fs.existsSync(sheet)) continue;
    const text = fs.readFileSync(sheet, 'utf8');
    const family = text.match(/font-family: '([^']+)'/)[1];
    const woff2 = text.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
    fs.copyFileSync(path.join(dir, 'files', woff2), path.join(out, woff2));
    const face = (src) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(${src}) format("woff2")}\n`;
    css += face(`./${woff2}`);
    data[family] = (data[family] || '') + face(`data:font/woff2;base64,${fs.readFileSync(path.join(dir, 'files', woff2), 'base64')}`);
  }
}
fs.writeFileSync(path.join(out, 'fonts.css'), css);
fs.writeFileSync(path.join(out, 'fontdata.js'), `window.FONTDATA = ${JSON.stringify(data)};\n`);

// Bundles everything in templates/ so the app can list it.
const folder = path.join(root, 'templates');
const templates = fs.readdirSync(folder).filter((f) => f.endsWith('.json')).sort().map((f) => {
  const t = JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8'));
  if (typeof t.name !== 'string' || t.kind !== 'design' || typeof t.data !== 'object') throw new Error(`templates/${f} is not a wayPrint design template`);
  return { name: t.name, data: t.data };
});
fs.writeFileSync(path.join(out, 'templates.js'), `window.TEMPLATES = ${JSON.stringify(templates)};\n`);

// The version shown under the openBench button.
fs.appendFileSync(path.join(out, 'templates.js'), `window.APP_VERSION = ${JSON.stringify(require('../package.json').version)};\n`);
