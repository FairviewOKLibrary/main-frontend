const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fcl-results-'));
try {
  for (const name of ['links', 'cms-types']) {
    const source = fs.readFileSync(path.join(__dirname, '../src/lib', name + '.ts'), 'utf8');
    fs.writeFileSync(path.join(tmp, name + '.js'), ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText);
  }
  const { raceResultsUrl, raceResultsHref, obitsUrl, defaultObitsUrl } = require(path.join(tmp, 'links.js'));
  const destination = 'https://racer.fairviewoklibrary.org/results';
  assert.equal(raceResultsUrl, destination);
  delete process.env.RACE_RESULTS_URL;
  assert.equal(raceResultsHref(), destination);
  process.env.RACE_RESULTS_URL = 'https://old.example.org/results';
  assert.equal(raceResultsHref(), destination, 'Legacy env must not override direct destination');
  const root = path.join(__dirname, '..');
  assert.equal(fs.existsSync(path.join(root, 'src/app/(main)/race-results/page.tsx')), false);
  assert.equal(fs.readFileSync(path.join(root, '.env.example'), 'utf8').includes('RACE_RESULTS_URL='), false);
  for (const file of ['src/components/Navigation.tsx', 'src/components/Footer.tsx', 'src/app/(main)/page.tsx']) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(source, /raceResultsHref\(\)/, file);
    assert.doesNotMatch(source, /href=["']\/race-results["']/, file);
  }
  const configSource = fs.readFileSync(path.join(root, 'next.config.ts'), 'utf8');
  fs.writeFileSync(path.join(tmp, 'next.config.js'), ts.transpileModule(configSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText);
  const config = require(path.join(tmp, 'next.config.js')).default;
  (async () => {
    const redirects = await config.redirects();
    assert.deepEqual(redirects, [{ source: '/race-results', destination, permanent: false }]);
  })().catch(err => { console.error(err); process.exitCode = 1; });
  assert.equal(obitsUrl(''), defaultObitsUrl);
  assert.equal(obitsUrl('https://obits.example.org/'), 'https://obits.example.org');
  for (const invalid of ['javascript:alert(1)', 'http://obits.example.org', 'https://user:pass@obits.example.org', 'https://obits.example.org/path', 'https://obits.example.org/?q=x']) assert.equal(obitsUrl(invalid), defaultObitsUrl);
  console.log('Obituary origin validation passed.');
  console.log('Direct Race Results link tests passed (fixed destination, legacy env ignored, local page removed, public links checked).');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
