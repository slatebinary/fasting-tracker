"""Runtime tests for strict page-side release metadata validation."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "js" / "release-health.js"

def test_release_health_rejects_incomplete_or_malformed_integrity_metadata():
    script = r"""
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const window={addEventListener(){}};const document={readyState:'loading'};
vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8'),{window,document});
const validate=window.FTReleaseHealth.validateMetadata;
const good={protocolVersion:1,version:'1.17.23',entry:'./index.html',shell:['./index.html','./app.js'],integrityAlgorithm:'SHA-256',htmlNormalization:'github-pages-v1',hashes:{'./index.html':'a'.repeat(64),'./app.js':'b'.repeat(64)}};
assert.equal(validate(good,1).version,'1.17.23');
const expandedShell=['./index.html',...Array.from({length:99},(_,i)=>'./asset-'+i+'.js')];
const expandedHashes=Object.fromEntries(expandedShell.map((path,i)=>[path,String(i+1).padStart(64,'0')]));
assert.equal(expandedShell.length,100);
assert.equal(validate({...good,shell:expandedShell,hashes:expandedHashes},1).version,'1.17.23');
const tooLargeShell=['./index.html',...Array.from({length:100},(_,i)=>'./asset-'+i+'.js')];
const tooLargeHashes=Object.fromEntries(tooLargeShell.map((path,i)=>[path,String(i+1).padStart(64,'0')]));
assert.equal(tooLargeShell.length,101);
assert.throws(()=>validate({...good,shell:tooLargeShell,hashes:tooLargeHashes},1));
const optionalShell=['./fr/','./i18n/fr.js'];
const optionalHashes=Object.fromEntries(optionalShell.map((path,i)=>[path,String(i+20).padStart(64,'0')]));
const compatible={...good,optionalShell,optionalHashes};
assert.equal(validate(compatible,1).optionalShell.length,2);
assert.throws(()=>validate({...compatible,optionalHashes:{}},1));
assert.throws(()=>validate({...compatible,optionalShell:['./fr/','./fr/']},1));
assert.throws(()=>validate({...compatible,optionalShell:['./index.html']},1));
for(const mutate of [
 x=>delete x.hashes['./app.js'],
 x=>x.hashes['./app.js']='not-a-digest',
 x=>x.hashes['./extra.js']='c'.repeat(64),
 x=>x.shell.push('./app.js'),
 x=>x.shell.pop(),
 x=>x.shell=[],
 x=>x.integrityAlgorithm='MD5',
 x=>x.htmlNormalization='unknown',
 x=>x.version='1.17',
 x=>x.entry='./missing.html'
]){
 const broken=JSON.parse(JSON.stringify(good));mutate(broken);
 assert.throws(()=>validate(broken,1));
}
assert.throws(()=>validate(good,2));
"""
    result = subprocess.run(
        ["node", "-e", script, str(SOURCE)],
        cwd=ROOT, text=True, capture_output=True, check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
