// Convierte el documento a PDF carta con fondo negro
const { chromium } = require('playwright'); const esc = +(process.argv[3] || .8);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: Math.round(816 / esc), height: Math.round(1056 / esc) } });
  await p.goto('file:///home/user/unbroken-plan/index.html', { waitUntil: 'load' });
  await p.emulateMedia({ media: 'print' });
  await p.addStyleTag({ content: `@media print{header.cover{height:${Math.floor(1056 / esc)}px}}` });
  await p.evaluate(async () => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); });
  await p.pdf({ path: process.argv[2], printBackground: true, preferCSSPageSize: true, scale: esc, outline: true, tagged: true });
  await b.close();
})();
