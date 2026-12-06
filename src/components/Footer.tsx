'use client';

import { ArrowUp, MapPin } from 'lucide-react';
import { usePortfolioContent } from '@/components/PortfolioProvider';

export default function Footer() {
  const { identity } = usePortfolioContent();
  return <footer className="footer"><div className="footerInner"><a className="brandMark" href="#top"><span className="brandIcon">&lt;/&gt;</span><span>{identity.name}</span></a><div className="footerLinks"><a href="#projects">Work</a><a href="#about">About</a><a href="#contact">Contact</a></div><a className="backTop" href="#top">Back to top <ArrowUp size={15} /></a></div><div className="footerBottom"><span>© {new Date().getFullYear()} {identity.name}. All rights reserved.</span><span><MapPin size={14} /> {identity.location}</span></div></footer>;
}