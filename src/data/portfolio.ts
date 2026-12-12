import defaultContent from '../../server/portfolio-default.json';

export type Project = {
  title: string;
  category: string;
  description: string;
  /** When omitted, the UI splits `description` into bullets like the experience section. */
  details?: string[];
  /** Carousel position on the site (1 = first). Lower numbers appear earlier. */
  displayOrder?: number;
  achievement: string;
  stack: string[];
  github?: string;
  demo?: string;
  accent: 'lime' | 'cyan' | 'violet';
};

export type TimelineItem = {
  title: string;
  organization: string;
  location?: string;
  period: string;
  details: string[];
  skills?: string[];
};

export type Achievement = {
  title: string;
  result: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  kind: 'certificate' | 'illustration' | 'event';
  accent: 'lime' | 'cyan' | 'violet';
};

export type PortfolioIdentity = {
  name: string;
  shortName: string;
  eyebrow: string;
  roles: string[];
  headline: string;
  summary: string;
  location: string;
  email: string;
  phone: string;
  profileImage: string;
  resume: string;
  resumeLabel: string;
  github: string;
  linkedin: string;
  twitter?: string;
  youtube?: string;
  leetcode?: string;
  hackerrank?: string;
};

export type PortfolioContent = {
  identity: PortfolioIdentity;
  about: {
    paragraphs: string[];
    skills: string[];
    interests: string[];
  };
  experience: TimelineItem[];
  education: TimelineItem[];
  projects: Project[];
  achievements: Achievement[];
  techStack: string[];
};

export const portfolioContent = defaultContent as PortfolioContent;