import snapshot from './src/curriculum/generated/academy.json';
import course from '../../courses/babylon/course.json';
import { createCatalog } from '../../packages/learning-core/core.mjs';
import { createCourseSidebar } from './src/curriculum/createCourseSidebar';

// Current Babylon docs plugin adapter. No sidebar construction logic here.
export default createCourseSidebar(course.id, createCatalog(snapshot.manifest, snapshot.registries));
