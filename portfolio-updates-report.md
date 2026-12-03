# Portfolio Updates Report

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

**Commits**: see git log for this run's commit (recorded below after push).
**Deployment**: not verified (Vercel auth required). Live URLs returned HTTP 200 before this push.
