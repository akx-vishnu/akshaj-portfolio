<div align="center">

# Akshaj V Nair

**AI Product Engineer · Forward Deployed Engineer · Full Stack Developer**

### [akshajvnair.vercel.app](https://akshajvnair.vercel.app)

[![Live site](https://img.shields.io/badge/live-akshajvnair.vercel.app-0ea5e9?style=flat-square&logo=vercel&logoColor=white)](https://akshajvnair.vercel.app)
![No build step](https://img.shields.io/badge/build_step-none-111111?style=flat-square)
![Vanilla JS](https://img.shields.io/badge/vanilla-JS-f7df1e?style=flat-square&logo=javascript&logoColor=black)

[![Portfolio preview](assets/og-v4.jpg)](https://akshajvnair.vercel.app)

</div>

## About

My personal portfolio: projects, experience, open source contributions, certifications and research, on a single fast page.

- Scroll driven hero written in raw WebGL: a 3D laptop that breaks into particles, spins as a globe and reassembles
- Plain HTML, CSS and JavaScript, with no framework and no dependencies
- All content lives in one file, [`data.js`](data.js), and is written into the page at deploy time, so it reads fine without JavaScript
- Dark and light themes, with reduced motion support

## Run locally

```bash
git clone https://github.com/akx-vishnu/akshaj-portfolio.git
cd akshaj-portfolio
node build.js
npx serve dist
```

## Structure

| File | Purpose |
|---|---|
| [`index.html`](index.html) | Page markup and meta tags |
| [`data.js`](data.js) | All site content |
| [`render.js`](render.js) | Turns the content into HTML |
| [`build.js`](build.js) | Builds `dist/`: full page, structured data, sitemap, `llms.txt` |
| [`main.js`](main.js) | Interactions |
| [`resume.html`](resume.html) | Résumé page; `node tools/resume-pdf.js` prints it to the PDF |
| [`scene.js`](scene.js) | WebGL hero scene |
| [`styles.css`](styles.css) | Layout and themes |
| `assets/` | Images and project screenshots |

Every push to `main` deploys to Vercel.

## Contact

[Portfolio](https://akshajvnair.vercel.app) · [GitHub](https://github.com/akx-vishnu) · [LinkedIn](https://in.linkedin.com/in/akx-vishnu)
