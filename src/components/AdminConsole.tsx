'use client';

import { useEffect, useMemo, useState } from 'react';
import { portfolioContent as defaultPortfolioContent, type Achievement, type PortfolioContent, type Project, type TimelineItem } from '@/data/portfolio';
import { moveProjectDisplayOrder, nextProjectDisplayOrder, projectSortEntries } from '@/lib/portfolio';

type SectionKey = 'identity' | 'about' | 'experience' | 'education' | 'projects' | 'achievements' | 'tech';

const sections: { key: SectionKey; label: string }[] = [
  { key: 'identity', label: 'Profile' },
  { key: 'about', label: 'About' },
  { key: 'experience', label: 'Experience' },
  { key: 'education', label: 'Education' },
  { key: 'projects', label: 'Projects' },
  { key: 'achievements', label: 'Achievements' },
  { key: 'tech', label: 'Tech stack' },
];

function toLines(values: string[]) {
  return values.join('\n');
}

function fromLines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function emptyTimelineItem(): TimelineItem {
  return { title: '', organization: '', period: '', details: [''], skills: [] };
}

function emptyProject(displayOrder: number): Project {
  return {
    title: '',
    category: '',
    description: '',
    achievement: '',
    stack: [''],
    accent: 'lime',
    displayOrder,
  };
}

function emptyAchievement(): Achievement {
  return {
    title: '',
    result: '',
    description: '',
    image: '',
    imageAlt: '',
    href: '',
    kind: 'certificate',
    accent: 'lime',
  };
}

async function readJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export default function AdminConsole() {
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [section, setSection] = useState<SectionKey>('identity');
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [status, setStatus] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);

  const rolesText = useMemo(() => (content ? toLines(content.identity.roles) : ''), [content]);

  async function refreshSession() {
    const response = await fetch('/api/admin/session', { credentials: 'include' });
    const data = await readJson(response);
    if (!data?.ok) return;
    setConfigured(data.configured !== false);
    setAuthenticated(Boolean(data.authenticated));
  }

  async function loadPortfolio() {
    setLoadingContent(true);
    try {
      const response = await fetch('/api/admin/portfolio', { credentials: 'include' });
      const data = await readJson(response);
      if (!response.ok || !data?.ok) {
        setContent(structuredClone(defaultPortfolioContent));
        setStatus(data?.message || 'Could not load saved content. Showing the default portfolio for now. Fix DATABASE_URL to enable saving.');
        return;
      }
      setContent(data.content as PortfolioContent);
      setStatus('');
      setErrors([]);
    } catch {
      setContent(structuredClone(defaultPortfolioContent));
      setStatus('Could not reach the API. Showing the default portfolio for now.');
    } finally {
      setLoadingContent(false);
    }
  }

  useEffect(() => {
    void refreshSession();
  }, []);

  useEffect(() => {
    if (authenticated) void loadPortfolio();
  }, [authenticated]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await readJson(response);
    setBusy(false);
    if (!response.ok || !data?.ok) {
      setStatus(data?.message || 'Login failed.');
      return;
    }
    setPassword('');
    setAuthenticated(true);
  }

  async function handleSave() {
    if (!content) return;
    setBusy(true);
    setStatus('');
    setErrors([]);
    const response = await fetch('/api/admin/portfolio', {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    const data = await readJson(response);
    setBusy(false);
    if (!response.ok || !data?.ok) {
      setErrors(data?.errors || []);
      setStatus(data?.message || 'Could not save changes.');
      return;
    }
    setContent(data.content as PortfolioContent);
    setStatus('Saved successfully. Open the homepage and refresh it to see the updates.');
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    setAuthenticated(false);
    setContent(null);
    setStatus('Logged out.');
  }

  async function uploadPortfolioFile(field: 'profileImage' | 'resume' | 'achievementImage' | 'achievementLink', file: File) {
    setBusy(true);
    setStatus('');
    setErrors([]);
    try {
      const uploadBase = window.location.pathname.replace(/\/$/, '');
      const formData = new FormData();
      formData.append('field', field);
      formData.append('file', file);
      const response = await fetch(`${uploadBase}/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = await readJson(response);
      if (!response.ok || !data?.ok) {
        setStatus(data?.message || 'File upload failed.');
        return null;
      }
      return String(data.path);
    } catch {
      setStatus('File upload failed.');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function uploadIdentityFile(field: 'profileImage' | 'resume', file: File) {
    if (!content) return;
    const pathValue = await uploadPortfolioFile(field, file);
    if (!pathValue) return;
    setContent({
      ...content,
      identity: { ...content.identity, [field]: pathValue },
    });
    setStatus(field === 'profileImage' ? 'Profile image uploaded.' : 'Resume uploaded.');
  }

  async function uploadAchievementFile(index: number, target: 'image' | 'href', file: File) {
    if (!content) return;
    const field = target === 'image' ? 'achievementImage' : 'achievementLink';
    const pathValue = await uploadPortfolioFile(field, file);
    if (!pathValue) return;
    const achievements = [...content.achievements];
    achievements[index] = { ...achievements[index], [target]: pathValue };
    setContent({ ...content, achievements });
    setStatus(target === 'image' ? `Achievement ${index + 1} image uploaded.` : `Achievement ${index + 1} file uploaded.`);
  }

  if (!authenticated) {
    return (
      <div className="adminShell">
        <div className="adminCard">
          <h1>Portfolio editor</h1>
          <p className="adminLead">This page is hidden from visitors. Only you should know this URL and password.</p>
          {!configured && <p className="adminNotice">Set <code>ADMIN_PASSWORD</code> and <code>ADMIN_SESSION_SECRET</code> in your environment before logging in.</p>}
          <form onSubmit={handleLogin} className="adminForm">
            <label>
              <span>Admin password</span>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
            </label>
            <button className="button buttonPrimary" type="submit" disabled={busy}>{busy ? 'Checking…' : 'Unlock editor'}</button>
          </form>
          {status && <p className="adminStatus">{status}</p>}
        </div>
      </div>
    );
  }

  if (!content || loadingContent) {
    return <div className="adminShell"><div className="adminCard"><p>{loadingContent ? 'Loading portfolio content…' : 'Preparing editor…'}</p></div></div>;
  }

  return (
    <div className="adminShell">
      <header className="adminHeader">
        <div>
          <h1>Portfolio editor</h1>
          <p className="adminLead">Changes save to the database and appear on the public site after refresh.</p>
        </div>
        <div className="adminHeaderActions">
          <button className="button buttonGhost smallButton" type="button" onClick={() => void loadPortfolio()}>Reload</button>
          <button className="button buttonPrimary smallButton" type="button" onClick={() => void handleSave()} disabled={busy}>{busy ? 'Saving…' : 'Save all changes'}</button>
          <button className="button buttonGhost smallButton" type="button" onClick={() => void handleLogout()}>Log out</button>
        </div>
      </header>

      <div className="adminLayout">
        <nav className="adminNav" aria-label="Editor sections">
          {sections.map((item) => (
            <button key={item.key} type="button" className={section === item.key ? 'active' : ''} onClick={() => setSection(item.key)}>{item.label}</button>
          ))}
        </nav>

        <section className="adminPanel card">
          {section === 'identity' && (
            <div className="adminForm">
              <div className="adminFileRow">
                <label className="adminFilePicker">
                  <span>Profile photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadIdentityFile('profileImage', file);
                      event.currentTarget.value = '';
                    }}
                  />
                  <small>Choose JPG, PNG, or WEBP from your computer.</small>
                </label>
                <p className="adminFilePath">Current: <code>{content.identity.profileImage}</code></p>
              </div>
              <div className="adminFileRow">
                <label className="adminFilePicker">
                  <span>Resume PDF</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    disabled={busy}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void uploadIdentityFile('resume', file);
                      event.currentTarget.value = '';
                    }}
                  />
                  <small>Choose a PDF resume from your computer.</small>
                </label>
                <p className="adminFilePath">Current: <code>{content.identity.resume}</code></p>
              </div>
              {([
                ['name', 'Full name'],
                ['shortName', 'Short name / logo text'],
                ['eyebrow', 'Hero greeting'],
                ['headline', 'Headline'],
                ['summary', 'Hero summary'],
                ['location', 'Location'],
                ['email', 'Email'],
                ['phone', 'Phone'],
                ['resumeLabel', 'Resume button label'],
                ['github', 'GitHub URL'],
                ['linkedin', 'LinkedIn URL'],
                ['twitter', 'Twitter / X URL'],
                ['hackerrank', 'HackerRank URL'],
              ] as const).map(([key, label]) => (
                <label key={key}>
                  <span>{label}</span>
                  <input
                    value={content.identity[key] ?? ''}
                    onChange={(event) => setContent({
                      ...content,
                      identity: { ...content.identity, [key]: event.target.value },
                    })}
                  />
                </label>
              ))}
              <label>
                <span>Rotating roles (one per line)</span>
                <textarea
                  rows={4}
                  value={rolesText}
                  onChange={(event) => setContent({
                    ...content,
                    identity: { ...content.identity, roles: fromLines(event.target.value) },
                  })}
                />
              </label>
            </div>
          )}

          {section === 'about' && (
            <div className="adminForm">
              <label>
                <span>About paragraphs (one paragraph per blank line)</span>
                <textarea rows={8} value={content.about.paragraphs.join('\n\n')} onChange={(event) => setContent({
                  ...content,
                  about: { ...content.about, paragraphs: event.target.value.split('\n\n').map((part) => part.trim()).filter(Boolean) },
                })} />
              </label>
              <label>
                <span>Key skills (one per line)</span>
                <textarea rows={6} value={toLines(content.about.skills)} onChange={(event) => setContent({
                  ...content,
                  about: { ...content.about, skills: fromLines(event.target.value) },
                })} />
              </label>
              <label>
                <span>Interests (one per line)</span>
                <textarea rows={4} value={toLines(content.about.interests)} onChange={(event) => setContent({
                  ...content,
                  about: { ...content.about, interests: fromLines(event.target.value) },
                })} />
              </label>
            </div>
          )}

          {section === 'experience' && (
            <TimelineEditor
              label="Experience"
              items={content.experience}
              onChange={(experience) => setContent({ ...content, experience })}
              withSkills
            />
          )}

          {section === 'education' && (
            <TimelineEditor
              label="Education"
              items={content.education}
              onChange={(education) => setContent({ ...content, education })}
            />
          )}

          {section === 'projects' && (
            <ProjectEditor
              items={content.projects}
              onChange={(projects) => setContent({ ...content, projects })}
            />
          )}

          {section === 'achievements' && (
            <AchievementEditor
              items={content.achievements}
              busy={busy}
              onChange={(achievements) => setContent({ ...content, achievements })}
              onUploadFile={(index, target, file) => void uploadAchievementFile(index, target, file)}
            />
          )}

          {section === 'tech' && (
            <div className="adminForm">
              <label>
                <span>Marquee tech stack (one skill per line)</span>
                <textarea rows={12} value={toLines(content.techStack)} onChange={(event) => setContent({
                  ...content,
                  techStack: fromLines(event.target.value),
                })} />
              </label>
            </div>
          )}
        </section>
      </div>

      {errors.length > 0 && (
        <div className="adminErrors" role="alert">
          {errors.map((error) => <p key={error}>{error}</p>)}
        </div>
      )}
      {status && <p className="adminStatus">{status}</p>}
    </div>
  );
}

function TimelineEditor({
  label,
  items,
  onChange,
  withSkills = false,
}: {
  label: string;
  items: TimelineItem[];
  onChange: (items: TimelineItem[]) => void;
  withSkills?: boolean;
}) {
  return (
    <div className="adminStack">
      {items.map((item, index) => (
        <article key={`${label}-${index}`} className="adminBlock card">
          <div className="adminBlockHead">
            <h2>{label} {index + 1}</h2>
            <button type="button" className="adminDanger" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
          </div>
          <TimelineFields item={item} index={index} items={items} onChange={onChange} withSkills={withSkills} />
        </article>
      ))}
      <button type="button" className="button buttonGhost smallButton" onClick={() => onChange([...items, emptyTimelineItem()])}>Add {label.toLowerCase()} entry</button>
    </div>
  );
}

function TimelineFields({
  item,
  index,
  items,
  onChange,
  withSkills,
}: {
  item: TimelineItem;
  index: number;
  items: TimelineItem[];
  onChange: (items: TimelineItem[]) => void;
  withSkills: boolean;
}) {
  const update = (patch: Partial<TimelineItem>) => {
    const next = [...items];
    next[index] = { ...item, ...patch };
    onChange(next);
  };

  return (
    <div className="adminForm">
      <label><span>Title</span><input value={item.title} onChange={(event) => update({ title: event.target.value })} /></label>
      <label><span>Organization / college</span><input value={item.organization} onChange={(event) => update({ organization: event.target.value })} /></label>
      <label><span>Location</span><input value={item.location ?? ''} onChange={(event) => update({ location: event.target.value })} /></label>
      <label><span>Period</span><input value={item.period} onChange={(event) => update({ period: event.target.value })} /></label>
      <label><span>Details (one bullet per line)</span><textarea rows={5} value={toLines(item.details)} onChange={(event) => update({ details: fromLines(event.target.value) })} /></label>
      {withSkills && (
        <label><span>Skills (one per line)</span><textarea rows={4} value={toLines(item.skills ?? [])} onChange={(event) => update({ skills: fromLines(event.target.value) })} /></label>
      )}
    </div>
  );
}

function ProjectEditor({ items, onChange }: { items: Project[]; onChange: (items: Project[]) => void }) {
  const sortedEntries = useMemo(() => projectSortEntries(items), [items]);

  return (
    <div className="adminStack">
      <p className="adminLead">Set <strong>Carousel position</strong> (1 = first on the portfolio). Use the arrows or type any number you want.</p>
      {sortedEntries.map((entry, carouselIndex) => (
        <article key={`project-${entry.index}`} className="adminBlock card">
          <div className="adminBlockHead">
            <h2>Carousel #{carouselIndex + 1}{entry.project.title.trim() ? `: ${entry.project.title}` : ''}</h2>
            <div className="adminHeaderActions">
              <button type="button" className="button buttonGhost smallButton" disabled={carouselIndex === 0} onClick={() => onChange(moveProjectDisplayOrder(items, entry.index, 'up'))}>Move up</button>
              <button type="button" className="button buttonGhost smallButton" disabled={carouselIndex === sortedEntries.length - 1} onClick={() => onChange(moveProjectDisplayOrder(items, entry.index, 'down'))}>Move down</button>
              <button type="button" className="adminDanger" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== entry.index))}>Remove</button>
            </div>
          </div>
          <ProjectFields project={entry.project} index={entry.index} items={items} onChange={onChange} />
        </article>
      ))}
      <button type="button" className="button buttonGhost smallButton" onClick={() => onChange([...items, emptyProject(nextProjectDisplayOrder(items))])}>Add project</button>
    </div>
  );
}

function ProjectFields({
  project,
  index,
  items,
  onChange,
}: {
  project: Project;
  index: number;
  items: Project[];
  onChange: (items: Project[]) => void;
}) {
  const update = (patch: Partial<Project>) => {
    const next = [...items];
    next[index] = { ...project, ...patch };
    onChange(next);
  };

  return (
    <div className="adminForm">
      <label>
        <span>Carousel position (1 = first)</span>
        <input
          type="number"
          min={1}
          step={1}
          value={project.displayOrder ?? ''}
          onChange={(event) => {
            const raw = event.target.value.trim();
            update({ displayOrder: raw === '' ? undefined : Math.max(1, Number.parseInt(raw, 10) || 1) });
          }}
        />
      </label>
      <label><span>Title</span><input value={project.title} onChange={(event) => update({ title: event.target.value })} /></label>
      <label><span>Category</span><input value={project.category} onChange={(event) => update({ category: event.target.value })} /></label>
      <label><span>Description</span><textarea rows={4} value={project.description} onChange={(event) => update({ description: event.target.value })} /></label>
      <label><span>Detail bullets (optional, one per line)</span><textarea rows={4} value={toLines(project.details ?? [])} onChange={(event) => update({ details: fromLines(event.target.value) })} /></label>
      <label><span>Key achievement</span><textarea rows={3} value={project.achievement} onChange={(event) => update({ achievement: event.target.value })} /></label>
      <label><span>Stack (one per line)</span><textarea rows={4} value={toLines(project.stack)} onChange={(event) => update({ stack: fromLines(event.target.value) })} /></label>
      <label><span>GitHub URL</span><input value={project.github ?? ''} onChange={(event) => update({ github: event.target.value })} /></label>
      <label><span>Live demo URL</span><input value={project.demo ?? ''} onChange={(event) => update({ demo: event.target.value })} /></label>
      <label><span>Accent</span>
        <select value={project.accent} onChange={(event) => update({ accent: event.target.value as Project['accent'] })}>
          <option value="lime">Lime</option>
          <option value="cyan">Cyan</option>
          <option value="violet">Violet</option>
        </select>
      </label>
    </div>
  );
}

function AchievementEditor({
  items,
  busy,
  onChange,
  onUploadFile,
}: {
  items: Achievement[];
  busy: boolean;
  onChange: (items: Achievement[]) => void;
  onUploadFile: (index: number, target: 'image' | 'href', file: File) => void;
}) {
  return (
    <div className="adminStack">
      {items.map((achievement, index) => (
        <article key={`achievement-${index}`} className="adminBlock card">
          <div className="adminBlockHead">
            <h2>Achievement {index + 1}</h2>
            <button type="button" className="adminDanger" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
          </div>
          <AchievementFields achievement={achievement} index={index} items={items} busy={busy} onChange={onChange} onUploadFile={onUploadFile} />
        </article>
      ))}
      <button type="button" className="button buttonGhost smallButton" onClick={() => onChange([...items, emptyAchievement()])}>Add achievement</button>
    </div>
  );
}

function AchievementFields({
  achievement,
  index,
  items,
  busy,
  onChange,
  onUploadFile,
}: {
  achievement: Achievement;
  index: number;
  items: Achievement[];
  busy: boolean;
  onChange: (items: Achievement[]) => void;
  onUploadFile: (index: number, target: 'image' | 'href', file: File) => void;
}) {
  const update = (patch: Partial<Achievement>) => {
    const next = [...items];
    next[index] = { ...achievement, ...patch };
    onChange(next);
  };

  return (
    <div className="adminForm">
      <label><span>Title</span><input value={achievement.title} onChange={(event) => update({ title: event.target.value })} /></label>
      <label><span>Result</span><input value={achievement.result} onChange={(event) => update({ result: event.target.value })} /></label>
      <label><span>Description</span><textarea rows={3} value={achievement.description} onChange={(event) => update({ description: event.target.value })} /></label>
      <div className="adminFileRow">
        <label className="adminFilePicker">
          <span>Gallery image</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onUploadFile(index, 'image', file);
              event.currentTarget.value = '';
            }}
          />
          <small>Choose JPG, PNG, or WEBP for the card preview.</small>
        </label>
        <label><span>Image path (or paste manually)</span><input value={achievement.image} onChange={(event) => update({ image: event.target.value })} /></label>
        <p className="adminFilePath">{achievement.image ? <>Current: <code>{achievement.image}</code></> : 'No gallery image set yet.'}</p>
      </div>
      <label><span>Image alt text</span><input value={achievement.imageAlt} onChange={(event) => update({ imageAlt: event.target.value })} /></label>
      <div className="adminFileRow">
        <label className="adminFilePicker">
          <span>Certificate / link file</span>
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onUploadFile(index, 'href', file);
              event.currentTarget.value = '';
            }}
          />
          <small>Choose a PDF or image to open when visitors click the card.</small>
        </label>
        <label><span>Link / file path (or paste manually)</span><input value={achievement.href} onChange={(event) => update({ href: event.target.value })} /></label>
        <p className="adminFilePath">{achievement.href ? <>Current: <code>{achievement.href}</code></> : 'No link file set yet.'}</p>
      </div>
      <label><span>Kind</span>
        <select value={achievement.kind} onChange={(event) => update({ kind: event.target.value as Achievement['kind'] })}>
          <option value="certificate">Certificate</option>
          <option value="event">Event</option>
          <option value="illustration">Illustration</option>
        </select>
      </label>
      <label><span>Accent</span>
        <select value={achievement.accent} onChange={(event) => update({ accent: event.target.value as Achievement['accent'] })}>
          <option value="lime">Lime</option>
          <option value="cyan">Cyan</option>
          <option value="violet">Violet</option>
        </select>
      </label>
    </div>
  );
}