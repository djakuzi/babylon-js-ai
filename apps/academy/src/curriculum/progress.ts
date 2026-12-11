export const STORAGE_KEY = 'babylon-academy:progress:v1';
export const milestones = ['studied', 'practiced', 'applied', 'mastered'] as const;
export type Milestone = (typeof milestones)[number];
export type Progress = Record<string, Milestone>;
export const labels: Record<Milestone, string> = {
  studied: 'Изучена теория',
  practiced: 'Выполнены эксперименты',
  applied: 'Решена самостоятельная задача',
  mastered: 'Проверено по рубрике',
};

export function decodeProgress(raw: string | null, validIds: ReadonlySet<string>): Progress {
  if (!raw) return {};
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(
      (entry): entry is [string, Milestone] => validIds.has(entry[0]) &&
        milestones.some((milestone) => milestone === entry[1]),
    ));
  } catch {
    return {};
  }
}

export function changeProgress(
  previous: Progress, id: string, milestone: Milestone | null, validIds: ReadonlySet<string>,
): Progress {
  if (!validIds.has(id)) return previous;
  const next = { ...previous };
  if (milestone === null) delete next[id];
  else next[id] = milestone;
  return next;
}

export function isApplied(value: Milestone | undefined) {
  return value === 'applied' || value === 'mastered';
}
