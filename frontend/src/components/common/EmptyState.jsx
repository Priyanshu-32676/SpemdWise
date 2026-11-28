import React from 'react';
import { cn } from '../../utils/cn';
import { FolderOpen } from 'lucide-react';
import Button from '../ui/Button';

export const EmptyState = ({
  icon: Icon = FolderOpen,
  title = 'No data found',
  description = 'Get started by creating your first entry.',
  actionText,
  onAction,
  actionIcon,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-dashed border-slate-300 rounded-card',
        className
      )}
    >
      <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-3.5">
        <Icon className="w-6 h-6 stroke-[1.75]" />
      </div>

      <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
        {title}
      </h3>

      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-5 leading-relaxed">
        {description}
      </p>

      {actionText && onAction && (
        <Button
          variant="primary"
          size="sm"
          onClick={onAction}
          icon={actionIcon}
        >
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
