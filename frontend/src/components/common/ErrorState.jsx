import React from 'react';
import { cn } from '../../utils/cn';
import { AlertCircle, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';

export const ErrorState = ({
  title = 'Failed to load data',
  message = 'An unexpected error occurred while communicating with the server.',
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        'p-6 bg-rose-50/60 border border-rose-200 rounded-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-full bg-rose-100 text-rose-600 shrink-0 mt-0.5">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <h4 className="text-sm font-semibold text-rose-900 tracking-tight">
            {title}
          </h4>
          <p className="text-xs text-rose-700 leading-relaxed max-w-xl">
            {message}
          </p>
        </div>
      </div>

      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          icon={RotateCcw}
          className="shrink-0 bg-white border-rose-300 text-rose-700 hover:bg-rose-50"
        >
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
