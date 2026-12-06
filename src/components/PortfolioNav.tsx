'use client';

import { useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, Download, GraduationCap, Menu, X } from 'lucide-react';
import { usePortfolioContent } from '@/components/PortfolioProvider';

const homeLink = ['Home', '#top'] as const;
const links = [
  ['Experience / Education', '#experience'],
  ['Projects', '#projects'],
  ['About', '#about'],
  ['Skills', '#skills'],
  ['Contact', '#contact'],
] as const;
const sectionLinks = [homeLink, ...links];

export default function PortfolioNav() {
  const portfolioContent = usePortfolioContent();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  const menuToggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktopNav = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => {
      if (desktopNav.matches) setMenuOpen(false);
    };
    desktopNav.addEventListener('change', closeOnDesktop);
    return () => desktopNav.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setMenuOpen(false);
      menuToggleRef.current?.focus();
    };
    window.addEventListener('keydown', dismissOnEscape);
    return () => window.removeEventListener('keydown', dismissOnEscape);
  }, [menuOpen]);

  useEffect(() => {
    const update = () => {
      let next = '';
      for (const [, href] of sectionLinks) {
        const section = document.querySelector(href);
        if (section && section.getBoundingClientRect().top <= 180) next = href;
      }
      setActive(next);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className="siteNavWrap">
      <nav className="siteNav" aria-label="Main navigation">
        <div className="navStart">
          <a
            href={homeLink[1]}
            className={`navHome${active === homeLink[1] ? ' navActive' : ''}`}
            aria-current={active === homeLink[1] ? 'location' : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {homeLink[0]}
          </a>
        </div>
        <div className="navLinks">
          {links.map(([label, href]) => (
            <a href={href} key={href} className={active === href ? 'navActive' : ''} aria-current={active === href ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{href === '#experience' ? <><BriefcaseBusiness size={14} /> Experience <span>/</span> <GraduationCap size={15} /> Education</> : label}</a>
          ))}
        </div>
        <div className="navActions">
          <a className="navResume" href={portfolioContent.identity.resume} download="Pintu_Kumar_Resume.pdf">Resume <Download size={15} /></a>
          <button ref={menuToggleRef} className="iconButton navMenuButton" onClick={() => setMenuOpen((open) => !open)} aria-controls="mobile-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      <nav id="mobile-navigation" className={`mobileNavigation ${menuOpen ? 'mobileNavigationOpen' : ''}`} aria-label="Mobile navigation">
        {sectionLinks.map(([label, href]) => <a href={href} key={href} className={active === href ? 'navActive' : ''} aria-current={active === href ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{href === '#experience' ? 'Experience / Education' : label}</a>)}
        <a className="navResume mobileNavResume" href={portfolioContent.identity.resume} download="Pintu_Kumar_Resume.pdf" onClick={() => setMenuOpen(false)}>
          <span>Resume</span>
          <Download size={15} aria-hidden />
        </a>
      </nav>
    </header>
  );
}
