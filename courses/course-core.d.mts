export function courseRoute(courseId: string): string;
export function courseLessonKey(courseId: string, lessonId: string): string;
export function courseLessonRoute(courseId: string, lesson: { level: string; id: string }): string;
