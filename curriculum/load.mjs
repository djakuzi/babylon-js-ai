// Temporary Babylon compatibility entry. Generic consumers supply an explicit source root.
import {loadCurriculum as loadSource} from '../packages/learning-core/load.mjs';
export const curriculumRoot=new URL('../courses/babylon/curriculum/',import.meta.url);
export function loadCurriculum(root=curriculumRoot){return loadSource(root);}
