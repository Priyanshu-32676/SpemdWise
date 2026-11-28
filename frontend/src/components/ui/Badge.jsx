import React from 'react';
import { cn } from '../../utils/cn';

const VARIANTS = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  orange: 'bg-orange-50 text-orange-700 border-orange-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
};

export const Badge = ({
  children,
  variant = 'slate',
  className,
  dot = false,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border select-none',
        VARIANTS[variant] || VARIANTS.slate,
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full shrink-0',
            variant === 'emerald' && 'bg-emerald-500',
            variant === 'rose' && 'bg-rose-500',
            variant === 'amber' && 'bg-amber-500',
            variant === 'orange' && 'bg-orange-500',
            variant === 'slate' && 'bg-slate-400',
            variant === 'blue' && 'bg-blue-500'
          )}
        />
      )}
      {children}
    </span>
  );
};

export default Badge;
