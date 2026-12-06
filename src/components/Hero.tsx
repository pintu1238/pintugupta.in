'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { usePortfolioContent } from '@/components/PortfolioProvider';

export default function Hero() {
  const { identity } = usePortfolioContent();
  const [role, setRole] = useState(identity.roles[0]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let index = 0;
    let length = identity.roles[0].length;
    let deleting = true;
    let timer: ReturnType<typeof setTimeout>;
    const type = () => {
      const current = identity.roles[index];
      length += deleting ? -1 : 1;
      setRole(current.slice(0, length));
      let delay = deleting ? 38 : 70;
      if (length === 0) { deleting = false; index = (index + 1) % identity.roles.length; delay = 300; }
      else if (length === current.length && !deleting) { deleting = true; delay = 2600; }
      timer = setTimeout(type, delay);
    };
    timer = setTimeout(type, 2600);
    return () => clearTimeout(timer);
  }, [identity.roles]);

  return (
    <section className="hero section" id="top">
      <div className="heroCopy">
        <p className="heroGreeting">{identity.eyebrow}</p>
        <h1 aria-label={identity.roles.join(', ')}>
          {identity.roles.map((label) => <span key={label} className="roleSizer" aria-hidden="true">{label}<i className="typingCursor" /></span>)}
          <span aria-hidden="true">{role}<i className="typingCursor" /></span>
        </h1>
        <p className="heroHeadline">{identity.headline}</p>
        <p className="heroSummary">{identity.summary}</p>
        <div className="heroActions">
          <a className="button buttonPrimary" href="#projects">View My Projects <ArrowRight size={20} /></a>
          <a className="button buttonGhost" href="#contact">Get In Touch <ArrowRight size={20} /></a>
        </div>
      </div>
      <div className="heroVisual">
        <div className="heroScene">
          <div className="heroGlow" />
          <div className="orbit orbitOne" aria-hidden="true" />
          <div className="orbit orbitTwo" aria-hidden="true" />
          <div className="orbitParticles" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="avatarCard">
            <Image src={identity.profileImage} alt="Pintu Kumar" width={560} height={560} sizes="(min-width: 5120px) 400px, (min-width: 3840px) 360px, (min-width: 2560px) 336px, (min-width: 1920px) 304px, (min-width: 1680px) 292px, (min-width: 1440px) 280px, (min-width: 1366px) 268px, (min-width: 1280px) 260px, (min-width: 1200px) 246px, (min-width: 1024px) 224px, (min-width: 768px) 224px, (min-width: 576px) 192px, (min-width: 425px) 160px, (min-width: 375px) 156px, (min-width: 321px) 152px, 144px" preload />
          </div>
          <span className="codeLabel labelTop" aria-hidden="true">AI</span>
          <span className="codeLabel labelLeft" aria-hidden="true">Full Stack</span>
          <span className="codeLabel labelBottom" aria-hidden="true">ML</span>
          <span className="codeLabel labelML" aria-hidden="true">Backend</span>
        </div>
      </div>
    </section>
  );
}
