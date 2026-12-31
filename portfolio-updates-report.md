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

## 2026-12-04 (run 3) — daily-portfolio-maintenance-2

**Checked**
- Public repos for akx-vishnu via GitHub REST API (gh CLI not installed). 14 public non-fork repos, all with descriptions except `akshaj-site-concepts` and `suthspark`.
- All links in `data.js` checked: GitHub repo links, live sites, social links. All HTTP 200 except:
  - `github.com/akx-vishnu/qutymom`: 404 (not in the public repo list; may be private or deleted). Live site qutymom.com is 200.
  - LinkedIn returned 999 (bot block, not a broken link).

**Changes**
- `data.js`: DevWrapped tags updated to React, TypeScript, Vite (per repo description).

**For your attention**
- Verify `qutymom` repo: if deleted or private, the GitHub link on the QutyMom card should be removed or updated. Not changed (unverified).
- `EcoScan-AI` repo homepage `ecoscan-ai-two.vercel.app` returns 404; not linked on the site, so no change.
- Public, described, not on site: `EmotionDetection`, `salgo-furniture-factory-official`, `Text2Reel2.0`. Left out; add only if you want them featured.
- Vercel plugin still needs authorization (`/mcp`); deployment verified via HTTP fetch instead.
- `github-sync.json` refreshed (untracked, not committed).

**Commits**: 322b2b0 (pushed to main).
**Deployment**: https://akshajvnair-dev.vercel.app/data.js serves the new tags; homepage HTTP 200.

## 2026-12-03 (IST, scheduled run) — blocked

**Checked**: Nothing could be verified. The egress proxy returned 403 for the GitHub user-repos API (sessions are limited to repository-scoped endpoints), github.com, the live Vercel sites, qutymom.com and the social links.

**Changes**: None.

**For your attention**
- This session's network policy blocks the access the maintenance task needs. Allow api.github.com/users/*, github.com, *.vercel.app, qutymom.com or use an unrestricted environment.
- No repo comparison, link check or deployment verification was done.

**Commits**: see git log (report only). **Deployment**: n/a.

## 2026-12-03 (IST, scheduled run, 2nd) — partial

**Checked**: Live sites and social links (all 200; LinkedIn 999 = bot block). Homepage 200. GitHub user-repos API and github.com repo links return 403 from this session's proxy, so the repo comparison and GitHub link check could not be done.

**Changes**: None.

**For your attention**
- GitHub access is restricted to repository-scoped endpoints; the repo list for akx-vishnu cannot be fetched from this environment.

**Commits**: report only. **Deployment**: n/a (no content change).

## 2026-12-04 (run 4) — daily-portfolio-maintenance-2 (scheduled)

**Checked**
- Public repos for akx-vishnu via GitHub REST API (API access restored this run). 21 non-fork repos; forks and `akx-vishnu` profile repo skipped.
- Repo descriptions and homepages compared with `data.js`. No stale claims found; `hirekit` is now public and its description matches the card.
- Links in `data.js` checked: all project live sites and GitHub repo links return HTTP 200. `github.com/akx-vishnu/qutymom` is 404 (no card link points to it, so no change).

**Changes**
- None to the site. `github-sync.json` refreshed (untracked, not committed).

**For your attention**
- Public, described, not on site: `EmotionDetection`, `salgo-furniture-factory-official`, `Text2Reel2.0`. Left out pending your decision.
- `EcoScan-AI` repo homepage `ecoscan-ai-two.vercel.app` returns 404; the site uses the repo link only, so no change.

**Commits**: report only.
**Deployment**: n/a (no site content change).

## 2026-12-09 (run 5) — daily-portfolio-maintenance-2 (scheduled)

**Checked**
- `git pull` on main: already up to date.
- Public non-fork repos for akx-vishnu via GitHub REST API: 21 total. Descriptions, homepages and stacks compared with `data.js`; no stale claims found.
- All `data.js` links returned HTTP 200 (project live sites, repo links, GitHub, Instagram, portfolio). LinkedIn returns 999 (bot block, not a broken link).

**Changes**
- None to the site. `github-sync.json` refreshed (untracked, not committed).

**For your attention**
- Public, described, not on site (left out pending your decision): `EmotionDetection`, `salgo-furniture-factory-official`, `Text2Reel2.0`, `akshaj-site-concepts`.
- HireKit has two live URLs that both return 200: `hirekit-jade.vercel.app` (used on site) and `hirekit-akshaj.vercel.app` (repo homepage). No change made.

**Commits**: report only.
**Deployment**: n/a (no site content change).

## 2026-12-09 (run 6) — daily-portfolio-maintenance-2 (scheduled)

**Checked**
- `git pull` on main: already up to date.
- Public non-fork repos for akx-vishnu via GitHub REST API: 27 total. Compared with `data.js`; descriptions, homepages and stacks match.
- `data.js` links: all HTTP 200 except none broken (LinkedIn returns 999, a bot block). `ecoscan-ai-two.vercel.app` (repo homepage only, not in site) returns 404.

**Changes**
- Added project **MCP Studio** to `data.js` (public repo with README and description; live site `mcp-studio-akshaj.vercel.app` returns 200). Badge "In Progress" because the README says "in progress / not yet deployed", which conflicts with the live site.
- Not added: `EmotionDetection` (course-template project, no live link); `Text2Reel2.0` (no homepage, no README review yet).
- `github-sync.json` refreshed (untracked, not committed).

**For your attention**
- Public, described, not on site (pending your decision): `EmotionDetection`, `salgo-furniture-factory-official`, `Text2Reel2.0`, `akshaj-site-concepts` (no description).
- MCP Studio README still says "Not yet deployed"; update the repo README if the badge should change.
- HireKit: `hirekit-jade.vercel.app` (on site) and `hirekit-akshaj.vercel.app` (repo homepage) both return 200. No change.

**Commits**: 382baa5 (data.js, pushed to main).
**Deployment**: verified; live `data.js` at https://akshajvnair-dev.vercel.app contains MCP Studio, site returns HTTP 200.

## 2026-12-13 03:00 IST: portfolio maintenance (scheduled)

Missed run: the previous entry was 2026-12-09.

**Sources**: GitHub ok (public repos and merged PRs), LinkedIn ok (read only), resume ok, showcase report ok, open-source report ok.

**Content**
- All 8 shipped showcase projects are already on the site. No project added or removed.
- 26 merged PRs across 6 projects now listed (GitHub count; the local open-source report says 25).
- Removed long dashes from site copy.

**UI**
- New "Open source" section with a card per project and expandable PR links, plus nav, command palette and terminal (`oss`) entries.
- "Merged open-source PRs" stat replaces the Class XII CS score (still shown under Education).

**Checks**: 37 links ok (LinkedIn answers 999, a bot block). Local and live renders at 1440, 1024 and 390: no console errors, no horizontal overflow. Live home 200, resume URL 200 as PDF.

**Needs attention**
- Six pushed commits carry AI attribution trailers: f090092, 0674657, 874868a, 925eb9d, 470718c, 903beec. History was not rewritten.
- Runs have been missed twice recently: set Windows sleep to Never while plugged in, and keep the Claude app and Edge open.
- Still not listed, pending your decision: EmotionDetection, salgo-furniture-factory-official, Text2Reel2.0.

**Commit**: 69114a5, deployed and verified. Resume sync: career copy already identical, job-applications copy overwritten from the repo file.

## 2026-12-25 02:40 IST: portfolio maintenance (scheduled)

Missed run: previous entry was 2026-12-13 (12 days).

**Sources**: GitHub ok, showcase report ok, open-source report ok. LinkedIn not re-read this run (carry-over). Resume unchanged.

**Content**
- Added HookDoctor and PhantomPkg (repos public, live URLs 200, screenshots from README docs).
- Projects shipped stat 12 to 14. Added merged PR Aletheore #2088; merged-PR count now 40 (matches GitHub and the OSS report).

**UI**: floating back-to-top button (appears after 1.5 screens, keyboard accessible, respects reduced motion).

**Checks**: all data.js links 200 (LinkedIn excluded). Live home 200, resume URL 200 as PDF, no console errors. Note: akshajvnair-dev.vercel.app 308-redirects to akshajvnair.vercel.app (existing setup).

**Needs attention**
- Six pushed commits carry AI trailers (see 2026-12-13). Not rewritten.
- Still unlisted: EmotionDetection, salgo-furniture-factory-official, Text2Reel2.0, rd-relay, promptaashan (no decision).
- No desktop/mobile screenshot review this run (carry-over).

**Commit**: 9d556bf, deployed and verified. Resume sync: copies checked.

**Update 2026-12-25 (user instructions)**: main history on GitHub has no AI trailers (checked all commits). The six hashes listed on 2026-12-13 no longer sit in main; GitHub still serves them by hash as orphaned objects only. Do not list archived repos (private repos are not excluded by this rule), salgo-furniture-factory-official (deleted from GitHub), or promptaashan (personal twin identity, never a project). Sleep and missed-run advice is no longer wanted.

## 2026-12-26 02:15 IST: portfolio maintenance (manual run, "runnow" overrode the 36-hour guard)

**Sources**: GitHub ok (40 merged PRs, matches OSS report), showcase report ok, OSS report ok. LinkedIn not re-read (carry-over). Resume unchanged.

**Content**: Added Slotwise (project 15; repo public, live URL 200, screenshot from its marketing shots). Projects shipped stat 14 to 15. No other changes.

**UI**: CSS-only reading progress bar at the top of the page (scroll-driven, hidden for reduced motion and unsupported browsers).

**Checks**: local render: no console errors, no horizontal overflow. Live home 200 with Slotwise present, resume URL 200 as PDF, screenshot 200. Desktop and mobile screenshot review not done (carry-over).

**Needs attention**: still unlisted by decision: EmotionDetection, Text2Reel2.0, rd-relay.

**Commit**: 2237fa4 (no trailer), deployed and verified. Resume sync: career and job-applications copies differed from the repo file and were overwritten.

**Update 2026-12-26 (user instructions)**: added StockForge (repo private, so no code link; screenshot cropped from its README image). Projects shipped stat 15 to 16. Removed the floating back-to-top button and the theme switch popup; do not bring them back.
- Open source section is now an orbit of projects around the merged total (order comes from the optional `stars` in data.js; stars under 100 are not shown). A new project without `stars` still works and sits in the outer orbit.
- Certifications are now a fan of cards with topic filters. Give each new certificate a `topic` in data.js (AI & prompting, Programming, Web & mobile, Business tools or Security); without one it goes under "More". The site opens in the light theme, then remembers the choice made with the theme button.

## 2026-12-27 13:20 IST: portfolio maintenance (manual run, "run now" overrode the 36-hour guard)
**Sources**: GitHub ok (merged PRs 40, matches oss-report), showcase report ok, LinkedIn not opened this run (carry-over).
**Content**: added Chasely (shipped 2026-12-26, repo public, live URL 200, screenshot from its marketing shots). Projects shipped stat 16 to 17. Fixed stale share-card text in index.html (24 projects and 39 PRs to 17 and 40).
**UI**: smooth anchor offset under the sticky nav (scroll-padding) and balanced paragraph wrapping.
**Checks**: live home 200, resume URL 200 as PDF, Chasely screenshot 200, no console errors. Desktop/mobile screenshot review not done (headless capture blank behind intro animation).
**Needs attention**: still unlisted by decision: EmotionDetection, Text2Reel2.0, rd-relay.
**Commit**: b6a258f (no trailer), deployed.

## 2026-12-29 02:50 IST: portfolio maintenance
**Sources**: GitHub ok (43 merged PRs, matches oss-report), showcase report ok. LinkedIn not opened this run (carry-over).
**Content**: added QuoteFox and Fixdesk (repos public, live URLs 200, screenshots from their marketing shots). Projects shipped stat 17 to 19. Added merged PRs: academic-commercialization-agent #1467 and #1468, mirabase #579 (count 40 to 43). Updated share-card text.
**UI**: visible focus ring on the skip link and no mobile tap flash on links and buttons.
**Checks**: all 61 data.js links 200 (LinkedIn excluded).
**Needs attention**: still unlisted by decision: EmotionDetection, Text2Reel2.0, rd-relay. No desktop/mobile screenshot review (carry-over).

## 2026-12-31 08:30 IST: portfolio maintenance
**Sources**: GitHub ok (46 merged PRs; oss-report says 45, GitHub value used), showcase report ok. LinkedIn not opened this run (carry-over).
**Content**: added StockNudge (shipped 2026-12-30, repo public, live URL 200, screenshot from its marketing shots). Projects shipped stat 19 to 20. Added merged PRs academic-commercialization-agent #1753, #1557, #1552 (count 43 to 46). Updated share-card text.
**UI**: dark/light theme-color meta for browser chrome, text selection color, image max-width guard.
**Checks**: live home 200 (redirects to akshajvnair.vercel.app), resume URL 200 as PDF, new screenshot 200, no console errors. Desktop/mobile screenshot review not done (carry-over).
**Needs attention**: still unlisted by decision: EmotionDetection, Text2Reel2.0, rd-relay. Missed-run check: last run 53 h ago, not missed.
**Commit**: cc79e23 (no trailer), deployed. Resume copies in sync.
