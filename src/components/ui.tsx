import type { ReactNode } from 'react';

export function Ambient() {
  return (
    <div className="ambient" aria-hidden>
      <div className="wave" />
      <div className="wave w2" />
      <div className="ring r1" />
      <div className="ring r2" />
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`surface rounded-2xl ${className}`}>{children}</div>;
}

export function Pill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1 text-xs ${className}`}>
      {children}
    </span>
  );
}
