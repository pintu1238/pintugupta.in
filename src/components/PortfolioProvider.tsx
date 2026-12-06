'use client';

import { createContext, useContext } from 'react';
import { portfolioContent, type PortfolioContent } from '@/data/portfolio';

const PortfolioContext = createContext<PortfolioContent>(portfolioContent);

export function PortfolioProvider({
  content,
  children,
}: {
  content: PortfolioContent;
  children: React.ReactNode;
}) {
  return <PortfolioContext.Provider value={content}>{children}</PortfolioContext.Provider>;
}

export function usePortfolioContent() {
  return useContext(PortfolioContext);
}