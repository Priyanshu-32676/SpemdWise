import React, { useState } from 'react';
import { cn } from '../../utils/cn';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export const Input = React.forwardRef(({
  label,
  error,
  helperText,
  leadingIcon: LeadingIcon,
  trailingIcon: TrailingIcon,
  type = 'text',
  className,
  id,
  name,
  disabled = false,
  required = false,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name || `input-${Math.random().toString(36).substr(2, 9)}`;
  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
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

        <input
          ref={ref}
          id={inputId}
          name={name}
          type={effectiveType}
          disabled={disabled}
          required={required}
          className={cn(
            'block w-full text-sm bg-white border border-slate-300 rounded-input text-slate-900 placeholder:text-slate-400',
            'transition-colors duration-150 outline-none',
            'focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600',
            LeadingIcon ? 'pl-9' : 'pl-3',
            (isPassword || TrailingIcon || error) ? 'pr-9' : 'pr-3',
            'py-2',
            disabled && 'bg-slate-50 text-slate-400 cursor-not-allowed border-slate-200 shadow-none',
            error && 'border-rose-400 text-rose-900 focus:border-rose-600 focus:ring-rose-600 pr-9',
            className
          )}
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        ) : error ? (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-rose-500">
            <AlertCircle className="w-4 h-4" />
          </div>
        ) : TrailingIcon ? (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
            <TrailingIcon className="w-4 h-4" />
          </div>
        ) : null}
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

Input.displayName = 'Input';
export default Input;
