# QA Jobs Board — Darya Danilava

A production-ready, static job board matching 105 QA Engineer roles to Darya Danilava's profile.  
**No build step. No dependencies. Pure HTML + CSS + JS.**

## Project Structure

```
darya-jobs-board/
├── index.html    ← Main page (structure + markup)
├── styles.css    ← All styles (dark editorial theme)
├── app.js        ← Filter, sort, paginate logic
├── data.js       ← Job listings (edit this to update jobs)
└── README.md
```

## Deploy Options

### Option 1 — GitHub Pages (free, recommended)

1. Create a new repository on GitHub
2. Push all files to the `main` branch
3. Go to **Settings → Pages**
4. Set **Source** to `Deploy from a branch` → `main` → `/ (root)`
5. Your site will be live at `https://yourusername.github.io/repo-name`

```bash
git init
git add .
git commit -m "Initial QA jobs board"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

### Option 2 — Netlify (drag & drop)

1. Go to [app.netlify.com](https://app.netlify.com)
2. Drag the entire `darya-jobs-board/` folder onto the deploy zone
3. Live instantly at a `*.netlify.app` URL
4. Optional: connect your GitHub repo for auto-deploys on push

### Option 3 — Vercel

```bash
npm i -g vercel   # install CLI once
vercel            # run from inside the project folder
```

### Option 4 — Any static host

Upload all 4 files (`index.html`, `styles.css`, `app.js`, `data.js`) to the root of any static hosting:
- AWS S3 + CloudFront
- Cloudflare Pages
- Firebase Hosting
- Surge.sh (`surge .`)

---

## Updating Job Listings

All job data lives in **`data.js`**. Each job entry is a plain JavaScript object:

```js
{
  fit:      5,           // 1–5 (5 = strong match to Darya's profile)
  company:  "Acme Co",
  role:     "Senior QA Engineer",
  domain:   "Health",   // Health | eCommerce | SaaS | Fintech | Tech | Media
  work:     "Remote",   // Remote | Hybrid | Onsite
  salLow:   110,        // salary in $k (used for sort)
  salHigh:  140,
  salLabel: "$110k–$140k",
  posted:   "Jun 5 2026",
  url:      "https://jobs.example.com/apply",
  isNew:    true        // optional — shows red NEW badge
}
```

To add a job: append an entry to the `JOBS` array.  
To remove: delete the entry.  
To edit: modify the fields directly.

No build step needed — just save and reload.

---

## Features

- ✅ **Search** — full-text across company, role, domain, work type
- ✅ **Filter** — by fit level, work type, domain
- ✅ **Sort** — click any column header (fit, company, role, salary, domain, work)
- ✅ **Pagination** — 20 per page with smart page number display
- ✅ **Live stats** — updates as filters change
- ✅ **Responsive** — mobile-friendly layout
- ✅ **Accessible** — ARIA labels, keyboard navigation, screen reader support
- ✅ **Print-safe** — hides controls, shows full table
- ✅ **Zero dependencies** — no npm, no bundler, no framework

---

## Customisation

### Change colors / fonts
Edit the CSS variables at the top of `styles.css`:
```css
:root {
  --bg:      #0d0f12;   /* page background */
  --accent:  #4ade80;   /* green accent */
  --blue:    #60a5fa;   /* link / hybrid badge */
  /* ... */
}
```

### Change jobs per page
In `app.js`, line 8:
```js
const PER_PAGE = 20;  // change to any number
```

### Add a new domain
1. Add the domain string to a job entry's `domain` field in `data.js`
2. Add a CSS class in `styles.css` (copy an existing `.badge--*` rule)
3. Add the mapping in `app.js` inside the `DOMAIN_CLASS` object

---

## Browser Support

Chrome 90+, Firefox 88+, Safari 14+, Edge 90+.  
No polyfills needed for modern browsers.
