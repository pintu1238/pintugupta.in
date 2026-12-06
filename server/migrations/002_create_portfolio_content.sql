create table if not exists portfolio_site_content (
  id text primary key default 'main',
  content jsonb not null,
  updated_at timestamptz not null default now()
);