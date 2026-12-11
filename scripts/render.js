const fs = require('fs');
const path = require('path');
const { parse } = require('yaml');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, '_site');
const SITE_URL = `https://${fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim()}/`;

function loadCv() {
  return parse(fs.readFileSync(path.join(ROOT, 'cv.yaml'), 'utf8'));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderExternalLink(url) {
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(url.replace(/^https?:\/\//, ''))}</a>`;
}

function renderContact({ email, phone, github, linkedin, cvFile }, target) {
  const items = [
    email && `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`,
    target === 'pdf' && phone && `<a href="tel:${escapeHtml(phone)}">${escapeHtml(phone)}</a>`,
    github && renderExternalLink(github),
    linkedin && renderExternalLink(linkedin),
    target === 'web' && cvFile && `<a href="${escapeHtml(cvFile)}" target="_blank" rel="noopener">CV (PDF)</a>`,
  ];
  return items.filter(Boolean).map((item) => `<li>${item}</li>`).join('');
}

function renderEntry(name, role, date, highlights = []) {
  return `
        <div class="entry">
          <h3 class="entry-header">
            <span><b>${escapeHtml(name)}</b><span class="entry-subtitle"> | ${escapeHtml(role)}</span></span>
            <span class="entry-date">${escapeHtml(date)}</span>
          </h3>
          ${highlights.length ? `<ul class="entry-highlights">${highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
        </div>`;
}

function renderSection(title, content) {
  return `
      <section class="card">
        <h2 class="section-title">${title}</h2>
        <div class="section-content">${content}
        </div>
      </section>`;
}

function renderPage(cv, target) {
  const css = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');
  const description = `${cv.name}: ${cv.headline}. ${cv.tagline}.`;
  const skills = Object.entries(cv.skills).map(
    ([group, items]) => `<li><b>${escapeHtml(group)}:</b> ${escapeHtml(items)}</li>`,
  );
  const sections = [
    renderSection('SKILLS', `<ul class="skills">${skills.join('')}</ul>`),
    renderSection(
      'EXPERIENCE',
      cv.experience.map((job) => renderEntry(job.company, job.title, job.date, job.highlights)).join(''),
    ),
    renderSection(
      'EDUCATION',
      cv.education.map((school) => renderEntry(school.school, school.program, school.date, school.highlights)).join(''),
    ),
    renderSection(
      'MILITARY',
      cv.military.map((service) => renderEntry(service.organization, service.role, service.date)).join(''),
    ),
    renderSection(
      'VOLUNTEERING',
      cv.volunteering.map((activity) => renderEntry(activity.organization, activity.role, activity.date)).join(''),
    ),
  ];

  return `<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(cv.name)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${SITE_URL}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE_URL}">
  <meta property="og:title" content="${escapeHtml(cv.name)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="assets/favicon.ico">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;700&display=swap" rel="stylesheet">
  <style>
${css}
  </style>
</head>

<body>
  <div class="page">
    <header class="card header">
      <div class="header-left">
        <h1 class="header-name">${escapeHtml(cv.name)}</h1>
        <p class="header-headline">${escapeHtml(cv.headline)}</p>
        <p class="header-tagline">${escapeHtml(cv.tagline)}</p>
      </div>
      <ul class="contact-links">${renderContact(cv.contact, target)}</ul>
    </header>
    <main class="cv-body">${sections.join('')}
    </main>
  </div>
</body>

</html>
`;
}

module.exports = { ROOT, SITE, loadCv, renderPage };
