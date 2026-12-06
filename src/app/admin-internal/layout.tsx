import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portfolio editor',
  robots: { index: false, follow: false },
};

export default function AdminInternalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="adminBody">{children}</div>;
}