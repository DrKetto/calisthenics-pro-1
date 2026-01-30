import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'gray' | 'success' | 'primary' | 'coach' | 'warning' | 'danger';
  size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'gray', size = 'sm' }: BadgeProps) {
  const variants = {
    gray: { bg: 'var(--color-gray-100)', text: 'var(--color-gray-700)' },
    success: { bg: 'var(--color-success-light)', text: 'var(--color-success)' },
    primary: { bg: 'var(--color-primary-light)', text: 'var(--color-primary-dark)' },
    coach: { bg: 'var(--color-coach-light)', text: 'var(--color-coach)' },
    warning: { bg: 'var(--color-warning-light)', text: 'var(--color-warning)' },
    danger: { bg: 'var(--color-danger-light)', text: 'var(--color-danger)' },
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  return (
    <span 
      className={`font-medium rounded-full ${sizes[size]}`}
      style={{ 
        backgroundColor: variants[variant].bg, 
        color: variants[variant].text 
      }}
    >
      {children}
    </span>
  );
}