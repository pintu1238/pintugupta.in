import type { Project, TimelineItem } from '@/data/portfolio';

export type CarouselDirection = 'next' | 'previous';

export function projectDetailBullets(project: Pick<Project, 'description' | 'details'>): string[] {
  if (project.details?.length) return project.details;
  return project.description
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export type ProjectSortEntry = { project: Project; index: number };

export function projectSortEntries(projects: Project[]): ProjectSortEntry[] {
  return projects
    .map((project, index) => ({ project, index }))
    .sort((a, b) => {
      const orderA = a.project.displayOrder ?? a.index + 1;
      const orderB = b.project.displayOrder ?? b.index + 1;
      if (orderA !== orderB) return orderA - orderB;
      return a.index - b.index;
    });
}

export function sortProjectsByDisplayOrder(projects: Project[]): Project[] {
  return projectSortEntries(projects).map((entry) => entry.project);
}

export function nextProjectDisplayOrder(projects: Project[]) {
  const maxOrder = projects.reduce(
    (max, project, index) => Math.max(max, project.displayOrder ?? index + 1),
    0,
  );
  return maxOrder + 1;
}

export function moveProjectDisplayOrder(
  projects: Project[],
  itemIndex: number,
  direction: 'up' | 'down',
): Project[] {
  const entries = projectSortEntries(projects);
  const position = entries.findIndex((entry) => entry.index === itemIndex);
  if (position < 0) return projects;
  const target = direction === 'up' ? position - 1 : position + 1;
  if (target < 0 || target >= entries.length) return projects;

  const next = projects.map((project) => ({ ...project }));
  const current = entries[position];
  const neighbor = entries[target];
  const currentOrder = next[current.index].displayOrder ?? current.index + 1;
  const neighborOrder = next[neighbor.index].displayOrder ?? neighbor.index + 1;
  next[current.index] = { ...next[current.index], displayOrder: neighborOrder };
  next[neighbor.index] = { ...next[neighbor.index], displayOrder: currentOrder };
  return next;
}

export function getProjectPage<T>(items: T[], requestedPage: number, pageSize: number) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.max(1, Math.ceil(items.length / safePageSize));
  const page = Math.min(pageCount, Math.max(1, Math.floor(requestedPage)));
  const start = (page - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    page,
    pageCount,
  };
}

export function getNextIndex(
  current: number,
  count: number,
  direction: CarouselDirection,
) {
  if (count <= 0) return 0;

  const normalized = ((current % count) + count) % count;
  return direction === 'next'
    ? (normalized + 1) % count
    : (normalized - 1 + count) % count;
}

const TIMELINE_PRESENT = /^(present|current|now|ongoing)$/i;

const TIMELINE_MONTHS: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
};

export function timelineMonthKey(year: number, month: number) {
  return year * 12 + month;
}

function parseTimelineDatePart(part: string, role: 'start' | 'end' | 'single'): number {
  const text = part.trim();
  if (!text) return role === 'start' ? 0 : Number.NEGATIVE_INFINITY;
  if (TIMELINE_PRESENT.test(text)) return Number.POSITIVE_INFINITY;

  const lower = text.toLowerCase();

  const dayMonthYear = lower.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  if (dayMonthYear) {
    const month = TIMELINE_MONTHS[dayMonthYear[2]];
    if (month) return timelineMonthKey(Number(dayMonthYear[3]), month);
  }

  const monthYear = lower.match(/^([a-z]+)\s+(\d{4})$/);
  if (monthYear) {
    const month = TIMELINE_MONTHS[monthYear[1]];
    if (month) return timelineMonthKey(Number(monthYear[2]), month);
  }

  const yearOnly = lower.match(/^(\d{4})$/);
  if (yearOnly) {
    const year = Number(yearOnly[1]);
    if (role === 'start') return timelineMonthKey(year, 1);
    return timelineMonthKey(year, 12);
  }

  return role === 'start' ? 0 : Number.NEGATIVE_INFINITY;
}

export function parseTimelinePeriodSortKey(period: string): { start: number; end: number } {
  const normalized = period.replace(/[\u2013\u2014]/g, '-').trim();
  const segments = normalized.split(/\s*-\s*|\s+to\s+/i).map((segment) => segment.trim()).filter(Boolean);

  if (segments.length >= 2) {
    return {
      start: parseTimelineDatePart(segments[0], 'start'),
      end: parseTimelineDatePart(segments[segments.length - 1], 'end'),
    };
  }

  const single = parseTimelineDatePart(segments[0] ?? '', 'single');
  return { start: single, end: single };
}

/** Newest roles / degrees first (by end date, then start date). */
export function sortTimelineByPeriod(items: TimelineItem[]): TimelineItem[] {
  return items
    .map((item, index) => ({ item, index, key: parseTimelinePeriodSortKey(item.period) }))
    .sort((a, b) => {
      if (a.key.end !== b.key.end) return b.key.end - a.key.end;
      if (a.key.start !== b.key.start) return b.key.start - a.key.start;
      return a.index - b.index;
    })
    .map(({ item }) => item);
}
