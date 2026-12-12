import { describe, expect, it } from 'vitest';
import { portfolioContent } from '../data/portfolio';
import { getNextIndex, getProjectPage, projectDetailBullets } from './portfolio';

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
