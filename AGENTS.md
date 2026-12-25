# Repository guidance for coding agents

This file applies to the entire repository. Read `README.md` before making changes.

## Product intent

This is Nandini Chaudhary's product-manager portfolio. Do not position her as only a fintech PM. Financial services is part of her experience and the portfolio should demonstrate transferable product skills across research, zero-to-one strategy, systems thinking, delivery, and consumer or B2B products.

Recruiter access is the primary UX requirement. Work, About, contact information, case-study navigation, and the résumé must remain direct and obvious.

## Technical boundaries

- Keep the project dependency-free and statically deployable unless the user explicitly requests a stack change.
- Preserve progressive enhancement: content and navigation must work without JavaScript.
- Do not introduce third-party scripts, trackers, remote fonts, cookies, forms, authentication, or external APIs without explicit approval.
- Reuse `assets/site.css` and `assets/site.js`; avoid page-specific duplication.
- Keep security headers in `vercel.json` compatible with the static site, résumé download, accessibility tools, and ordinary browsers.
- Preserve unrelated user changes in a dirty working tree.

## Content rules

- Do not invent metrics, scope, employers, quotes, or outcomes.
- Treat the latest résumé and existing case studies as factual sources.
- Clearly distinguish Nandini's direct ownership from team outcomes.
- Preserve disclosed limitations and abstracted customer or employer-sensitive details.
- Keep case studies capability-led rather than industry-led.
- Prefer concise evidence and meaningful visuals over long explanatory copy.

## Design and responsive rules

- Desktop is approved. Mobile-only requests should stay inside mobile media queries unless a shared defect genuinely requires a base-rule correction.
- Test changes across the homepage, About page, and all case studies.
- Preserve the warm-paper, black, teal, rule-line, and monospaced-metadata visual system.
- Maintain the continuous mobile timeline: the spine and every station dot must share the same coordinate system.
- Grid and flex children must be allowed to shrink; do not reintroduce horizontal overflow.
- Keep Work, About, and Résumé visible in the mobile header. Experience may remain in the homepage flow.
- Keep touch targets approximately 44px or larger.
- Diagrams should communicate an actual relationship and remain legible without their animation.
- Trigger case animations from the `.viz` container, not before the visualization itself is visible.
- Honor `prefers-reduced-motion` and retain visible keyboard focus.

## Pixel unicorn

The unicorn is an optional ambient companion, not a game or content gate.

- It may wander, rest, react, and be dragged.
- Five quick taps hide it for the tab session through `sessionStorage`.
- The footer star must provide an easy one-tap recall path.
- Five quick brand clicks remain a secondary secret recall route.
- It must remain nonessential, keyboard accessible, reduced-motion aware, and clear of navigation and calls to action.
- Do not replace it with a modal, panel, meters, activation sequence, game, or persistent account-like state.

## Résumé source of truth

The editable source is outside the repository:

```text
/Users/hritik/Library/Mobile Documents/com~apple~CloudDocs/Resumes/Nandini_Resume.tex
```

Compile it there, verify a one-page PDF, and copy the result to:

```text
assets/Nandini-Chaudhary-Resume.pdf
```

The website asset is the public download. Preserve the `nandini.cc` link in the TeX résumé.

## Asset cache busting

After changing `assets/site.css` or `assets/site.js`, increment their shared `?v=` value in all HTML files. Keep CSS and JavaScript versions aligned; `404.html` references CSS only.

## Required checks

At minimum, run:

```bash
git diff --check
node -e "new Function(require('fs').readFileSync('assets/site.js','utf8')); JSON.parse(require('fs').readFileSync('vercel.json','utf8'))"
```

Inspect mobile and desktop renders when layout or motion changes. For narrow mobile validation, use responsive browser mode or a physical iPhone; headless Chrome on macOS has an approximately 500px minimum internal viewport.

Check that:

- Internal links resolve.
- The résumé downloads.
- Mobile navigation exposes Work, About, and Résumé.
- There is no horizontal scrolling or clipped text.
- The timeline line and dots connect.
- Motion starts when visible and reduced-motion behavior is static.
- The site remains useful with JavaScript disabled.

## Git and deployment

- Primary branch: `main`
- Remote: `git@github.com:hritikchaudhary/portfolio-nandini.git`
- Vercel deploys automatically after a push to `main`.
- Production domain: `https://www.nandini.cc` with `https://nandini.cc` redirecting to it.
- Cloudflare should remain DNS-only for the Vercel CNAME records.

Do not claim a change is live until the pushed asset or page is observable on the production domain.
