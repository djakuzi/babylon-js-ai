import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { listProjectDocs } from './project-doc-routes.mjs';

const repositoryRoot = new URL('../../../', import.meta.url);
const metadataFile = new URL('../src/generated/project-docs/metadata.json', import.meta.url);
const rawRoot = new URL('../static/project-sources/', import.meta.url);

function git(root, args) {
  try {
    return execFileSync('git', args, {
      cwd: fileURLToPath(root), stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
}

export function generateProjectSources({ root = repositoryRoot, metadata = metadataFile, raw = rawRoot } = {}) {
  const docs = new URL('docs/', root);
  const routes = listProjectDocs(docs);
  const revision = git(root, ['rev-parse', 'HEAD'])?.toString().trim();
  const fullHistory = git(root, ['rev-parse', '--is-shallow-repository'])?.toString().trim() === 'false';
  const entries = {};
  // Resolve all inputs before touching generated output.
  const sources = routes.map(route => {
    const sourcePath = 'docs/' + route.source;
    const bytes = readFileSync(new URL(sourcePath, root));
    const committed = /^[0-9a-f]{40}$/.test(revision ?? '') &&
      git(root, ['show', revision + ':' + sourcePath])?.equals(bytes) === true;
    const lastChanged = committed && fullHistory
      ? git(root, ['log', '-1', '--format=%cs', '--', sourcePath])?.toString().trim()
      : null;
    entries[route.url] = {
      path: sourcePath,
      rawPath: 'project-sources/' + route.source,
      revision: committed ? revision : null,
      lastChanged: /^\d{4}-\d{2}-\d{2}$/.test(lastChanged ?? '') ? lastChanged : null,
    };
    return { source: route.source, bytes };
  });
  if (docs.href.startsWith(raw.href) || raw.href.startsWith(docs.href) ||
      metadata.href.startsWith(docs.href) || metadata.href.startsWith(raw.href)) {
    throw Error('Generated paths overlap canonical docs or each other');
  }
  rmSync(raw, { recursive: true, force: true });
  for (const { source, bytes } of sources) {
    const destination = new URL(source, raw);
    mkdirSync(new URL('./', destination), { recursive: true });
    writeFileSync(destination, bytes);
  }
  mkdirSync(new URL('./', metadata), { recursive: true });
  writeFileSync(metadata, JSON.stringify(entries, null, 2) + '\n');
  return entries;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log('Project source snapshots: ' + Object.keys(generateProjectSources()).length);
}
