import React from 'react';
import { cn } from '../../utils/cn';
import { ChevronDown, AlertCircle } from 'lucide-react';

export const Select = React.forwardRef(({
  label,
  error,
  helperText,
  options,
  children,
  leadingIcon: LeadingIcon,
  className,
  id,
  name,
  disabled = false,
  required = false,
  placeholder = 'Select an option',
  ...props
}, ref) => {
  const selectId = id || name || `select-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-medium text-slate-700 tracking-tight"
        >
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}

      <div className="relative rounded-input shadow-subtle">
        {LeadingIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <LeadingIcon className="w-4 h-4" />
          </div>
        )}

        <select
          ref={ref}
          id={selectId}
          name={name}
          disabled={disabled}
          required={required}
          className={cn(
            'block w-full text-sm bg-white border border-slate-300 rounded-input text-slate-900',
            'transition-colors duration-150 outline-none appearance-none cursor-pointer',
            'focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600',
            LeadingIcon ? 'pl-9' : 'pl-3',
            'pr-10 py-2',
            disabled && 'bg-slate-50 text-slate-400 cursor-not-allowed border-slate-200 shadow-none',
            error && 'border-rose-400 text-rose-900 focus:border-rose-600 focus:ring-rose-600',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled className="text-slate-400">
              {placeholder}
            </option>
          )}
          {options ? (
            options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))
          ) : (
            children
          )}
        </select>

        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
          {error ? (
            <AlertCircle className="w-4 h-4 text-rose-500" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </div>

      {error ? (
        <p className="text-xs text-rose-600 flex items-center gap-1 font-medium">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-slate-500">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
