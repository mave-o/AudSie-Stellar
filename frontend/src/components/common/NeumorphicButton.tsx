import { ButtonHTMLAttributes, ReactNode } from 'react';

type NeumorphicButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  children: ReactNode;
};

const VARIANT_CLASSES: Record<NonNullable<NeumorphicButtonProps['variant']>, string> = {
  primary:
    'bg-[#E8ECEF] text-slate-950 shadow-[6px_6px_12px_rgba(184,190,199,0.6),_-6px_-6px_12px_rgba(255,255,255,0.7)] hover:shadow-[6px_6px_12px_rgba(0,245,196,0.18),_-6px_-6px_12px_rgba(255,255,255,0.7)] active:shadow-[inset_4px_4px_8px_rgba(184,190,199,0.35),inset_-4px_-4px_8px_rgba(255,255,255,0.85)]',
  secondary:
    'bg-slate-800 text-slate-100 shadow-[6px_6px_12px_rgba(0,0,0,0.35),_-6px_-6px_12px_rgba(56,68,92,0.8)] hover:shadow-[6px_6px_12px_rgba(0,245,196,0.18),_-6px_-6px_12px_rgba(255,255,255,0.05)] active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.25),inset_-4px_-4px_8px_rgba(255,255,255,0.08)]',
};

export function NeumorphicButton({
  variant = 'primary',
  className = '',
  children,
  ...props
}: NeumorphicButtonProps) {
  return (
    <button
      {...props}
      className={`rounded-2xl px-5 py-3 text-sm font-semibold transition-transform duration-150 ease-out ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
