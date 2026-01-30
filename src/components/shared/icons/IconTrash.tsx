import { IconProps } from './IconsProps';

export function IconTrash({ className, style }: IconProps) {
  return (
    <svg className={className} style={style} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 11v6M14 11v6M4 7h16" />
    </svg>
  );
}
