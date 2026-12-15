(async () => {
// Renders the app icon at each size the PWA manifest needs. Run: node scripts/make-icons.cjs
const { chromium } = require('playwright');
const colors = ['#6d8b8c', '#c4307b', '#3d6fd0', '#6f7b3d', '#c98250', '#e597a6', '#a04a2e', '#d9a03a'];
function svg(size, pad) {
  const c = size / 2, r = (size / 2) * (1 - pad), inner = r * 0.52;
  const segs = colors.map((col, i) => {
    const a0 = (i / colors.length) * 2 * Math.PI - Math.PI / 2 + 0.06, a1 = ((i + 1) / colors.length) * 2 * Math.PI - Math.PI / 2 - 0.06;
    const p = (rad, a) => `${c + rad * Math.cos(a)} ${c + rad * Math.sin(a)}`;
    return `<path d="M${p(r, a0)} A${r} ${r} 0 0 1 ${p(r, a1)} L${p(inner, a1)} A${inner} ${inner} 0 0 0 ${p(inner, a0)}Z" fill="${col}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="#1d2126"/>${segs}<circle cx="${c}" cy="${c}" r="${inner * 0.62}" fill="#eceff2"/><rect x="${c - size * 0.012}" y="${c - inner * 0.62}" width="${size * 0.024}" height="${inner * 0.38}" rx="${size * 0.012}" fill="#1d2126"/></svg>`;
}
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of [['icon-192', 192, 0.14], ['icon-512', 512, 0.14], ['icon-maskable-512', 512, 0.26], ['apple-touch-icon', 180, 0.14]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg(size, pad)}</body></html>`);
  await page.screenshot({ path: `public/icons/${name}.png`, omitBackground: false });
}
await browser.close();
})();
