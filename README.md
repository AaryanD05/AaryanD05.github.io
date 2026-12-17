# AaryanD05.github.io

My personal portfolio, built with [Astro](https://astro.build) and deployed to GitHub Pages.

Live at **https://aaryand05.github.io** once the deploy workflow has run.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## How it's organised

```
src/
  layouts/Base.astro       page shell: fonts, header, footer, accent colour
  components/Header.astro  nav shared by every page
  components/Footer.astro  contact links shared by every page
  data/site.ts             email, LinkedIn and CV path, in one place
  styles/global.css        shared design language (motion, tiles, tables)
  pages/index.astro        homepage
  pages/projects.astro     project archive with the All / Digital / Physical filter
  pages/work/*.astro       one case study per project
public/images/             every image used on the site
```

Each case study page sets its own accent colour through `Base`. To add a project, copy an existing page in `src/pages/work/`, change the content, then add a card to `projects.astro` (and to the homepage if it belongs there).

## Still to add

- CV: `public/Aaryan_Dwivedi_CV.pdf`. To update it, export a new PDF from Canva and replace this file (same name).
- Capsule screenshots: the featured homepage tile and the case study use placeholders.
- SimHUD: the portrait video and the G29 stand render.
- Coil: the HTML mechanism simulation.
- Latent: three phone screenshots.

Placeholders are the blocks with a dashed border or a short grey label.

## Deploying

`.github/workflows/deploy.yml` builds and deploys on every push to `main`. In the repo's settings, GitHub Pages needs its source set to **GitHub Actions** (one time).
