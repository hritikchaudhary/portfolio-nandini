"""Validate Nandini's portable portfolio without network access. Python 3.10+."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
from xml.etree import ElementTree
import json, re, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'dist'
source = ROOT / 'resume/resume.json'
if not source.exists():
    sys.exit('Restore the approved private resume/ folder as described in README.md for full verification.')
CV = json.loads(source.read_text(encoding='utf-8'))
PDF = PUBLIC / 'assets/Nandini-Chaudhary-Resume.pdf'
HOME = 'https://nandini.cc/'
PARTNER = 'https://hritik.cc/'
APPROVED = {url for _, url in CV['links']}
LEGACY_EXTERNAL = {
    'https://www.nationalrail.co.uk/travel-information/changing-trains/',
    'https://www.keemakr.ai/',
}
EXPECTED = {'index.html', 'about.html', '404.html', 'work/finding-the-real-problem.html',
            'work/building-hirelyst.html', 'work/testing-the-editor.html', 'work/designing-inside-constraints.html'}
errors, docs, links, all_external = [], {}, [], []
download_count = 0

def check(ok, message):
    if not ok:
        errors.append(str(message))

def resolve(src, path):
    path = unquote(path)
    if not path:
        return src
    target = (PUBLIC / path.lstrip('/') if path.startswith('/') else src.parent / path).resolve()
    if target.is_dir():
        target = target / 'index.html'
    # Static hosts configured with clean URLs serve foo.html at /foo.
    if not target.exists() and not Path(path).suffix:
        candidate = target.with_suffix('.html')
        if candidate.is_file():
            target = candidate
    check(target == PUBLIC or PUBLIC in target.parents, f'Path outside dist: {src} -> {path}')
    return target

class Page(HTMLParser):
    def __init__(self, src):
        super().__init__()
        self.src, self.ids, self.a11y = src, set(), []
        self.h1 = self.title = self.downloads = 0
        self.mail = self.linkedin = False
        self.noindex = False
        self.canonicals = []
        self.social_urls = []
        self.social_images = []
        self.feed(src.read_text(encoding='utf-8'))
        self.close()
    def add_url(self, tag, field, url, attrs):
        global download_count
        if not url:
            check(False, f'{self.src}: empty {field}')
            return
        bits = urlsplit(url)
        if bits.scheme or bits.netloc:
            all_external.append((self.src, tag, url))
            if url in APPROVED:
                self.mail |= bits.scheme == 'mailto'
                self.linkedin |= 'linkedin.com' in bits.netloc
            return
        target = resolve(self.src, bits.path)
        links.append((self.src, target, unquote(bits.fragment)))
        if target == PDF:
            check(tag == 'a' and 'download' in attrs, f'{self.src}: résumé link needs download attribute')
            self.downloads += 1
            download_count += 1
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            check(a['id'] not in self.ids, f'{self.src}: duplicate ID {a["id"]}')
            self.ids.add(a['id'])
        if tag == 'h1': self.h1 += 1
        if tag == 'title': self.title += 1
        if tag == 'meta' and a.get('name', '').lower() == 'robots' and 'noindex' in a.get('content', '').lower():
            self.noindex = True
        if tag == 'meta' and a.get('property') == 'og:url':
            self.social_urls.append(a.get('content', ''))
        if tag == 'meta' and a.get('property') == 'og:image':
            self.social_images.append(a.get('content', ''))
        if tag == 'link' and 'canonical' in a.get('rel', '').lower().split():
            self.canonicals.append(a.get('href', ''))
        if tag == 'img':
            check({'alt','width','height'} <= a.keys(), f'{self.src}: image needs alt, width and height: {a}')
        if tag == 'script':
            check('src' in a, f'{self.src}: use local scripts')
        for field in ('aria-controls','aria-labelledby','aria-describedby'):
            self.a11y.extend(a.get(field, '').split())
        for field in ('src','href','poster'):
            if field in a:
                self.add_url(tag, field, a[field], a)
        if 'srcset' in a:
            for entry in a['srcset'].split(','):
                candidate = entry.strip().split()
                if candidate:
                    self.add_url(tag, 'srcset', candidate[0], a)

check(PUBLIC.is_dir(), 'Missing dist web root')
check((ROOT/'vercel.json').is_file(), 'Missing vercel.json')
if (ROOT/'vercel.json').is_file():
    try:
        config = json.loads((ROOT/'vercel.json').read_text(encoding='utf-8'))
        check(config.get('outputDirectory') == 'dist', 'Vercel outputDirectory must be dist')
        rules = json.dumps(config)
        check('/explorations/' in rules and 'noindex' in rules.lower(), 'Vercel must set noindex for explorations')
    except json.JSONDecodeError as exc:
        check(False, f'Invalid vercel.json: {exc}')

if PUBLIC.is_dir():
    actual_html = {p.relative_to(PUBLIC).as_posix() for p in PUBLIC.rglob('*.html')}
    check(EXPECTED <= actual_html, f'Missing expected pages: {EXPECTED-actual_html}')
    for src in sorted(PUBLIC.rglob('*')):
        check(not src.is_symlink(), f'Symlink in dist: {src.relative_to(PUBLIC)}')
        if not src.is_file(): continue
        check(src.suffix.lower() in {'.html','.js','.css','.woff','.woff2','.webp','.svg','.txt','.pdf','.jpg','.jpeg','.png','.ico','.xml'}, f'Unexpected public file: {src.relative_to(PUBLIC)}')
        if src.suffix.lower() == '.html':
            page = docs[src] = Page(src)
            check(page.h1 == page.title == 1, f'{src}: expected one h1 and one title')
            if src.name != '404.html' and src.parent.name != 'explorations':
                check(page.downloads > 0, f'{src}: missing résumé download link')
            if src.name != '404.html' and src.parent.name != 'explorations':
                check(page.mail and page.linkedin, f'{src}: missing email or LinkedIn link')
            if src.parent.name == 'explorations':
                check(page.noindex, f'{src}: exploration must have noindex meta')
        if src.suffix.lower() == '.css':
            css = src.read_text(encoding='utf-8')
            if 'legacy' not in src.parts and src.parent.name != 'explorations':
                check('prefers-reduced-motion' in css and ':focus-visible' in css, f'{src}: missing motion or focus support')
            for url in re.findall(r'url\(\s*["\']?([^\)"\']+)', css):
                if not url.startswith(('data:', 'http:', 'https:', '#')):
                    links.append((src, resolve(src, url), ''))
        if src.suffix.lower() == '.svg':
            try:
                svg = ElementTree.parse(src).getroot()
                if src.parent.name == 'decisions':
                    dims = '0 0 352 378' if src.stem.endswith('-small') else '0 0 860 306'
                    check(svg.get('viewBox') == dims, f'{src}: unexpected decision diagram viewBox')
                    check(svg.find('{*}title') is not None and svg.find('{*}desc') is not None, f'{src}: missing title or description')
            except ElementTree.ParseError as exc:
                check(False, f'{src}: invalid SVG: {exc}')
        if src.suffix.lower() == '.webp':
            check(src.read_bytes()[8:12] == b'WEBP', f'{src}: invalid WebP signature')
        if src.suffix.lower() in {'.html','.js','.css','.svg','.txt'}:
            t = src.read_text(encoding='utf-8')
            for bad in ('/Users/', '/workspace/', 'file://', 'obsidian://', 'libfile_', 'localhost:', '127.0.0.1', 'TODO'):
                check(bad.lower() not in t.lower(), f'{src}: public reference or placeholder {bad}')

# Validate absolute canonical URLs against clean public routes.
for path, page in docs.items():
    if path.name == '404.html' or path.parent == PUBLIC/'explorations': continue
    route = path.relative_to(PUBLIC).as_posix()
    route = '/' if route == 'index.html' else '/' + route[:-5]
    check(len(page.canonicals) == 1, f'{path.relative_to(PUBLIC)} needs one canonical URL')
    check(page.social_urls == page.canonicals, f'Shared URL should match the canonical URL on {route}')
    check(page.social_images == [HOME + 'social.jpg'], f'Wrong social preview URL on {route}')
    for canonical in page.canonicals:
        bits = urlsplit(canonical)
        check(bits.scheme == 'https' and bits.netloc == urlsplit(HOME).netloc and bits.path == route and not bits.query and not bits.fragment, f'Canonical URL must be absolute HTTPS for {route}: {canonical}')

# Every local reference, including in legacy resources and unlisted pages, must resolve.
for src, target, fragment in links:
    check(target.is_file(), f'{src}: broken local link or asset {target}')
    if fragment:
        check(target in docs and fragment in docs[target].ids, f'{src}: missing fragment #{fragment} in {target}')
for src, page in docs.items():
    check(set(page.a11y) <= page.ids, f'{src}: missing ARIA target {set(page.a11y)-page.ids}')

index = PUBLIC/'index.html'
if index in docs:
    home_text = index.read_text(encoding='utf-8')
    check(PARTNER in home_text, 'Homepage must link to Hritik portfolio')
    covers = set(re.findall(r'<a class="project [^"]+" href="(/work/[^"]+)"',home_text))
    check(covers == {'/'+path[:-5] for path in EXPECTED if path.startswith('work/')}, 'Four distinct covers required in Work')
    check((PUBLIC/'social.jpg').read_bytes()[:2] == bytes([255,216]) and HOME + 'social.jpg' in home_text, 'Missing social image')
    check(len(set(target for source,target,_ in links if source == index and target.parent == PUBLIC/'work')) >= 4, 'Homepage must link to all four work pages')
# Preserve reachability for portfolio pages while keeping exploration exercises unlisted.
reached = {index}
while True:
    next_reached = reached | {target for source,target,_ in links if source in reached}
    if next_reached == reached: break
    reached = next_reached
missing_reachable = set(docs) - reached - {PUBLIC/'404.html'} - {p for p in docs if p.parent == PUBLIC/'explorations'}
check(not missing_reachable, f'Unreachable portfolio page(s): {missing_reachable}')

for src, page in docs.items():
    if src.name == '404.html':
        check(page.noindex, '404 page must be noindex')
        check(any(target == index for source,target,_ in links if source == src), '404 page must link home')
    if src.parent == PUBLIC/'explorations':
        check(not any(source in docs and source.parent != PUBLIC/'explorations' and target == src for source,target,_ in links), f'Exploration is linked from portfolio: {src}')

# Explicit root-level public files and crawl policy.
robots = PUBLIC/'robots.txt'
sitemap = PUBLIC/'sitemap.xml'
check(robots.is_file(), 'Missing robots.txt')
check(sitemap.is_file(), 'Missing sitemap.xml')
if robots.is_file():
    sitemap_lines = [s for s in robots.read_text().splitlines() if s.lower().startswith('sitemap:')]
    check(sitemap_lines == ['Sitemap: ' + HOME + 'sitemap.xml'], 'Advertise the canonical sitemap in robots.txt')
if sitemap.is_file():
    try:
        root = ElementTree.parse(sitemap).getroot()
        locs = {x.text.strip() for x in root.findall('.//{*}loc') if x.text}
        check(not any('/explorations/' in u for u in locs), 'Sitemap must exclude explorations')
        check(locs == {HOME+('' if x=='index.html' else x[:-5]) for x in EXPECTED if x!='404.html'}, 'Sitemap differs from public routes')
    except ElementTree.ParseError as exc:
        check(False, f'Invalid sitemap.xml: {exc}')

# Only résumé-source URLs plus the reciprocal homepage link and exact legacy anchors may be external.
for src, tag, url in all_external:
    hostname = urlsplit(url).hostname or ''
    own_site = hostname.removeprefix('www.') == 'nandini.cc'
    allowed = (tag == 'link' and own_site and url in docs[src].canonicals) or (
        tag == 'a' and (url in APPROVED or
                        (url == PARTNER and src.parent != PUBLIC/'explorations') or
                        (src.parent == PUBLIC/'explorations' and url in LEGACY_EXTERNAL)))
    check(allowed, f'{src}: unexpected external reference {url}')

# Preserve original decision visual placement and paired source checks.
paired = {'finding-the-real-problem':'offer', 'building-hirelyst':'sample',
          'designing-inside-constraints':'pause', 'testing-the-editor':'replay'}
for slug, art in paired.items():
    case = PUBLIC/'work'/f'{slug}.html'
    if not case.is_file(): continue
    words = case.read_text(encoding='utf-8')
    check('decision-visual' in words and words.index('decision-visual') < words.index('class="article-body"'), f'{slug}: decision visual must precede article body')
    for suffix in ('', '-small'):
        target = PUBLIC/'assets/decisions'/f'{art}{suffix}.svg'
        check(target.is_file(), f'Missing decision visual {target}')
        check((case,target,'') in links, f'{case}: missing linked diagram {target.name}')
    check('(max-width: 48rem)' in words and f'{art}-small.svg' in words, f'{slug}: missing narrow picture source')
    control_count = words.count('class="pill option"')
    check(control_count == (3 if art == 'pause' else 2), f'{slug}: wrong number of states')
    states = re.findall('data-states="([^"]+)"', words)
    check(states and all(len(row.split('|')) == control_count for row in states), f'{slug}: missing diagram state')
    def class_position(token):
        pattern = re.compile(r'class=([' + chr(34) + chr(39) + r'])([^' + chr(34) + chr(39) + r']*)\1')
        for match in pattern.finditer(words):
            if token in match.group(2).split(): return match.start()
        return -1
    visual = class_position('decision-visual')
    visual_end = words.find('</figure>', visual) if visual >= 0 else -1
    body = class_position('article-body')
    experiment = class_position('experiment')
    check(experiment >= 0 and (experiment < body or visual < experiment < visual_end), f'{slug}: experiment must be within decision visual or before article body')

# Confirm the reciprocal portfolio link exists in the résumé source and PDF remains valid.
check(any(urlsplit(url).hostname and urlsplit(url).hostname.removeprefix('www.') == 'nandini.cc' for _,url in CV.get('links', [])), 'Résumé source must include own portfolio URL')
check(PDF.is_file() and PDF.read_bytes().startswith(b'%PDF-'), 'Missing or invalid résumé PDF')
if PDF.is_file():
    try:
        from pypdf import PdfReader
    except ImportError:
        print('Skipped deep PDF checks. Install resume/requirements.txt to enable them.')
    else:
        reader = PdfReader(PDF)
        check(len(reader.pages) == 1, 'Résumé must stay on one page')
        text = reader.pages[0].extract_text() or ''
        facts = [CV['name'],CV['headline'],CV['city'],CV['profile']]
        for job in CV['experience']:
            facts.extend([job['company'],job['title'],job['period'],*job['bullets']])
        for row in CV['education']+CV['skills']:
            facts.extend(row)
        for fact in facts:
            check(' '.join(fact.split()) in ' '.join(text.split()), f'PDF differs from source at {fact[:35]}')
        pdf_urls = {a.get_object().get('/A',{}).get('/URI') for a in reader.pages[0].get('/Annots',[])}
        expected = set(APPROVED)
        for project in CV.get('projects', []):
            if 'url' in project: expected.add(project['url'])
            expected.update(ref for _,ref in project.get('references', []))
        check(pdf_urls == expected, 'PDF links differ from résumé source')
        print(f'Checked one-page résumé and {len(pdf_urls)} links.')

if (PUBLIC/'assets/site.js').is_file():
    for script in PUBLIC.rglob('*.js'):
        subprocess.run(['node','--check',str(script)], check=True)
else:
    check(False, 'Missing assets/site.js')
if errors:
    raise SystemExit('\n'.join(errors))
print(f'PASS. {len(docs)} pages, {len(links)} local references, {download_count} PDF links and JavaScript syntax verified.')
