const fs = require('fs');
const path = require('path');
const { ROOT, SITE, loadCv, renderPage } = require('./render');

fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(SITE);
fs.writeFileSync(path.join(SITE, 'index.html'), renderPage(loadCv(), 'web'));
for (const entry of ['assets', 'CNAME', 'robots.txt', 'sitemap.xml']) {
  fs.cpSync(path.join(ROOT, entry), path.join(SITE, entry), { recursive: true });
}

console.log(`Site built in ${SITE}`);
