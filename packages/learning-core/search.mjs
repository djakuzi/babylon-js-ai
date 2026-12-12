// Course-neutral lesson search. No IO, UI, storage or engine imports.
export function normalizeSearch(value) {
  return value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
}
export function matchesLesson(lesson, query, moduleTitle, content = '') {
  const haystack = normalizeSearch([lesson.id, lesson.title, moduleTitle, ...lesson.outcomes, content].join(' '));
  return normalizeSearch(query).split(/\s+/).every((word) => haystack.includes(word));
}

// Index lesson prose and code, not MDX imports, quiz answers embedded in JSX, or source URLs.
export function extractLessonText(source){
 return source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'')
   .replace(/^import\s+.*$/gm,'')
   .replace(/<KnowledgeCheck\b[\s\S]*?\/>/g,' ')
   .replace(/<[^>]*>/g,' ')
   .replace(/\]\([^)]*\)/g,']')
   .replace(/https?:\/\/[^\s)]+/g,' ')
   .replace(/[`#*\[\]]+/g,' ')
   .replace(/\s+/g,' ').trim();
}

// Version 1 intentionally retains local lesson IDs; callers scope it to a single course.
export function readSearchIndex(data){
 if(!data||typeof data!=='object'||!('version' in data)||data.version!==1||!('lessons' in data)||!data.lessons||typeof data.lessons!=='object'||Array.isArray(data.lessons)||Object.values(data.lessons).some(v=>typeof v!=='string'))throw Error('Invalid search index');
 return data.lessons;
}

// A version 2 index is scoped to exactly one course. Never fall back to a
// different course or to the unscoped legacy payload when identity is expected.
export function courseSearchPath(courseId){
 if(typeof courseId!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(courseId)||/[\r\n]/.test(courseId))throw Error('Invalid search course ID');
 return '/search/courses/'+courseId+'/search-index.json';
}
export function readCourseSearchIndex(data,courseId){
 courseSearchPath(courseId);
 if(!data||typeof data!=='object'||data.version!==2||data.courseId!==courseId)throw Error('Invalid course search index identity');
 return readSearchIndex({version:1,lessons:data.lessons});
}
