import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'coach' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const base =
    'font-medium rounded-lg transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2';

  const variants = {
    // ❌ NO text color assumptions
    primary: 'bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] active:scale-[0.98]',
    secondary:
      'bg-[var(--color-gray-100)] hover:bg-[var(--color-gray-200)]',
    danger: 'bg-[var(--color-danger)] hover:opacity-90',
    coach: 'bg-[var(--color-coach)] hover:bg-[var(--color-coach-hover)] active:scale-[0.98]',
    ghost: 'hover:bg-[var(--color-gray-100)]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
