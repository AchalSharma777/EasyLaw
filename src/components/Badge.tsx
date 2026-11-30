import type { ReactNode } from 'react';

interface BadgeProps {
  className?: string;
  children: ReactNode;
}

export function Badge({ className = '', children }: BadgeProps) {
  return <span className={`badge ${className}`}>{children}</span>;
}
