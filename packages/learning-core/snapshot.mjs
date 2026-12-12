import {createCatalog} from './core.mjs';

// Each generated curriculum contains its own course identity. Local lesson IDs
// are deliberately unchanged and never used as global keys.
export function courseSnapshotFile(courseId){
 if(typeof courseId!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(courseId)||/[\r\n]/.test(courseId))throw Error('Invalid snapshot course ID');
 return 'courses/'+courseId+'.json';
}
export function readCourseSnapshot(data,courseId){
 courseSnapshotFile(courseId);
 if(!data||typeof data!=='object'||data.schemaVersion!==1||data.courseId!==courseId)throw Error('Invalid curriculum snapshot identity: '+courseId);
 return createCatalog(data.manifest,data.registries);
}
export function createCourseSnapshot(courseId,curriculum){
 const snapshot={schemaVersion:1,courseId,manifest:curriculum.manifest,registries:curriculum.registries};
 readCourseSnapshot(snapshot,courseId);
 return snapshot;
}
