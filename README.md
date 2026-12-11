# CV App

Static CV / resume site at [afikbar.com](https://afikbar.com), deployed on GitHub Pages, plus a PDF version of the same CV.

## How it works

All content lives in **`cv.yaml`**. A small Node build renders it into a static page and a PDF:

```
cv.yaml + css/style.css  →  scripts/build.js         →  _site/index.html
                         →  scripts/generate-pdf.js  →  _site/assets/files/Afik_CV.pdf
```

Both go through `scripts/render.js`, which renders the page for a target:

- **web**: no phone number, links to the PDF
- **pdf**: includes the phone number, styled by the `@media print` rules in `css/style.css`

The served HTML contains the full CV (no client-side JS), so search engines and link previews see the content.

## Editing your CV

Edit `cv.yaml`:

- **headline** / **tagline**: shown under the name, and used in the page's description and link preview
- **skills**: a map from group name to a comma-separated list of skills
- **experience** / **education**: one item per role or school, newest first, each with optional **highlights** (rendered as bullets)
- **military** / **volunteering**: one item per role, with `organization`, `role` and `date`
- **contact**: email, phone (PDF only), GitHub, LinkedIn, and the PDF path

Keep each entry's heading line (name, role, date) short, about 65 characters at most: on longer lines, PDF text extractors (and ATS parsers) separate the date from its role. Put extra detail in a highlight instead.

Commit and push. GitHub Actions builds and deploys from `master`.

## Local development

```bash
npm install
npm run build
npm run generate-pdf
python3 -m http.server -d _site
```

Then open `http://localhost:8000`. `generate-pdf` uses your installed Google Chrome (via `puppeteer-core`) and must run after `build`, which recreates `_site/`.

## Deployment

`.github/workflows/deploy.yml` runs the build and PDF steps and deploys `_site/` to GitHub Pages on every push to `master`. The `CNAME` file sets the custom domain and the site URL used in the page's meta tags.

## File structure

```
├── cv.yaml              # All CV content (edit this)
├── css/style.css        # Styles, inlined into the page at build time
├── scripts/
│   ├── render.js        # cv.yaml → HTML, for the web or pdf target
│   ├── build.js         # writes _site/
│   └── generate-pdf.js  # prints the pdf target with Chrome
├── assets/favicon.ico
├── robots.txt
├── sitemap.xml
├── CNAME
└── .github/workflows/deploy.yml
```
