# Nandini Chaudhary — Product Portfolio

The source for [nandini.cc](https://nandini.cc), a fast, accessible portfolio for product manager Nandini Chaudhary.

The portfolio presents Nandini as a product manager whose work transfers across domains. Her experience spans financial services, hiring technology, and healthcare research.

## Project principles

- Recruiters should be able to reach selected work, About, contact details, and the downloadable résumé without learning the interface.
- Case studies distinguish ownership, evidence, decisions, outcomes, and limitations.
- Visuals and restrained motion should clarify the work rather than decorate it.
- The core site must remain readable and navigable when JavaScript is unavailable.
- Mobile is a first-class layout, and mobile-only fixes must not regress the approved desktop design.
- Accessibility and security measures must not create gates, challenges, or inaccessible interaction patterns.

## Stack

This is a dependency-free static site:

- Semantic HTML
- Shared stylesheet `assets/site.css` plus `assets/explorations.css` on independent explorations
- One deferred script: `assets/site.js`
- Inline SVG diagrams generated or animated with local code
- Vercel hosting configured by `vercel.json`
- Cloudflare DNS in DNS-only mode

There is no framework, package manager, build step, backend, form handler, analytics service, cookie, or third-party runtime script.

## Repository structure

```text
.
├── index.html                         Homepage and selected work
├── about.html                         Product-manager narrative
├── 404.html                           Static error page
├── work/
│   ├── finding-the-real-problem.html
│   ├── building-hirelyst.html
│   └── designing-inside-constraints.html
├── assets/
│   ├── site.css                       Design system and responsive layout
│   ├── site.js                        Reveals, diagrams, line progress, pet
│   └── Nandini-Chaudhary-Resume.pdf  Public downloadable résumé
├── vercel.json                        Routes, caching, and security headers
├── robots.txt
└── AGENTS.md                          Maintenance guidance for future agents
```

## Local preview

From the repository root:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`.

No installation or build command is required. Avoid judging all behavior from `file://` URLs because browser storage and origin behavior can differ.

## Pages and navigation

The homepage contains the positioning, selected work, evidence, experience, product practice, and contact sections. Each case study has previous/next navigation. On mobile, the compact header intentionally keeps these recruiter-critical routes visible:

- Work
- About
- Résumé

Experience remains directly available within the homepage flow.

The homepage marks the current Work or Experience section as you scroll.
Longer detail pages use the header rule to indicate reading progress.
Contact actions on Home and About offer Copy email when the Clipboard API
is available. The original email link works independently. If copying is
blocked, the address appears for manual selection.

## Visual language

The interface uses an editorial, evidence-led design language:

- Warm paper background
- Black typography with teal signals
- Thin rules, a continuous progress line, and connected station dots
- Monospaced metadata and labels
- Rounded evidence cards
- Minimal diagrams whose animation communicates convergence, constraints, or progression

Shared color, spacing, typography, and layout tokens live at the beginning of `assets/site.css`.

Animations activate when their containing `.viz` enters the viewport. `prefers-reduced-motion` reveals information without motion. Never make animation necessary to understand a case study.

## Pixel companion

The pixel unicorn is an optional ambient interaction created in `assets/site.js` and styled in `assets/site.css`.

- It wanders, rests, notices sections, reacts to taps, and can be dragged.
- Five quick taps make it leave for the current browser-tab session.
- A small teal star in the footer recalls it with one tap.
- Five quick clicks on the Nandini brand are a secondary recall easter egg.
- It is keyboard accessible and nonessential.
- Automatic movement is disabled for reduced-motion users.

The pet walks in the desktop margin. At widths up to 1160px and on
explorations it walks below the footer text so it cannot cover controls.
Dragging stays within the same area. Check that ordinary brand clicks still
navigate home while the pet is hidden and that recall preserves scroll position.

## Résumé workflow

The editable résumé source is stored outside this public repository:

```text
/Users/hritik/Library/Mobile Documents/com~apple~CloudDocs/Resumes/Nandini_Resume.tex
```

Its rendered source PDF is:

```text
/Users/hritik/Library/Mobile Documents/com~apple~CloudDocs/Resumes/Nandini_Resume.pdf
```

The résumé currently includes `nandini.cc`. After editing the TeX source:

```bash
cd "/Users/hritik/Library/Mobile Documents/com~apple~CloudDocs/Resumes"
tectonic Nandini_Resume.tex
cp Nandini_Resume.pdf "/Users/hritik/Workspace/portfolio-nandini/assets/Nandini-Chaudhary-Resume.pdf"
```

Confirm the result remains one page and verify that the website download link returns the updated PDF.

## Cache versions

HTML files append a query version to shared assets, for example:

```html
<link rel="stylesheet" href="assets/site.css?v=11">
<script src="assets/site.js?v=11" defer></script>
```

When changing CSS or JavaScript, increment the same version consistently in every HTML page. The 404 page loads CSS only. This avoids stale Safari and Vercel browser caches.

## Accessibility

Preserve these behaviors:

- Semantic landmarks and heading order
- A keyboard-visible skip link
- Visible focus treatment
- At least 44px touch targets for primary mobile navigation and actions
- Useful accessible names for diagrams and controls
- Full content availability without JavaScript
- `prefers-reduced-motion` support
- No essential information conveyed only through color, animation, or the unicorn
- Work, About, and Résumé remain visible in the mobile header

## Security and privacy

The site has a small attack surface because it is static and has no authentication, database, submissions, or third-party scripts. `vercel.json` supplies CSP, HSTS, MIME-sniffing, clickjacking, referrer, opener, and browser-permission protections.

Do not add CAPTCHAs, login gates, aggressive bot challenges, geographic restrictions, or scripts that prevent ordinary visitors and assistive technology from reaching the portfolio. The public résumé intentionally exposes the contact details it contains; treat changes to those details as a privacy decision.

## Verification checklist

Before pushing a change:

```bash
git diff --check
node -e "new Function(require('fs').readFileSync('assets/site.js','utf8')); JSON.parse(require('fs').readFileSync('vercel.json','utf8'))"
```

Also verify:

- Homepage, About, all three case studies, and 404 page
- Mobile header at narrow-phone widths
- No horizontal scrolling or clipped copy
- Connected line and station dots on iPhone Safari
- Case-study animation visibility in Safari and Chrome
- Résumé download
- Keyboard navigation and reduced-motion behavior, including a live preference change
- Email copy success and clipboard denial on Home and About
- Diagram labels at 320px and static diagram content with JavaScript disabled
- Previous and next case-study links

Headless Chrome on macOS enforces a roughly 500px minimum internal viewport even when a narrower screenshot width is requested. Use a real responsive browser mode or physical iPhone for final sub-500px validation.

## Deployment

Repository: [hritikchaudhary/portfolio-nandini](https://github.com/hritikchaudhary/portfolio-nandini)

Production deploys automatically from the `main` branch through Vercel. No framework preset, build command, or output-directory override is required.

Domains:

- `nandini.cc` redirects permanently to `www.nandini.cc`
- `www.nandini.cc` serves production
- Cloudflare records should remain DNS-only while Vercel verifies and manages the deployment certificate

After pushing, confirm the new asset version and response headers on the live domain.

## Independent product explorations

These are stand-alone, direct-link pages. Keep them out of selected work,
case navigation and sitemaps. **The repo and URLs are public. Noindex is
not privacy protection.** Keep recruiter names, correspondence, confidential
details and sensitive assets out of files, comments, filenames and git history.
Use only approved public material. Get approval before publishing a real page.

Copy the fictional example from the repository root, substituting a lowercase
company and topic for the example slug.

```sh
cp explorations/loopfern-missed-connections.html explorations/company-topic.html
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/explorations/company-topic.html` locally.
Vercel clean URLs serve `/explorations/company-topic`. Keep both the robots
meta tag and the route-specific X-Robots-Tag in vercel.json. Allow crawling
so crawlers can read them. The Python server does not emulate Vercel headers.

### Content schema

HTML is the source of truth. Edit these slots directly, with no build or
client-side rendering. The fictional app illustrates a public industry rule.
It makes no claims about an existing product.

| Slot | Required content |
| --- | --- |
| Head, brief and footer | Replace title, description, company, question and context. Clearly state independent exploration, no affiliation and no shipped work. Remove fictional labels only for a real subject. |
| Evidence | Pair each observable product or business fact with a dated, descriptive link to a primary public source. Keep inference separate. |
| Hypothesis | Name the customer, friction, plausible cause, assumptions and what would disprove them. |
| Journey and proposal | Map the actual decision in an ordered list. Replace the ticket figure with a subject-specific wireframe or diagram. Show the failure path. A queue might need a triage view, a marketplace a two-sided handoff. |
| Scope | Prioritize the smallest useful loop, explain what waits and why, and specify edge cases. |
| Test | Define the comparison, population, denominator, guardrails and decision rule. Never invent baselines, targets or outcomes. |
| Related work | Explain the connection to a verified case study and preserve the résumé download. |

Reuse site.css and site.js. Keep exploration styles in assets/explorations.css.
Scope a new figure under its own class, leaving the sample's ticket rules intact.
Update the exploration stylesheet query version on all explorations when it changes.
Include these pages in shared asset version bumps. Before sharing, run the
verification checklist above, test both diagram states without JS and inspect
the clean URL for noindex and the existing security headers on an approved preview.
