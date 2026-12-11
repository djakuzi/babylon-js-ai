import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { load } from 'cheerio';
import { listProjectDocs } from './project-doc-routes.mjs';

const docsRoot = new URL('../../../docs/', import.meta.url);

const clean = value => value.replace(/\s+/g, ' ').trim();

// Use rendered HTML, including the actual IDs assigned by Docusaurus.
// Search excludes navigation, footer, generated source panel and table of contents.
export function extractRenderedSections(html, route) {
  const $ = load(html);
  const article = $('.theme-doc-markdown').first();
  if (!article.length) throw Error('Missing document body: ' + route.url);
  article.find('script,style,.hash-link,button,.theme-code-block-highlighted-line-number').remove();
  const title = clean(article.find('h1').first().text());
  if (!title) throw Error('Missing document title: ' + route.url);
  const sections = [];
  let current = { url: route.url, title, heading: '', anchor: '', text: '' };
  const append = value => { current.text += value; };
  const finish = () => {
    current.text = clean(current.text);
    if (current.heading || current.text || !sections.length) sections.push(current);
  };
  function visit(node) {
    if (node.type === 'text') { append(node.data ?? ''); return; }
    if (node.type !== 'tag') return;
    if (/^h[1-6]$/.test(node.name)) {
      if (node.name === 'h1') return;
      finish();
      const heading = clean($(node).text());
      const anchor = $(node).attr('id') ?? '';
      if (!anchor || !heading) throw Error('Missing section anchor: ' + route.url + ' ' + heading);
      current = {url:route.url,title,heading,anchor,text:''};
      return;
    }
    // Preserve punctuation and identifiers split into syntax-highlighted spans.
    const block = /^(address|article|blockquote|br|div|dl|dt|dd|li|ol|p|pre|section|table|td|th|tr|ul|hr)$/.test(node.name) || $(node).hasClass('token-line');
    if (block) append(' ');
    for (const child of node.children ?? []) visit(child);
    if (block) append(' ');
  }
  for (const child of article.contents().toArray()) visit(child);
  finish();
  return sections;
}

// Dev uses canonical Markdown, without pretending to know rendered heading IDs.
export function extractSourceDocument(source, route) {
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const title = /^# (.+)$/m.exec(body)?.[1]?.trim();
  if (!title) throw Error('Missing document title: ' + route.url);
  const text = clean(body.replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/[^\s)]+/g, ' ').replace(/[`#*\[\]]+/g, ' '));
  return {url:route.url,title,heading:'',anchor:'',text};
}

export function buildProjectSearch({mode, root = docsRoot, build = new URL('../build/', import.meta.url), output} = {}) {
  if (!['dev','build'].includes(mode)) throw Error('Expected dev or build mode');
  const routes = listProjectDocs(root);
  const entries = routes.flatMap(route => mode === 'build'
    ? extractRenderedSections(readFileSync(new URL(route.url.slice(5)+'index.html',build),'utf8'),route)
    : [extractSourceDocument(readFileSync(new URL(route.source,root),'utf8'),route)]);
  const index = {version:1,mode,entries};
  const destination = output ?? new URL('project-search.json', mode === 'build' ? build : new URL('../static/',import.meta.url));
  mkdirSync(new URL('./',destination),{recursive:true});
  writeFileSync(destination,JSON.stringify(index)+'\n');
  return index;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const index=buildProjectSearch({mode:process.argv.includes('--build')?'build':'dev'});
 console.log('Project search: '+index.entries.length+' entries, '+index.mode+' mode.');
}
