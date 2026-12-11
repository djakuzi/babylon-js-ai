import {rmSync} from 'node:fs';
// Clean stale generated copies from earlier Foundation releases before dev/build.
for (const name of ['project-sources/', 'project-search.json']) {
  rmSync(new URL('../static/'+name, import.meta.url), {recursive:true,force:true});
}
