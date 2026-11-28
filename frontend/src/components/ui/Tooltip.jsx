import React, { useState } from 'react';
import { cn } from '../../utils/cn';

export const Tooltip = ({
  children,
  content,
  position = 'top',
  className,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  if (!content) return children;

  const POSITIONS = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={cn(
            'absolute z-50 whitespace-nowrap px-2 py-1 text-xs font-medium text-white bg-slate-900 rounded shadow-elevated pointer-events-none transition-opacity duration-150',
            POSITIONS[position] || POSITIONS.top,
            className
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
};

export default Tooltip;
