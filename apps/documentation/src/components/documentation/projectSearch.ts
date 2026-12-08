export type ProjectSearchEntry = {url:string; title:string; heading:string; anchor:string; text:string};
export type ProjectSearchIndex = {version:1; mode:'dev'|'build'; entries:ProjectSearchEntry[]};
export type SearchHit = ProjectSearchEntry & {score:number; excerpt:string};

export function normalize(value:string){return value.toLowerCase().replace(/ё/g,'е');}
export function queryTerms(query:string){return Array.from(new Set(normalize(query.slice(0,160)).trim().split(/\s+/).filter(Boolean)));}

export function highlightParts(value:string,terms:string[]){
 const normalized=normalize(value);
 // Lowercase may change UTF-16 length for uncommon Unicode characters.
 // In that case preserve the original string instead of slicing invalid offsets.
 if(normalized.length!==value.length)return [{text:value,match:false}];
 const ranges:{start:number;end:number}[]=[];
 for(const term of terms.filter(Boolean)){
  let start=0;
  while((start=normalized.indexOf(term,start))>=0){
   ranges.push({start,end:start+term.length});start+=term.length;
  }
 }
 ranges.sort((a,b)=>a.start-b.start||a.end-b.end);
 const merged:{start:number;end:number}[]=[];
 for(const range of ranges){
  const last=merged.at(-1);
  if(last&&range.start<=last.end)last.end=Math.max(last.end,range.end);
  else merged.push({...range});
 }
 const parts:{text:string;match:boolean}[]=[];let cursor=0;
 for(const range of merged){
  if(range.start>cursor)parts.push({text:value.slice(cursor,range.start),match:false});
  parts.push({text:value.slice(range.start,range.end),match:true});cursor=range.end;
 }
 if(cursor<value.length)parts.push({text:value.slice(cursor),match:false});
 return parts;
}
function excerpt(value:string,terms:string[]){
 const text=normalize(value);
 const positions=terms.map(t=>text.indexOf(t)).filter(p=>p>=0);
 const start=text.length===value.length&&positions.length?Math.max(0,Math.min(...positions)-60):0;
 const end=Math.min(value.length,start+220);
 return (start?'…':'')+value.slice(start,end)+(end<value.length?'…':'');
}
export function searchProject(entries:ProjectSearchEntry[],query:string,limit=50):SearchHit[]{
 const terms=queryTerms(query);if(!terms.length)return [];
 const hits:SearchHit[]=[];
 for(const entry of entries){
  const title=normalize(entry.title),heading=normalize(entry.heading),text=normalize(entry.text),url=normalize(entry.url);
  if(!terms.every(t=>title.includes(t)||heading.includes(t)||text.includes(t)||url.includes(t)))continue;
  const score=terms.reduce((sum,t)=>sum+(title.includes(t)?8:0)+(heading.includes(t)?12:0)+(text.includes(t)?2:0)+(url.includes(t)?1:0),0);
  hits.push({...entry,score,excerpt:excerpt(entry.text,terms)});
 }
 return hits.sort((a,b)=>b.score-a.score||a.url.localeCompare(b.url)||a.anchor.localeCompare(b.anchor)).slice(0,limit);
}
export function parseProjectIndex(value:unknown):ProjectSearchIndex{
 if(!value||typeof value!=='object')throw Error('Invalid project search index');
 const index=value as ProjectSearchIndex;
 if(index.version!==1||!['dev','build'].includes(index.mode)||!Array.isArray(index.entries)||!index.entries.every(e=>e&&typeof e.url==='string'&&/^docs\/(?:[a-z0-9-]+\/)*$/.test(e.url)&&['title','heading','anchor','text'].every(k=>typeof e[k as keyof ProjectSearchEntry]==='string')))throw Error('Invalid project search index');
 return index;
}
