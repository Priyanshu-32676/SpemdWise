import React from 'react';
import { cn } from '../../utils/cn';

export const SectionHeader = ({
  title,
  description,
  actions,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 mb-4',
        className
      )}
    >
      <div>
        <h2 className="text-base font-semibold text-slate-900 tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-xs text-slate-500 mt-0.5">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
};

export default SectionHeader;
