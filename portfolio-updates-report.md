# Portfolio Updates Report

**Portfolio:** https://akshajvnair-dev.vercel.app

## 2026-12-04 — daily-portfolio-maintenance

**Checked**
- Public GitHub repos for akx-vishnu (via GitHub REST API; `gh` CLI not installed on this machine).
- Site content in `data.js` against the resume PDF and repo homepages.
- Live URLs: akshajvnair-dev.vercel.app, hirekit-jade.vercel.app, devwrapped-akshaj.vercel.app (all HTTP 200).

**Changes**
- `data.js`: Portfolio social link corrected from `akshajvnair.vercel.app` to `akshajvnair-dev.vercel.app` (matches resume and live site).
- `data.js`: Added verified public projects missing from the site: HireKit (`hirekit`) and DevWrapped (`devwrapped`).

**Not changed / for your attention**
- Vercel MCP plugin is not authorized (`/mcp` needed), so deployment status could not be verified via Vercel tools.
- `data.js` project "Personal Portfolio (v1)" links to `akshajvnair.vercel.app`, which is the repo's own homepage; left as-is.
- Not added: `suthspark` (previously marked unsuitable), `akshaj-site-concepts` (no description), forks, `akshaj-portfolio` (this site's old repo).
- `github-sync.json` is untracked; not committed.

**Commits**: bb18136 (pushed to main).
**Deployment**: not verified (Vercel auth required). Live URLs returned HTTP 200 before this push.

## 2026-12-04 (run 2) — daily-portfolio-maintenance

**Checked**
- Public repos for akx-vishnu via GitHub REST API (gh CLI not installed). Site `data.js` covers all non-fork public repos except `EmotionDetection` and `salgo-furniture-factory-official`.
- Live URLs: akshajvnair-dev, hirekit-jade, devwrapped-akshaj all HTTP 200.

**Changes**
- None. Content left as-is.

**For your attention**
- Not on site, public, verified: `EmotionDetection` (IBM course project, Flask + Watson NLP) and `salgo-furniture-factory-official` (furniture site, React/Vite). Add only if you want them featured.
- `github-sync.json` is stale: lists 8 repos and omits many public repos seen via API. Left untouched (untracked).
- Vercel plugin still unauthorized (`/mcp`); no deployment made, so no deployment verification needed.

**Commits**: none.
