#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import argparse, hashlib, json, re, sys

ROOT = Path(__file__).resolve().parents[1]
VERSION_FILE = ROOT / 'version.json'
FRONT_MATTER = re.compile(r'^---\r?\n.*?\r?\n---\r?\n', re.S)
VERSION_RE = re.compile(r'^\d+\.\d+\.\d+$')

def source_path(shell_path: str) -> Path:
    clean = shell_path.split('?',1)[0].split('#',1)[0]
    if clean in ('./',''): return ROOT / 'index.html'
    rel = clean[2:] if clean.startswith('./') else clean.lstrip('/')
    p = ROOT / rel
    if clean.endswith('/'): p = p / 'index.html'
    return p

def canonical_bytes(path: Path) -> bytes:
    data = path.read_bytes()
    if path.suffix.lower() == '.html':
        text = data.decode('utf-8')
        text = FRONT_MATTER.sub('', text, count=1)
        text = text.replace('{{ site.github.url }}', '__SITE_URL__')
        text = text.replace('{{ site.github.repository_url }}', '__REPO_URL__')
        text = text.replace('\r\n','\n').replace('\r','\n')
        return text.encode('utf-8')
    return data

def validate_release_publication(info):
    released_at = info.get('releasedAt')
    pattern = r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})'
    if not isinstance(released_at, str) or not re.fullmatch(pattern, released_at):
        raise SystemExit('version.json releasedAt must be an ISO 8601 timestamp with an explicit UTC offset')
    try:
        instant = datetime.fromisoformat(released_at.replace('Z', '+00:00'))
    except ValueError:
        raise SystemExit('version.json releasedAt is not a valid ISO 8601 timestamp')
    if instant.tzinfo is None or instant.utcoffset() is None:
        raise SystemExit('version.json releasedAt must include a timezone')
    if info.get('released') != instant.astimezone(timezone.utc).date().isoformat():
        raise SystemExit('version.json released must match the UTC calendar date of releasedAt')
    changelog = (ROOT / 'changelog.html').read_text(encoding='utf-8')
    version = info.get('version')
    expected = f'<article class="version"><h2>v{version}</h2><time class="date" datetime="{released_at}" data-published-at="{released_at}">'
    sections = (('en', '<section data-lang="en">', '<section data-lang="bg">'),
                ('bg', '<section data-lang="bg">', '<section data-lang="es">'),
                ('es', '<section data-lang="es">', '<section data-lang="fr">'),
                ('fr', '<section data-lang="fr">', '<script>'))
    for lang, opening, closing in sections:
        start = changelog.find(opening)
        end = changelog.find(closing, start + len(opening))
        section = changelog[start:end if end >= 0 else len(changelog)] if start >= 0 else ''
        if not section.lstrip().startswith(opening + expected):
            raise SystemExit(f'changelog {lang} latest release must use version.json releasedAt')
        if section.count(f'data-published-at="{released_at}"') != 1:
            raise SystemExit(f'changelog {lang} must contain exactly one current publication timestamp')

def stamp_text(path: Path, version: str):
    text=path.read_text(encoding='utf-8'); original=text
    if path.name=='index.html' and path.parent==ROOT:
        text=re.sub(r'(<meta name="ft-app-version" content=")[^"]+("\s*/>)',rf'\g<1>{version}\2',text,count=1)
        text=re.sub(r"(const APP_VERSION\s*=\s*')[^']+(';)",rf'\g<1>{version}\2',text,count=1)
    if path.name in {'about.html','privacy.html','branding.html','license.html'}:
        text=re.sub(r'v\d+\.\d+\.\d+',f'v{version}',text)
    if text!=original: path.write_text(text,encoding='utf-8')

def stamp_version(info):
    version=str(info.get('version','')).strip()
    if not VERSION_RE.match(version): raise SystemExit('version.json version must be semantic X.Y.Z')
    for rel in ['index.html','about.html','privacy.html','branding.html','license.html']:
        stamp_text(ROOT/rel,version)
    source=ROOT/'i18n-source.json'
    if source.is_file():
        payload=json.loads(source.read_text(encoding='utf-8'));payload['appVersion']=version
        source.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

def build_hashes_for(paths, label):
    if not isinstance(paths,list): raise SystemExit(f'version.json {label} must be a list')
    hashes={}
    for item in paths:
        p=source_path(item)
        if not p.is_file(): raise SystemExit(f'missing {label} asset: {item} -> {p}')
        hashes[item]=hashlib.sha256(canonical_bytes(p)).hexdigest()
    return hashes

def build_hashes(info):
    shell=info.get('shell')
    if not isinstance(shell,list) or not shell: raise SystemExit('version.json has no shell list')
    if len(shell)>100: raise SystemExit('version.json required shell must remain within the 100-asset legacy compatibility limit')
    return build_hashes_for(shell,'shell')

def build_optional_hashes(info):
    optional=info.get('optionalShell',[])
    if not isinstance(optional,list) or len(optional)>20: raise SystemExit('version.json optional shell must be a list of at most 20 assets')
    if set(optional).intersection(info.get('shell',[])): raise SystemExit('optional shell must not duplicate required shell assets')
    return build_hashes_for(optional,'optional shell')

def verify_stamp(info):
    validate_release_publication(info)
    version=info['version']; index=(ROOT/'index.html').read_text(encoding='utf-8')
    checks=[f'<meta name="ft-app-version" content="{version}"' in index,f"const APP_VERSION = '{version}';" in index]
    for rel in ['about.html','privacy.html','branding.html','license.html']:
        checks.append(f'v{version}' in (ROOT/rel).read_text(encoding='utf-8'))
    source=json.loads((ROOT/'i18n-source.json').read_text(encoding='utf-8'));checks.append(source.get('appVersion')==version)
    if not all(checks): raise SystemExit('release version is not stamped consistently; run tools/build_release.py')

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args()
    info=json.loads(VERSION_FILE.read_text(encoding='utf-8'))
    validate_release_publication(info)
    if args.check:
        verify_stamp(info); expected=build_hashes(info); expected_optional=build_optional_hashes(info)
        if info.get('integrityAlgorithm')!='SHA-256' or info.get('htmlNormalization')!='github-pages-v1' or info.get('hashes')!=expected or info.get('optionalHashes',{})!=expected_optional:
            raise SystemExit('release hashes/metadata are stale; run tools/build_release.py and commit the result')
        print(f"Release v{info['version']} is consistently stamped and {len(expected)} required plus {len(expected_optional)} optional SHA-256 hashes match.")
        return
    stamp_version(info); info=json.loads(VERSION_FILE.read_text(encoding='utf-8'))
    info['integrityAlgorithm']='SHA-256';info['htmlNormalization']='github-pages-v1';info['hashes']=build_hashes(info);info['optionalHashes']=build_optional_hashes(info)
    VERSION_FILE.write_text(json.dumps(info,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    print(f"Stamped release v{info['version']} and updated {len(info['hashes'])} required plus {len(info['optionalHashes'])} optional SHA-256 release hashes.")
if __name__=='__main__': main()
