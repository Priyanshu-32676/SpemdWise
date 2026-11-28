import React from 'react';
import { cn } from '../../utils/cn';

export const Table = ({ children, className, containerClassName, ...props }) => {
  return (
    <div className={cn('w-full overflow-x-auto bg-white border border-slate-200 rounded-card shadow-subtle', containerClassName)}>
      <table className={cn('w-full text-left border-collapse text-sm', className)} {...props}>
        {children}
      </table>
    </div>
  );
};

export const TableHeader = ({ children, className, ...props }) => {
  return (
    <thead className={cn('bg-slate-50/80 border-b border-slate-200', className)} {...props}>
      {children}
    </thead>
  );
};

export const TableBody = ({ children, className, ...props }) => {
  return (
    <tbody className={cn('divide-y divide-slate-100', className)} {...props}>
      {children}
    </tbody>
  );
};

export const TableRow = ({ children, className, isHoverable = true, ...props }) => {
  return (
    <tr
      className={cn(
        'transition-colors duration-150',
        isHoverable && 'hover:bg-slate-50/70',
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
};

export const TableHead = ({ children, className, align = 'left', ...props }) => {
  return (
    <th
      className={cn(
        'px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider select-none',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
};

export const TableCell = ({ children, className, align = 'left', isNumeric = false, ...props }) => {
  return (
    <td
      className={cn(
        'px-4 py-3.5 text-sm text-slate-700 whitespace-nowrap',
        isNumeric && 'tabular-nums font-medium',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
};

export const TableEmpty = ({ colSpan, message = 'No records found' }) => {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-12 text-center text-sm text-slate-400">
        {message}
      </td>
    </tr>
  );
};
