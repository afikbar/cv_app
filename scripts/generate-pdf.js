const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const { SITE, loadCv, renderPage } = require('./render');

const CHROME_PATHS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium-browser',
];

async function main() {
  const cv = loadCv();
  const out = path.join(SITE, cv.contact.cvFile);

  const executablePath = CHROME_PATHS.find((p) => fs.existsSync(p));
  if (!executablePath) {
    throw new Error(`No Chrome found, looked in: ${CHROME_PATHS.join(', ')}`);
  }
  console.log(`Using Chrome: ${executablePath}`);

  const browser = await puppeteer.launch({ executablePath, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.setContent(renderPage(cv, 'pdf'), { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);

    fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.pdf({
      path: out,
      format: 'A4',
      margin: { top: '10mm', bottom: '10mm', left: '14mm', right: '14mm' },
      printBackground: true,
    });
  } finally {
    await browser.close();
  }

  console.log(`PDF saved to ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
