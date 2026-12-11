import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateProjectSources } from './generate-project-sources.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'academy-doc-source-'));
  t.after(() => rmSync(dir, {recursive:true,force:true}));
  const root = pathToFileURL(dir + '/');
  const metadata = new URL('generated/metadata.json', root);
  const raw = new URL('static/project-sources/', root);
  mkdirSync(new URL('docs/', root));
  const content = '---\nslug: /\n---\n\n# Документ\n';
  writeFileSync(new URL('docs/index.md', root), content);
  writeFileSync(new URL('docs/AGENTS.md', root), 'not public');
  const run = () => generateProjectSources({root, metadata, raw});
  const git = (...args) => execFileSync('git', args, {cwd:dir,stdio:['ignore','pipe','ignore'],env:{...process.env,GIT_AUTHOR_DATE:'2026-01-02T12:00:00Z',GIT_COMMITTER_DATE:'2026-01-02T12:00:00Z'}}).toString().trim();
  return {root, metadata, raw, run, git, content};
}

test('source archive without Git history has no invented revision or date', t => {
  const {run,raw,metadata,content} = fixture(t);
  const result = run();
  assert.deepEqual(result, {'docs/':{path:'docs/index.md',rawPath:'project-sources/index.md',revision:null,lastChanged:null}});
  assert.equal(readFileSync(new URL('index.md',raw),'utf8'),content);
  assert.equal(existsSync(new URL('AGENTS.md',raw)),false);
  assert.deepEqual(JSON.parse(readFileSync(metadata,'utf8')),result);
  writeFileSync(new URL('stale.md',raw),'old');
  run();
  assert.equal(existsSync(new URL('stale.md',raw)),false);
});

test('Git metadata is attributed only to identical committed bytes', t => {
  const {root,run,git,raw,content} = fixture(t);
  git('init');git('config','user.name','Fixture');git('config','user.email','fixture@example.test');
  git('add','docs');git('commit','-m','Initial docs');
  const revision = git('rev-parse','HEAD');
  const committed = run()['docs/'];
  assert.equal(committed.revision,revision);
  assert.equal(committed.lastChanged,'2026-01-02');
  writeFileSync(new URL('docs/index.md',root),content+'Local edit\n');
  const dirty = run()['docs/'];
  assert.equal(dirty.revision,null);
  assert.equal(dirty.lastChanged,null);
  assert.equal(readFileSync(new URL('index.md',raw),'utf8'),content+'Local edit\n');
});

test('canonical documents cannot be used as generated output',t=>{
  const {root,metadata}=fixture(t);
  assert.throws(()=>generateProjectSources({root,metadata,raw:new URL('docs/',root)}),/overlap/);
});
