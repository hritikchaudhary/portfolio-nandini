# Nandini Chaudhary — Product Portfolio

The source for [nandini.cc](https://nandini.cc), a fast, accessible portfolio for product manager Nandini Chaudhary.

The portfolio presents Nandini as a product manager whose work transfers across domains. Financial services is her current context, not the boundary of her experience or positioning.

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
- One shared stylesheet: `assets/site.css`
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

The pet must never obscure navigation, calls to action, or case-study content.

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
pdflatex -interaction=nonstopmode -halt-on-error Nandini_Resume.tex
cp Nandini_Resume.pdf "/Users/hritik/Workspace/portfolio-nandini/assets/Nandini-Chaudhary-Resume.pdf"
```

Confirm the result remains one page and verify that the website download link returns the updated PDF.

## Cache versions

HTML files append a query version to shared assets, for example:

```html
<link rel="stylesheet" href="assets/site.css?v=10">
<script src="assets/site.js?v=10" defer></script>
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
- Keyboard navigation and reduced-motion behavior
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
