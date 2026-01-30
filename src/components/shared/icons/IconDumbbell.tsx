import { IconProps } from './IconsProps';

export function IconDumbbell({ className, style }: IconProps) {
  return (
    <svg className={className} style={style} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h3m10 0h3M4 17h3m10 0h3M7 7v10M17 7v10M9 7h6v10H9z" />
    </svg>
  );
}
