import { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label 
          className="block text-sm font-medium"
          style={{ color: 'var(--color-gray-700)' }}
        >
          {label}
        </label>
      )}
      <input
        className={`w-full px-3 py-2 border rounded-lg transition-shadow outline-none ${className}`}
        style={{
          borderColor: error ? 'var(--color-danger)' : 'var(--color-gray-300)',
          boxShadow: 'none',
        }}
        onFocus={(e) => {
          e.target.style.boxShadow = `0 0 0 2px var(--color-primary-light)`;
          e.target.style.borderColor = 'var(--color-primary)';
        }}
        onBlur={(e) => {
          e.target.style.boxShadow = 'none';
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-gray-300)';
        }}
        {...props}
      />
      {error && <p className="text-sm" style={{ color: 'var(--color-danger)' }}>{error}</p>}
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label 
          className="block text-sm font-medium"
          style={{ color: 'var(--color-gray-700)' }}
        >
          {label}
        </label>
      )}
      <textarea
        className={`w-full px-3 py-2 border rounded-lg transition-shadow outline-none resize-none ${className}`}
        style={{
          borderColor: error ? 'var(--color-danger)' : 'var(--color-gray-300)',
        }}
        onFocus={(e) => {
          e.target.style.boxShadow = `0 0 0 2px var(--color-primary-light)`;
          e.target.style.borderColor = 'var(--color-primary)';
        }}
        onBlur={(e) => {
          e.target.style.boxShadow = 'none';
          e.target.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-gray-300)';
        }}
        {...props}
      />
      {error && <p className="text-sm" style={{ color: 'var(--color-danger)' }}>{error}</p>}
    </div>
  );
}