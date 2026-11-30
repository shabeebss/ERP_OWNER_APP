import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
}

export function Card({ children, padded = true, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`rounded-card border border-slate-200/80 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900 ${
        padded ? 'p-4' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
