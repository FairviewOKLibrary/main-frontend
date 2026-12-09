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
  const valid = 'https://race.example.org/results';
  assert.equal(raceResultsUrl(valid), valid);
  assert.equal(raceResultsUrl(valid + '/'), valid);
  for (const invalid of ['', 'javascript:alert(1)', '//race.example.org/results', 'http://race.example.org/results', 'https://race.example.org/', valid + '?q=x', valid + '#a', 'https://user:pass@race.example.org/results']) {
    assert.equal(raceResultsUrl(invalid), null, invalid);
  }
  delete process.env.RACE_RESULTS_URL;
  assert.equal(raceResultsHref(), '/race-results');
  process.env.RACE_RESULTS_URL = valid;
  assert.equal(raceResultsHref(), valid);
  assert.equal(obitsUrl(''), defaultObitsUrl);
  assert.equal(obitsUrl('https://obits.example.org/'), 'https://obits.example.org');
  for (const invalid of ['javascript:alert(1)', 'http://obits.example.org', 'https://user:pass@obits.example.org', 'https://obits.example.org/path', 'https://obits.example.org/?q=x']) assert.equal(obitsUrl(invalid), defaultObitsUrl);
  console.log('Obituary origin validation passed.');
  console.log('Race Results link tests passed (valid public URL, normalization, unsafe URL rejection, runtime configuration and fallback).');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
