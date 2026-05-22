import { ReactNode } from 'react';

type GlassCardProps = {
  children: ReactNode;
  className?: string;
};

export function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <div
      className={`rounded-[28px] border border-white/15 bg-white/8 backdrop-blur-[18px] shadow-[0_20px_60px_rgba(0,0,0,0.22)] ${className}`}
    >
      {children}
    </div>
  );
}
