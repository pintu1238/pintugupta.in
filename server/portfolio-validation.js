const ACCENTS = new Set(['lime', 'cyan', 'violet']);
const KINDS = new Set(['certificate', 'illustration', 'event']);

function isString(value) {
  return typeof value === 'string';
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => isString(item) && item.trim());
}

function validateTimelineItem(item, index, label) {
  const errors = [];
  if (!item || typeof item !== 'object') {
    errors.push(`${label} entry ${index + 1} must be an object.`);
    return errors;
  }
  if (!isString(item.title) || !item.title.trim()) errors.push(`${label} entry ${index + 1} needs a title.`);
  if (!isString(item.organization) || !item.organization.trim()) errors.push(`${label} entry ${index + 1} needs an organization.`);
  if (item.location !== undefined && !isString(item.location)) errors.push(`${label} entry ${index + 1} location must be text.`);
  if (!isString(item.period) || !item.period.trim()) errors.push(`${label} entry ${index + 1} needs a period.`);
  if (!isStringArray(item.details)) errors.push(`${label} entry ${index + 1} details must be a list of lines.`);
  if (item.skills !== undefined && !isStringArray(item.skills)) errors.push(`${label} entry ${index + 1} skills must be a list of lines.`);
  return errors;
}

function validateProject(project, index) {
  const errors = [];
  if (!project || typeof project !== 'object') return [`Project ${index + 1} must be an object.`];
  if (!isString(project.title) || !project.title.trim()) errors.push(`Project ${index + 1} needs a title.`);
  if (!isString(project.category) || !project.category.trim()) errors.push(`Project ${index + 1} needs a category.`);
  if (!isString(project.description) || !project.description.trim()) errors.push(`Project ${index + 1} needs a description.`);
  if (!isString(project.achievement) || !project.achievement.trim()) errors.push(`Project ${index + 1} needs an achievement line.`);
  if (!isStringArray(project.stack)) errors.push(`Project ${index + 1} stack must be a list of technologies.`);
  if (!ACCENTS.has(project.accent)) errors.push(`Project ${index + 1} accent must be lime, cyan, or violet.`);
  if (project.github !== undefined && !isString(project.github)) errors.push(`Project ${index + 1} GitHub URL must be text.`);
  if (project.demo !== undefined && !isString(project.demo)) errors.push(`Project ${index + 1} demo URL must be text.`);
  if (project.details !== undefined && !isStringArray(project.details)) errors.push(`Project ${index + 1} details must be a list of lines.`);
  if (project.displayOrder !== undefined) {
    if (!Number.isInteger(project.displayOrder) || project.displayOrder < 1) {
      errors.push(`Project ${index + 1} carousel position must be a whole number of 1 or higher.`);
    }
  }
  return errors;
}

function validateAchievement(achievement, index) {
  const errors = [];
  if (!achievement || typeof achievement !== 'object') return [`Achievement ${index + 1} must be an object.`];
  if (!isString(achievement.title) || !achievement.title.trim()) errors.push(`Achievement ${index + 1} needs a title.`);
  if (!isString(achievement.result) || !achievement.result.trim()) errors.push(`Achievement ${index + 1} needs a result.`);
  if (!isString(achievement.description) || !achievement.description.trim()) errors.push(`Achievement ${index + 1} needs a description.`);
  if (!isString(achievement.image) || !achievement.image.trim()) errors.push(`Achievement ${index + 1} needs an image path.`);
  if (!isString(achievement.imageAlt) || !achievement.imageAlt.trim()) errors.push(`Achievement ${index + 1} needs image alt text.`);
  if (!isString(achievement.href) || !achievement.href.trim()) errors.push(`Achievement ${index + 1} needs a link.`);
  if (!KINDS.has(achievement.kind)) errors.push(`Achievement ${index + 1} kind is invalid.`);
  if (!ACCENTS.has(achievement.accent)) errors.push(`Achievement ${index + 1} accent must be lime, cyan, or violet.`);
  return errors;
}

export function validatePortfolioContent(content) {
  const errors = [];
  if (!content || typeof content !== 'object') return { ok: false, errors: ['Portfolio content must be an object.'] };

  const { identity, about, experience, education, projects, achievements, techStack } = content;
  if (!identity || typeof identity !== 'object') errors.push('Identity section is required.');
  else {
    const required = ['name', 'shortName', 'eyebrow', 'headline', 'summary', 'location', 'email', 'phone', 'profileImage', 'resume', 'resumeLabel', 'github', 'linkedin'];
    required.forEach((key) => {
      if (!isString(identity[key]) || !identity[key].trim()) errors.push(`Identity ${key} is required.`);
    });
    if (!isStringArray(identity.roles) || identity.roles.length === 0) errors.push('Identity roles must contain at least one role.');
  }

  if (!about || typeof about !== 'object') errors.push('About section is required.');
  else {
    if (!isStringArray(about.paragraphs) || about.paragraphs.length === 0) errors.push('About paragraphs must contain at least one paragraph.');
    if (!isStringArray(about.skills) || about.skills.length === 0) errors.push('About skills must contain at least one skill.');
    if (!isStringArray(about.interests) || about.interests.length === 0) errors.push('About interests must contain at least one interest.');
  }

  if (!Array.isArray(experience)) errors.push('Experience must be a list.');
  else experience.forEach((item, index) => errors.push(...validateTimelineItem(item, index, 'Experience')));

  if (!Array.isArray(education)) errors.push('Education must be a list.');
  else education.forEach((item, index) => errors.push(...validateTimelineItem(item, index, 'Education')));

  if (!Array.isArray(projects) || projects.length === 0) errors.push('At least one project is required.');
  else projects.forEach((project, index) => errors.push(...validateProject(project, index)));

  if (!Array.isArray(achievements)) errors.push('Achievements must be a list.');
  else achievements.forEach((achievement, index) => errors.push(...validateAchievement(achievement, index)));

  if (!isStringArray(techStack) || techStack.length === 0) errors.push('Tech stack must contain at least one item.');

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: content };
}