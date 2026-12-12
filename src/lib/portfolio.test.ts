import { describe, expect, it } from 'vitest';
import { portfolioContent } from '../data/portfolio';
import {
  getNextIndex,
  getProjectPage,
  moveProjectDisplayOrder,
  parseTimelinePeriodSortKey,
  projectDetailBullets,
  sortProjectsByDisplayOrder,
  sortTimelineByPeriod,
} from './portfolio';
import type { Project, TimelineItem } from '../data/portfolio';

describe('portfolio helpers', () => {
  it('returns a bounded project page with the correct page count', () => {
    const projects = ['a', 'b', 'c', 'd', 'e'];

    expect(getProjectPage(projects, 2, 2)).toEqual({
      items: ['c', 'd'],
      page: 2,
      pageCount: 3,
    });
    expect(getProjectPage(projects, 99, 2)).toEqual({
      items: ['e'],
      page: 3,
      pageCount: 3,
    });
  });

  it('splits project descriptions into experience-style bullets', () => {
    expect(
      projectDetailBullets({
        description: 'First sentence. Second sentence with more detail.',
      }),
    ).toEqual(['First sentence.', 'Second sentence with more detail.']);
    expect(
      projectDetailBullets({
        description: 'Only one sentence here.',
        details: ['Custom bullet one.', 'Custom bullet two.'],
      }),
    ).toEqual(['Custom bullet one.', 'Custom bullet two.']);
  });

  it('parses timeline periods for sorting', () => {
    expect(parseTimelinePeriodSortKey('July 2026 – Present').end).toBe(Number.POSITIVE_INFINITY);
    expect(parseTimelinePeriodSortKey('January 2026 – June 2026').end).toBe(2026 * 12 + 6);
    expect(parseTimelinePeriodSortKey('1 July 2021 – 30 July 2022').start).toBe(2021 * 12 + 7);
    expect(parseTimelinePeriodSortKey('2022').end).toBe(2022 * 12 + 12);
  });

  it('sorts experience and education with the newest period first', () => {
    const items = [
      { title: 'Oldest', organization: 'A', period: 'June 2024 – August 2024', details: ['x'] },
      { title: 'Current', organization: 'B', period: 'July 2026 – Present', details: ['x'] },
      { title: 'Middle', organization: 'C', period: 'June 2025 – December 2025', details: ['x'] },
    ] as TimelineItem[];
    expect(sortTimelineByPeriod(items).map((item) => item.title)).toEqual(['Current', 'Middle', 'Oldest']);
  });

  it('orders projects by displayOrder for the carousel', () => {
    const projects = [
      { title: 'Third', displayOrder: 3 },
      { title: 'First', displayOrder: 1 },
      { title: 'Second', displayOrder: 2 },
    ] as Project[];
    expect(sortProjectsByDisplayOrder(projects).map((p) => p.title)).toEqual(['First', 'Second', 'Third']);
  });

  it('swaps carousel positions when moving a project up', () => {
    const projects = [
      { title: 'A', displayOrder: 1 },
      { title: 'B', displayOrder: 2 },
      { title: 'C', displayOrder: 3 },
    ] as Project[];
    const moved = moveProjectDisplayOrder(projects, 2, 'up');
    expect(sortProjectsByDisplayOrder(moved).map((p) => p.title)).toEqual(['A', 'C', 'B']);
  });

  it('wraps the carousel index in both directions', () => {
    expect(getNextIndex(0, 4, 'previous')).toBe(3);
    expect(getNextIndex(3, 4, 'next')).toBe(0);
    expect(getNextIndex(1, 4, 'next')).toBe(2);
  });

  it('includes 16 unique, linked projects with the requested HRMS and UniEats demos', () => {
    const projects = portfolioContent.projects;
    expect(projects).toHaveLength(16);
    expect(new Set(projects.map((project) => project.title)).size).toBe(16);
    for (const project of projects) {
      expect(project.github || project.demo).toMatch(/^https:\/\//);
    }
    expect(projects.filter((project) => project.demo === 'https://hrms.sh/')).toHaveLength(1);
    expect(projects.filter((project) => project.demo === 'https://cafe-websites-five.vercel.app')).toHaveLength(1);
  });
});
