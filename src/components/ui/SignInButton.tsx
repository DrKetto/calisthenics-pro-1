import { ButtonHTMLAttributes } from 'react';
import { Button } from './Button';

interface SignInButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {}

export function SignInButton({
  className = '',
  type = 'button',
  ...props
}: SignInButtonProps) {
  return (
    <Button
      variant="ghost"
      type={type}
      className={`
        w-full
        bg-white
        hover:bg-zinc-100
        text-black
        font-bold
        border border-zinc-200
        shadow-sm
        ${className}
      `}
      {...props}
    />
  );
}
